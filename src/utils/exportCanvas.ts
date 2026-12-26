import type {
  BathroomConfig,
  CurtainConfig,
  EditorMode,
  LightingConfig,
  MaterialConfig,
  PlacedFurnitureItem,
  RoomDimensions,
} from '../contracts';
import {
  BATHROOM_FIXTURES,
  BATHROOM_FLOOR_TILES,
  BATHROOM_VANITY_FINISHES,
  BATHROOM_WALL_TILES,
  CURTAIN_COLORS,
  CURTAIN_STYLES,
  FLOOR_MATERIALS,
  LIGHTING_PRESETS,
  WALL_COLORS,
  WALL_FINISHES,
  getCatalogItem,
} from '../data';
import { formatArea, formatMeters, toPersianDigits } from './format';

export interface ExportSheetInput {
  projectName: string;
  editorMode: EditorMode;
  dimensions: RoomDimensions;
  materials: MaterialConfig;
  curtain: CurtainConfig;
  lighting: LightingConfig;
  furniture: PlacedFurnitureItem[];
  bathroom: BathroomConfig;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates a high-resolution Persian architectural design sheet (PNG data URL)
 * directly from the current Zustand state. Used when no 3D WebGL export handler
 * is mounted in ViewportHost.
 */
export async function renderDesignSheetPng(input: ExportSheetInput): Promise<string> {
  const width = 1600;
  const height = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('مرورگر امکان ایجاد تصویر خروجی را ندارد.');
  }

  // Background — warm cream canvas
  ctx.fillStyle = '#F8F6F2';
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(30,28,25,0.04)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 0; gy < height; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  const font = '"Vazirmatn", "Segoe UI", Tahoma, sans-serif';

  // Right-side info column (RTL layout)
  const sidebarW = 430;
  const sidebarX = width - sidebarW - 44;
  drawRoundedRect(ctx, sidebarX, 44, sidebarW, height - 88, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E3DDD2';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brand header
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1B5C63';
  ctx.font = `700 28px ${font}`;
  ctx.fillText('رومورا', sidebarX + sidebarW - 34, 102);

  ctx.fillStyle = '#847D73';
  ctx.font = `500 15px ${font}`;
  ctx.fillText('برگه خلاصه طراحی داخلی (نمای شماتیک)', sidebarX + sidebarW - 34, 132);

  // Divider
  ctx.strokeStyle = '#EBE6DD';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sidebarX + 34, 158);
  ctx.lineTo(sidebarX + sidebarW - 34, 158);
  ctx.stroke();

  // Project Title
  ctx.fillStyle = '#1E1C19';
  ctx.font = `700 24px ${font}`;
  ctx.fillText(input.projectName, sidebarX + sidebarW - 34, 204);

  ctx.fillStyle = '#5A554D';
  ctx.font = `400 15px ${font}`;
  ctx.fillText(
    input.editorMode === 'bathroom' ? 'بخش فعال: طراحی حمام و سرویس' : 'بخش فعال: چیدمان اتاق',
    sidebarX + sidebarW - 34,
    236
  );

  // Stats cards
  const metrics = [
    {
      label: 'ابعاد فضا',
      value: `${toPersianDigits(input.dimensions.width)} × ${toPersianDigits(input.dimensions.length)} متر`,
    },
    { label: 'ارتفاع سقف', value: formatMeters(input.dimensions.height) },
    { label: 'مساحت کل', value: formatArea(input.dimensions.width, input.dimensions.length) },
    {
      label: input.editorMode === 'bathroom' ? 'نوع دوش' : 'تعداد مبلمان',
      value:
        input.editorMode === 'bathroom'
          ? input.bathroom.showerType === 'walk_in_glass'
            ? 'دوش واک‌این'
            : input.bathroom.showerType === 'framed_cabin'
            ? 'کابین قاب‌دار'
            : 'وان و دوش'
          : `${toPersianDigits(input.furniture.length)} عدد`,
    },
  ];

  let cursorY = 272;
  metrics.forEach((m) => {
    drawRoundedRect(ctx, sidebarX + 34, cursorY, sidebarW - 68, 46, 12);
    ctx.fillStyle = '#F2EFE9';
    ctx.fill();
    ctx.fillStyle = '#847D73';
    ctx.font = `500 14px ${font}`;
    ctx.textAlign = 'right';
    ctx.fillText(m.label, sidebarX + sidebarW - 50, cursorY + 28);
    ctx.fillStyle = '#1E1C19';
    ctx.font = `700 15px ${font}`;
    ctx.textAlign = 'left';
    ctx.fillText(m.value, sidebarX + 50, cursorY + 28);
    cursorY += 58;
  });

  // Swatch summary
  cursorY += 16;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E1C19';
  ctx.font = `700 17px ${font}`;
  ctx.fillText(
    input.editorMode === 'bathroom' ? 'متریال‌های حمام و سرویس' : 'متریال‌ها، پرده و نورپردازی',
    sidebarX + sidebarW - 34,
    cursorY
  );
  cursorY += 22;

  const wallColor = WALL_COLORS.find((c) => c.id === input.materials.wallColorId);
  const wallFinish = WALL_FINISHES.find((f) => f.id === input.materials.wallFinishId);
  const floorMat = FLOOR_MATERIALS.find((f) => f.id === input.materials.floorMaterialId);
  const curtainColor =
    CURTAIN_COLORS.find((c) => c.id === input.curtain.colorId) ??
    CURTAIN_COLORS.find((c) => c.id === input.materials.curtainColorId);
  const curtainStyle = CURTAIN_STYLES.find((s) => s.id === input.curtain.style);
  const lightPreset = LIGHTING_PRESETS.find((l) => l.id === input.lighting.presetId);

  const swatches =
    input.editorMode === 'bathroom'
      ? [
          {
            label: 'کاشی دیوار',
            value: BATHROOM_WALL_TILES.find((x) => x.id === input.bathroom.wallTileId)?.name ?? '-',
            hex: BATHROOM_WALL_TILES.find((x) => x.id === input.bathroom.wallTileId)?.color ?? '#ddd',
          },
          {
            label: 'کف حمام',
            value: BATHROOM_FLOOR_TILES.find((x) => x.id === input.bathroom.floorTileId)?.name ?? '-',
            hex: BATHROOM_FLOOR_TILES.find((x) => x.id === input.bathroom.floorTileId)?.color ?? '#ccc',
          },
          {
            label: 'کابینت روشویی',
            value: BATHROOM_VANITY_FINISHES.find((x) => x.id === input.bathroom.vanityFinishId)?.name ?? '-',
            hex: BATHROOM_VANITY_FINISHES.find((x) => x.id === input.bathroom.vanityFinishId)?.color ?? '#b89464',
          },
          {
            label: 'شیرآلات',
            value: BATHROOM_FIXTURES.find((x) => x.id === input.bathroom.fixtureFinish)?.name ?? '-',
            hex: BATHROOM_FIXTURES.find((x) => x.id === input.bathroom.fixtureFinish)?.color ?? '#B89456',
          },
          {
            label: 'امکانات ویژه',
            value: `${input.bathroom.ledMirror ? 'آینه LED' : 'آینه ساده'}${input.bathroom.heatedFloor ? ' · گرمایش کف' : ''}`,
            hex: input.bathroom.heatedFloor ? '#D6895E' : '#DCE9EE',
          },
        ]
      : [
          { label: 'رنگ دیوار', value: wallColor?.name ?? '-', hex: wallColor?.hex ?? '#F3EFE8' },
          { label: 'بافت دیوار', value: wallFinish?.name ?? '-', hex: '#EBE6DD' },
          { label: 'کف‌پوش', value: floorMat?.name ?? '-', hex: floorMat?.color ?? '#C8A57D' },
          {
            label: 'پرده',
            value: input.curtain.enabled
              ? `${curtainColor?.name ?? '-'} · ${curtainStyle?.name ?? ''} (${toPersianDigits(input.curtain.openPercent)}٪ باز)`
              : 'غیرفعال',
            hex: input.curtain.enabled ? (curtainColor?.hex ?? '#F4EFE6') : '#E3DDD2',
          },
          {
            label: 'نورپردازی',
            value: `${lightPreset?.name ?? '-'} (${toPersianDigits(Math.round(input.lighting.intensity * 100))}٪)`,
            hex: lightPreset?.ambientHex ?? '#FFFFFF',
          },
        ];

  swatches.forEach((s) => {
    drawRoundedRect(ctx, sidebarX + sidebarW - 64, cursorY, 28, 28, 8);
    ctx.fillStyle = s.hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,28,25,0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.fillStyle = '#847D73';
    ctx.font = `400 13px ${font}`;
    ctx.fillText(s.label, sidebarX + sidebarW - 76, cursorY + 12);

    ctx.fillStyle = '#1E1C19';
    ctx.font = `600 13.5px ${font}`;
    ctx.fillText(s.value, sidebarX + sidebarW - 76, cursorY + 28);
    cursorY += 48;
  });

  // Footer note
  ctx.fillStyle = '#847D73';
  ctx.font = `400 13px ${font}`;
  ctx.textAlign = 'right';
  ctx.fillText('خروجی شماتیک · آماده جایگزینی با رندر سه‌بعدی RoomScene', sidebarX + sidebarW - 34, height - 80);

  // Left main blueprint area
  const stageX = 44;
  const stageY = 44;
  const stageW = sidebarX - 72;
  const stageH = height - 88;
  drawRoundedRect(ctx, stageX, stageY, stageW, stageH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E3DDD2';
  ctx.lineWidth = 2;
  ctx.stroke();

  const pad = 110;
  const maxRoomW = stageW - pad * 2;
  const maxRoomH = stageH - pad * 2;
  const scale = Math.min(maxRoomW / input.dimensions.width, maxRoomH / input.dimensions.length);
  const drawW = input.dimensions.width * scale;
  const drawH = input.dimensions.length * scale;
  const roomX = stageX + (stageW - drawW) / 2;
  const roomY = stageY + (stageH - drawH) / 2;

  const activeFloorHex =
    input.editorMode === 'bathroom'
      ? BATHROOM_FLOOR_TILES.find((f) => f.id === input.bathroom.floorTileId)?.color ?? '#CBBCA6'
      : floorMat?.color ?? '#C8A57D';
  const activeWallHex =
    input.editorMode === 'bathroom'
      ? BATHROOM_WALL_TILES.find((w) => w.id === input.bathroom.wallTileId)?.color ?? '#E3D7C3'
      : wallColor?.hex ?? '#F3EFE8';

  ctx.save();
  ctx.shadowColor = 'rgba(30,28,25,0.12)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = activeFloorHex;
  ctx.fillRect(roomX, roomY, drawW, drawH);
  ctx.restore();

  // Floor lines
  ctx.strokeStyle = 'rgba(30,28,25,0.09)';
  ctx.lineWidth = 1;
  const step = Math.max(22, scale * 0.6);
  for (let fx = roomX + step; fx < roomX + drawW; fx += step) {
    ctx.beginPath();
    ctx.moveTo(fx, roomY);
    ctx.lineTo(fx, roomY + drawH);
    ctx.stroke();
  }
  for (let fy = roomY + step; fy < roomY + drawH; fy += step) {
    ctx.beginPath();
    ctx.moveTo(roomX, fy);
    ctx.lineTo(roomX + drawW, fy);
    ctx.stroke();
  }

  // Lighting tint
  if (lightPreset) {
    ctx.fillStyle = lightPreset.tintOverlay;
    ctx.fillRect(roomX, roomY, drawW, drawH);
  }

  // Walls
  ctx.strokeStyle = activeWallHex;
  ctx.lineWidth = 22;
  ctx.strokeRect(roomX - 11, roomY - 11, drawW + 22, drawH + 22);
  ctx.strokeStyle = '#3B362F';
  ctx.lineWidth = 2;
  ctx.strokeRect(roomX - 22, roomY - 22, drawW + 44, drawH + 44);
  ctx.strokeRect(roomX, roomY, drawW, drawH);

  // Door symbol on south wall
  const doorW = Math.min(82, drawW * 0.22);
  const doorX = roomX + drawW - doorW - 34;
  const doorY = roomY + drawH;
  ctx.fillStyle = '#F8F6F2';
  ctx.fillRect(doorX, doorY - 2, doorW, 24);
  ctx.strokeStyle = '#5A554D';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(doorX, doorY);
  ctx.lineTo(doorX, doorY - doorW * 0.85);
  ctx.stroke();
  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(doorX, doorY, doorW * 0.85, -Math.PI / 2, 0, false);
  ctx.stroke();
  ctx.restore();

  // Room or Bathroom detailed schematic
  if (input.editorMode === 'bathroom') {
    const vanityColor =
      BATHROOM_VANITY_FINISHES.find((v) => v.id === input.bathroom.vanityFinishId)?.color ?? '#C59E72';
    const fixtureColor =
      BATHROOM_FIXTURES.find((f) => f.id === input.bathroom.fixtureFinish)?.color ?? '#B89456';

    // Shower area (top-left)
    const sw = drawW * 0.36;
    const sh = drawH * 0.44;
    drawRoundedRect(
      ctx,
      roomX + 18,
      roomY + 18,
      sw,
      sh,
      input.bathroom.showerType === 'bathtub_combo' ? 32 : 10
    );
    ctx.fillStyle =
      input.bathroom.showerType === 'bathtub_combo'
        ? '#F7F5F2'
        : 'rgba(218, 236, 240, 0.58)';
    ctx.fill();
    ctx.strokeStyle = fixtureColor;
    ctx.lineWidth = input.bathroom.showerType === 'framed_cabin' ? 5 : 3;
    ctx.stroke();

    // Shower head
    drawRoundedRect(
      ctx,
      roomX + 34,
      roomY + 34,
      34,
      34,
      input.bathroom.showerType === 'bathtub_combo' ? 17 : 8
    );
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = fixtureColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Drain circle
    ctx.beginPath();
    ctx.arc(roomX + 18 + sw / 2, roomY + 18 + sh / 2, 9, 0, Math.PI * 2);
    ctx.strokeStyle = fixtureColor;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = '#3C3731';
    ctx.font = `600 14px ${font}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      input.bathroom.showerType === 'walk_in_glass'
        ? 'دوش شیشه‌ای واک‌این'
        : input.bathroom.showerType === 'framed_cabin'
        ? 'کابین دوش قاب‌دار'
        : 'وان و دوش ترکیبی',
      roomX + 18 + sw / 2,
      roomY + 18 + sh - 20
    );

    // Vanity + LED Mirror + Ceramic Sink + Faucet (top-right)
    const vw = drawW * 0.4;
    const vh = Math.min(92, drawH * 0.22);
    const vx = roomX + drawW - vw - 18;
    const vy = roomY + 20;

    if (input.bathroom.ledMirror) {
      drawRoundedRect(
        ctx,
        vx + vw * 0.14,
        roomY - 14,
        vw * 0.72,
        18,
        input.bathroom.mirrorShape === 'rectangular' ? 3 : 9
      );
      ctx.fillStyle = '#FFF6DA';
      ctx.fill();
    }

    drawRoundedRect(ctx, vx, vy, vw, vh, 10);
    ctx.fillStyle = vanityColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,28,25,0.32)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Sink oval
    ctx.beginPath();
    ctx.ellipse(
      vx + vw / 2,
      vy + vh / 2 + 3,
      Math.min(44, vw * 0.22),
      Math.min(24, vh * 0.32),
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#CFCAC2';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Faucet dot
    ctx.beginPath();
    ctx.arc(vx + vw / 2, vy + 18, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = fixtureColor;
    ctx.fill();

    ctx.fillStyle = '#3C3731';
    ctx.font = `600 13.5px ${font}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      `روشویی · آینه ${
        input.bathroom.mirrorShape === 'arch'
          ? 'قوسی'
          : input.bathroom.mirrorShape === 'round'
          ? 'گرد'
          : 'مستطیل'
      }`,
      vx + vw / 2,
      vy + vh + 24
    );

    // Wall-hung WC (bottom-left)
    drawRoundedRect(ctx, roomX + 26, roomY + drawH - 110, 66, 86, 28);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#B8B2A8';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = '#3C3731';
    ctx.font = `600 13px ${font}`;
    ctx.textAlign = 'center';
    ctx.fillText('سرویس وال‌هنگ', roomX + 59, roomY + drawH - 122);

    // Heated floor coils
    if (input.bathroom.heatedFloor) {
      ctx.save();
      ctx.strokeStyle = 'rgba(181, 109, 69, 0.55)';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(roomX + drawW * 0.44, roomY + drawH * 0.58);
      ctx.quadraticCurveTo(
        roomX + drawW * 0.55,
        roomY + drawH * 0.48,
        roomX + drawW * 0.66,
        roomY + drawH * 0.58
      );
      ctx.quadraticCurveTo(
        roomX + drawW * 0.76,
        roomY + drawH * 0.68,
        roomX + drawW * 0.86,
        roomY + drawH * 0.58
      );
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#9E562E';
      ctx.font = `600 13px ${font}`;
      ctx.textAlign = 'center';
      ctx.fillText('گرمایش از کف فعال', roomX + drawW * 0.65, roomY + drawH * 0.68);
    }
  } else {
    // North Window + dynamic curtains synced with CurtainConfig
    const winW = Math.min(drawW * 0.54, 420);
    const winX = roomX + (drawW - winW) / 2;
    const openRatio = input.curtain.enabled ? input.curtain.openPercent / 100 : 1;
    const drapeW = Math.max(
      14,
      ((1 - openRatio) * winW) / 2 + (input.curtain.style === 'roman_blind' ? 0 : 14)
    );
    const lightConeFactor = input.curtain.enabled ? 0.25 + openRatio * 0.75 : 1;

    ctx.fillStyle = '#D7E8F0';
    ctx.fillRect(winX, roomY - 19, winW, 15);
    ctx.strokeStyle = '#3C6B75';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(winX, roomY - 19, winW, 15);

    if (lightPreset?.id !== 'cozy_night' && lightConeFactor > 0.1) {
      ctx.save();
      ctx.fillStyle = '#FFF9EB';
      ctx.globalAlpha = (lightPreset?.id === 'golden_hour' ? 0.28 : 0.18) * lightConeFactor;
      ctx.beginPath();
      ctx.moveTo(winX, roomY);
      ctx.lineTo(winX + winW, roomY);
      ctx.lineTo(winX + winW + 40, roomY + Math.min(160, drawH * 0.38));
      ctx.lineTo(winX - 40, roomY + Math.min(160, drawH * 0.38));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (input.curtain.enabled) {
      const cHex = curtainColor?.hex ?? '#F4EFE6';
      if (input.curtain.style === 'roman_blind') {
        drawRoundedRect(ctx, winX, roomY + 2, winW, Math.max(6, (1 - openRatio) * 24 + 4), 4);
        ctx.fillStyle = cHex;
        ctx.fill();
        ctx.strokeStyle = 'rgba(30,28,25,0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        if (input.curtain.style === 'double_layer') {
          ctx.fillStyle = 'rgba(250, 247, 242, 0.78)';
          ctx.fillRect(winX, roomY + 2, winW, 8);
        }
        const drapeH = input.curtain.lengthStyle === 'floor' ? 20 : 13;
        ctx.save();
        ctx.globalAlpha = input.curtain.style === 'sheer_linen' ? 0.65 : 0.96;
        drawRoundedRect(ctx, winX - 4, roomY + 2, drapeW, drapeH, 5);
        ctx.fillStyle = cHex;
        ctx.fill();
        ctx.strokeStyle = 'rgba(30,28,25,0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();

        drawRoundedRect(ctx, winX + winW - drapeW + 4, roomY + 2, drapeW, drapeH, 5);
        ctx.fillStyle = cHex;
        ctx.fill();
        ctx.strokeStyle = 'rgba(30,28,25,0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Order rugs first
    const orderedFurniture = [...input.furniture].sort((a, b) => {
      const aRug = getCatalogItem(a.catalogId)?.shapeHint === 'rug' ? 0 : 1;
      const bRug = getCatalogItem(b.catalogId)?.shapeHint === 'rug' ? 0 : 1;
      return aRug - bRug;
    });

    orderedFurniture.forEach((item) => {
      const cat = getCatalogItem(item.catalogId);
      const itemScale = item.scale ?? 1;
      const iw = (cat?.width ?? 0.8) * itemScale * scale;
      const id = (cat?.depth ?? 0.8) * itemScale * scale;
      const cx = roomX + drawW / 2 + item.x * scale;
      const cy = roomY + drawH / 2 + item.z * scale;
      const isRug = cat?.shapeHint === 'rug';
      const isRound =
        cat?.shapeHint === 'table-round' ||
        cat?.shapeHint === 'plant' ||
        cat?.shapeHint === 'lamp';

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((item.rotation * Math.PI) / 180);
      drawRoundedRect(
        ctx,
        -iw / 2,
        -id / 2,
        iw,
        id,
        isRound ? Math.min(iw, id) / 2 : isRug ? 4 : 9
      );
      ctx.fillStyle = item.color;
      ctx.globalAlpha = isRug ? 0.58 : 0.95;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(30,28,25,0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (isRug) {
        ctx.strokeStyle = 'rgba(244, 239, 230, 0.72)';
        ctx.lineWidth = 2;
        ctx.strokeRect(-iw / 2 + 10, -id / 2 + 10, Math.max(8, iw - 20), Math.max(8, id - 20));
      }

      if (!isRug) {
        ctx.fillStyle = '#1E1C19';
        ctx.font = `600 12.5px ${font}`;
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(255,255,255,0.82)';
        ctx.lineWidth = 3;
        ctx.strokeText(item.label, 0, 4);
        ctx.fillText(item.label, 0, 4);
      }
      ctx.restore();
    });
  }

  // Dimension callouts
  ctx.fillStyle = '#1E1C19';
  ctx.font = `700 16px ${font}`;
  ctx.textAlign = 'center';
  ctx.fillText(`عرض: ${formatMeters(input.dimensions.width)}`, roomX + drawW / 2, roomY - 40);

  ctx.save();
  ctx.translate(roomX - 48, roomY + drawH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(`طول: ${formatMeters(input.dimensions.length)}`, 0, 0);
  ctx.restore();

  return canvas.toDataURL('image/png');
}
