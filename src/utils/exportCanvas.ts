import type {
  BathroomConfig,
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

  // Background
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

  // Brand badge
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
    { label: 'ابعاد فضا', value: `${toPersianDigits(input.dimensions.width)} × ${toPersianDigits(input.dimensions.length)} متر` },
    { label: 'ارتفاع سقف', value: formatMeters(input.dimensions.height) },
    { label: 'مساحت کل', value: formatArea(input.dimensions.width, input.dimensions.length) },
    { label: 'تعداد مبلمان', value: `${toPersianDigits(input.furniture.length)} عدد` },
  ];

  let cursorY = 272;
  ctx.font = `600 14px ${font}`;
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
  cursorY += 18;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E1C19';
  ctx.font = `700 17px ${font}`;
  ctx.fillText(
    input.editorMode === 'bathroom' ? 'متریال‌های حمام و سرویس' : 'متریال‌ها و نورپردازی',
    sidebarX + sidebarW - 34,
    cursorY
  );
  cursorY += 24;

  const wallColor = WALL_COLORS.find((c) => c.id === input.materials.wallColorId);
  const wallFinish = WALL_FINISHES.find((f) => f.id === input.materials.wallFinishId);
  const floorMat = FLOOR_MATERIALS.find((f) => f.id === input.materials.floorMaterialId);
  const curtain = CURTAIN_COLORS.find((c) => c.id === input.materials.curtainColorId);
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
        ]
      : [
          { label: 'رنگ دیوار', value: wallColor?.name ?? '-', hex: wallColor?.hex ?? '#F3EFE8' },
          { label: 'بافت دیوار', value: wallFinish?.name ?? '-', hex: '#EBE6DD' },
          { label: 'کف‌پوش', value: floorMat?.name ?? '-', hex: floorMat?.color ?? '#C8A57D' },
          { label: 'پرده', value: curtain?.name ?? '-', hex: curtain?.hex ?? '#F4EFE6' },
          { label: 'نورپردازی', value: lightPreset?.name ?? '-', hex: lightPreset?.ambientHex ?? '#FFFFFF' },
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
    ctx.font = `600 14px ${font}`;
    ctx.fillText(s.value, sidebarX + sidebarW - 76, cursorY + 28);
    cursorY += 44;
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

  // Floor fill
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

  // Furniture or bathroom elements
  if (input.editorMode === 'bathroom') {
    const vanityColor =
      BATHROOM_VANITY_FINISHES.find((v) => v.id === input.bathroom.vanityFinishId)?.color ?? '#C59E72';
    const fixtureColor =
      BATHROOM_FIXTURES.find((f) => f.id === input.bathroom.fixtureFinish)?.color ?? '#B89456';

    // Shower area
    drawRoundedRect(ctx, roomX + 18, roomY + 18, drawW * 0.36, drawH * 0.42, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();
    ctx.strokeStyle = fixtureColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Vanity
    drawRoundedRect(ctx, roomX + drawW - drawW * 0.38 - 18, roomY + 20, drawW * 0.38, drawH * 0.16, 6);
    ctx.fillStyle = vanityColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,28,25,0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    // Curtain on top wall
    const winW = drawW * 0.56;
    const winX = roomX + (drawW - winW) / 2;
    ctx.fillStyle = '#D7E8F0';
    ctx.fillRect(winX, roomY - 18, winW, 14);
    ctx.fillStyle = curtain?.hex ?? '#F4EFE6';
    ctx.fillRect(winX - 2, roomY + 2, winW * 0.16, 16);
    ctx.fillRect(winX + winW - winW * 0.16 + 2, roomY + 2, winW * 0.16, 16);

    input.furniture.forEach((item) => {
      const cat = getCatalogItem(item.catalogId);
      const iw = (cat?.width ?? 0.8) * scale;
      const id = (cat?.depth ?? 0.8) * scale;
      const cx = roomX + drawW / 2 + item.x * scale;
      const cy = roomY + drawH / 2 + item.z * scale;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((item.rotation * Math.PI) / 180);
      drawRoundedRect(ctx, -iw / 2, -id / 2, iw, id, cat?.shapeHint === 'table-round' ? Math.min(iw, id) / 2 : 8);
      ctx.fillStyle = item.color;
      ctx.globalAlpha = cat?.shapeHint === 'rug' ? 0.55 : 0.94;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(30,28,25,0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#1E1C19';
      ctx.font = `600 12px ${font}`;
      ctx.textAlign = 'center';
      ctx.fillText(item.label, 0, 4);
      ctx.restore();
    });
  }

  // Dimension callouts
  ctx.fillStyle = '#5A554D';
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
