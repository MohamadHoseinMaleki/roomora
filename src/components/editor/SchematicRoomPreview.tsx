import { useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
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
} from '../../data';
import { useRoomoraStore } from '../../store';
import { formatMeters, toPersianDigits } from '../../utils/format';

/**
 * Interactive 2D architectural schematic preview synchronized directly with
 * the shared Zustand store.
 *
 * This is intentionally honest and functional (not a fake 3D canvas): every
 * dimension, wall finish, floor pattern, curtain color, lighting preset,
 * bathroom fixture, and furniture drag/select/rotate action updates live.
 * When the real Three.js `RoomScene` component is integrated, `ViewportHost`
 * switches seamlessly to it without changing any store contract.
 */
export function SchematicRoomPreview() {
  const {
    editorMode,
    dimensions,
    materials,
    curtain: curtainConfig,
    lighting,
    furniture,
    selectedFurnitureId,
    selectFurniture,
    moveFurniture,
    captureHistorySnapshot,
    bathroom,
  } = useRoomoraStore();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragMeta = useRef<{
    id: string;
    offsetX: number;
    offsetZ: number;
  } | null>(null);

  // Virtual SVG coordinate space
  const viewW = 920;
  const viewH = 620;
  const padX = 115;
  const padY = 92;
  const scale = Math.min(
    (viewW - padX * 2) / dimensions.width,
    (viewH - padY * 2) / dimensions.length
  );
  const roomW = dimensions.width * scale;
  const roomH = dimensions.length * scale;
  const roomX = (viewW - roomW) / 2;
  const roomY = (viewH - roomH) / 2;
  const wallThickness = 18;

  const wallColor = WALL_COLORS.find((c) => c.id === materials.wallColorId) ?? WALL_COLORS[0];
  const wallFinish = WALL_FINISHES.find((f) => f.id === materials.wallFinishId) ?? WALL_FINISHES[0];
  const floorMat = FLOOR_MATERIALS.find((f) => f.id === materials.floorMaterialId) ?? FLOOR_MATERIALS[0];
  const curtain = CURTAIN_COLORS.find((c) => c.id === curtainConfig.colorId) ?? CURTAIN_COLORS[0];
  const lightPreset = LIGHTING_PRESETS.find((l) => l.id === lighting.presetId) ?? LIGHTING_PRESETS[0];

  const bathWall = BATHROOM_WALL_TILES.find((t) => t.id === bathroom.wallTileId) ?? BATHROOM_WALL_TILES[0];
  const bathFloor = BATHROOM_FLOOR_TILES.find((t) => t.id === bathroom.floorTileId) ?? BATHROOM_FLOOR_TILES[0];
  const bathVanity =
    BATHROOM_VANITY_FINISHES.find((v) => v.id === bathroom.vanityFinishId) ??
    BATHROOM_VANITY_FINISHES[0];
  const bathFixture =
    BATHROOM_FIXTURES.find((f) => f.id === bathroom.fixtureFinish) ?? BATHROOM_FIXTURES[0];

  const activeFloorPatternId =
    editorMode === 'bathroom' ? 'bath-floor-pattern' : `floor-${floorMat.pattern}`;

  const toRoomMeters = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, z: 0 };
    const rect = svg.getBoundingClientRect();
    const svgX = ((clientX - rect.left) / rect.width) * viewW;
    const svgY = ((clientY - rect.top) / rect.height) * viewH;
    return {
      x: (svgX - (roomX + roomW / 2)) / scale,
      z: (svgY - (roomY + roomH / 2)) / scale,
    };
  };

  const handleItemPointerDown = (
    e: ReactPointerEvent<SVGGElement>,
    instanceId: string,
    itemX: number,
    itemZ: number,
    locked?: boolean
  ) => {
    e.stopPropagation();
    selectFurniture(instanceId);
    if (locked) return;
    const pos = toRoomMeters(e.clientX, e.clientY);
    captureHistorySnapshot();
    setDraggingId(instanceId);
    dragMeta.current = {
      id: instanceId,
      offsetX: pos.x - itemX,
      offsetZ: pos.z - itemZ,
    };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const meta = dragMeta.current;
    if (!meta) return;
    const pos = toRoomMeters(e.clientX, e.clientY);
    moveFurniture(meta.id, pos.x - meta.offsetX, pos.z - meta.offsetZ, false);
  };

  const handlePointerUp = () => {
    setDraggingId(null);
    dragMeta.current = null;
  };

  // Lighting filter derived from intensity + warmth
  const warmthRatio = lighting.warmth / 100;
  const warmthTintAlpha = 0.04 + warmthRatio * 0.14;
  const brightness = Math.min(1.16, Math.max(0.68, 0.55 + lighting.intensity * 0.45));

  // Render rugs first so sofas/tables sit naturally above them
  const orderedFurniture = [...furniture].sort((a, b) => {
    const ca = getCatalogItem(a.catalogId);
    const cb = getCatalogItem(b.catalogId);
    const aRug = ca?.shapeHint === 'rug' ? 0 : 1;
    const bRug = cb?.shapeHint === 'rug' ? 0 : 1;
    return aRug - bRug;
  });

  return (
    <div
      className="relative w-full h-full flex items-center justify-center p-2 sm:p-5 select-none overflow-hidden"
      onClick={() => selectFurniture(null)}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${viewW} ${viewH}`}
        className="w-full h-full max-h-full max-w-full drop-shadow-[0_14px_30px_rgba(30,28,25,0.08)]"
        style={{ touchAction: 'none', filter: `brightness(${brightness})` }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        role="img"
        aria-label="پلان شماتیک تعاملی فضا"
      >
        <defs>
          {/* Floor plank pattern */}
          <pattern id="floor-planks" width="46" height="22" patternUnits="userSpaceOnUse">
            <rect width="46" height="22" fill={floorMat.color} />
            <path d="M0 0 H46 M0 11 H46 M23 0 V11 M0 11 V22" stroke={floorMat.secondaryColor} strokeWidth="1" opacity="0.65" />
          </pattern>

          {/* Floor ceramic tile pattern */}
          <pattern id="floor-tiles" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill={floorMat.color} />
            <path d="M0 0 H40 V40" fill="none" stroke={floorMat.secondaryColor} strokeWidth="1.2" opacity="0.7" />
          </pattern>

          {/* Marble pattern */}
          <pattern id="floor-marble" width="80" height="80" patternUnits="userSpaceOnUse">
            <rect width="80" height="80" fill={floorMat.color} />
            <path d="M0 18 Q28 8 52 28 T80 42 M12 72 Q42 46 80 68" fill="none" stroke={floorMat.secondaryColor} strokeWidth="1.1" opacity="0.55" />
          </pattern>

          {/* Terrazzo speckle pattern */}
          <pattern id="floor-speckle" width="36" height="36" patternUnits="userSpaceOnUse">
            <rect width="36" height="36" fill={floorMat.color} />
            <circle cx="8" cy="10" r="2" fill={floorMat.secondaryColor} opacity="0.7" />
            <circle cx="24" cy="8" r="1.4" fill="#8C8478" opacity="0.5" />
            <circle cx="16" cy="26" r="1.8" fill="#5D8186" opacity="0.45" />
            <circle cx="30" cy="28" r="1.5" fill={floorMat.secondaryColor} opacity="0.65" />
          </pattern>

          {/* Woven carpet pattern */}
          <pattern id="floor-woven" width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill={floorMat.color} />
            <path d="M0 6 H12 M6 0 V12" stroke={floorMat.secondaryColor} strokeWidth="0.8" opacity="0.45" />
          </pattern>

          {/* Smooth concrete */}
          <pattern id="floor-smooth" width="48" height="48" patternUnits="userSpaceOnUse">
            <rect width="48" height="48" fill={floorMat.color} />
            <circle cx="20" cy="24" r="14" fill={floorMat.secondaryColor} opacity="0.08" />
          </pattern>

          {/* Bathroom tile floor */}
          <pattern id="bath-floor-pattern" width="32" height="32" patternUnits="userSpaceOnUse">
            <rect width="32" height="32" fill={bathFloor.color} />
            <path d="M0 0 H32 V32" fill="none" stroke="rgba(30,28,25,0.12)" strokeWidth="1" />
          </pattern>

          {/* Wall finish overlay pattern */}
          <pattern id="wall-finish-lines" width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="10" height="10" fill={editorMode === 'bathroom' ? bathWall.color : wallColor.hex} />
            {editorMode === 'room' && wallFinish.textureStyle === 'vertical-lines' && (
              <path d="M5 0 V10" stroke="rgba(30,28,25,0.16)" strokeWidth="1.2" />
            )}
            {editorMode === 'room' && wallFinish.textureStyle === 'brick' && (
              <path d="M0 5 H10 M5 0 V5 M0 5 V10" stroke="rgba(120,68,42,0.2)" strokeWidth="1" />
            )}
            {editorMode === 'room' && wallFinish.textureStyle === 'linen' && (
              <path d="M0 0 L10 10 M10 0 L0 10" stroke="rgba(30,28,25,0.06)" strokeWidth="0.8" />
            )}
          </pattern>

          <filter id="item-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#1E1C19" floodOpacity="0.16" />
          </filter>
        </defs>

        {/* Room outer wall shadow */}
        <rect
          x={roomX - wallThickness}
          y={roomY - wallThickness}
          width={roomW + wallThickness * 2}
          height={roomH + wallThickness * 2}
          rx={8}
          fill="#1E1C19"
          opacity="0.06"
          transform="translate(0, 10)"
        />

        {/* Room Wall Frame */}
        <rect
          x={roomX - wallThickness}
          y={roomY - wallThickness}
          width={roomW + wallThickness * 2}
          height={roomH + wallThickness * 2}
          rx={4}
          fill="url(#wall-finish-lines)"
          stroke="#463F37"
          strokeWidth="2"
        />

        {/* Floor Interior */}
        <rect
          x={roomX}
          y={roomY}
          width={roomW}
          height={roomH}
          fill={`url(#${activeFloorPatternId})`}
          stroke="#463F37"
          strokeWidth="2"
        />

        {/* Subtle lighting ambience tint overlay */}
        <rect
          x={roomX}
          y={roomY}
          width={roomW}
          height={roomH}
          fill={lightPreset.ambientHex}
          opacity={warmthTintAlpha}
          pointerEvents="none"
        />
        <rect
          x={roomX}
          y={roomY}
          width={roomW}
          height={roomH}
          fill={lightPreset.tintOverlay}
          pointerEvents="none"
        />

        {/* North Wall Window + Curtains (Room mode) */}
        {editorMode === 'room' && (
          <g pointerEvents="none">
            {(() => {
              const winW = Math.min(roomW * 0.54, 340);
              const winX = roomX + (roomW - winW) / 2;
              const openRatio = curtainConfig.enabled ? curtainConfig.openPercent / 100 : 1;
              const drapeW = Math.max(12, ((1 - openRatio) * winW) / 2 + (curtainConfig.style === 'roman_blind' ? 0 : 12));
              const lightConeFactor = curtainConfig.enabled
                ? 0.25 + openRatio * 0.75
                : 1;
              return (
                <>
                  {/* Window glass opening */}
                  <rect
                    x={winX}
                    y={roomY - wallThickness + 2}
                    width={winW}
                    height={wallThickness - 4}
                    fill="#D7EAF1"
                    stroke="#3C6B75"
                    strokeWidth="1.5"
                  />
                  <line
                    x1={winX}
                    y1={roomY - wallThickness / 2}
                    x2={winX + winW}
                    y2={roomY - wallThickness / 2}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  {/* Subtle daylight glow cone reacting to curtain openPercent */}
                  {lightPreset.id !== 'cozy_night' && lightConeFactor > 0.1 && (
                    <polygon
                      points={`${winX},${roomY} ${winX + winW},${roomY} ${winX + winW + 34},${roomY + Math.min(130, roomH * 0.4)} ${winX - 34},${roomY + Math.min(130, roomH * 0.4)}`}
                      fill="#FFF9EB"
                      opacity={(lightPreset.id === 'golden_hour' ? 0.28 : 0.17) * lightConeFactor}
                    />
                  )}
                  {/* Curtains synced with CurtainPanel */}
                  {curtainConfig.enabled && curtainConfig.style === 'roman_blind' && (
                    <rect
                      x={winX}
                      y={roomY + 2}
                      width={winW}
                      height={Math.max(4, (1 - openRatio) * 18 + 3)}
                      rx={3}
                      fill={curtain.hex}
                      stroke="rgba(30,28,25,0.28)"
                      strokeWidth="1"
                    />
                  )}
                  {curtainConfig.enabled && curtainConfig.style !== 'roman_blind' && (
                    <>
                      {/* Inner sheer strip for double layer */}
                      {curtainConfig.style === 'double_layer' && (
                        <rect
                          x={winX}
                          y={roomY + 1}
                          width={winW}
                          height={6}
                          rx={2}
                          fill="#FAF7F2"
                          opacity="0.78"
                        />
                      )}
                      {/* Left curtain fold */}
                      <rect
                        x={winX - 4}
                        y={roomY + 2}
                        width={drapeW}
                        height={curtainConfig.lengthStyle === 'floor' ? 16 : 11}
                        rx={5}
                        fill={curtain.hex}
                        opacity={curtainConfig.style === 'sheer_linen' ? 0.65 : 0.96}
                        stroke="rgba(30,28,25,0.28)"
                        strokeWidth="1"
                      />
                      {/* Right curtain fold */}
                      <rect
                        x={winX + winW - drapeW + 4}
                        y={roomY + 2}
                        width={drapeW}
                        height={curtainConfig.lengthStyle === 'floor' ? 16 : 11}
                        rx={5}
                        fill={curtain.hex}
                        opacity={curtainConfig.style === 'sheer_linen' ? 0.65 : 0.96}
                        stroke="rgba(30,28,25,0.28)"
                        strokeWidth="1"
                      />
                    </>
                  )}
                </>
              );
            })()}
          </g>
        )}

        {/* Door opening symbol on south wall */}
        <g pointerEvents="none">
          {(() => {
            const doorW = Math.min(72, roomW * 0.24);
            const doorX = roomX + roomW - doorW - 28;
            const doorY = roomY + roomH;
            return (
              <>
                <rect x={doorX} y={doorY - 1} width={doorW} height={wallThickness + 2} fill="#F3F0EA" />
                <line x1={doorX} y1={doorY} x2={doorX} y2={doorY - doorW * 0.85} stroke="#5A554D" strokeWidth="2.5" />
                <path
                  d={`M ${doorX} ${doorY - doorW * 0.85} A ${doorW * 0.85} ${doorW * 0.85} 0 0 1 ${doorX + doorW * 0.85} ${doorY}`}
                  fill="none"
                  stroke="#5A554D"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
              </>
            );
          })()}
        </g>

        {/* Dedicated Bathroom Schematic Mode */}
        {editorMode === 'bathroom' && (
          <g>
            {/* Shower zone (top-left) */}
            {(() => {
              const sw = roomW * 0.36;
              const sh = roomH * 0.44;
              return (
                <g>
                  <rect
                    x={roomX + 12}
                    y={roomY + 12}
                    width={sw}
                    height={sh}
                    rx={bathroom.showerType === 'bathtub_combo' ? 28 : 8}
                    fill={
                      bathroom.showerType === 'bathtub_combo'
                        ? '#F7F5F2'
                        : 'rgba(218, 236, 240, 0.55)'
                    }
                    stroke={bathFixture.color}
                    strokeWidth={bathroom.showerType === 'framed_cabin' ? 4 : 2.5}
                  />
                  {/* Drain */}
                  <circle
                    cx={roomX + 12 + sw / 2}
                    cy={roomY + 12 + sh / 2}
                    r={7}
                    fill="none"
                    stroke={bathFixture.color}
                    strokeWidth="2"
                  />
                  {/* Rain shower head */}
                  <rect
                    x={roomX + 26}
                    y={roomY + 26}
                    width={28}
                    height={28}
                    rx={bathroom.showerType === 'bathtub_combo' ? 14 : 6}
                    fill="#FFFFFF"
                    stroke={bathFixture.color}
                    strokeWidth="2"
                  />
                  <text
                    x={roomX + 12 + sw / 2}
                    y={roomY + 12 + sh - 16}
                    textAnchor="middle"
                    fill="#3C3731"
                    fontSize="12"
                    fontWeight="600"
                  >
                    {bathroom.showerType === 'walk_in_glass'
                      ? 'دوش شیشه‌ای واک‌این'
                      : bathroom.showerType === 'framed_cabin'
                      ? 'کابین دوش قاب‌دار'
                      : 'وان و دوش ترکیبی'}
                  </text>
                </g>
              );
            })()}

            {/* Vanity + Basin + Mirror (top-right) */}
            {(() => {
              const vw = roomW * 0.4;
              const vh = Math.min(72, roomH * 0.22);
              const vx = roomX + roomW - vw - 14;
              const vy = roomY + 14;
              return (
                <g>
                  {/* LED Mirror glow on wall */}
                  {bathroom.ledMirror && (
                    <rect
                      x={vx + vw * 0.14}
                      y={roomY - 12}
                      width={vw * 0.72}
                      height={16}
                      rx={bathroom.mirrorShape === 'rectangular' ? 2 : 8}
                      fill="#FFF6DA"
                      opacity="0.9"
                    />
                  )}
                  <rect
                    x={vx}
                    y={vy}
                    width={vw}
                    height={vh}
                    rx={8}
                    fill={bathVanity.color}
                    stroke="rgba(30,28,25,0.35)"
                    strokeWidth="1.5"
                    filter="url(#item-shadow)"
                  />
                  {/* Ceramic sink bowl */}
                  <ellipse
                    cx={vx + vw / 2}
                    cy={vy + vh / 2 + 2}
                    rx={Math.min(34, vw * 0.22)}
                    ry={Math.min(19, vh * 0.32)}
                    fill="#FFFFFF"
                    stroke="#CFCAC2"
                    strokeWidth="1.5"
                  />
                  {/* Faucet */}
                  <circle cx={vx + vw / 2} cy={vy + 14} r={4.5} fill={bathFixture.color} />
                  <text
                    x={vx + vw / 2}
                    y={vy + vh + 18}
                    textAnchor="middle"
                    fill="#3C3731"
                    fontSize="11.5"
                    fontWeight="600"
                  >
                    روشویی · آینه{' '}
                    {bathroom.mirrorShape === 'arch'
                      ? 'قوسی'
                      : bathroom.mirrorShape === 'round'
                      ? 'گرد'
                      : 'مستطیل'}
                  </text>
                </g>
              );
            })()}

            {/* Wall-hung WC (bottom-left) */}
            <g>
              <rect
                x={roomX + 18}
                y={roomY + roomH - 86}
                width={52}
                height={68}
                rx={22}
                fill="#FFFFFF"
                stroke="#B8B2A8"
                strokeWidth="2"
                filter="url(#item-shadow)"
              />
              <text
                x={roomX + 44}
                y={roomY + roomH - 96}
                textAnchor="middle"
                fill="#3C3731"
                fontSize="11"
                fontWeight="600"
              >
                سرویس وال‌هنگ
              </text>
            </g>

            {/* Heated floor subtle coils indicator */}
            {bathroom.heatedFloor && (
              <g opacity="0.45" pointerEvents="none">
                <path
                  d={`M ${roomX + roomW * 0.45} ${roomY + roomH * 0.56} Q ${roomX + roomW * 0.56} ${roomY + roomH * 0.48} ${roomX + roomW * 0.67} ${roomY + roomH * 0.56} T ${roomX + roomW * 0.85} ${roomY + roomH * 0.56}`}
                  fill="none"
                  stroke="#B56D45"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                />
                <text
                  x={roomX + roomW * 0.65}
                  y={roomY + roomH * 0.64}
                  textAnchor="middle"
                  fill="#9E562E"
                  fontSize="11"
                  fontWeight="600"
                >
                  گرمایش از کف فعال
                </text>
              </g>
            )}
          </g>
        )}

        {/* Placed Furniture Items (Room Mode) */}
        {editorMode === 'room' &&
          orderedFurniture.map((item) => {
            const cat = getCatalogItem(item.catalogId);
            const itemScale = item.scale ?? 1;
            const iw = (cat?.width ?? 0.8) * itemScale * scale;
            const id = (cat?.depth ?? 0.8) * itemScale * scale;
            const cx = roomX + roomW / 2 + item.x * scale;
            const cy = roomY + roomH / 2 + item.z * scale;
            const isSelected = selectedFurnitureId === item.instanceId;
            const isDragging = draggingId === item.instanceId;
            const isRug = cat?.shapeHint === 'rug';
            const isRound = cat?.shapeHint === 'table-round' || cat?.shapeHint === 'plant' || cat?.shapeHint === 'lamp';

            return (
              <g
                key={item.instanceId}
                transform={`translate(${cx}, ${cy}) rotate(${item.rotation})`}
                onPointerDown={(e) =>
                  handleItemPointerDown(e, item.instanceId, item.x, item.z, item.locked)
                }
                onClick={(e) => e.stopPropagation()}
                style={{ cursor: item.locked ? 'not-allowed' : isDragging ? 'grabbing' : 'grab' }}
                filter={!isRug ? 'url(#item-shadow)' : undefined}
              >
                {/* Selection ring */}
                {isSelected && (
                  <rect
                    x={-iw / 2 - 6}
                    y={-id / 2 - 6}
                    width={iw + 12}
                    height={id + 12}
                    rx={isRound ? 999 : 10}
                    fill="rgba(27, 92, 99, 0.08)"
                    stroke="#1B5C63"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                )}

                {/* Shape rendering */}
                {isRound ? (
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={iw / 2}
                    ry={id / 2}
                    fill={item.color}
                    stroke={isSelected ? '#1B5C63' : 'rgba(30,28,25,0.28)'}
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                ) : (
                  <rect
                    x={-iw / 2}
                    y={-id / 2}
                    width={iw}
                    height={id}
                    rx={isRug ? 4 : 8}
                    fill={item.color}
                    opacity={isRug ? 0.62 : 0.96}
                    stroke={isSelected ? '#1B5C63' : 'rgba(30,28,25,0.28)'}
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                )}

                {/* Rug ornate border hint */}
                {isRug && (
                  <rect
                    x={-iw / 2 + 10}
                    y={-id / 2 + 10}
                    width={Math.max(10, iw - 20)}
                    height={Math.max(10, id - 20)}
                    rx={2}
                    fill="none"
                    stroke="#F4EFE6"
                    strokeWidth="2"
                    opacity="0.7"
                  />
                )}

                {/* Sofa backrest indicator */}
                {cat?.shapeHint === 'sofa' && (
                  <rect
                    x={-iw / 2 + 6}
                    y={id / 2 - 14}
                    width={Math.max(16, iw - 12)}
                    height={10}
                    rx={4}
                    fill="rgba(30,28,25,0.18)"
                  />
                )}

                {/* Bed pillow indicators */}
                {cat?.shapeHint === 'bed' && (
                  <>
                    <rect
                      x={-iw / 2 + 12}
                      y={-id / 2 + 10}
                      width={iw / 2 - 16}
                      height={Math.min(26, id * 0.18)}
                      rx={6}
                      fill="#FFFFFF"
                      opacity="0.88"
                    />
                    <rect
                      x={4}
                      y={-id / 2 + 10}
                      width={iw / 2 - 16}
                      height={Math.min(26, id * 0.18)}
                      rx={6}
                      fill="#FFFFFF"
                      opacity="0.88"
                    />
                  </>
                )}

                {/* Olive plant leaf hint */}
                {cat?.shapeHint === 'plant' && (
                  <circle cx={0} cy={0} r={iw * 0.24} fill="#3E5739" opacity="0.65" />
                )}

                {/* Lamp glow when accent lights enabled */}
                {cat?.shapeHint === 'lamp' && lighting.accentLightsEnabled && (
                  <circle
                    cx={0}
                    cy={0}
                    r={iw * 1.4}
                    fill="#FFE1A3"
                    opacity={lightPreset.id === 'cozy_night' ? 0.36 : 0.16}
                    pointerEvents="none"
                  />
                )}

                {/* Item Persian label (placed cleanly at top inner edge for rugs to avoid sofa occlusion) */}
                <text
                  x={0}
                  y={isRug ? -id / 2 + 24 : 4}
                  textAnchor="middle"
                  fill={isRug ? '#F8F6F2' : isSelected ? '#0F363B' : '#1E1C19'}
                  fontSize={isRug ? '10' : '11'}
                  fontWeight="600"
                  pointerEvents="none"
                  opacity={isRug ? 0.92 : 1}
                  style={{
                    paintOrder: 'stroke',
                    stroke: isRug ? 'rgba(30,28,25,0.45)' : 'rgba(255,255,255,0.82)',
                    strokeWidth: 3,
                    strokeLinejoin: 'round',
                  }}
                >
                  {item.label.length > 20 ? `${item.label.slice(0, 19)}…` : item.label}
                </text>

                {/* Front orientation tick for selected rotatable objects */}
                {isSelected && !isRug && !isRound && (
                  <line
                    x1={0}
                    y1={-id / 2}
                    x2={0}
                    y2={-id / 2 - 14}
                    stroke="#1B5C63"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    pointerEvents="none"
                  />
                )}
                {isSelected && !isRug && !isRound && (
                  <circle
                    cx={0}
                    cy={-id / 2 - 16}
                    r={4}
                    fill="#1B5C63"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    pointerEvents="none"
                  />
                )}

                {/* Lock indicator badge */}
                {item.locked && (
                  <g transform={`translate(${iw / 2 - 8}, ${-id / 2 - 4})`} pointerEvents="none">
                    <circle r={9} fill="#9E6514" stroke="#FFFFFF" strokeWidth="1.5" />
                    <rect x={-3.5} y={-0.5} width={7} height={5} rx={1.2} fill="#FFFFFF" />
                    <path d="M -2.2 -0.5 V -2.6 A 2.2 2.2 0 0 1 2.2 -2.6 V -0.5" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
                  </g>
                )}
              </g>
            );
          })}

        {/* Top Dimension Line (Width) */}
        <g pointerEvents="none">
          <line x1={roomX} y1={roomY - 42} x2={roomX + roomW} y2={roomY - 42} stroke="#847D73" strokeWidth="1.2" />
          <line x1={roomX} y1={roomY - 48} x2={roomX} y2={roomY - 36} stroke="#847D73" strokeWidth="1.2" />
          <line x1={roomX + roomW} y1={roomY - 48} x2={roomX + roomW} y2={roomY - 36} stroke="#847D73" strokeWidth="1.2" />
          <rect x={roomX + roomW / 2 - 48} y={roomY - 54} width={96} height={24} rx={12} fill="#FFFFFF" stroke="#E3DDD2" />
          <text
            x={roomX + roomW / 2}
            y={roomY - 38}
            textAnchor="middle"
            fill="#1E1C19"
            fontSize="12"
            fontWeight="700"
          >
            {formatMeters(dimensions.width)}
          </text>
        </g>

        {/* Side Dimension Line (Length) */}
        <g pointerEvents="none">
          <line x1={roomX - 44} y1={roomY} x2={roomX - 44} y2={roomY + roomH} stroke="#847D73" strokeWidth="1.2" />
          <line x1={roomX - 50} y1={roomY} x2={roomX - 38} y2={roomY} stroke="#847D73" strokeWidth="1.2" />
          <line x1={roomX - 50} y1={roomY + roomH} x2={roomX - 38} y2={roomY + roomH} stroke="#847D73" strokeWidth="1.2" />
          <g transform={`translate(${roomX - 44}, ${roomY + roomH / 2}) rotate(-90)`}>
            <rect x={-48} y={-12} width={96} height={24} rx={12} fill="#FFFFFF" stroke="#E3DDD2" />
            <text x={0} y={4} textAnchor="middle" fill="#1E1C19" fontSize="12" fontWeight="700">
              {formatMeters(dimensions.length)}
            </text>
          </g>
        </g>

        {/* Height callout pill inside bottom-right */}
        <g pointerEvents="none" transform={`translate(${roomX + roomW}, ${roomY + roomH + 40})`}>
          <text textAnchor="end" fill="#847D73" fontSize="11.5" fontWeight="500">
            ارتفاع سقف: {toPersianDigits(dimensions.height)} متر · {editorMode === 'bathroom' ? bathWall.name : wallFinish.name}
          </text>
        </g>
      </svg>
    </div>
  );
}
