# Karim Swidan — Portfolio

Live at https://kareemswidan.github.io/

[![CI](https://github.com/kareemswidan/kareemswidan.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/kareemswidan/kareemswidan.github.io/actions/workflows/ci.yml)

Bilingual, responsive full-stack developer portfolio with seven projects, a one-page CV, three colour themes, and an engineering case study for every project.

The portfolio also includes verified automated-test evidence, a privacy-safe academic recommendation, worldwide availability, structured profile data, a sitemap, a web app manifest and share metadata.

![Karim Swidan portfolio](https://kareemswidan.github.io/og.jpg)

## Highlights

- Seven engineering case studies in their products' own colours. The Farahna one includes a playable illustration of its one-booking-per-date rule (`case-study-demo.js`).
- An interactive stack map that traces each skill to the projects that use it, read from the same tags the project cards print.
- Bilingual English/Arabic content with complete RTL/LTR behavior.
- Three accessible themes (dark burgundy, warm sand with burgundy, light beige), reduced-motion support, and keyboard-friendly controls.
- One-page downloadable CV, project tour video, and direct contact actions.
- Search-engine metadata, Open Graph cards, sitemap, robots policy, and installable web app manifest.
- Dependency-free static delivery through GitHub Pages with automated verification.

## Technology

Semantic HTML, modern CSS, vanilla JavaScript, responsive images, WebP media, GitHub Pages, and GitHub Actions.

## Build

`index.html`, `sitemap.xml` and every page under `ar/` and `case-studies/` are
generated, so a crawler, a link preview or a visitor whose script request fails
still gets the whole page rather than an empty `<div>` for a script to fill.

English is the primary edition and keeps the short URLs; Arabic is published
beside it at its own indexable address, and the two point at each other with
`hreflang`:

| | English | Arabic |
|---|---|---|
| Portfolio | `/` | `/ar/` |
| Case study | `/case-studies/<slug>/` | `/ar/case-studies/<slug>/` |

`case-study.js` holds the study data and the renderer as a build-time module —
no browser loads it. Each rendered page ships `case-study-page.js` (2KB) for the
theme and language controls instead of the 46KB renderer.

```bash
npm run build
```

Edit the data in `app.js` (`projects`, `projectOutcomes`) or `case-study.js`
(`studies`), run the build, and commit the regenerated pages. CI runs the build
and fails if the committed output is stale.

Icons are an inline SVG sprite in `assets/icons.svg` — only the glyphs the site
uses, vendored from Bootstrap Icons (MIT) so no icon font is fetched from a CDN.

To have the contact form post messages itself rather than hand the visitor a
prefilled WhatsApp and email link, set `CONTACT_ENDPOINT` in `app.js` to a form
endpoint that accepts a JSON `POST`.

## CV

`cv.html` is the one source of the CV. `scripts/cv/build.mjs` prints it to PDF,
so the page and the download cannot disagree:

```bash
npm run cv:pdf
```

That writes `Karim_Swidan_CV.pdf`, plus the same file under the two names
earlier applications link to. The script refuses to write a CV that runs past
one page, and `npm test` fails when the PDFs are older than `cv.html`.

## Showreel

The 52-second film is drawn by `scripts/showreel/reel.html`, where every frame is
a function of time, over a soundtrack synthesised by `music.py`. To rebuild both
language editions after a project or a line of text changes:

```bash
node scripts/showreel/render.mjs
```

It needs ffmpeg and Python with numpy. Open `reel.html?lang=en&play` to watch it
without rendering.

## Run and verify locally

```bash
npm install
npm test
npm run test:layout
```

`npm test` checks the public project data, essential content, case-study links,
responsive layout hooks, accessibility affordances, and deployment metadata.
`npm run test:layout` measures the rendered boxes in a real browser and needs
Chromium (`npx playwright install chromium`).
