# Sridhar Malladi

My portfolio site: projects I have built, what I work on, and ways to reach me. The site is built with Next.js and published as static pages.

## Develop

Use Node.js 24 LTS (Node.js 22 or newer is supported).

```sh
npm ci
npm run dev
```

Before opening a pull request:

```sh
npm run check
npm run build
npm run preview
```

`check` runs TypeScript and ESLint. `build` creates `out/`. `preview` serves that export at `http://localhost:3000`; `npm start` does the same.

## Edit

- `config/site.ts`: identity, project content, and contact links.
- `components/`: page sections and small interactive controls.
- `app/globals.css`: colors, typography, responsive layouts, and focus styles.
- `components/CityScene.tsx`: the lazy-loaded low-poly neighborhood, aerial camera, and WebGL cleanup.
- `components/LivingField.tsx`: the lightweight Canvas petal flow and static fallback.
- `components/MotionDirector.tsx`: GSAP choreography and the sole Lenis scroll engine.
- `public/`: project screenshots and other static assets.
- `app/layout.tsx`: document metadata.

After replacing source screenshots, run `npm run assets` to regenerate the checked-in optimized images and social card.

The project browser uses a page-scrolling grid: three columns on desktop, two on tablets, and one on phones, with real project previews and open spacing. Selecting a preview magnifies its screenshot into a focused showcase above the grid using GSAP FLIP. No project is selected automatically. Closing returns keyboard focus to the selected tile; the browser retains normal page scrolling. Every direct project link remains visible. ReadHelp and Experiment Verdict can load their real demos on request. Petals flow left to right, respond to the pointer, pause in hidden tabs, and provide a visible pause control. Reduced-motion and data-saving devices keep a static composition. All project summaries and links remain readable without JavaScript. The supplied portrait appears in the header and browser icon; LinkedIn, Gmail, and GitHub use accessible icon links.

Run `npm run test:browser` after building to check every showcase, keyboard focus, touch layouts, interrupted transitions, live demo loading, no-JavaScript content, and reduced motion. The browser suite uses installed Google Chrome.

`legacy/` preserves the previous site and is excluded from the current build.

## Deploy

Pull requests run checks and a production build. Pushes to `main` additionally deploy `out/` through GitHub Actions. Set the repository's Pages source to **GitHub Actions**. The custom domain is stored in `public/CNAME`; keep it aligned with the canonical URL in site metadata.

This deployment has no application server. Features that require request-time server code need a separate backend or a different hosting configuration.

The package override keeps Next.js 15's PostCSS dependency on a patched release. Recheck it when updating Next.js.
