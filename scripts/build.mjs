// Build step.
//
// The project cards and all the case studies used to exist only as
// JavaScript: index.html shipped an empty <div id="projectsGrid">, and each
// case-studies/<slug>/index.html was a 730-byte file with an empty <body>. That
// is fine for a browser and useless for everything else — a crawler, a LinkedIn
// or Slack unfurl, an ATS scraper, and any visitor whose script request fails
// all saw a blank page, and the case-study links are exactly the ones that get
// pasted into an application.
//
// This renders that content into the served HTML using the same functions the
// browser uses, so the two cannot drift. It also emits the Arabic page at /ar/,
// which needs its own URL to be indexable at all: hreflang pointed at
// "?lang=ar", a URL whose canonical said "/", so search engines were told to
// collapse the Arabic version into the English one.
//
// Run: npm run build   (CI runs it and fails if the output is not committed)

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const write = async (path, body) => {
  const target = new URL(path, root);
  await mkdir(new URL(".", target), { recursive: true });
  await writeFile(target, body);
  return fileURLToPath(target).slice(fileURLToPath(root).length).replace(/\\/g, "/");
};

const SITE = "https://kareemswidan.github.io";
const SLUGS = ["farahna", "smartstay", "velora", "nexora", "lexiguard", "dozo", "electrical"];

/* -------------------------------------------------------------------------- *
 * Loading the browser scripts in Node
 * -------------------------------------------------------------------------- */

// Any property access returns another callable stub, so a script can walk as
// deep into a fake DOM as it likes without the build having to model one.
function stub() {
  return new Proxy(function () {}, {
    get(target, key) {
      if (key === Symbol.toPrimitive || key === "toString" || key === "valueOf") return () => "";
      if (key === Symbol.iterator) return function* () {};
      if (key === "length") return 0;
      return stub();
    },
    set: () => true,
    apply: () => stub(),
    construct: () => stub()
  });
}

// case-study.js guards its bootstrap on `typeof document`, so it loads with no
// DOM at all. app.js runs its bootstrap unconditionally, so it gets the stubs —
// it publishes its model before any of that runs, and a stub that misses a
// method fails the build loudly instead of shipping stale HTML.
async function loadModel(file, key, { dom }) {
  const context = vm.createContext({
    console,
    URL,
    URLSearchParams,
    setTimeout: () => 0,
    ...(dom
      ? {
          window: stub(),
          document: stub(),
          location: stub(),
          history: stub(),
          localStorage: stub(),
          matchMedia: stub(),
          performance: stub(),
          requestAnimationFrame: () => 0,
          IntersectionObserver: stub()
        }
      : {})
  });
  try {
    new vm.Script(await read(file), { filename: file }).runInContext(context);
  } catch (error) {
    if (context[key] === undefined) throw error;
  }
  const model = context[key];
  if (!model) throw new Error(`${file} did not publish ${key}`);
  return model;
}

/* -------------------------------------------------------------------------- *
 * Small HTML helpers
 * -------------------------------------------------------------------------- */

const escapeAttr = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const stripTags = (html) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

// Replaces the content between one marker pair. Used so the generated blocks
// stay inside the hand-maintained index.html rather than owning the whole file.
function replaceRegion(html, name, body) {
  const open = `<!-- build:${name} -->`;
  const close = `<!-- /build:${name} -->`;
  const start = html.indexOf(open);
  const end = html.indexOf(close);
  if (start === -1 || end === -1) throw new Error(`missing ${open} … ${close} markers`);
  return html.slice(0, start + open.length) + body + html.slice(end);
}

// Finds the closing tag that matches the opening tag at `from`, counting nested
// tags of the same name so an <em> inside an <h1> cannot end the <h1> early.
function closingTagIndex(html, tag, from) {
  const pattern = new RegExp(`<(/)?${tag}\\b`, "gi");
  pattern.lastIndex = from;
  let depth = 1;
  let match;
  while ((match = pattern.exec(html))) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) return match.index;
  }
  throw new Error(`unbalanced <${tag}>`);
}

/* -------------------------------------------------------------------------- *
 * Cache busting
 * -------------------------------------------------------------------------- */

// style.css and app.js were pinned at "?v=19" and "?v=23" by hand. Editing
// either without remembering to bump the number serves a returning visitor the
// new HTML against their cached old stylesheet — the page arrives unstyled and
// nothing in the repo notices. Deriving the token from the file removes the step.
// Line endings are normalised first: a Windows checkout has CRLF where the CI
// runner has LF, and hashing the raw bytes gave the two machines different
// tokens for identical files — CI regenerated the pages and rejected them.
const assetVersion = async (file) =>
  createHash("sha1")
    .update((await read(file)).replace(/\r\n/g, "\n"))
    .digest("hex")
    .slice(0, 8);

const VERSIONED = ["style.css", "theme.css", "case-card.css", "app.js"];
const versions = Object.fromEntries(await Promise.all(VERSIONED.map(async (f) => [f, await assetVersion(f)])));
const caseStudyVersions = {
  "case-study.css": await assetVersion("case-study.css"),
  "case-study-page.js": await assetVersion("case-study-page.js"),
  "case-study-demo.js": await assetVersion("case-study-demo.js")
};

function stampVersions(html) {
  let out = html;
  for (const [file, version] of Object.entries(versions)) {
    const pattern = new RegExp(`(href|src)="((?:\\.\\./)*)${file.replace(".", "\\.")}(?:\\?v=[^"]*)?"`, "g");
    // Count the matches rather than compare before/after: on a second run the
    // stamp is already correct, and "the text did not change" is exactly what a
    // correct build looks like.
    const hits = (out.match(pattern) || []).length;
    if (hits === 0) throw new Error(`nothing referenced ${file} — the version stamp would be silently dropped`);
    out = out.replace(pattern, `$1="$2${file}?v=${version}"`);
  }
  return out;
}

/* -------------------------------------------------------------------------- *
 * Arabic page
 * -------------------------------------------------------------------------- */

// The same substitution translatePage() performs in the browser, applied to the
// file so /ar/ is a real Arabic document rather than an English one relabelled.
function translateHtml(html, dictionary) {
  const applyAttribute = (source, marker, attribute) =>
    source.replace(new RegExp(`(<[a-zA-Z][^>]*?)${marker}="([^"]+)"([^>]*>)`, "g"), (tag, before, key, after) => {
      const value = dictionary[key];
      if (value === undefined) return tag;
      const whole = before + `${marker}="${key}"` + after;
      const attributePattern = new RegExp(`\\s${attribute}="[^"]*"`);
      const replacement = ` ${attribute}="${escapeAttr(value)}"`;
      return attributePattern.test(whole) ? whole.replace(attributePattern, replacement) : whole.replace(/>$/, `${replacement}>`);
    });

  let out = html;
  const openTag = /<([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?\sdata-i18n="([^"]+)"[^>]*>/g;
  let match;
  const edits = [];
  while ((match = openTag.exec(out))) {
    const [tag, name, key] = match;
    if (tag.endsWith("/>")) continue;
    const start = match.index + tag.length;
    edits.push({ start, end: closingTagIndex(out, name, start), key });
  }
  // apply back to front so earlier offsets stay valid
  for (const edit of edits.reverse()) {
    const value = dictionary[edit.key];
    if (value !== undefined) out = out.slice(0, edit.start) + value + out.slice(edit.end);
  }

  out = applyAttribute(out, "data-i18n-aria", "aria-label");
  out = applyAttribute(out, "data-i18n-placeholder", "placeholder");
  return out;
}

// Every relative URL in the page moves one directory down. `poster` counts:
// leaving it out cost /ar/ its showreel still frame and a 404 in the console.
const URL_ATTRIBUTES = ["href", "src", "srcset", "poster"];

function rebase(html, prefix) {
  const pattern = new RegExp(`\\b(${URL_ATTRIBUTES.join("|")})="([^"]+)"`, "g");
  const out = html.replace(pattern, (whole, attribute, value) => {
    if (/^(https?:|mailto:|tel:|data:|#|\/)/i.test(value)) return whole;
    return `${attribute}="${prefix}${value}"`;
  });
  // Anything relative that is still not prefixed would 404 one directory down.
  const stragglers = [...out.matchAll(pattern)]
    .map((m) => m[2])
    .filter((value) => !/^(https?:|mailto:|tel:|data:|#|\/)/i.test(value) && !value.startsWith(prefix));
  if (stragglers.length) throw new Error(`rebase missed: ${[...new Set(stragglers)].join(", ")}`);
  return out;
}

/* -------------------------------------------------------------------------- *
 * Build
 * -------------------------------------------------------------------------- */

const portfolio = await loadModel("app.js", "PORTFOLIO_MODEL", { dom: true });
const caseStudies = await loadModel("case-study.js", "CASE_STUDY_MODEL", { dom: false });
const written = [];

/* 1 — project cards into index.html ---------------------------------------- */

const home = await read("index.html");
const sprite = (await read("assets/icons.svg")).trim();

// Every glyph the page references must have a symbol, or an icon silently
// renders as nothing — which is how "bi-filetype-ts", a name Bootstrap Icons
// does not define, sat in the tech rail as an empty box.
const referenced = new Set([...home.matchAll(/href="#(bi-[a-z0-9-]+)"/g)].map((m) => m[1]));
for (const source of [await read("app.js")]) {
  for (const match of source.matchAll(/href="#(bi-[a-z0-9-]+)"/g)) referenced.add(match[1]);
}
const missing = [...referenced].filter((id) => !sprite.includes(`id="${id}"`));
if (missing.length) throw new Error(`assets/icons.svg has no symbol for: ${missing.join(", ")}`);

const cards = portfolio.buildProjectsMarkup("en");
if ((cards.match(/class="projectCard/g) || []).length !== SLUGS.length) {
  throw new Error(`expected ${SLUGS.length} project cards, rendered ${(cards.match(/class="projectCard/g) || []).length}`);
}
const badges = portfolio.buildCertificationsMarkup("en");
if ((badges.match(/class="certificationCard"/g) || []).length !== portfolio.certifications.length) {
  throw new Error("a certification is missing from the rendered rail");
}
const stack = portfolio.buildStackMarkup("en");
if ((stack.match(/<button /g) || []).length !== portfolio.stackSkills.length) {
  throw new Error("a skill is missing from the rendered stack map");
}
const homeOut = stampVersions(
  replaceRegion(
    replaceRegion(replaceRegion(replaceRegion(home, "icons", sprite), "projects", cards), "certifications", badges),
    "stack",
    stack
  )
);
written.push(await write("index.html", homeOut));

/* 2 — one real HTML document per case study, in each language -------------- */

// English is the primary edition and keeps the short URL. Arabic gets its own
// indexable URL under /ar/ rather than living only in a localStorage flag on the
// English one, where a search engine and a shared link never see it. The two
// point at each other with hreflang and each is canonical to itself.
const EDITIONS = [
  {
    language: "en",
    dir: (slug) => `case-studies/${slug}/`,
    // how far the page sits from the repo root, and the portfolio index in its
    // own language: /case-studies/<slug>/ is two deep, and "/" is its home
    paths: { base: "../../", home: "../../index.html" },
    alt: (slug) => `../../ar/case-studies/${slug}/`,
    locale: "en_US",
    dir_attr: "ltr"
  },
  {
    language: "ar",
    dir: (slug) => `ar/case-studies/${slug}/`,
    // three deep, and its home is /ar/ — two up, not three
    paths: { base: "../../../", home: "../../index.html" },
    alt: (slug) => `../../../case-studies/${slug}/`,
    locale: "ar_PS",
    dir_attr: "rtl"
  }
];

const caseStudyUrl = (language, slug) => `${SITE}/${language === "ar" ? "ar/" : ""}case-studies/${slug}/`;

for (const slug of SLUGS) {
  const study = caseStudies.studies[slug];
  const name = (language) => (typeof study.title === "string" ? study.title : study.title[language]);
  if (!study) throw new Error(`case-study.js has no study named ${slug}`);
  const { tags } = portfolio.projects[portfolio.caseStudySlugs.indexOf(slug)];
  // A JPEG at the 1200x630 card size, not the WebP the page itself renders:
  // LinkedIn does not reliably unfurl a WebP og:image, and a case-study link is
  // exactly what gets pasted into an application.
  const image = `${SITE}/${study.image.replace(/^(\.\.\/)+/, "")}-og.jpg`;

  for (const edition of EDITIONS) {
    const { language, paths } = edition;
    const title = caseStudies.caseStudyTitle(study, language);
    const description = stripTags(study.summary[language]);
    const url = caseStudyUrl(language, slug);
    const body = caseStudies.buildCaseStudyBody(study, language, "light", { ...paths, tags });

    // A renderer that quietly returns undefined would publish empty pages that
    // still look fine in a browser, which is the exact failure this step exists
    // to remove. Fail the build instead.
    if (typeof body !== "string" || !body.includes("caseHero")) {
      throw new Error(`buildCaseStudyBody returned no page body for ${slug} (${language})`);
    }

    const page = `<!doctype html>
<html lang="${language}" dir="${edition.dir_attr}" data-theme="light" data-alt="${edition.alt(slug)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeAttr(title)}</title>
  <meta name="description" content="${escapeAttr(description)}">
  <meta name="author" content="Karim Swidan">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#f5f3ed">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${caseStudyUrl("en", slug)}">
  <link rel="alternate" hreflang="ar" href="${caseStudyUrl("ar", slug)}">
  <link rel="alternate" hreflang="x-default" href="${caseStudyUrl("en", slug)}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeAttr(title)}">
  <meta property="og:description" content="${escapeAttr(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeAttr(name(language))}${language === "ar" ? " — واجهة المنتج" : " interface"}">
  <meta property="og:locale" content="${edition.locale}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeAttr(title)}">
  <meta name="twitter:description" content="${escapeAttr(description)}">
  <meta name="twitter:image" content="${image}">
  <link rel="icon" href="${paths.base}favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${paths.base}case-study.css?v=${caseStudyVersions["case-study.css"]}">
  <script type="application/ld+json">
${JSON.stringify(
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url,
    image,
    inLanguage: language,
    author: { "@type": "Person", name: "Karim Swidan", url: `${SITE}/` },
    mainEntityOfPage: url,
    about: { "@type": "SoftwareApplication", name: name(language), url: study.live, applicationCategory: "WebApplication" }
  },
  null,
  2
)
  .split("\n")
  .map((line) => "  " + line)
  .join("\n")}
  </script>
  <!-- The body is server-rendered now, so the stored theme has to land before
       first paint or a dark-mode reader gets a white page and then a flash. -->
  <script>try{const t=localStorage.getItem("portfolioTheme");document.documentElement.dataset.theme=/^(light|dark|blend)$/.test(t)?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){}</script>
  <script src="${paths.base}case-study-page.js?v=${caseStudyVersions["case-study-page.js"]}" defer></script>${study.race ? `
  <script src="${paths.base}case-study-demo.js?v=${caseStudyVersions["case-study-demo.js"]}" defer></script>` : ""}
</head>
<body data-project="${slug}" data-rendered-language="${language}">${body}</body>
</html>
`;
    written.push(await write(edition.dir(slug) + "index.html", page));
  }
}

/* 3 — the Arabic page at its own indexable URL ----------------------------- */

// rebase first, then drop in the Arabic cards already built for "../" — doing it
// the other way round rewrites paths the card builder had already prefixed and
// leaves every project link pointing at ../../case-studies/.
const arabicBody = replaceRegion(
  rebase(translateHtml(homeOut, portfolio.translations.ar), "../"),
  "projects",
  portfolio.buildProjectsMarkup("ar", "../")
);
const arabicWithBadges = replaceRegion(
  replaceRegion(arabicBody, "certifications", portfolio.buildCertificationsMarkup("ar", "../")),
  "stack",
  portfolio.buildStackMarkup("ar", "../")
);

// The <head> is the half translatePage() never touches, and it is the only half
// a search engine or a link unfurl reads. Each swap must land, or the Arabic
// page silently goes back to advertising itself in English.
const AR_TITLE = "كريم سويدان | مطوّر Full-Stack";
const AR_DESCRIPTION = "منتجات ويب ثنائية اللغة جاهزة للإنتاج — من واجهات مصقولة إلى أنظمة آمنة ونشر سحابي.";
const EN_DESCRIPTION = "Bilingual, production-ready web products—from polished interfaces to secure systems and cloud deployment.";

const arabicHead = [
  ['<html lang="en" dir="ltr">', '<html lang="ar" dir="rtl" data-base="../">'],
  [
    '<meta name="description" content="Karim Swidan — Full-Stack Developer building bilingual, production-ready web products.">',
    '<meta name="description" content="كريم سويدان — مطوّر Full-Stack يبني منتجات ويب ثنائية اللغة جاهزة للإنتاج.">'
  ],
  ["<title>Karim Swidan | Full-Stack Developer</title>", `<title>${AR_TITLE}</title>`],
  [`<link rel="canonical" href="${SITE}/">`, `<link rel="canonical" href="${SITE}/ar/">`],
  ['<meta property="og:title" content="Karim Swidan | Full-Stack Developer">', `<meta property="og:title" content="${AR_TITLE}">`],
  [`<meta property="og:description" content="${EN_DESCRIPTION}">`, `<meta property="og:description" content="${AR_DESCRIPTION}">`],
  [`<meta property="og:url" content="${SITE}/">`, `<meta property="og:url" content="${SITE}/ar/">`],
  ['<meta property="og:image:alt" content="Karim Swidan — Full-Stack Developer">', '<meta property="og:image:alt" content="كريم سويدان — مطوّر Full-Stack">'],
  ['<meta property="og:locale" content="en_US">', '<meta property="og:locale" content="ar_PS">'],
  ['<meta property="og:locale:alternate" content="ar_PS">', '<meta property="og:locale:alternate" content="en_US">'],
  ['<meta name="twitter:title" content="Karim Swidan | Full-Stack Developer">', `<meta name="twitter:title" content="${AR_TITLE}">`],
  [`<meta name="twitter:description" content="${EN_DESCRIPTION}">`, `<meta name="twitter:description" content="${AR_DESCRIPTION}">`],
  // both editions play the same English cut, and both turn its Arabic subtitles on by default
  [' srclang="ar" label="Arabic" default>', ' srclang="ar" label="العربية" default>'],
  // the projects grid, the stack map and the certification rail all carry this marker
  ['data-rendered-language="en"', 'data-rendered-language="ar"', 3]
];

let arabic = arabicWithBadges;
for (const [from, to, expected = 1] of arabicHead) {
  const hits = arabic.split(from).length - 1;
  if (hits !== expected) {
    throw new Error(`Arabic head rewrite expected ${expected} of "${from.slice(0, 60)}", found ${hits}`);
  }
  arabic = arabic.split(from).join(to);
}

written.push(await write("ar/index.html", arabic));

/* 3b — the legacy product-tour pages share the stylesheet ------------------ */

// They are not generated, but they load style.css too, so they need the same
// content-derived token or they render the tour against a cached old stylesheet.
for (const file of ["smartstay.html", "velora.html", "electrical.html"]) {
  const page = await read(file);
  const stamped = page.replace(/href="style\.css(?:\?v=[^"]*)?"/g, `href="style.css?v=${versions["style.css"]}"`);
  if (stamped === page && !page.includes(`style.css?v=${versions["style.css"]}`)) {
    throw new Error(`${file} no longer references style.css`);
  }
  if (stamped !== page) written.push(await write(file, stamped));
}

/* 4 — sitemap ------------------------------------------------------------- */

const urls = [
  [`${SITE}/`, "1.0"],
  [`${SITE}/ar/`, "0.9"],
  [`${SITE}/cv.html`, "0.7"],
  ...SLUGS.map((slug) => [`${SITE}/case-studies/${slug}/`, "0.8"]),
  ...SLUGS.map((slug) => [`${SITE}/ar/case-studies/${slug}/`, "0.7"])
];
written.push(
  await write(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([loc, priority]) => `  <url><loc>${loc}</loc><priority>${priority}</priority></url>`).join("\n")}
</urlset>
`
  )
);

console.log("built:\n" + written.map((file) => "  " + file).join("\n"));
