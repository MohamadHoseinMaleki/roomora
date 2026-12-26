#!/usr/bin/env node
/**
 * خروجی JSON کاتالوگ دارایی رومورا — Task 004/008/012
 *
 * منبع حقیقت: src/data/assetCatalog.ts و src/data/materials.ts
 * خروجی: public/catalog/roomora-assets.json (قرارداد مصرف Agent 02 و UI)
 *
 * اجرا:  node scripts/export-asset-catalog.mjs
 * اسکریپت اندازه واقعی فایل‌های GLB روی دیسک را با fileSizeBytes کاتالوگ
 * مقایسه می‌کند و در صورت مغایرت با خطا متوقف می‌شود.
 */
import { readFileSync, writeFileSync, existsSync, statSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = mkdtempSync(join(tmpdir(), 'roomora-catalog-'));

async function loadTsModule(relativePath) {
  const source = readFileSync(join(root, relativePath), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    fileName: relativePath,
  });
  const outPath = join(tmp, `${relativePath.replaceAll('/', '_')}.mjs`);
  writeFileSync(outPath, outputText);
  return import(pathToFileURL(outPath).href);
}

const assetMod = await loadTsModule('src/data/assetCatalog.ts');
const matMod = await loadTsModule('src/data/materials.ts');

function verifyFileSizes(entries, pathKey = 'assetPath') {
  for (const entry of entries) {
    const assetPath = entry[pathKey];
    if (!assetPath) continue;
    const abs = join(root, 'public', assetPath);
    if (!existsSync(abs)) throw new Error(`فایل دارایی یافت نشد: ${assetPath}`);
    const actual = statSync(abs).size;
    if (entry.fileSizeBytes != null && actual !== entry.fileSizeBytes) {
      throw new Error(
        `مغایرت اندازه ${assetPath}: کاتالوگ ${entry.fileSizeBytes} ولی دیسک ${actual}`,
      );
    }
  }
}

verifyFileSizes(assetMod.ASSET_CATALOG);
verifyFileSizes(assetMod.ASSET_LIBRARY);

const catalog = {
  schemaVersion: 1,
  titleFa: 'کاتالوگ دارایی و متریال رومورا',
  task: 'Task 012 — Agent 04 (Yousef), catalog originally Task 004',
  generatedFrom: ['src/data/assetCatalog.ts', 'src/data/materials.ts'],
  materials: {
    wall: matMod.WALL_MATERIAL_OPTIONS,
    wallStructures: matMod.WALL_STRUCTURE_OPTIONS,
    wallpaper: matMod.WALLPAPER_OPTIONS,
    flooring: matMod.FLOORING_OPTIONS,
    curtains: matMod.CURTAIN_OPTIONS,
    lighting: matMod.LIGHTING_MATERIAL_OPTIONS,
    bathroom: {
      floorTiles: matMod.BATHROOM_FLOOR_TILES,
      wallTiles: matMod.BATHROOM_WALL_TILES,
      fixtureFinishes: matMod.BATHROOM_FIXTURE_FINISHES,
      lighting: matMod.BATHROOM_LIGHTING_OPTIONS,
    },
  },
  assets: assetMod.ASSET_CATALOG,
  library: assetMod.ASSET_LIBRARY,
};

const outPath = join(root, 'public/catalog/roomora-assets.json');
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`OK -> ${outPath}`);
console.log(
  `assets=${catalog.assets.length} library=${catalog.library.length} ` +
    `wall=${catalog.materials.wall.length} flooring=${catalog.materials.flooring.length} ` +
    `curtains=${catalog.materials.curtains.length} lighting=${catalog.materials.lighting.length}`,
);
