#!/usr/bin/env python3
"""ممیزی دارایی‌های رومورا — Task 012.

کاتالوگ JSON (public/catalog/roomora-assets.json) را با فایل‌های واقعی روی دیسک
مقایسه می‌کند: وجود فایل، اندازه، تعداد مثلث، ابعاد دنیای واقعی (bbox با اعمال
ترانسفورم نودها)، مبدأ (minY)، متریال‌ها، تکسچرهای embedded، بندانگشتی‌ها،
یکتایی شناسه‌ها و پوشش متریال‌های types.ts در textures.ts.

اجرا:
    python3 scripts/validate-assets.py

خروجی: گزارش Markdown در docs/ASSET-AUDIT-012.md
خروج با کد ۱ در صورت وجود خطای سازگاری.
"""
from __future__ import annotations

import json
import math
import re
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
CATALOG_JSON = PUBLIC / "catalog" / "roomora-assets.json"
TYPES_TS = ROOT / "src" / "types.ts"
TEXTURES_TS = ROOT / "src" / "lib" / "textures.ts"
REPORT_MD = ROOT / "docs" / "ASSET-AUDIT-012.md"


# ---------- GLB parsing ----------

def mat_mul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def quat_to_mat(q):
    x, y, z, w = q
    return [
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 0],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 0],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y), 0],
        [0, 0, 0, 1],
    ]


def node_local_matrix(node):
    if "matrix" in node:
        m = node["matrix"]  # column-major
        return [
            [m[0], m[4], m[8], m[12]],
            [m[1], m[5], m[9], m[13]],
            [m[2], m[6], m[10], m[14]],
            [m[3], m[7], m[11], m[15]],
        ]
    t = node.get("translation", [0, 0, 0])
    s = node.get("scale", [1, 1, 1])
    r = quat_to_mat(node.get("rotation", [0, 0, 0, 1]))
    sm = [[s[0], 0, 0, 0], [0, s[1], 0, 0], [0, 0, s[2], 0], [0, 0, 0, 1]]
    tm = [[1, 0, 0, t[0]], [0, 1, 0, t[1]], [0, 0, 1, t[2]], [0, 0, 0, 1]]
    return mat_mul(tm, mat_mul(r, sm))


def apply_mat(m, p):
    return [
        m[0][0] * p[0] + m[0][1] * p[1] + m[0][2] * p[2] + m[0][3],
        m[1][0] * p[0] + m[1][1] * p[1] + m[1][2] * p[2] + m[1][3],
        m[2][0] * p[0] + m[2][1] * p[1] + m[2][2] * p[2] + m[2][3],
    ]


def parse_glb(path: Path) -> dict:
    data = path.read_bytes()
    magic, version, declared = struct.unpack_from("<III", data, 0)
    if data[:4] != b"glTF" or version != 2:
        raise ValueError("bad GLB header (magic/version)")
    if declared != len(data):
        raise ValueError(f"declared length {declared} != actual {len(data)}")
    gltf = None
    off = 12
    while off < len(data):
        clen, ctype = struct.unpack_from("<II", data, off)
        off += 8
        if ctype == 0x4E4F534A:
            gltf = json.loads(data[off:off + clen])
        off += clen
    if gltf is None:
        raise ValueError("JSON chunk not found")

    accessors = gltf.get("accessors", [])
    meshes = gltf.get("meshes", [])
    nodes = gltf.get("nodes", [])
    materials = gltf.get("materials", [])

    triangles = 0
    for mesh in meshes:
        for prim in mesh.get("primitives", []):
            pos_acc = accessors[prim["attributes"]["POSITION"]]
            if "indices" in prim:
                count = accessors[prim["indices"]]["count"]
            else:
                count = pos_acc["count"]
            triangles += count // 3

    world_min = [math.inf] * 3
    world_max = [-math.inf] * 3

    def visit(node_idx, parent_m):
        node = nodes[node_idx]
        m = mat_mul(parent_m, node_local_matrix(node))
        if "mesh" in node:
            for prim in meshes[node["mesh"]].get("primitives", []):
                acc = accessors[prim["attributes"]["POSITION"]]
                mn, mx = acc["min"], acc["max"]
                for cx in (mn[0], mx[0]):
                    for cy in (mn[1], mx[1]):
                        for cz in (mn[2], mx[2]):
                            p = apply_mat(m, [cx, cy, cz])
                            for i in range(3):
                                world_min[i] = min(world_min[i], p[i])
                                world_max[i] = max(world_max[i], p[i])
        for child in node.get("children", []):
            visit(child, m)

    identity = [[1 if i == j else 0 for j in range(4)] for i in range(4)]
    for scene in gltf.get("scenes", []):
        for root_idx in scene.get("nodes", []):
            visit(root_idx, identity)
    if math.isinf(world_min[0]):
        world_min, world_max = [0, 0, 0], [0, 0, 0]

    return {
        "bytes": len(data),
        "triangles": triangles,
        "bbox_min": [round(v, 4) for v in world_min],
        "bbox_size": [round(world_max[i] - world_min[i], 4) for i in range(3)],
        "materials": [mt.get("name", "?") for mt in materials],
        "images": len(gltf.get("images", [])),
        "textures": len(gltf.get("textures", [])),
        "generator": gltf.get("asset", {}).get("generator", ""),
    }


# ---------- TypeScript contract coverage ----------

def extract_union_ids(ts_text: str, type_name: str) -> list[str]:
    m = re.search(rf"export type {type_name} =([^;]+);", ts_text, re.S)
    if not m:
        return []
    return re.findall(r"'([A-Za-z0-9_]+)'", m.group(1))


def extract_record_keys(ts_text: str, const_name: str) -> list[str]:
    m = re.search(rf"const {const_name}[^=]*= \{{(.*?)\n\}};", ts_text, re.S)
    if not m:
        return []
    return re.findall(r"^\s*'?([A-Za-z0-9_]+)'?\s*:", m.group(1), re.M)


# ---------- Main audit ----------

def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []
    catalog = json.loads(CATALOG_JSON.read_text(encoding="utf-8"))
    assets = catalog.get("assets", [])
    library = catalog.get("library", [])

    rows = []  # per-GLB audit rows for the report
    glb_total_bytes = 0
    glb_total_tris = 0
    procedural = []

    all_ids: list[str] = []
    for group_name, group in (("assets", assets), ("library", library)):
        for entry in group:
            all_ids.append(entry.get("assetId", "?"))

    for group_name, group in (("assets", assets), ("library", library)):
      for entry in group:
        eid = entry.get("id") or entry.get("assetId")
        # required metadata
        for field in ("nameFa", "categoryFa"):
            if not entry.get(field):
                errors.append(f"{eid}: missing {field}")
        lic = entry.get("license") or {}
        if not lic.get("spdx"):
            errors.append(f"{eid}: missing license.spdx")
        if entry.get("format") == "glb" or entry.get("assetPath"):
            rel = entry.get("assetPath")
            fpath = PUBLIC / rel.lstrip("/")
            if not fpath.exists():
                errors.append(f"{eid}: GLB file missing {rel}")
                continue
            try:
                info = parse_glb(fpath)
            except Exception as exc:  # noqa: BLE001 - report any parse failure
                errors.append(f"{eid}: GLB parse error: {exc}")
                continue
            glb_total_bytes += info["bytes"]
            glb_total_tris += info["triangles"]
            if entry.get("fileSizeBytes") != info["bytes"]:
                errors.append(
                    f"{eid}: fileSizeBytes catalog={entry.get('fileSizeBytes')} disk={info['bytes']}"
                )
            if entry.get("triangles") != info["triangles"]:
                errors.append(
                    f"{eid}: triangles catalog={entry.get('triangles')} parsed={info['triangles']}"
                )
            thumb = entry.get("thumbnailPath")
            if thumb and not (PUBLIC / thumb.lstrip("/")).exists():
                errors.append(f"{eid}: thumbnail missing {thumb}")
            size_m = entry.get("sizeMeters") or []
            if group_name == "assets" and (len(size_m) != 3 or any((not isinstance(v, (int, float))) or v <= 0 for v in size_m)):
                errors.append(f"{eid}: sizeMeters invalid {size_m}")
            min_y = info["bbox_min"][1]
            if min_y < -0.01:
                warnings.append(f"{eid}: minY={min_y} (runtime ground-centres the model)")
            rows.append({
                "id": eid,
                "path": rel,
                "bytes": info["bytes"],
                "tris": info["triangles"],
                "bbox": info["bbox_size"],
                "min_y": min_y,
                "materials": ", ".join(info["materials"]) or "—",
                "images": info["images"],
                "license": lic.get("spdx", "?"),
            })
        else:
            procedural.append(entry)

    dup_ids = sorted({x for x in all_ids if all_ids.count(x) > 1})
    if dup_ids:
        errors.append(f"duplicate assetIds: {dup_ids}")

    # materials: texture previews must exist; ids unique per group
    texture_refs: list[str] = []

    def walk_textures(obj):
        if isinstance(obj, dict):
            if isinstance(obj.get("texturePath"), str):
                texture_refs.append(obj["texturePath"])
            for v in obj.values():
                walk_textures(v)
        elif isinstance(obj, list):
            for v in obj:
                walk_textures(v)

    walk_textures(catalog.get("materials", {}))
    for tp in texture_refs:
        if not (PUBLIC / tp.lstrip("/")).exists():
            errors.append(f"material texture missing {tp}")

    material_groups = catalog.get("materials", {})
    group_counts = {}
    for gname, gval in material_groups.items():
        if isinstance(gval, list):
            group_counts[gname] = len(gval)
            gids = [o.get("id") for o in gval if isinstance(o, dict)]
            if len(gids) != len(set(gids)):
                errors.append(f"materials.{gname}: duplicate option ids")

    # contract coverage: every Wall/Floor material id must map to a pattern
    # Task 016 adaptation (S2 integration): the source stack's src/types.ts /
    # src/lib/textures.ts are NOT part of the canonical Roomora tree (their
    # material enums were not adopted — canonical materials live in
    # src/data/materials.ts with procedural canvas patterns). Run this
    # coverage check only when those source files are present; the core
    # JSON-vs-disk validation above always runs.
    if TYPES_TS.exists() and TEXTURES_TS.exists():
        types_text = TYPES_TS.read_text(encoding="utf-8")
        textures_text = TEXTURES_TS.read_text(encoding="utf-8")
        wall_ids = extract_union_ids(types_text, "WallMaterialId")
        floor_ids = extract_union_ids(types_text, "FloorMaterialId")
        wall_pattern_keys = extract_record_keys(textures_text, "WALL_PATTERN")
        floor_pattern_keys = extract_record_keys(textures_text, "FLOOR_PATTERN")
        for wid in wall_ids:
            if wid not in wall_pattern_keys:
                errors.append(f"WALL_PATTERN missing coverage for '{wid}'")
        for fid in floor_ids:
            if fid not in floor_pattern_keys:
                errors.append(f"FLOOR_PATTERN missing coverage for '{fid}'")

    # ---------- report ----------
    lines = []
    lines.append("# ممیزی دارایی‌ها — Task 012 (ASSET-AUDIT-012)")
    lines.append("")
    lines.append("تولیدشده با `scripts/validate-assets.py` از روی `public/catalog/roomora-assets.json` و فایل‌های واقعی دیسک.")
    lines.append("")
    lines.append("## خلاصه")
    lines.append("")
    lines.append(f"- رکوردهای کاتالوگ: **{len(assets)}** | Library: **{len(library)}**")
    lines.append(f"- فایل‌های GLB بررسی‌شده: **{len(rows)}** | مجموع حجم: **{glb_total_bytes:,} B** | مجموع مثلث: **{glb_total_tris:,}**")
    lines.append(f"- آیتم‌های رویه‌ای (Placeholder): **{len(procedural)}** ({', '.join(e.get('id', '?') for e in procedural)})")
    lines.append(f"- ارجاع‌های بافت متریال بررسی‌شده: **{len(texture_refs)}**")
    lines.append(f"- گروه‌های متریال: " + "، ".join(f"{k}={v}" for k, v in sorted(group_counts.items())))
    lines.append(f"- خطا: **{len(errors)}** | هشدار: **{len(warnings)}**")
    lines.append("")
    lines.append("## مدل‌های GLB")
    lines.append("")
    lines.append("| assetId | فایل | حجم (B) | مثلث | ابعاد دنیای واقعی bbox (x×y×z متر) | minY | متریال‌ها | تکسچر embedded | مجوز |")
    lines.append("|---|---|---:|---:|---|---:|---|---:|---|")
    for r in rows:
        bx = "×".join(str(v) for v in r["bbox"])
        lines.append(
            f"| `{r['id']}` | `{r['path']}` | {r['bytes']:,} | {r['tris']} | {bx} | {r['min_y']} | {r['materials']} | {r['images']} | {r['license']} |"
        )
    lines.append("")
    lines.append("## Placeholderهای رویه‌ای")
    lines.append("")
    for e in procedural:
        lines.append(f"- `{e.get('id')}` — {e.get('placeholderReasonFa', 'بدون دلیل ثبت‌شده')}")
    lines.append("")
    lines.append("## هشدارها")
    lines.append("")
    lines.extend(f"- {w}" for w in warnings) if warnings else lines.append("- موردی نیست.")
    lines.append("")
    lines.append("## خطاها")
    lines.append("")
    lines.extend(f"- {x}" for x in errors) if errors else lines.append("- موردی نیست. ✅")
    lines.append("")
    REPORT_MD.write_text("\n".join(lines), encoding="utf-8")

    print(f"GLB files checked: {len(rows)}  total={glb_total_bytes:,}B tris={glb_total_tris:,}")
    print(f"procedural placeholders: {len(procedural)}  material texture refs: {len(texture_refs)}")
    print(f"errors: {len(errors)}  warnings: {len(warnings)}")
    for w in warnings:
        print(f"  WARN {w}")
    for e in errors:
        print(f"  ERROR {e}")
    print(f"report -> {REPORT_MD.relative_to(ROOT)}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
