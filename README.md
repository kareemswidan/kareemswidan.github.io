# Kareem Swidan — Portfolio

Live at https://kareemswidan.github.io/

[![CI](https://github.com/kareemswidan/kareemswidan.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/kareemswidan/kareemswidan.github.io/actions/workflows/ci.yml)

Bilingual, responsive full-stack developer portfolio with six public projects, a two-page CV, light/dark themes, and an engineering case study for every project.

The portfolio also includes verified automated-test evidence, a privacy-safe academic recommendation, worldwide availability, structured profile data, a sitemap, a web app manifest and share metadata.

![Kareem Swidan portfolio](https://kareemswidan.github.io/og.jpg)

## Highlights

- Six detailed engineering case studies with responsive product screenshots.
- Bilingual English/Arabic content with complete RTL/LTR behavior.
- Accessible light and dark themes, reduced-motion support, and keyboard-friendly controls.
- Downloadable ATS and visual CV editions, project tour video, and direct contact actions.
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

`scripts/cv/` holds the two ReportLab generators that produce the PDFs, plus the
portrait they embed. They were written outside this repo and never committed, so
for a while the downloadable CV could not be corrected at all — and reprinting it
from `cv.html` instead quietly dropped Core Competencies, the graduation-project
entry, the training courses and the per-project links, because `cv.html` is the
shorter document. Both are in version control now.

```bash
pip install reportlab
npm run cv:pdf
```

That regenerates `Kareem_Swidan_Full_Stack_CV.pdf` (designed, two pages) and
`Kareem_Swidan_ATS_CV.pdf` (single column, no colour, selectable text for
applicant tracking systems).

ReportLab draws straight onto a canvas and never paginates, so a new section
pushes content off the bottom of the page, where it still extracts as text and
is simply invisible. `build_designed_cv.py` measures the final Y on both pages
and refuses to write the file if either one clears the footer.

`cv.html` is a separate, shorter edition of the same CV. It is not the source
for the PDFs.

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
