# Nursyte landing page

React + TypeScript + Vite, plain CSS with design tokens in `src/styles/global.css`.
Built from the Figma file "Nursyte-Draft" (Home Page, node 1:76).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # static output in dist/
npm run preview   # serve dist/ on http://localhost:4173
```

- One component per section in `src/components/` (each with its own `.css`).
- All link destinations (CTAs, login/sign-up, demo, legal pages, social profiles) are
  placeholders (`#`) in `src/config.ts`. Replace them before going live.
- Figma assets are in `public/assets/`. Photos are WebP, sized to ~2x their largest
  on-screen size. Small graphics stay PNG/SVG.
- The newsletter form validates the email and shows a confirmation, but isn't connected
  to a provider yet (see the TODO in `Footer.tsx`).
- `dist/` is a static site that any web server (e.g. nginx) can serve.
