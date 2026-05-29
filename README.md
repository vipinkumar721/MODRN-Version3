# Cosmos — 3D Orbit Gallery (React + Vite)

An interactive 3D scene: a sphere of ~1,500 glowing "star-stuff" particles with
24 images orbiting in a ring, rendered with **React Three Fiber** / **three.js**.
Drag to rotate, scroll to zoom, right-drag to pan.

This is a **React (Vite + TypeScript)** port of the original Next.js project.

## Getting started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173).

To build for production:

```bash
npm run build
npm run preview
```

## Project structure

```
.
├── index.html                 # Entry HTML; loads Instrument Sans/Serif from Google Fonts
├── vite.config.ts             # Vite + React + Tailwind v4 plugin + "@" -> "src" alias
├── public/                    # img-1.webp … img-25.webp + favicon (served at site root)
└── src/
    ├── main.tsx               # React entry point
    ├── App.tsx                # The page (Canvas + quote overlay)
    ├── index.css              # Tailwind v4 + theme tokens + fonts
    ├── components/
    │   └── ParticleSphere.tsx # The 3D scene (particles + orbiting images)
    └── lib/
        └── utils.ts           # cn() class-merge helper
```

## What changed from the Next.js original

The 3D scene logic (`ParticleSphere`) and the page markup are unchanged. The
Next.js-specific scaffolding was replaced with standard React equivalents:

- **App Router → Vite + a single `App` component.** `app/page.tsx` became
  `src/App.tsx`; `app/layout.tsx` was replaced by `index.html` + `src/main.tsx`.
- **`next/font/google` → Google Fonts `<link>`.** Instrument Sans and Instrument
  Serif are loaded in `index.html`; the Tailwind `--font-*` tokens point at them.
- **`@vercel/analytics` removed.**
- **`"use client"` directives removed** (not needed outside Next.js).
- **`@/*` alias** now resolves to `src/*` (configured in `vite.config.ts` and
  `tsconfig.json`).
- **Texture loading** is wrapped in `<Suspense>` inside the `<Canvas>` (the
  original relied on the layout's `Suspense` boundary).

The original v0 export also shipped a full `components/ui/*` shadcn library that
the page never imported; those unused files were left out to keep the port lean.

## Tweaking the scene

Constants at the top of `src/components/ParticleSphere.tsx` control the look:
`PARTICLE_COUNT`, `SPHERE_RADIUS`, `IMAGE_COUNT`, `IMAGE_SIZE`, rotation speeds,
and particle sizing.
