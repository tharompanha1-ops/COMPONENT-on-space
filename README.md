<div align="center">

<!-- Optional banner: after uploading docs/banner.svg to the repo, uncomment the next line:
<img src="docs/banner.svg" alt="COMPONENT on space" width="100%" />
-->

# 🧊 COMPONENT on space

### *A premium, mobile-first, interactive 3D vector mathematics lab*

Build points, vectors, lines and planes in an infinite Z-up space — fly through your construction with a game-style controller, and read live LaTeX equations off everything you draw.

![React 18](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Three.js / R3F](https://img.shields.io/badge/Three.js-R3F-black?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-105%20%2F%20105-brightgreen?logo=vitest&logoColor=white)
![UI](https://img.shields.io/badge/UI-acrylic%20light-9be1ff)
![i18n](https://img.shields.io/badge/language-English-informational)

</div>

---

## ✨ What is it?

**COMPONENT on space** is a hands-on learning environment for 3D analytic geometry and vectors. Instead of staring at static diagrams, you construct real objects on three infinite construction planes, drag them with snapping, fly around them with a console-style D-pad, and inspect exact math — dot products, cross products, angles, distances and vector/line/plane equations rendered with KaTeX — never approximated, never rounded away.

It is designed **phone-first**: every control works with one thumb, nothing depends on hover, and the desktop layout is a distinct, wider experience — not a stretched phone screen.

## 🧊 Features

### 3D workspace
- **Objects** — points `A (x, y, z)`, vectors `v = (…)`, lines and planes, with full create / edit / delete, numeric inspector and live drag
- **Smart dragging** — tap-and-drag objects with grid snapping and a ghost preview of the next placement; tap ≤ 10 px / 450 ms is a select, a longer move is a drag
- **Undo / redo** — full history (60-step snapshot stack) across every mutation
- **Three construction planes** — XY floor, XZ and YZ walls, each toggleable, all rendered as infinite premium grids that fade into atmospheric fog
- **Infinite space** — macro + fine double-layer grids, axis rays extending ~280 units into the fog, camera range clamped for performance; drawing/snapping stays on the finite measured zone (±10 / ±20 / ±30 selectable)
- **Frame HUD** — X / Y / Z badges that slide along the device frame showing each world axis' live screen direction (never disappears — dims to 35 % when an axis points at the viewer)

### 🎮 Fly controller (game mode)
- Tap 🎮 → menu bar and tool rail hide, the HUD stays; tap again to restore
- **D-pad cross** (hold-to-move, multi-touch diagonals supported) + **⏫ ⏬ rise/sink** column + a two-row glass pill (`⟲ reset view · 🎮 · − + zoom · 📷 screenshot`)
- Digital flight maps to camera-relative forward/right at 6.5 u/s, pan at 5 u/s, all frame-rate independent, clamped to ±200 / z ∈ −30…180
- Keyboard flight on desktop: **W A S D** move, **Q / E** sink/rise
- Premium console keycaps: glossy gradient faces, inset top highlights, held state = accent gradient + glow + scale-0.9

### Scenes & data
- **Save / load scenes** to local storage, **export / import JSON** (`{ app: 'vector3d-lab', version: 1 }`) for sharing and homework hand-ins
- Progress store keeps quiz results per lesson

### Learning content
- Lessons with bi-text titles, worked examples and quizzes (KaTeX for all math)
- Practice problem generator
- Physics visualizations

## 🧮 Math engine

Written from scratch in `src/mathematics/` — pure, framework-free, fully unit-tested including edge cases (zero vectors, collinear points, near-degenerate planes with `1e-4` epsilon comparisons):

| Module | Responsibility |
| --- | --- |
| `vectorOperations.ts` | dot, cross, magnitude, angle, distance, projections |
| `vectorGeometry.ts` | line/plane equations, normals, intersections |
| `sceneMath.ts` | object resolution (point refs → endpoints), auto-naming, LaTeX equation builders |
| `vectorValidation.ts` | input validation and epsilon-tolerant comparisons |

Conventions: **Z-up** (textbook), axis colors **X red · Y blue · Z green**, labels `v = (…)` and `A (x, y, z)`. Math correctness is never sacrificed for visuals — snapping, equations and inspector values all read from the same engine.

## 🛠 Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 18, TypeScript, Tailwind CSS 3 + CSS variables (acrylic design system) |
| 3D | Three.js 0.169, React Three Fiber 8, drei (`Grid`, `Line`, `OrbitControls`) |
| Motion | GSAP 3.12, Framer Motion 11 (spring HUD physics, `prefers-reduced-motion` respected) |
| Math rendering | KaTeX 0.16 |
| State | Zustand 4 (`sceneStore`, `uiStore`, `progressStore`) with localStorage persistence (`v3l.scenes`, `v3l.pad`, …) |
| Icons | Lucide |
| Tests | Vitest + Testing Library (jsdom) |
| Build | Vite 5 |

## 🚀 Getting started

```bash
# prerequisites: Node.js ≥ 18
git clone <your-repo-url> component-on-space
cd component-on-space
npm install

# start the dev server → http://localhost:1340
npm run dev

# run the test suite (105 tests)
npm test

# production build (typechecks first)
npm run build
```

## 📁 Project structure

```
src/
├─ app/               # router (/, /calculator, /about → redirect to /lab)
├─ components/
│  ├─ layout/         # TopNav, Logo
│  ├─ three/          # SceneCanvas, SceneObjects, Axes3D, PointMesh,
│  │                  # ArrowVec, GhostPreview, interactions, bridge,
│  │                  # AxisFrameTracker (frame HUD math)
│  └─ ui/             # Toasts, TeX, primitives
├─ features/
│  ├─ vector-lab/     # Workspace, Toolbar, CanvasTools (fly HUD),
│  │                  # InspectorPanel, ObjectsPanel, AddObjectSheet,
│  │                  # ScenesDialog, SettingsSheet, AxisFrameHud
│  ├─ learning/       # lessons + quizzes
│  ├─ practice/       # problem generator
│  ├─ visualization/  # simple vector scene
│  └─ physics/        # physics visualizations
├─ mathematics/       # pure math engine + unit tests
├─ localization/      # English dictionary (t() / useT)
├─ state/             # zustand stores
└─ styles/            # acrylic design system (light mode only)
```

## 🧪 Testing

```bash
npm test          # single run
npm run test:watch
```

- **Math engine unit tests** with deliberate edge cases (zero vectors, collinear triples, epsilon comparisons)
- **Component tests** for interactive UI (TeX rendering, localization provider, …)
- **State tests** for the stores (undo/redo, persistence, grid extent)

## 🌐 Localization

The app is **English-only**. The earlier Khmer dictionary, language toggle and Khmer font stack were removed deliberately; `t()` resolves directly against the English dictionary, so adding a new locale later means dropping a single dictionary module back in.

## 🎨 Design notes

- **Acrylic UI** — layered translucent surfaces (`backdrop-filter` blur + saturation), soft borders, inset highlights; light mode only
- Every button answers: scale-0.93 press + ripple (disabled under `prefers-reduced-motion`)
- Spring physics everywhere objects appear, pulse, get selected or get dragged
- Mobile-first breakpoints; separate, wider desktop layout; **nothing is hover-dependent**

---

<div align="center">
Built with ❤️ for people who'd rather <em>touch</em> a vector than read about one.
</div>
