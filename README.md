# PlayRush Reaction Challenge

A free reaction time test that runs in the browser. Wait for the pad to flash cyan, tap, and see your time in milliseconds. Five rounds per session, with your fastest tap and best average saved on your device.

**Play it:** https://shawal-cell.github.io/playrush-reaction-test/

![Desktop result screen](docs/screenshot-desktop.png)

PlayRush is the first product from Shawal Digital Studio, a set of small browser games and tools by [Malik Shawal Ali](https://shawal-cell.github.io/shawal-portfolio/).

## Features

- Randomized start delay between 1.5 and 4.5 seconds, so you can't time the flash
- Millisecond results, timed from the frame the cyan pad is painted
- Early taps are caught and the round restarts without penalty
- Five rounds per session with a per-round strip, average and rating
- Fastest tap, best average and recent sessions stored in `localStorage`
- Share a result through the device share sheet, or copy it to the clipboard
- Works with touch, mouse, Space and Enter
- Responsive from small phones to desktop, honours reduced-motion settings
- No backend, accounts, tracking or paid APIs

<img src="docs/screenshot-mobile.png" alt="Start screen on a phone" width="260">

## Tech stack

| Area | Choice |
|---|---|
| UI | React 19, TypeScript |
| Build | Vite |
| Styling | Tailwind CSS v4 |
| Animation | Motion |
| Icons | Lucide |
| Fonts | Unbounded and Figtree, self-hosted via Fontsource |
| Hosting | GitHub Pages, deployed with GitHub Actions |

## Run it locally

Requires Node.js 20 or newer.

```bash
git clone https://github.com/Shawal-cell/playrush-reaction-test.git
cd playrush-reaction-test
npm install
npm run dev        # http://localhost:5173/playrush-reaction-test/
```

Other scripts:

```bash
npm run build      # type-check and build to dist/
npm run preview    # serve the production build locally
```

## Project structure

```
├── .github/workflows/deploy.yml   # build and publish to GitHub Pages
├── docs/                          # README screenshots
├── public/                        # favicon, Open Graph image, robots.txt, sitemap.xml
├── src/
│   ├── game.ts                    # game state machine, timing and saved records
│   ├── App.tsx                    # pad, results, records and how-to-play content
│   ├── main.tsx                   # entry point, font imports
│   └── index.css                  # Tailwind theme tokens
└── index.html                     # SEO meta, Open Graph and structured data
```

## How timing works

When the random delay ends, the pad switches to cyan. The clock starts on the animation frame that paints that colour, so render time isn't counted against you. The tap uses the browser event's own timestamp. Display refresh rate and touch-screen latency still add a few milliseconds that no web page can remove, so compare scores on the same device.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which installs dependencies with `npm ci`, builds, and publishes `dist/` to GitHub Pages. In the repository settings, **Pages → Source** must be set to **GitHub Actions**.

The Vite `base` is `/playrush-reaction-test/`. If you rename the repository, update `base` in `vite.config.ts` and the URLs in `index.html`, `public/robots.txt` and `public/sitemap.xml`.

## SEO

- Descriptive title and meta description
- Canonical URL, Open Graph and Twitter card tags with a 1200×630 preview image
- `WebApplication` structured data (JSON-LD)
- `robots.txt` and `sitemap.xml`
- One `h1`, ordered headings and real text content explaining how to play

## Security and privacy

- Static site with no server, database or API keys
- Scores live only in the player's browser storage and can be cleared from the page
- No analytics or third-party scripts; fonts are bundled with the site

## License

Copyright © 2026 Malik Shawal Ali. All rights reserved. The code is public to view, not to reuse. See [LICENSE](LICENSE).
