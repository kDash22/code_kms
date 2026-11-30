# Road to Legacy 3.0

A standalone homepage for the technology and career guidance event. The Elite Flooring-inspired menu takes visitors to sections within the homepage. Future subpages are listed in `data/subpages.ts` for planning and have no routes in this release.

## Local development

Use Node.js 24 and pnpm 12.10.1. The project uses Next.js 16 App Router, TypeScript, Tailwind CSS and Lenis. Development uses Turbopack and the production export uses Next.js with webpack. There are no required environment variables, server APIs or runtime asset services.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm lint
pnpm typecheck
pnpm run export
```

## Edit the content

- `data/event.ts` contains event copy, navigation previews, university details, partner entries and social URLs.
- `data/phases.ts` contains phase labels, statuses, dates and optional registration URLs.
- `data/interface.ts` contains interface copy.
- `public/logos/` contains the eight partner marks and SVG fallbacks. Sources are recorded in the design notes.
- `src/app/icon.svg` is the placeholder favicon. The display fonts in `src/app/fonts/` ship with their open-source licenses.

Before deployment, set the real site origin in `productionUrl` in `data/event.ts` and rebuild. This populates the canonical URL and sitemap. Add confirmed event dates and social URLs when available.

## Deploy to cPanel

Run `pnpm run export`, then upload the **contents** of `out/` to the domain’s document root in cPanel, typically `public_html/`. Upload the generated assets and subdirectories together with `index.html`. Enable compression for HTML, CSS and JavaScript in cPanel if available. The export expects to be served at the domain root. No Node process is required in production.

See [Design notes](DESIGN_NOTES.md) for the visual references and the menu adaptation.
