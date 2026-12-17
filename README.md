# Christmas Magic Lab — 3D Holiday Greeting

A premium, cinematic, interactive 3D Christmas greeting built around a snow
globe. Four scenes take the visitor from a dark, particle-lit intro into an
explorable glass globe, through a thank-you message, into a final
"¡Feliz Navidad!" greeting — with a shareable link so it can travel by URL.

All copy is in Spanish (the greeting's audience), while code, comments and
documentation stay in English.

## Tech stack

- **React 19** + **Vite 8** (plain JavaScript/JSX, no TypeScript)
- **Three.js** via **React Three Fiber** + **Drei**
- **Framer Motion** for DOM choreography (overlays, toasts)
- **Modern CSS** (custom properties, clamp() fluid type, safe-area insets)
- Fonts self-hosted with **Fontsource** (Cormorant Garamond + Inter) —
  no CDN, no external assets, works offline once built
- Backend: dependency-free **Node `http`** scaffold with a health endpoint

## Repository structure

```
christmas-3d-experience/
├── frontend/                # The experience (Vite + React + R3F)
│   ├── src/
│   │   ├── components/      # DOM UI: overlays, HUD, toasts, atoms
│   │   ├── scene/           # WebGL scene: canvas, camera rig, globe,
│   │   │   │                #   interior props, particles, effects
│   │   ├── config/          # All user-facing copy + tunable presets
│   │   ├── state/           # Experience store + module-level FX bus
│   │   ├── hooks/           # Device tier, secrets, shake, interaction
│   │   ├── services/        # Share / clipboard logic
│   │   ├── styles/          # Global tokens and base styles
│   │   └── utils/           # Math helpers, seeded + pick-random RNGs
│   └── eslint.config.js     # ESLint v9 flat config
├── backend/                 # Minimal Node API scaffold (health check)
└── package.json             # npm workspaces root
```

## Commands

Run from the repository root:

```bash
npm install          # install all workspaces
npm run dev          # frontend on http://localhost:5173 (+ backend)
npm run dev:frontend # frontend only
npm run dev:backend  # backend only (http://localhost:3001/api/health)
npm run build        # production build of the frontend
npm run preview      # preview the production build
npm run lint         # ESLint (0 errors by design)
npm run format       # Prettier write
npm run format:check # Prettier check (CI)
```

## The experience

1. **Loading** — cinematic gate with a rotating festive status line.
2. **Intro** — glowing particles, aurora sky and the phrase
   «Hay cosas que no se pueden programar… pero sí agradecer».
3. **Explore** — drag to orbit, pinch/wheel to zoom, tap the five hidden
   secrets (star, gifts, terminal, git constellation, code brackets) for
   toasts, shake the globe for a heavier storm, toggle snow / auto-rotate /
   bloom, and read random seasonal greetings as they appear.
4. **Message** — the thank-you scene with the four gratitude lines.
5. **Finale** — «Feliz Navidad» with a **random wish and dedication picked
   from large pools on every visit**, a working copy-link button and a
   restart flow.

### Randomized copy

Every visit shows something different (38 messages in total):

| Where              | Pool                     |
| ------------------ | ------------------------ |
| Loading status     | 8 festive phrases        |
| Final wish         | 14 New-Year/Christmas wishes |
| Final dedication   | 8 universal thank-you lines |
| Explore greetings  | 8 seasonal toasts        |

The dedication is intentionally universal — the greeting can be sent to
anyone, with no personal or organizational references baked in.

## Quality & accessibility

- **Responsive**: verified at 1920×905 (desktop), 1024×768 and 768×1024
  (tablet), 390–500px (phone, portrait) with no horizontal overflow.
- **Device tiers**: high / medium / low presets adjust DPR, MSAA, shadows,
  transmission sampling, particle counts and bloom.
- **Reduced motion**: honours `prefers-reduced-motion`.
- **WebGL fallback**: a styled CSS scene with the full message keeps the
  greeting readable when 3D is unavailable; context-loss is handled.
- **Touch**: orbit, pinch-zoom and shake (DeviceMotion with iOS permission
  flow) all work on mobile.
- **No leaks**: all timers/listeners are cleaned up; scene randomness is
  seeded for stable, reproducible framing.
- **No external resources**: fonts and all assets are bundled; the build
  contains zero CDN references.

## Deploying to Vercel

1. Push the repository to GitHub (or import the local folder with the
   Vercel CLI: `npx vercel`).
2. Import the project in Vercel and use these settings:
   - **Framework preset**: Vite
   - **Root directory**: `frontend`
   - **Build command**: `npm run build` (auto-detected)
   - **Output directory**: `dist`
3. The backend is optional for the greeting itself; if you want it, add a
   second Vercel project with root `backend` and a Node runtime, or replace
   `backend/` with serverless functions later.
4. Deploy — the result is a single static URL you can share anywhere.

## License

Personal greeting project — free to share as a link.
