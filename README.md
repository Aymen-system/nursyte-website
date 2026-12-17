# Nursyte — Website

Marketing website for **Nursyte**, AI-powered DIY market research.
Live at [nursyte.com](https://nursyte.com).

## Tech stack

- [React 18](https://react.dev) + TypeScript
- [Vite 5](https://vitejs.dev) (dev server and production build)
- Plain CSS, one stylesheet per component; design tokens in `landing/src/styles/global.css`
- [GSAP 3](https://gsap.com) + ScrollTrigger for the Hero, How It Works and section reveal animations
- Google Fonts: Poppins, Inter, Sora

## Getting started

Requirements: Node.js 18 or later and npm.

```bash
cd landing
npm install
npm run dev       # development server → http://localhost:5173
npm run build     # type-check + production build → landing/dist/
npm run preview   # serve the production build → http://localhost:4173
```

## Project structure

```
.
├── README.md
└── landing/                  # The website (Vite project)
    ├── index.html            # HTML entry point (meta tags, fonts)
    ├── public/assets/        # Images (WebP/PNG/SVG), icons and the product film (MP4)
    └── src/
        ├── main.tsx          # Entry point and lightweight routing
        ├── App.tsx           # Homepage section order
        ├── config.ts         # Every outbound link (CTAs, app, socials, legal)
        ├── components/       # One component + stylesheet per section, Book a Demo modal, auth pages
        ├── motion/           # Shared animation helpers (reveals, liquid cards, journey path)
        └── styles/global.css # Design tokens and global styles
```

## Configuration

- **Links** — all CTA, social and legal destinations live in `landing/src/config.ts`.
  Entries set to `#` are placeholders waiting for a real URL.
- **Book a Demo form** — not connected yet. Set `VITE_DEMO_REQUEST_ENDPOINT` (a JSON POST endpoint)
  in `landing/.env.local`, or pass an `onSubmit` handler to `BookDemoProvider`.
  `.env*` files are git-ignored; never commit secrets.
- **Login / Sign Up** — lead to the Nursyte app (`https://app.nursyte.com/`). The paths `/login`,
  `/signup`, `/forgot-password` and `/reset-password` redirect there.

## Deployment

The site builds to plain static files, so any static host or web server can serve it.

1. Build the site:

   ```bash
   cd landing
   npm ci
   npm run build
   ```

2. Upload the contents of `landing/dist/` to the web root of your host.

3. Configure the server:
   - Serve `index.html` for `/login`, `/signup`, `/forgot-password` and `/reset-password`
     (these paths redirect to the Nursyte app). Other unknown paths can return 404.
   - Serve the site over HTTPS.
   - Recommended caching: no-cache for `index.html`; long-lived caching for `/assets/`
     (the bundled JS and CSS file names change on every build).
   - Enable gzip or Brotli compression for HTML, CSS, JS and SVG.

4. To roll back, keep a copy of the previously deployed `dist/` folder and restore it.

Environment variables (such as `VITE_DEMO_REQUEST_ENDPOINT`) are read at build time, so set them
before running `npm run build`.

Deployment scripts and server-specific details are kept outside this repository.

## License

Proprietary. © Nursyte. All rights reserved.
