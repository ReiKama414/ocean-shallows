# Ocean Shallows

**English** · [繁體中文](./README.zh-TW.md)

> A browser **living-ocean diorama** — a top-down shore with five species, day through night, and a camera mode.

<p align="center">
  <a href="https://github.com/ReiKama414/ocean-shallows">Star</a>
  ·
  <a href="https://reikama414.vercel.app/">Portfolio</a>
  ·
  <a href="#quick-start">Quick start</a>
  ·
  <a href="#license--rights">License</a>
</p>

---

## Why

A shore you can stock, stir, and photograph. No account, no backend, no saved progress.

## Highlights

- **Five species** — giant manta, blue-spotted stingray, moon jelly, reef fish, and green turtle
- **Place and stir** — click the water, drag from the toolbar, or send a school; drag across the surface to make a current
- **Field card** — click an animal for its name, Latin, habits, speed, and depth
- **Day, dusk, night** — quality can step down on its own; sound is procedural and stays off until you turn it on
- **Photo mode** — hide the chrome and save the frame

## Species

| Key | Name | Latin |
| --- | --- | --- |
| 1 | Giant oceanic manta | *Mobula birostris* |
| 2 | Blue-spotted stingray | *Neotrygon kuhlii* |
| 3 | Moon jellyfish | *Aurelia aurita* |
| 4 | Reef fish | Pomacentridae · Acanthuridae |
| 5 | Green sea turtle | *Chelonia mydas* |

The cards are scene copy. Sizes, diets, and habits are simplified and are not a field guide.

## Tech stack

| Area | Choice |
| --- | --- |
| App | Vite · React 18 · TypeScript |
| Scene | three.js · React Three Fiber · custom GLSL |
| Motion | GSAP for day, dusk, and night |
| State | Zustand |
| Sound | Web Audio, no audio files |
| Type | Outfit · Noto Sans TC, loaded from Google Fonts |

## Quick start

Node.js 18 or newer.

```bash
npm install
npm run dev
```

Production build (`dist/` uses relative asset paths):

```bash
npm run build
npm run preview
```

No environment variables.

## Controls

| Action | How |
| --- | --- |
| Choose a species | Toolbar, or keys 1–5 |
| Spawn | Click the water, or drag a species off the toolbar |
| School | School button |
| Current | Drag across the water |
| Field card | Click an animal · Esc or click again to close |
| Pause | Space |
| Photo mode | P · Esc to leave · shutter saves a PNG |
| Fullscreen | F |
| Time of day, sound, settings | Buttons at the top right |

Settings cover density, swim speed, current strength, volume, quality, automatic quality, the ecology pass, an FPS readout, and auto-hiding the toolbar.

## Project structure

| Path | Role |
| --- | --- |
| `src/Ocean.tsx` | Canvas, pointer input, keyboard |
| `src/ui/Overlay.tsx` | Toolbar, settings, field card, photo mode |
| `src/sim/simulation.ts` | Swimming, flocks, ecology |
| `src/sim/species.ts` | Species definitions and card copy |
| `src/sim/world.ts` | Shore, depth, reef |
| `src/gl/` | Water, seabed, creatures, lighting |
| `src/audio.ts` | Procedural surf and bubbles |
| `src/store.ts` | UI state |

## Third-party notices

This repository’s own code and copy stay under the [license](#license--rights) below. Dependencies keep their own terms:

| Package | Role |
| --- | --- |
| React · React DOM · Vite · Zustand · @react-three/fiber | App shell and scene host |
| three.js | WebGL renderer |
| TypeScript | Typecheck |
| [GSAP](https://gsap.com) | Environment transitions |
| [Outfit](https://fonts.google.com/specimen/Outfit) · [Noto Sans TC](https://fonts.google.com/noto/specimen/Noto+Sans+TC) | UI type, SIL Open Font License, served by Google Fonts |

## Links

| | |
| --- | --- |
| Repository | [ocean-shallows](https://github.com/ReiKama414/ocean-shallows) |
| Author | [ReiKama414](https://github.com/ReiKama414) |
| Portfolio | [Personal site](https://reikama414.vercel.app/) |
| License text | [LICENSE](./LICENSE) |

## License / rights

Copyright (c) ReiKama414. All rights reserved.

This project is for personal viewing and learning only. Without the copyright holder’s written consent, you may not use, copy, modify, distribute, or incorporate it into other projects, including for non-commercial purposes.

- [GitHub](https://github.com/ReiKama414/ocean-shallows)
- [Personal site](https://reikama414.vercel.app/)
- [Full text](./LICENSE)

---

<sub>Living ocean diorama · ReiKama414 · 2026</sub>
