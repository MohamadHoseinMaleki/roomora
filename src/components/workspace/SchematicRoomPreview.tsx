// SchematicRoomPreview — 2D top-view interactive preview (Task 019 / S5).
//
// Moh's original component (Task 011) read its own Zustand store and moh
// data catalogues directly, which the S5 rules forbid importing. This
// canonical reimplementation keeps the same role and interactions
// (drag to move, click to select, double-click to rotate) but is purely
// presentational: every value arrives via props derived from the canonical
// store through mohUiAdapter, and every edit leaves via callbacks into
// canonical store actions (which remain the only clamping authority).
// No parallel store, no moh data, no moh storage key.
import { useId, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { ShellDimensions, ShellFurnitureItem } from '@/integration/mohUiAdapter';
import { displayColor } from '@/integration/mohUiAdapter';
import { faNum } from '@/lib/utils';

export interface SchematicRoomPreviewProps {
  dimensions: ShellDimensions;
  wallColor: string;
  floorColor: string;
  curtain: { enabled: boolean; color: string; open: number };
  bathroom: { enabled: boolean; floorColor: string };
  furniture: ShellFurnitureItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onMove: (id: string, x: number, z: number) => void;
  onRotate: (id: string) => void;
}

const MARGIN = 0.9;

export function SchematicRoomPreview({
  dimensions,
  wallColor,
  floorColor,
  curtain,
  bathroom,
  furniture,
  selectedId,
  onSelect,
  onMove,
  onRotate,
}: SchematicRoomPreviewProps) {
  const { width: W, length: D } = dimensions;
  const viewW = W + MARGIN * 2;
  const viewH = D + MARGIN * 2 + 0.3;
  const patternId = useId().replace(/[^a-zA-Z0-9]/g, '');

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{ id: string; offsetX: number; offsetZ: number } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const toSvgX = (x: number) => MARGIN + (x + W / 2);
  const toSvgY = (z: number) => MARGIN + (z + D / 2);

  const clientToMeters = (clientX: number, clientY: number): { x: number; z: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const vx = ((clientX - rect.left) / rect.width) * viewW;
    const vz = ((clientY - rect.top) / rect.height) * viewH;
    return { x: vx - MARGIN - W / 2, z: vz - MARGIN - D / 2 };
  };

  const handleFurniturePointerDown = (e: ReactPointerEvent, item: ShellFurnitureItem) => {
    e.stopPropagation();
    onSelect(item.instanceId);
    const p = clientToMeters(e.clientX, e.clientY);
    if (!p) return;
    dragRef.current = { id: item.instanceId, offsetX: p.x - item.x, offsetZ: p.z - item.z };
    setDraggingId(item.instanceId);
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const p = clientToMeters(e.clientX, e.clientY);
    if (!p) return;
    onMove(drag.id, p.x - drag.offsetX, p.z - drag.offsetZ);
  };

  const endDrag = () => {
    dragRef.current = null;
    setDraggingId(null);
  };

  // Bathroom zone rect — mirrors RoomShell's BathroomZone placement math
  // (back-right corner, capped sizes) so 2D and 3D agree.
  const zoneW = Math.min(2.2, W * 0.42);
  const zoneD = Math.min(2.4, D * 0.55);
  const zoneCx = W / 2 - zoneW / 2;
  const zoneCz = -D / 2 + zoneD / 2;

  // Back-wall window (centered); curtain panels shrink as it opens.
  const winW = Math.min(2.4, W * 0.55);
  const winX0 = MARGIN + (W - winW) / 2;
  const panelW = winW * (1 - curtain.open) * 0.5 + 0.05;

  return (
    <div className="flex h-full flex-col">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${viewW} ${viewH}`}
        className="min-h-0 w-full flex-1 touch-none select-none"
        role="group"
        aria-label="پیش‌نمایش شماتیک دوبعدی اتاق؛ برای جابه‌جایی مبلمان آن را بکشید"
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <defs>
          <pattern id={patternId} width={0.5} height={0.5} patternUnits="userSpaceOnUse">
            <path d="M 0.5 0 L 0 0 0 0.5" fill="none" stroke="rgba(30,28,25,0.06)" strokeWidth={0.015} />
          </pattern>
        </defs>

        {/* floor */}
        <rect
          x={MARGIN}
          y={MARGIN}
          width={W}
          height={D}
          fill={floorColor}
          onPointerDown={() => onSelect(null)}
        />
        <rect
          x={MARGIN}
          y={MARGIN}
          width={W}
          height={D}
          fill={`url(#${patternId})`}
          pointerEvents="none"
        />

        {/* bathroom zone (schematic mirror of the 3D BathroomZone) */}
        {bathroom.enabled && (
          <g pointerEvents="none">
            <rect
              x={toSvgX(zoneCx - zoneW / 2)}
              y={toSvgY(zoneCz - zoneD / 2)}
              width={zoneW}
              height={zoneD}
              fill={bathroom.floorColor}
              opacity={0.85}
              stroke="#a63d35"
              strokeWidth={0.03}
              strokeDasharray="0.12 0.07"
            />
            <text
              x={toSvgX(zoneCx)}
              y={toSvgY(zoneCz)}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={0.15}
              fill="#a63d35"
              fontWeight={700}
            >
              سرویس بهداشتی
            </text>
          </g>
        )}

        {/* walls */}
        <rect
          x={MARGIN}
          y={MARGIN}
          width={W}
          height={D}
          fill="none"
          stroke={wallColor}
          strokeWidth={0.14}
          pointerEvents="none"
        />

        {/* back-wall window + curtains */}
        <g pointerEvents="none">
          <rect x={winX0} y={MARGIN - 0.07} width={winW} height={0.14} fill="#dcebee" stroke="rgba(30,28,25,0.35)" strokeWidth={0.02} />
          {curtain.enabled && (
            <>
              <rect x={winX0} y={MARGIN - 0.1} width={panelW} height={0.2} fill={curtain.color} opacity={0.92} />
              <rect x={winX0 + winW - panelW} y={MARGIN - 0.1} width={panelW} height={0.2} fill={curtain.color} opacity={0.92} />
            </>
          )}
        </g>

        {/* furniture footprints */}
        {furniture.map((item) => {
          const selected = item.instanceId === selectedId;
          const w = item.footprint.width;
          const d = item.footprint.depth;
          const labelSize = Math.min(0.2, Math.max(0.09, Math.min(w, d) * 0.3));
          const showLabel = Math.min(w, d) >= 0.42;
          return (
            <g
              key={item.instanceId}
              transform={`translate(${toSvgX(item.x)} ${toSvgY(item.z)}) rotate(${-item.rotationDeg})`}
              role="button"
              tabIndex={0}
              aria-label={`${item.label} — انتخاب و جابه‌جایی`}
              style={{ cursor: draggingId === item.instanceId ? 'grabbing' : 'grab', outline: 'none' }}
              onPointerDown={(e) => handleFurniturePointerDown(e, item)}
              onDoubleClick={() => onRotate(item.instanceId)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(item.instanceId);
                }
              }}
            >
              <rect x={-w / 2} y={-d / 2} width={w} height={d} rx={0.05} fill="transparent" stroke="none" />
              <rect
                x={-w / 2}
                y={-d / 2}
                width={w}
                height={d}
                rx={0.05}
                fill={displayColor(item)}
                opacity={0.92}
                stroke={selected ? '#a8503c' : 'rgba(30,28,25,0.35)'}
                strokeWidth={selected ? 0.055 : 0.025}
                pointerEvents="none"
              />
              {selected && (
                <rect
                  x={-w / 2 - 0.09}
                  y={-d / 2 - 0.09}
                  width={w + 0.18}
                  height={d + 0.18}
                  rx={0.07}
                  fill="none"
                  stroke="#a8503c"
                  strokeWidth={0.025}
                  strokeDasharray="0.1 0.06"
                  pointerEvents="none"
                />
              )}
              {showLabel && (
                <text
                  x={0}
                  y={0}
                  transform={Math.abs(item.rotationDeg) > 90 ? 'rotate(180)' : undefined}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={labelSize}
                  fontWeight={700}
                  fill="#ffffff"
                  stroke="rgba(30,28,25,0.45)"
                  strokeWidth={0.02}
                  paintOrder="stroke"
                  pointerEvents="none"
                >
                  {item.label}
                </text>
              )}
            </g>
          );
        })}

        {/* dimension annotations */}
        <g pointerEvents="none" stroke="#847d73" strokeWidth={0.02}>
          <line x1={MARGIN} y1={MARGIN - 0.42} x2={MARGIN + W} y2={MARGIN - 0.42} />
          <line x1={MARGIN} y1={MARGIN - 0.52} x2={MARGIN} y2={MARGIN - 0.32} />
          <line x1={MARGIN + W} y1={MARGIN - 0.52} x2={MARGIN + W} y2={MARGIN - 0.32} />
          <line x1={MARGIN - 0.42} y1={MARGIN} x2={MARGIN - 0.42} y2={MARGIN + D} />
          <line x1={MARGIN - 0.52} y1={MARGIN} x2={MARGIN - 0.32} y2={MARGIN} />
          <line x1={MARGIN - 0.52} y1={MARGIN + D} x2={MARGIN - 0.32} y2={MARGIN + D} />
        </g>
        <text x={MARGIN + W / 2} y={MARGIN - 0.58} textAnchor="middle" fontSize={0.17} fill="#5a554d" fontWeight={700}>
          {faNum(W, 1)} متر
        </text>
        <text
          x={MARGIN - 0.58}
          y={MARGIN + D / 2}
          textAnchor="middle"
          fontSize={0.17}
          fill="#5a554d"
          fontWeight={700}
          transform={`rotate(-90 ${MARGIN - 0.58} ${MARGIN + D / 2})`}
        >
          {faNum(D, 1)} متر
        </text>
      </svg>
      <p className="shrink-0 px-3 pb-2 pt-1 text-center text-[11px] text-inkWarm-muted">
        بکشید تا جابه‌جا شود • دابل‌کلیک = چرخش ۴۵° • کلیک روی فضای خالی = لغو انتخاب
      </p>
    </div>
  );
}
