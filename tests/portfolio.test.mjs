import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { access, readFile, stat } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
// the order of `projects` in app.js, which the stack map numbers them by
const slugs = ["smartstay", "velora", "nexora", "lexiguard", "dozo", "electrical", "farahna"];

test("the opening screen shows once per session, only with JavaScript and motion on, and a press ends it", async () => {
  const [home, app, styles] = await Promise.all([read("index.html"), read("app.js"), read("style.css")]);
  assert.match(home, /<div class="intro" aria-hidden="true">/, "the opening screen is decoration, hidden from assistive technology");
  assert.match(home, /sessionStorage\.getItem\("introSeen"\)/, "a repeat visit in the same session must skip the screen");
  assert.match(home, /matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches/, "reduced motion must never start the screen");
  assert.match(styles, /\.introOn \.intro \{ display: grid;/, "the screen shows only under introOn, so no JavaScript means no screen");
  assert.match(app, /classList\.remove\("introOn"\)/, "a press must end the screen at once");
});

test("portfolio links every project to an independent case study", async () => {
  const [home, app] = await Promise.all([read("index.html"), read("app.js")]);
  assert.match(home, /case-card\.css/);
  assert.match(app, /caseStudySlugs/);
  assert.match(app, /const displayOrder=\[6,0,3,1,2,4,5\]/);
  assert.match(app, /case-studies\/\$\{slug\}\//);
  for (const slug of slugs) {
    const page = "case-studies/" + slug + "/index.html";
    await access(new URL(page, root));
    assert.match(await read(page), new RegExp('data-project="' + slug + '"'));
  }
});

test("world-class upgrade ships all eight portfolio improvements", async () => {
  const [home, app, styles] = await Promise.all([
    read("index.html"),
    read("app.js"),
    read("style.css")
  ]);

  // Derive the cut under test from the page rather than naming one here, so the
  // test can never demand a different build than the site actually serves.
  const source = home.match(/<source src="(media\/karim-swidan-showreel-v(\d+)-en\.mp4)"/);
  assert.ok(source, "index.html must reference an encoded showreel");
  const poster = home.match(/poster="(media\/karim-swidan-showreel-v\d+-en-poster\.jpg)"/);
  assert.ok(poster, "the showreel must ship a poster frame");

  // v7-v13 and v16-v18 built their opening from another creator's footage and
  // must never reach production. v19 is drawn from scratch by scripts/showreel.
  const borrowed = [7, 8, 9, 10, 11, 12, 13, 16, 17, 18];
  assert.ok(!borrowed.includes(Number(source[2])),
    `showreel v${source[2]} is built on borrowed footage and cannot be published`);
  assert.equal(poster[1], source[1].replace(".mp4", "-poster.jpg"),
    "the poster must belong to the cut being served");

  const video = await stat(new URL(source[1], root));
  await access(new URL(poster[1], root));
  assert.ok(video.size > 1_000_000, "portfolio story should be a real encoded video");
  assert.match(home, /id="storyDialog"/); assert.match(home, /<track kind="subtitles" src="media\/[^"]+\.vtt" srclang="ar" label="Arabic" default>/, "the English cut must turn its Arabic subtitles on by default");
  // both editions play the English cut, and both turn its Arabic subtitles on by default
  const arabic = await read("ar/index.html");
  const arabicCut = source[1];
  assert.ok(arabic.includes('<source src="../' + arabicCut + '"') && arabic.includes('poster="../' + arabicCut.replace(".mp4", "-poster.jpg") + '"') && arabic.includes('srclang="ar" label="العربية" default>'));
  assert.ok((await stat(new URL(arabicCut, root))).size > 1_000_000);
  await access(new URL(arabicCut.replace(".mp4", "-poster.jpg"), root));
  assert.match(home, /<b>1080p<\/b>/); const captions = home.match(/<track kind="subtitles" src="(media\/[^"]+\.vtt)"/); assert.ok(captions, "the English cut must ship Arabic subtitles"); assert.ok((await stat(new URL(captions[1], root))).size > 200);
  // the superseded cut must not linger next to the one in use
  await assert.rejects(access(new URL("media/kareem-swidan-showreel-v6.mp4", root)));
  assert.match(home, /id="about"/);
  assert.match(home, /class="credibilityRail"/);
  assert.match(home, /class="hireFacts"/);
  assert.match(home, /<strong data-count="\d+">/);
  assert.match(app, /projectOutcomes/);
  assert.match(app, /featuredProject/);
  assert.match(app, /setupProjectMotion/);
  assert.match(styles, /prefers-reduced-motion/);
  assert.match(styles, /\.contactSection\s*\{[^}]*margin-block:\s*96px\s+95px/);
});

test("case studies include the complete engineering evidence model", async () => {
  const source = await read("case-study.js");
  for (const slug of slugs) assert.match(source, new RegExp("^  " + slug + ": \\{", "m"));
  for (const section of ["problem", "roleText", "stack", "architecture", "challenges", "evidence", "quality"]) {
    assert.match(source, new RegExp("\\b" + section + ":"));
  }
  // A project offers its live demo and its case study, and nothing else.
  for (const slug of slugs) {
    const page = await read("case-studies/" + slug + "/index.html");
    const hero = page.match(/class="shell caseHero"[\s\S]*?<\/section>/)[0];
    assert.equal((hero.match(/<a /g) || []).length, 1, slug + " should offer one link, to its demo");
    assert.match(hero, />Open the live demo</, slug);
    assert.doesNotMatch(page.split("<body")[1], /github\.com/, slug + " links to its source");
  }
  // case-study.js is a build-time module now: it holds the studies and the
  // renderer, and scripts/build.mjs turns them into HTML. The controls a
  // rendered page still needs live in the small runtime that ships instead.
  const runtime = await read("case-study-page.js");
  assert.match(runtime, /portfolioLanguage/);
  assert.match(runtime, /portfolioTheme/);
  assert.ok(runtime.length < 4000, "the case-study runtime should stay small, got " + runtime.length + " bytes");
  assert.doesNotMatch(source, /document\.body\.innerHTML/, "nothing should render a case study in the browser any more");
});

test("CV, portrait and public contact destinations remain available", async () => {
  const home = await read("index.html");
  await access(new URL("Karim_Swidan_CV.pdf", root));
  await access(new URL("kareem-swidan-v2.webp", root));
  assert.match(home, /class="button ghost" href="Karim_Swidan_CV\.pdf"/);
  assert.match(home, /kareem-swidan-v2\.webp/);
  assert.match(home, /fetchpriority="high"/);
  assert.match(home, /linkedin\.com\/in\/kareem-swidan\//);
  assert.doesNotMatch(home, /kareem-swidan-21b064263/);
  assert.match(home, /github\.com\/kareemswidan/);
  assert.match(home, /mailto:kareemswidan11@gmail\.com/);
  assert.match(home, /bi-envelope/);
  assert.match(home, /class="hireEmail"/);
  assert.match(home, />kareemswidan11@gmail\.com</);
  assert.match(home, /class="formSocials"/);
  assert.equal((home.match(/class="formSocials"[\s\S]*?<\/div>/g) || []).length, 1);
  assert.doesNotMatch(home, /bi-instagram/);
  assert.match(home, /wa\.me\/972598934925/);
  assert.doesNotMatch(home, /01 \/ 06/);
});

test("the first two projects are featured side by side, and the other five sit in one carousel with a count and two arrows", async () => {
  const [home, arabic, app, styles] = await Promise.all([read("index.html"), read("ar/index.html"), read("app.js"), read("style.css")]);
  for (const [where, page] of [["index.html", home], ["ar/index.html", arabic]]) {
    const start = page.indexOf('id="projects"');
    const section = page.slice(start, page.indexOf("</section>", start));
    const [featured, more] = section.split('<div class="projectsMore"');
    assert.ok(more, where + " needs the carousel block after the featured pair");
    const order = [...new Set([...featured.matchAll(/case-studies\/([a-z]+)\//g)].map(match => match[1]))];
    assert.deepEqual(order, ["farahna", "smartstay"], where + " leads with Farahna, then SmartStay");
    assert.equal((featured.match(/class="projectCard featuredProject"/g) || []).length, 2, where + " features exactly two projects");
    assert.equal((more.match(/class="projectCard compactProject"/g) || []).length, 5, where + " carries the other five in the carousel");
    assert.match(more, /class="projectsCountNumber">05</, where + " counts the carousel");
    assert.match(more, /data-carousel="prev"/, where + " needs a previous arrow");
    assert.match(more, /data-carousel="next"/, where + " needs a next arrow");
  }
  assert.match(app, /function setupCarousel/);
  assert.match(styles, /scroll-snap-type: x mandatory/);
});

test("all seven projects use optimized original device mockups", async () => {
  const app = await read("app.js");
  for (const slug of slugs) {
    const asset = `media/project-mockups/${slug}-mockup.webp`;
    await access(new URL(asset, root));
    assert.match(app, new RegExp(asset.replace(/[/.]/g, "\\$&")));
  }
  assert.equal((app.match(/width="1600" height="900"/g) || []).length, 1);
});

test("portfolio keeps bilingual, theme and motion controls", async () => {
  const [home, app, styles, themes, study] = await Promise.all([read("index.html"), read("app.js"), read("style.css"), read("theme.css"), read("case-study.css")]);
  assert.match(home, /id="languageToggle"/);
  // darkest to lightest, offered on every page
  for (const page of ["index.html", "ar/index.html", ...slugs.flatMap((slug) => ["case-studies/" + slug + "/index.html", "ar/case-studies/" + slug + "/index.html"])]) {
    const choices = [...(await read(page)).matchAll(/data-theme-choice="(\w+)"/g)].map((m) => m[1]);
    assert.deepEqual(choices, ["dark", "blend", "light"], page);
  }
  // the two stylesheets each carry both palettes, and must not drift apart
  for (const name of ["dark", "blend"]) {
    const tokens = (css) => Object.fromEntries([...css.split(':root[data-theme="' + name + '"] {')[1].split("}")[0].matchAll(/--([\w-]+): ([^;]+);/g)].map((m) => [m[1], m[2]]));
    const [site, pages] = [tokens(themes), tokens(study)];
    for (const token of ["ink", "paper", "card", "muted", "line"]) assert.equal(pages[token], site[token], name + " --" + token);
    assert.equal(pages["theme-accent"], site.accent, name + " accent");
  }
  assert.match(app, /portfolioLanguage/);
  assert.match(app, /portfolioTheme/);
  assert.match(app, /IntersectionObserver/);
  assert.match(styles, /prefers-reduced-motion/);
});

test("interactive portfolio layer includes the eight requested premium upgrades", async () => {
  const [home, app, styles] = await Promise.all([read("index.html"), read("app.js"), read("style.css")]);

  assert.match(home, /class="projectFilters"/);
  assert.equal((home.match(/data-project-filter=/g) || []).length, 4);
  assert.match(app, /projectCategories/);
  assert.match(app, /applyProjectFilter/);

  assert.match(home, /id="contactForm"/);
  assert.match(home, /name="name"/);
  assert.match(home, /name="email"/);
  assert.match(home, /name="message"/);
  assert.match(home, /<span data-i18n="contact\.send">Send message<\/span>/);
  assert.match(home, /bi-send/);
  assert.doesNotMatch(home, /Continue in WhatsApp/);
  assert.match(app, /setupContactForm/);
  assert.match(app, /wa\.me\/972598934925\?text=/);

  assert.match(home, /class="techRail"/);
  assert.match(styles, /@keyframes techRail/);
  assert.equal((home.match(/class="expertiseGrid"/g) || []).length, 1);
  assert.equal((home.match(/expertise\.(?:frontend|backend|data|delivery|cloud|quality)Title/g) || []).length, 6);

  assert.match(home, /data-count="7"/);
  assert.match(home, /<strong data-count="\d+">/);
  assert.match(app, /animateProofCounters/);
  assert.match(styles, /\.projectCard:focus-within/);

  assert.doesNotMatch(home, /class="portraitSocialDock"/);
  assert.match(app, /setupNavigationSpy/);
  assert.match(app, /aria-current/);
  assert.match(styles, /\.projectsFeatured\.isSingle/);
  assert.doesNotMatch(home, /class="emailLink"/);
  assert.doesNotMatch(home, />Download CV</);

  for (const key of ["projects.filterAll", "expertise.cloudTitle", "contact.formTitle"]) {
    assert.ok((app.match(new RegExp(key.replace(".", "\\."), "g")) || []).length >= 2, `${key} should exist in both languages`);
  }
});

test("the page text publishes professional proof without any recommender contact data", async () => {
  const [home, app] = await Promise.all([read("index.html"), read("app.js")]);
  assert.match(home, /id="proof"/);
  assert.match(home, /Hassan M\. Dawoud/);
  assert.match(app, /"proof\.qualityTitle":"\d+ automated checks passing"/);
  assert.match(app, /نجاح \d+ اختبارًا آليًا/);
  // The letter file is published as the recommender wrote it, at the owner's
  // choice, so its mobile and work address are visible inside the PDF. The page
  // text still names only the recommender and his role: no contact detail goes
  // into the HTML or the script.
  assert.doesNotMatch(home + app, /\+?970\s*59\s*213\s*9246/);
  assert.doesNotMatch(home + app, /hassan@alaqsa\.edu\.ps/i);
  assert.doesNotMatch(home + app, /\+970\s*59\s*568\s*7828/);
  assert.doesNotMatch(home + app, /abdelrafe\.elzamly@alaqsa\.edu\.ps/i);
});

test("the full recommendation letter opens from the proof section in both languages", async () => {
  const [home, arHome] = await Promise.all([read("index.html"), read("ar/index.html")]);
  // Only the link and the file are checked here; the redaction was checked by eye on the rendered page.
  assert.match(home, /<a class="button ghost" href="media\/recommendation-letter\.pdf" target="_blank" rel="noreferrer">/);
  assert.match(arHome, /<a class="button ghost" href="\.\.\/media\/recommendation-letter\.pdf" target="_blank" rel="noreferrer">/);
  const letter = await readFile(new URL("media/recommendation-letter.pdf", root));
  assert.equal(letter.subarray(0, 5).toString("latin1"), "%PDF-");
});

test("portfolio exposes crawlable SEO metadata and current Cloudflare deployments", async () => {
  const [home, app, studies, electrical, robots, sitemap, manifest, readme] = await Promise.all([
    read("index.html"),
    read("app.js"),
    read("case-study.js"),
    read("electrical.html"),
    read("robots.txt"),
    read("sitemap.xml"),
    read("manifest.webmanifest"),
    read("README.md")
  ]);
  assert.match(home, /application\/ld\+json/);
  assert.match(home, /"@type": "ProfilePage"/);
  assert.match(app, /smartstay-palestine\.kareemswidan11\.workers\.dev/);
  assert.match(app, /velora-mobility\.kareemswidan11\.workers\.dev/);
  assert.match(app, /kareem-product-suite\.kareemswidan11\.workers\.dev\/nexora"/);
  assert.match(app, /kareem-product-suite\.kareemswidan11\.workers\.dev\/lexiguard"/);
  assert.doesNotMatch(app + studies + electrical, /chatgpt\.site/);
  // Case-study galleries used to hotlink raw.githubusercontent.com. It is rate
  // limited, so a random case study 404'd and reddened CI on most runs.
  assert.doesNotMatch(studies, /raw\.githubusercontent\.com/);
  assert.match(robots, /Sitemap:/);
  assert.match(sitemap, /case-studies\/lexiguard/);
  assert.match(manifest, /Karim Swidan/);

  // smartstay.html, velora.html and electrical.html predate the case studies and
  // shipped with no metadata at all, while cv.html links to them — three thin
  // pages competing with the real case studies for the same project names.
  for (const [tour, slug] of [["smartstay.html", "smartstay"], ["velora.html", "velora"], ["electrical.html", "electrical"]]) {
    const page = await read(tour);
    assert.match(
      page,
      new RegExp('<link rel="canonical" href="https://kareemswidan\\.github\\.io/case-studies/' + slug + '/">'),
      tour + " must point its ranking signals at the case study"
    );
    assert.match(page, /<meta name="description" content="[^"]{40,}">/, tour + " has no description");
  }
  assert.match(home, /<link rel="canonical" href="https:\/\/kareemswidan\.github\.io\/">/);
  assert.doesNotMatch(home + robots + sitemap, /github\.io\/kareem-swidan-portfolio/);
  // the CI badge must track the repo that actually builds the site; pointed at
  // kareem-swidan-portfolio the workflow does not exist there and it rendered empty
  assert.match(readme, /!\[CI\]\(https:\/\/github\.com\/kareemswidan\/kareemswidan\.github\.io\/actions\/workflows\/ci\.yml\/badge\.svg\)/);
  assert.doesNotMatch(readme, /kareem-swidan-portfolio\/actions/);
});

test("intrinsic size attributes cannot override the CSS box of an image", async () => {
  const [home, styles] = await Promise.all([read("index.html"), read("style.css")]);

  // width/height attributes are kept for CLS, but the browser maps them to
  // presentational hints. Without height:auto the height hint outlives every
  // author rule that only sets width, aspect-ratio is dropped, and the image
  // renders at its full intrinsic height.
  const sized = home.match(/<img[^>]*\bheight="\d+"[^>]*>/g) || [];
  assert.ok(sized.length > 0, "portrait should keep its intrinsic size attributes");
  for (const tag of sized) assert.match(tag, /\bwidth="\d+"/, "a height attribute needs its width partner");

  assert.match(styles, /^img \{[^}]*height: auto[^}]*\}/m);
  assert.match(styles, /^\.portraitCard img \{[^}]*height: auto[^}]*\}/m);
  assert.match(styles, /^\.portraitCard img \{[^}]*aspect-ratio: 4 \/ 4\.5[^}]*\}/m);
});

test("contact form reaches Karim without depending on WhatsApp", async () => {
  const app = await read("app.js");
  assert.match(app, /mailto:kareemswidan11@gmail\.com\?subject=/);
  assert.match(app, /wa\.me\/972598934925\?text=/);
  // the WhatsApp handoff must never replace the page and strand the visitor
  assert.doesNotMatch(app, /window\.location\.href=whatsappUrl/);
  for (const key of ["contact.viaWhatsapp", "contact.viaEmail", "contact.mailSubject"]) {
    assert.equal((app.match(new RegExp(key.replace(".", "\\."), "g")) || []).length, 3, key + " needs both languages plus its use");
  }
});

test("no oversized or orphaned assets ship to production", async () => {
  const og = await stat(new URL("og.jpg", root));
  assert.ok(og.size < 300_000, "social card should stay under 300KB, got " + Math.round(og.size / 1024) + "KB");
  const home = await read("index.html");
  assert.match(home, /og\.jpg/);
  assert.doesNotMatch(home, /og\.png/);
  for (const gone of ["og.png", "kareem-swidan-v2.jpeg", "hero-fullstack-v2.b64", "media/kareem-swidan-showreel-v3.mp4", "media/kareem-swidan-story.mp4"]) {
    await assert.rejects(access(new URL(gone, root)), gone + " is unreferenced and should not be published");
  }
});

test("every published page and document is reachable", async () => {
  const [home, app, cv, sitemap, styles] = await Promise.all([
    read("index.html"), read("app.js"), read("cv.html"), read("sitemap.xml"), read("style.css")
  ]);

  // keyboard users hit the whole nav before the content; the target needs tabindex
  // or the browser scrolls without moving focus
  assert.match(home, /class="skipLink" href="#top"/);
  assert.match(home, /<main id="top" tabindex="-1">/);
  assert.match(styles, /\.skipLink:focus \{[^}]*top: 12px/);

  // cv.html shipped but nothing on the site linked to it
  assert.match(home, /href="cv\.html"/);
  assert.match(sitemap, /<loc>https:\/\/kareemswidan\.github\.io\/cv\.html<\/loc>/);

  // cv.html was a dead end with no metadata and no way back
  assert.match(cv, /<link rel="canonical" href="https:\/\/kareemswidan\.github\.io\/cv\.html">/);
  assert.match(cv, /<meta name="description"/);
  assert.match(cv, /href="\.\/"/);
  assert.match(cv, /href="Karim_Swidan_CV\.pdf"/);

  for (const key of ["nav.skip", "footer.cvWeb", "footer.cvPdf"]) {
    assert.equal((app.match(new RegExp('"' + key.replace(".", "\\.") + '"', "g")) || []).length, 2, key + " needs both languages");
  }
});

test("the published check count is the number of checks that actually run", async () => {
  // "33 automated checks" was a hand-tallied cross-project sum. Nobody could
  // reproduce it from this repo, in the one section that asks to be verified.
  const [app, home, suite, layout] = await Promise.all([
    read("app.js"), read("index.html"),
    read("tests/portfolio.test.mjs"), read("tests/layout.test.mjs")
  ]);
  const count = (source) => (source.match(/^test\(/gm) || []).length;
  const content = count(suite);
  const browser = count(layout);
  const total = content + browser;

  assert.match(home, new RegExp('data-count="' + total + '">' + total + '<'));
  assert.match(app, new RegExp('"' + total + ' automated checks passing"'));
  // The <h3> carries the same sentence as static markup. The script rewrites it
  // on load, so a stale number here is invisible in a browser and still served
  // to crawlers and to view-source. It drifted to 33 exactly that way.
  assert.match(home, new RegExp('data-i18n="proof.qualityTitle">' + total + ' automated checks passing<'));
  // This used to be doesNotMatch(/\b33 automated checks/), pinned to the
  // hand-tallied number that once shipped — so the suite failed the day it
  // legitimately grew to 33 checks. Assert the shape, not one banned value: no
  // count may appear anywhere on the page except the one the suites produce.
  // The lookbehind skips a project's own ratio — "5/5 automated checks passing"
  // on a card is a different number about a different repo.
  for (const [, found] of home.matchAll(/(?<!\/)\b(\d+) automated checks/g)) {
    assert.equal(Number(found), total, "a stale check count is still in index.html");
  }
  assert.match(app, new RegExp("نجاح " + total + " اختبارًا آليًا"));
  assert.match(app, new RegExp('"' + content + " content and metadata checks plus " + browser + " browser layout checks"));
  assert.match(app, new RegExp('"' + content + " اختبار محتوى وبيانات وصفية و" + browser + " (?:اختبارات|اختبار) تخطيط"));
});

test("Arabic leads its own font stack instead of falling through Manrope", async () => {
  const styles = await read("style.css");
  // Manrope carries no Arabic glyphs, so every Arabic glyph was arriving by
  // fallback. In RTL the Arabic face has to be the one that is asked for.
  assert.match(styles, /\[dir="rtl"\] body \{[^}]*font-family: "IBM Plex Sans Arabic", Manrope/);
});

test("footer links keep a touch-sized hit area on phones", async () => {
  const styles = await read("style.css");
  // 9px footer text gave the CV and back-to-top links a 15px tall target
  const mobile = styles.slice(styles.indexOf("@media (max-width: 560px)"));
  assert.match(mobile, /footer a \{[^}]*min-height: 44px/);
});

test("a sent contact form puts the visitor on the send action", async () => {
  const app = await read("app.js");
  // the prefilled links used to append silently below the fold
  assert.match(app, /whatsappLink\.focus\(\)/);
  assert.match(app, /whatsappLink\.scrollIntoView/);
  assert.match(app, /prefers-reduced-motion: reduce/);
  // and it still must not depend on WhatsApp being installed
  assert.match(app, /mailLink/);
});

test("every project states its evidence as a count somebody can reproduce", async () => {
  // DOZO used to read "Auth, sessions and persistence verified" while its repo
  // ran no tests at all. A word cannot be checked; a ratio can.
  const app = await read("app.js");
  const claims = [...app.matchAll(/title:"([^"]+)"[\s\S]{0,1500}?evidence:\{en:"([^"]*)",ar:"([^"]*)"/g)];
  assert.equal(claims.length, slugs.length, "every project card needs an evidence claim");
  for (const [, title, en, ar] of claims) {
    assert.match(en, /^\d+\/\d+ /, title + " must lead with a count in English");
    assert.match(ar, /\d+\/\d+/, title + " must carry the same count in Arabic");
  }
});

test("the served HTML carries the work, not an empty div for a script to fill", async () => {
  // index.html used to ship <div id="projectsGrid"></div> and nothing else. The
  // six projects — the whole point of the page — existed only after app.js ran,
  // so a link preview, a crawler that does not execute scripts, and any visitor
  // whose script request failed all got a portfolio with no portfolio in it.
  const home = await read("index.html");
  assert.match(home, /<!-- build:projects -->/, "index.html needs the generated region markers");
  assert.equal((home.match(/class="projectCard/g) || []).length, slugs.length, "all the cards belong in the served HTML");

  for (const title of ["Farahna", "SmartStay AI Palestine", "Velora Mobility", "Nexora", "LexiGuard AI", "DOZO Intelligence", "Electrical Solutions"]) {
    assert.match(home, new RegExp("<h3>" + title + "</h3>"), title + " is missing from the markup");
  }
  for (const slug of slugs) {
    assert.match(home, new RegExp('href="case-studies/' + slug + '/"'), slug + " case study is not linked from the served HTML");
  }
  // and the client must not throw that markup away on load
  const app = await read("app.js");
  assert.match(app, /grid\.dataset\.renderedLanguage!==language/, "app.js should hydrate the served cards, not re-render them");
});

test("every case study is a document a crawler and a link preview can read", async () => {
  // These were 730-byte files whose entire <body> was one <script> tag, and the
  // Arabic edition existed only as a localStorage flag on the English URL — a
  // translation no search engine and no shared link could ever reach.
  const editions = [
    { language: "ar", dir: (slug) => "ar/case-studies/" + slug + "/", base: "../../../", home: "../../index.html" },
    { language: "en", dir: (slug) => "case-studies/" + slug + "/", base: "../../", home: "../../index.html" }
  ];

  for (const slug of slugs) {
    for (const { language, dir, base, home } of editions) {
      const where = dir(slug) + "index.html";
      const page = await read(where);
      const self = "https://kareemswidan.github.io/" + (language === "ar" ? "ar/" : "") + "case-studies/" + slug + "/";

      assert.ok(page.length > 5000, where + " is " + page.length + " bytes — the body is not rendered");
      assert.equal((page.match(/<h1>/g) || []).length, 1, where + " needs exactly one h1");
      assert.match(page, /class="shell caseHero"/, where + " is missing the rendered hero");
      assert.match(page, new RegExp('<html lang="' + language + '"'), where + " is not marked as " + language);
      assert.match(page, new RegExp('<link rel="canonical" href="' + self.replace(/[.]/g, "\\.") + '">'), where + " has no canonical");
      assert.match(page, /<meta name="description" content="[^"]{60,}">/, where + " has no usable description");
      // A WebP og:image does not reliably unfurl on LinkedIn, and a case-study
      // link is exactly the one that gets pasted into an application. The card
      // is a JPEG at the size crawlers expect, and it has to declare that size.
      assert.match(
        page,
        new RegExp('<meta property="og:image" content="https://kareemswidan\\.github\\.io/media/case-heroes/' + slug + '-og\\.jpg">'),
        where + " has no share image"
      );
      assert.match(page, /<meta property="og:image:width" content="1200">/, where);
      assert.match(page, /<meta property="og:image:height" content="630">/, where);
      assert.doesNotMatch(page, /og:image" content="[^"]*\.webp"/, where + " serves a WebP share image");
      assert.match(page, /"@type": "Article"/, where + " has no structured data");
      assert.match(page, new RegExp('data-project="' + slug + '"'), where + " lost its project hook");
      assert.match(page, new RegExp('data-rendered-language="' + language + '"'), where);

      // each edition points at the other, and is canonical to itself
      assert.match(page, new RegExp('hreflang="en" href="https://kareemswidan\\.github\\.io/case-studies/' + slug + '/"'), where);
      assert.match(page, new RegExp('hreflang="ar" href="https://kareemswidan\\.github\\.io/ar/case-studies/' + slug + '/"'), where);

      // a page three directories down needs deeper relative paths than one two
      // down; getting this wrong 404s every screenshot on the page
      assert.match(page, new RegExp('href="' + base.replace(/[.]/g, "\\.") + 'case-study\\.css'), where + " loads the stylesheet from the wrong depth");
      assert.match(page, new RegExp('href="' + home.replace(/[.]/g, "\\.") + '#projects"'), where + " links back to the wrong portfolio");
      for (const asset of page.match(/src="((?:\.\.\/)+)media\//g) || []) {
        assert.equal(asset, 'src="' + base + 'media/', where + " reaches media from the wrong depth");
      }

      // the renderer is a build-time module now; only the tiny runtime ships
      assert.doesNotMatch(page, /case-study\.js/, where + " should not ship the 48KB renderer");
      assert.match(page, /case-study-page\.js/, where + " is missing its runtime");
      // and the theme has to land before the first paint of a rendered body
      assert.match(page, /localStorage\.getItem\("portfolioTheme"\)/, where + " will flash a white page at a dark-mode reader");
    }
  }

  // read each card's JPEG header rather than trusting the file name
  for (const slug of slugs) {
    const jpeg = await readFile(new URL("media/case-heroes/" + slug + "-og.jpg", root));
    assert.ok(jpeg[0] === 0xff && jpeg[1] === 0xd8, slug + "-og.jpg is not a JPEG");
    let at = 2;
    let size = null;
    while (at < jpeg.length - 9) {
      if (jpeg[at] !== 0xff) { at++; continue; }
      const marker = jpeg[at + 1];
      // any start-of-frame marker carries the dimensions
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        size = { width: jpeg.readUInt16BE(at + 7), height: jpeg.readUInt16BE(at + 5) };
        break;
      }
      at += 2 + jpeg.readUInt16BE(at + 2);
    }
    assert.deepEqual(size, { width: 1200, height: 630 }, slug + "-og.jpg is the wrong size for a share card");
  }

  const sitemap = await read("sitemap.xml");
  for (const slug of slugs) {
    assert.match(sitemap, new RegExp("<loc>https://kareemswidan\\.github\\.io/ar/case-studies/" + slug + "/</loc>"), slug);
  }
});

test("Arabic has its own URL, its own canonical and its own metadata", async () => {
  // hreflang pointed at "?lang=ar" — a URL whose canonical said "/", which asks
  // a search engine to collapse the Arabic page into the English one and index
  // neither the Arabic title nor the Arabic copy.
  const [home, arabic, sitemap] = await Promise.all([read("index.html"), read("ar/index.html"), read("sitemap.xml")]);

  assert.match(home, /<link rel="alternate" hreflang="ar" href="https:\/\/kareemswidan\.github\.io\/ar\/">/);
  assert.doesNotMatch(home, /hreflang="ar" href="[^"]*\?lang=ar"/);
  assert.match(sitemap, /<loc>https:\/\/kareemswidan\.github\.io\/ar\/<\/loc>/);

  assert.match(arabic, /<html lang="ar" dir="rtl" data-base="\.\.\/">/);
  assert.match(arabic, /<link rel="canonical" href="https:\/\/kareemswidan\.github\.io\/ar\/">/);
  assert.match(arabic, /<meta property="og:url" content="https:\/\/kareemswidan\.github\.io\/ar\/">/);
  assert.match(arabic, /<meta property="og:locale" content="ar_PS">/);
  assert.match(arabic, /<title>كريم سويدان \| مطوّر Full-Stack<\/title>/);
  assert.match(arabic, /<meta name="description" content="كريم سويدان/);

  // the body has to be Arabic too, not English copy under an Arabic title
  assert.match(arabic, /مطوّر فل ستاك/);
  assert.match(arabic, /منتجات صُممت لتعمل/);
  assert.match(arabic, /data-rendered-language="ar"/);
  assert.doesNotMatch(arabic, /Products built to work/);

  // it lives one directory down, so its relative links have to move with it
  assert.match(arabic, /<script src="\.\.\/app\.js/);
  assert.match(arabic, /href="\.\.\/style\.css/);
  assert.match(arabic, /href="\.\.\/case-studies\/smartstay\/"/);
  assert.doesNotMatch(arabic, /src="media\/project-mockups/);

  // and the served document decides the language, not a stored preference
  const app = await read("app.js");
  assert.match(app, /const pageLanguage = document\.documentElement\.lang === "ar"/);
});

test("icons ship with the page instead of a third-party font", async () => {
  const [home, app, sprite] = await Promise.all([read("index.html"), read("app.js"), read("assets/icons.svg")]);

  // a render-blocking stylesheet plus a 176KB webfont from a CDN, for 41 glyphs
  assert.doesNotMatch(home, /cdn\.jsdelivr\.net/);
  assert.doesNotMatch(home, /bootstrap-icons/i);
  assert.match(home, /<!-- build:icons -->/);
  assert.match(sprite, /Bootstrap Icons v1\.11\.3 — MIT License/, "the vendored sprite must keep its licence notice");

  // "bi-filetype-ts" is not a Bootstrap Icons name; it rendered as an empty box
  const referenced = new Set([...(home + app).matchAll(/href="#(bi-[a-z0-9-]+)"/g)].map((m) => m[1]));
  assert.ok(referenced.size > 30, "expected the page to reference the icon set");
  const missing = [...referenced].filter((id) => !sprite.includes('id="' + id + '"'));
  assert.deepEqual(missing, [], "every referenced glyph needs a symbol in the sprite");
  assert.doesNotMatch(home + app, /bi-filetype-ts"/);
});

test("the page still renders when the script does not", async () => {
  const [home, styles] = await Promise.all([read("index.html"), read("style.css")]);
  // every revealed block starts at opacity 0 and is switched on by an observer
  assert.match(styles, /\[data-reveal\] \{[^}]*opacity: 0/);
  assert.match(home, /<noscript>[\s\S]*?\[data-reveal\]\{opacity:1;transform:none\}[\s\S]*?<\/noscript>/,
    "without a no-script fallback the whole page renders blank");
});

test("every live demo opens something that runs, and says which edition it is", async () => {
  // LexiGuard, Nexora and DOZO used to link to a static click-through export
  // next to "Real registration and login", the one claim on this page a
  // recruiter could disprove in a single click.
  const [app, home] = await Promise.all([read("app.js"), read("index.html")]);
  const kinds = [...app.matchAll(/deployment:"(app|edition)"/g)].map((m) => m[1]);
  assert.equal(kinds.length, slugs.length, "every project must declare what its live link opens");
  assert.equal(kinds.filter((kind) => kind === "edition").length, 2);
  assert.equal((home.match(/Live interactive edition, hosted on Cloudflare/g) || []).length, 2);
  assert.equal((home.match(/Live application, publicly deployed/g) || []).length, 5);
  for (const snapshot of ["nexora-laravel", "lexiguard-ai-laravel", "dozoo"]) {
    assert.doesNotMatch(home, new RegExp('class="liveAction" href="https://kareemswidan\\.github\\.io/' + snapshot), snapshot + " is a static export");
  }
  // the buttons are the same two on every card; the line above them says which is which
  for (const card of home.split('<article class="projectCard').slice(1)) {
    const actions = card.match(/class="projectActions">([\s\S]*?)<\/div>/)[1];
    assert.deepEqual([...actions.matchAll(/<\/svg>([^<]+)<\/a>/g)].map((m) => m[1]), ["Case study", "Live demo"]);
  }
  assert.doesNotMatch(home, /Public deployment available/);
});

test("a card's three stats say three things its evidence line does not", async () => {
  // "15/15 Laravel tests" sat directly above "15/15 Laravel tests passing", and
  // Velora showed "06/06 checks passing" above "22/22 checks on the live
  // deployment" — two different numbers for the same thing on one card.
  const app = await read("app.js");
  const outcomes = app.slice(app.indexOf("const projectOutcomes"), app.indexOf("const projectCategories"));
  const evidence = [...app.matchAll(/evidence:\{en:"(\d+)\/(\d+)/g)].map((m) => m[1] + "/" + m[2]);
  assert.equal(evidence.length, slugs.length, "every project needs a reproducible ratio");

  for (const ratio of evidence) {
    const padded = ratio.split("/").map((part) => part.padStart(2, "0")).join("/");
    assert.ok(!outcomes.includes('value:"' + padded + '"'), "a card stat repeats its own evidence ratio " + padded);
  }
  // Velora runs 6 tests: tests/core.test.ts and tests/security.test.ts, 3 each
  assert.match(app, /evidence:\{en:"6\/6 automated tests passing"/);
  assert.doesNotMatch(app, /22\/22/);
});

test("a changed stylesheet or script cannot be served under a stale cache token", async () => {
  // style.css sat at "?v=19" and app.js at "?v=23", bumped by hand. Editing
  // either without remembering the bump serves a returning visitor the new HTML
  // against their cached old stylesheet, and the page arrives unstyled. The
  // build derives the token from the file, so the two cannot come apart.
  // normalised: a Windows checkout has CRLF where CI has LF, and the token has
  // to identify the content, not the line endings
  const hash = async (file) =>
    createHash("sha1").update((await read(file)).replace(/\r\n/g, "\n")).digest("hex").slice(0, 8);

  const home = await read("index.html");
  for (const file of ["style.css", "theme.css", "case-card.css", "app.js"]) {
    const expected = await hash(file);
    assert.match(
      home,
      new RegExp('(href|src)="' + file.replace(".", "\\.") + '\\?v=' + expected + '"'),
      file + " is served under a token that does not match its contents — run npm run build"
    );
  }

  const arabic = await read("ar/index.html");
  assert.match(arabic, new RegExp('href="\\.\\./style\\.css\\?v=' + (await hash("style.css")) + '"'));
  assert.match(arabic, new RegExp('src="\\.\\./app\\.js\\?v=' + (await hash("app.js")) + '"'));

  for (const slug of slugs) {
    for (const [dir, base] of [["case-studies/" + slug + "/", "../../"], ["ar/case-studies/" + slug + "/", "../../../"]]) {
      const page = await read(dir + "index.html");
      const prefix = base.replace(/\./g, "\\.");
      assert.match(page, new RegExp('href="' + prefix + 'case-study\\.css\\?v=' + (await hash("case-study.css")) + '"'), dir);
      assert.match(page, new RegExp('src="' + prefix + 'case-study-page\\.js\\?v=' + (await hash("case-study-page.js")) + '"'), dir);
      // only Farahna's page has something to play, so only it loads the player
      assert.equal(page.includes('src="' + base + 'case-study-demo.js?v=' + (await hash("case-study-demo.js")) + '"'), slug === "farahna", dir);
    }
  }

  // the legacy product-tour pages load the same stylesheet
  for (const tour of ["smartstay.html", "velora.html", "electrical.html"]) {
    assert.match(
      await read(tour),
      new RegExp('href="style\\.css\\?v=' + (await hash("style.css")) + '"'),
      tour + " serves the tour against a stale stylesheet"
    );
  }

  // and nothing may go back to a hand-kept number
  assert.doesNotMatch(home, /\?v=\d{1,3}"/, "cache tokens must be derived, not hand-numbered");
});

test("certifications are published as verifiable credentials, not decoration", async () => {
  // The certificates arrived as two PDF exports. A PDF proves nothing on its
  // own; each Credly badge page carries the issuer, the holder's name and the
  // issue date, so the link is the part that does the work.
  const [home, arabic, app, cv] = await Promise.all([
    read("index.html"), read("ar/index.html"), read("app.js"), read("cv.html")
  ]);

  const badges = [
    ["IBM RAG and Agentic AI Professional Certificate", "1f0d6696-b967-4f76-87a7-1071183ed76e", "media/credentials/ibm-rag-agentic-ai.webp"],
    ["IBM AI Developer Professional Certificate", "b39026de-ade7-4b01-87b7-6b785c13248f", "media/credentials/ibm-ai-developer.webp"]
  ];

  for (const [name, badge, image] of badges) {
    const verify = "https://www.credly.com/badges/" + badge;
    await access(new URL(image, root));
    for (const [where, page] of [["index.html", home], ["ar/index.html", arabic], ["cv.html", cv]]) {
      assert.ok(page.includes(name), where + " is missing " + name);
      assert.ok(page.includes(verify), where + " does not link the Credly badge for " + name);
    }
    assert.match(app, new RegExp(image.replace(/[/.]/g, "\$&")), "the badge image is not referenced");
  }

  // the rail is server-rendered in both languages, like everything else
  assert.match(home, /<!-- build:certifications -->/);
  assert.equal((home.match(/class="certificationCard"/g) || []).length, 2);
  assert.equal((arabic.match(/class="certificationCard"/g) || []).length, 2);
  assert.match(arabic, /أغسطس 2026/, "the Arabic rail should carry Arabic dates");

  // hotlinking images.credly.com would repeat the raw.githubusercontent mistake:
  // a third-party host that rate limits, in a page that has to render for a recruiter
  assert.doesNotMatch(home + arabic, /images\.credly\.com/);

  // and a search engine should be able to attribute the credential
  const structured = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const credentials = structured.mainEntity.hasCredential;
  assert.equal(credentials.length, 2);
  for (const credential of credentials) {
    assert.equal(credential["@type"], "EducationalOccupationalCredential");
    assert.match(credential.url, /credly\.com\/badges\//);
    assert.equal(credential.recognizedBy.name, "IBM");
  }
});

test("the CV is one page, one source, and the PDFs match it", async () => {
  // The web CV and two PDFs used to be three documents written by hand, and they
  // drifted: one still counted six projects after the seventh shipped.
  const cv = (await read("cv.html")).replace(/\r\n/g, "\n");
  const stamp = createHash("sha256").update(cv).digest("hex");
  // the last two names are the ones earlier applications link to
  for (const file of ["Karim_Swidan_CV.pdf", "Kareem_Swidan_Full_Stack_CV.pdf", "Kareem_Swidan_ATS_CV.pdf"]) {
    const pdf = await readFile(new URL(file, root), "latin1");
    assert.match(pdf, /^%PDF-/, file + " is not a PDF");
    assert.ok(pdf.includes("cv.html sha256 " + stamp), file + " is older than cv.html: run npm run cv:pdf");
    assert.equal((pdf.match(/\/Type\s*\/Page\b(?!s)/g) || []).length, 1, file + " should be one page");
    assert.doesNotMatch(pdf, /\/Subtype\s*\/Image/, file + " should carry no photo");
  }

  assert.match(cv, /<h1>KARIM SWIDAN<\/h1>/);
  assert.doesNotMatch(cv, /<img/);
  // the strongest project leads, and every demo it links is one the site links too
  assert.ok(cv.indexOf("<h3>Farahna") > 0 && cv.indexOf("<h3>Farahna") < cv.indexOf("<h3>SmartStay"));
  const app = await read("app.js");
  for (const [, url] of cv.matchAll(/<a href="([^"]+)">Live Demo<\/a>/g)) assert.ok(app.includes(url), url + " is not a demo the portfolio links");
});

test("the name is spelled one way", async () => {
  for (const page of ["index.html", "ar/index.html", "cv.html", ...slugs.map((slug) => "case-studies/" + slug + "/index.html")]) {
    const text = (await read(page)).replace(/"alternateName": \[[^\]]*\]/, "");
    assert.doesNotMatch(text, /\bKareem\b(?![-_])/, page + " still says Kareem");
  }
});

test("the hero motion degrades to a complete page without it", async () => {
  const [home, arabic, app, styles] = await Promise.all([
    read("index.html"), read("ar/index.html"), read("app.js"), read("style.css")
  ]);

  // The rotating line must start from the sentence that is actually in the
  // served HTML, or a reader with motion off — or with no JavaScript — gets a
  // different headline than the one the markup promises, and the h1 flashes.
  const servedEn = home.match(/<h1 data-i18n="hero\.name">[^<]*<br><em>([^<]+)<\/em><\/h1>/);
  const servedAr = arabic.match(/<h1 data-i18n="hero\.name">[^<]*<br><em>([^<]+)<\/em><\/h1>/);
  assert.ok(servedEn && servedAr, "both editions need the headline in their markup");

  const rotations = app.slice(app.indexOf("const heroRotations="), app.indexOf("const caseStudySlugs="));
  for (const [language, served] of [["en", servedEn[1]], ["ar", servedAr[1]]]) {
    const list = rotations.match(new RegExp(language + ':\\["([^"]+)"'));
    assert.ok(list, language + " needs rotation phrases");
    assert.equal(list[1], served, language + " rotation must begin with the phrase in the HTML");
  }
  assert.equal((rotations.match(/"/g) || []).length / 2, 8, "both languages need the same four phrases");

  // reserving the height first is what keeps the swap from nudging the hero
  assert.match(app, /line\.style\.minHeight/, "the rotating line must reserve its height");
  assert.match(app, /if\(reduceMotion\)return;[\s\S]{0,80}line\.style\.transition/, "rotation must stop for reduced motion");
  assert.match(app, /function setupPortraitDrift\(\)\{[\s\S]{0,120}reduceMotion\)return/, "the drift must stop for reduced motion");
  // transform only: the portrait's box is measured by the layout suite
  assert.match(app, /card\.style\.transform="translate3d/);
  assert.doesNotMatch(app, /card\.style\.(top|marginTop)=/);

  // the wordmark is the name again as decoration, so it must not be read out,
  // and it is one unbreakable phrase, so the footer has to clip it
  for (const [where, page] of [["index.html", home], ["ar/index.html", arabic]]) {
    assert.match(page, /<p class="footerWordmark" aria-hidden="true">Karim Swidan<\/p>/, where + " is missing the wordmark");
  }
  assert.match(styles, /\.footerWordmark \{[^}]*overflow: hidden/, "the wordmark must be clipped, not push the page wide");
  assert.match(styles, /\.footerWordmark \{[^}]*white-space: nowrap/);
});

test("no stylesheet rule still styles the icon font's <i> tag", async () => {
  // The icons moved from <i> to an inline <svg class="bi">, and 21 rules
  // kept selecting <i>. Nothing failed: the service, timeline and contact icons
  // just lost their colour and their chip, and shipped that way.
  const [styles, home] = await Promise.all([read("style.css"), read("index.html")]);
  assert.doesNotMatch(home, /<i[ >]/);
  const selectors = styles.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+(?=\{)/g);
  const stale = selectors.filter((selector) => /(^|[\s>+~,])i(?=[\s:.,>+~]|$)/m.test(selector.trim()));
  assert.deepEqual(stale, [], "these rules match nothing");
});

test("the stack map claims a skill only where the project card shows it", async () => {
  const [home, arabic] = await Promise.all([read("index.html"), read("ar/index.html")]);
  const cards = new Map(
    home.split('<article class="projectCard').slice(1).map((card) => [
      card.match(/href="case-studies\/([a-z]+)\/"/)[1],
      [...card.match(/class="projectTags">([\s\S]*?)<\/div>/)[1].matchAll(/<span>([^<]+)<\/span>/g)].map((m) => m[1])
    ])
  );
  for (const [where, page] of [["index.html", home], ["ar/index.html", arabic]]) {
    const board = page.slice(page.indexOf("<!-- build:stack -->"), page.indexOf("<!-- /build:stack -->"));
    const skills = [...board.matchAll(/data-uses="([^"]+)"><span>([^<]+)</g)];
    assert.equal(skills.length, 9, where + " should serve every skill without a script");
    assert.equal((board.match(/data-stack-project=/g) || []).length, slugs.length, where + " should link every project");
    for (const [, uses, name] of skills) {
      const tag = { "Next.js": /^Next\.js/, TypeScript: /^TypeScript$/, "Cloudflare D1": /D1$/, "MySQL &amp; PostgreSQL": /^(MySQL|PostgreSQL)$/, JavaScript: /^JavaScript$/ }[name];
      if (!tag) continue;
      const expected = slugs.map((slug, index) => (cards.get(slug).some((item) => tag.test(item)) ? index : -1)).filter((index) => index >= 0);
      assert.deepEqual(uses.split(" ").map(Number).sort(), expected, where + ": " + name + " disagrees with the project tags");
    }
  }
});

test("Farahna is shown as a case study and a live demo, never as code", async () => {
  // The portfolio may link to the product; it may not link to, or offer, its source.
  const app = await read("app.js");
  const entry = app.split("\n").find((line) => line.includes('{title:"Farahna"'));
  assert.ok(entry, "Farahna should be one of the projects");

  for (const page of ["index.html", "ar/index.html"]) {
    const first = (await read(page)).split('<article class="projectCard')[1];
    assert.match(first, /case-studies\/farahna\//, page + " should open its project list with Farahna");
    assert.match(first, /href="https:\/\/www\.farahna-gaza\.com\/"/, page);
    assert.doesNotMatch(first, /sourceAction|github\.com/, page + " offers Farahna's source");
  }
  for (const page of ["case-studies/farahna/index.html", "ar/case-studies/farahna/index.html"]) {
    const body = (await read(page)).split("<body")[1];
    assert.match(body, /class="primary" href="https:\/\/www\.farahna-gaza\.com\/"/, page + " has no demo button");
    assert.doesNotMatch(body, /github\.com|<pre|<code/, page + " shows or links to Farahna's code");
    for (const name of ["Next.js", "React", "TypeScript", "Tailwind CSS", "Laravel", "PHP", "PostgreSQL", "Redis", "Docker"]) {
      assert.ok(body.includes("<li>" + name + "</li>"), page + " should name " + name);
    }
  }
});

test("a case study lists the sections it has, and leads on to the next one", async () => {
  const seen = new Set();
  let slug = slugs[0];
  while (!seen.has(slug)) {
    seen.add(slug);
    const page = await read("case-studies/" + slug + "/index.html");
    const listed = [...page.matchAll(/<li><a href="#([a-z-]+)">/g)].map((m) => m[1]);
    const present = [...page.matchAll(/<section class="caseSection" id="([a-z-]+)">/g)].map((m) => m[1]);
    assert.ok(present.length >= 5, slug + " is missing sections");
    assert.deepEqual(listed, present, slug + " has a contents list that does not match its page");
    slug = page.match(/class="primary nextCase" href="\.\.\/([a-z]+)\/"/)[1];
  }
  assert.equal(seen.size, slugs.length, "following the next link should pass through every case study");
});
