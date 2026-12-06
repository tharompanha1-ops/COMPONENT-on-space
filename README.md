<div align="center">

<!-- Optional banner: after uploading Docs/banner.svg to the repo, uncomment the next line:
<img src="Docs/banner.svg" alt="COMPONENT on space" width="100%" />
-->

# 🧊 COMPONENT on space

*A premium, mobile-first, interactive 3D vector mathematics lab*

Build points, vectors, lines and planes in an infinite Z-up space — fly with a game-style D-pad, and read live LaTeX equations off everything you draw.

![React 18](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Three.js / R3F](https://img.shields.io/badge/Three.js-R3F-black?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-105%20%2F%20105-brightgreen?logo=vitest&logoColor=white)
![UI](https://img.shields.io/badge/UI-acrylic%20light-9be1ff)
![i18n](https://img.shields.io/badge/language-English-informational)

[📘 Docs](Docs/index.md) · [User Guide](Docs/01-user-guide.md) · [Math Engine](Docs/02-math-engine.md) · [Architecture](Docs/03-architecture.md) · [Scene Format](Docs/04-scene-format.md) · [Development](Docs/05-development.md)

</div>

## ✨ What is it?

A hands-on learning environment for 3D analytic geometry: construct objects on three infinite construction planes, drag with snapping, fly around with a console-style controller, and inspect exact math — dot, cross, angles, distances, line/plane equations (KaTeX). Phone-first, nothing hover-dependent; desktop gets its own wider layout.

## 🧊 Features

- **Full CRUD** for points `A (x, y, z)`, vectors `v = (…)`, lines, planes — inspector, drag with snap, ghost preview, undo/redo (60 steps)
- **🎮 Fly mode** — D-pad cross + ⏫⏬ rise/sink + glass pill (reset · zoom · 📷); camera-relative 6.5 u/s, dt-based, keyboard WASD/QE on desktop
- **Infinite premium grids** — XY floor + XZ/YZ walls fading into atmospheric fog; frame HUD with X/Y/Z badges tracking live axis directions
- **Scenes** — save/load, export/import JSON (`{app: 'vector3d-lab', version: 1}`), validated on import
- **Learning** — lessons with quizzes, practice generator, physics demos

## 🧮 Math engine

Pure TypeScript in `src/mathematics/` — Z-up, axis colors X red / Y blue / Z green, `1e-4` epsilon guards, null on degenerate inputs (collinear points, zero vectors). One source of numeric truth for visuals, snapping and equations. Fully unit-tested.

## 🚀 Getting started

```bash
git clone <your-repo-url> component-on-space && cd component-on-space
npm install          # Node ≥ 18
npm run dev          # → http://localhost:1340 (strictPort)
npm test             # 105 tests
npm run build        # typecheck + production bundle
```

## 🛠 Stack

React 18 · TypeScript · Three.js / R3F · Vite 5 · Tailwind 3 (acrylic light UI) · Zustand 4 · GSAP + Framer Motion · KaTeX · Vitest

## 📚 Documentation

Full docs in [`Docs/`](Docs/index.md) — user guide, math engine, architecture, scene format spec, deployment.

## 📁 Structure

```
src/
├─ app/            # router (/ → /lab)
├─ components/     # three/ (SceneCanvas, Axes3D, bridge, HUD tracker) · ui/ · layout/
├─ features/       # vector-lab/ (Workspace, fly HUD, panels) · learning/ · practice/ · physics/
├─ mathematics/    # pure engine + tests
├─ state/          # zustand stores (scene, scenes, ui, progress)
└─ styles/         # acrylic design system
```

---

<div align="center">
Built with ❤️ for people who'd rather <em>touch</em> a vector than read about one.
</div>
