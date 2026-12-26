# Roomora — Product Requirements (PRD)

> **Agent 01 (MHM) · Task 001 · Foundation baseline**
> Product name (UI): **رومورا** — Persian-first 3D interior design studio.

## 1. Vision

A web-based 3D interior designer for Iranian homes: pick a ready Iranian-style
room layout, adjust dimensions/materials/lighting, furnish it, and preview
every change in real-time 3D — entirely in Persian, right-to-left.

## 2. Target users

- Homeowners renovating or furnishing a room (primary, non-technical).
- Interior designers doing quick concept previews with clients.

## 3. MVP scope (must work end-to-end)

1. Choose a predefined Iranian-style room layout (living, bedroom, bathroom).
2. Customise room dimensions (width × depth × height, metres).
3. Change wall colour/material and flooring.
4. Change curtain colour/material and openness.
5. Add / remove / rotate / move / resize furniture; recolour items.
6. Lighting presets (morning, noon, evening, night, warm, cool).
7. Bathroom zone: materials + components (tub, sink, toilet, shower, mirror).
8. Real-time 3D preview with orbit camera.
9. Save & restore a project (local autosave now; cloud later).
10. Export the design as an image (PNG).

## 4. UX requirements (non-negotiable)

- **Persian-first UI**: all labels/messages in Persian; complete RTL layout
  (`lang="fa" dir="rtl"`), correct alignment of controls/icons.
- Persian typography (Vazirmatn), Persian digits & Jalali dates in UI readouts.
- Responsive desktop + tablet (mobile usable, panels stack below viewport).
- No fake/decorative controls: every visible button must work.

## 5. Non-goals for MVP

- User accounts, cloud sync, multi-user editing (roadmap, not MVP).
- Paid APIs, photoreal rendering, external asset stores.
- Full architectural features (walls editing, doors/windows authoring).

## 6. Success criteria

- `npm run build` + `npm run lint` pass; app runs with no backend keys.
- A new user can load a preset, change materials, move furniture, switch
  lighting, and export a PNG without instructions.
- Zero English UI chrome (except dev-level identifiers in code/comments).

## 7. Stack (locked for MVP — see ARCHITECTURE.md)

React · TypeScript (strict) · Vite · Three.js · React Three Fiber · Drei ·
Zustand · Tailwind CSS · Lucide icons. No unnecessary dependencies.
