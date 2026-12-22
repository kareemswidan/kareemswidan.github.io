// Layout tests that run in a real browser.
//
// portfolio.test.mjs can only assert that a CSS rule is present in the file.
// That is not the same as the box being laid out correctly — the hero portrait
// bug shipped with every rule "correct" in isolation. These tests measure the
// rendered result instead.
//
// Needs Chromium: npm install && npx playwright install chromium
// Run with: npm run test:layout

import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";

const home = new URL("../index.html", import.meta.url).href;
const arHome = new URL("../ar/index.html", import.meta.url).href;
let browser;

test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser?.close(); });

async function open(width = 1280, height = 860, url = home) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(url, { waitUntil: "load" });
  // transitions are frame-driven and add nothing but flake to a measurement
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  return page;
}

test("hero portrait is laid out to its 4:4.5 box, and the floating badge never covers its name", async () => {
  const page = await open();
  const img = await page.locator(".portraitCard img").boundingBox();
  const card = await page.locator(".portraitCard").boundingBox();
  const expected = img.width * 4.5 / 4;

  assert.ok(Math.abs(img.height - expected) < 2,
    `portrait should be ${expected.toFixed(0)}px tall for a ${img.width.toFixed(0)}px width, measured ${img.height.toFixed(0)}px`);
  // the bug that shipped: 410x1402 inside a card 1524px tall
  assert.ok(card.height < 900, `portrait card grew to ${card.height.toFixed(0)}px`);
  await page.close();

  // On a phone the name strip is shorter, and the portrait drifts up under the
  // badge as the hero scrolls past (app.js). Check at rest and when drifted, in
  // both languages, at the widths the hero is laid out for.
  for (const url of [home, arHome]) {
    for (const width of [1280, 768, 390]) {
      const p = await open(width, 860, url);
      for (const y of [0, 800]) {
        await p.evaluate((top) => window.scrollTo(0, top), y);
        if (y) await p.waitForFunction(() => document.querySelector(".portraitCard").style.transform.includes("-16"));
        const badge = await p.locator(".badgeOne").boundingBox();
        for (const name of await p.locator(".portraitCaption strong").all()) {
          const box = await name.boundingBox();
          if (!box) continue; // the other language's name is hidden
          const apart = badge.y + badge.height <= box.y || box.y + box.height <= badge.y
            || badge.x + badge.width <= box.x || box.x + box.width <= badge.x;
          assert.ok(apart, `${url === home ? "English" : "Arabic"} page at ${width}px, scrolled ${y}px: the badge covers "${(await name.textContent()).trim()}"`);
        }
      }
      await p.close();
    }
  }
});

test("no image is sized by its width/height attributes", async () => {
  const page = await open();
  const offenders = await page.evaluate(() => {
    const bad = [];
    for (const img of document.querySelectorAll("img[width][height]")) {
      const box = img.getBoundingClientRect();
      const attrW = Number(img.getAttribute("width"));
      const attrH = Number(img.getAttribute("height"));
      // rendered narrower than intrinsic but still at intrinsic height means the
      // height presentational hint outlived the author rules and aspect-ratio was dropped
      if (box.width < attrW - 1 && Math.abs(box.height - attrH) < 1) {
        bad.push((img.getAttribute("src") || "?") + ` ${box.width.toFixed(0)}x${box.height.toFixed(0)}`);
      }
    }
    return bad;
  });
  assert.deepEqual(offenders, [], "images rendering at their intrinsic height");
  await page.close();
});

test("nothing is laid out past the right edge of the viewport", async () => {
  for (const width of [1440, 1280, 1024, 768, 390]) {
    const page = await open(width, 900);
    const offenders = await page.evaluate(() => {
      // body carries overflow-x:hidden as a safety net. It hides mistakes rather
      // than preventing them — the "Remote ready" badge sat 10px outside the
      // viewport for months and was silently cut off — so it must not count as
      // deliberate clipping here. A marquee inside its own overflow:hidden rail does.
      const clippedByDesign = (el) => {
        for (let n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
          const ox = getComputedStyle(n).overflowX;
          if (ox === "hidden" || ox === "clip" || ox === "auto" || ox === "scroll") return true;
        }
        return false;
      };
      const out = [];
      for (const el of document.querySelectorAll("body *")) {
        const box = el.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) continue;
        if (getComputedStyle(el).position === "fixed") continue; // decoration, cannot be scrolled to
        if (box.right > window.innerWidth + 1 && !clippedByDesign(el)) {
          const cls = typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/)[0] : "";
          out.push(`${el.tagName.toLowerCase()}${cls} right=${box.right.toFixed(0)}`);
        }
      }
      return out;
    });
    assert.deepEqual(offenders, [], `content past the right edge at ${width}px`);
    await page.close();
  }
});

test("the skip link is the first tab stop and moves into view when focused", async () => {
  const page = await open();
  await page.keyboard.press("Tab");

  const focused = await page.evaluate(() => document.activeElement?.className);
  assert.equal(focused, "skipLink", "first tab stop should be the skip link");

  const box = await page.locator(".skipLink").boundingBox();
  assert.ok(box.y >= 0 && box.y < 120, `skip link should slide into view, measured y=${box.y}`);

  // it must sit above the sticky header, not behind it
  const stacking = await page.evaluate(() => ({
    skip: Number(getComputedStyle(document.querySelector(".skipLink")).zIndex),
    header: Number(getComputedStyle(document.querySelector(".siteHeader")).zIndex)
  }));
  assert.ok(stacking.skip > stacking.header, "skip link must paint above the header");

  // and the target has to accept focus or the browser scrolls without moving it
  const tabindex = await page.locator("#top").getAttribute("tabindex");
  assert.equal(tabindex, "-1");
  await page.close();
});

test("every case study renders, and its hero has the pixels a retina screen asks for", async () => {
  const slugs = ["farahna", "smartstay", "velora", "nexora", "lexiguard", "dozo", "electrical"];
  // Both editions: /ar/ sits one directory deeper, and a relative path that is
  // one "../" short 404s every screenshot on the page without failing the build.
  const pages = slugs.flatMap((slug) => [`case-studies/${slug}/`, `ar/case-studies/${slug}/`]);
  for (const slug of pages) {
    // deviceScaleFactor 2 so srcset resolves the way it would on a real laptop.
    // The heroes used to be ~1425px sources in a 1280px box — soft on every
    // retina display, which is what the whole re-shoot was about.
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const consoleErrors = [];
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 120)); });

    // A bare "Failed to load resource" tells you nothing about which resource,
    // and this suite spent three CI runs failing on a different case study each
    // time. Record the URL, and hold only our own files to the assertion: the
    // page asks Google Fonts for two stylesheets, that host throttles CI
    // runners, and the text still renders through font-display: swap.
    const ourFailures = [];
    const theirFailures = [];
    const record = (url, why) => {
      (url.startsWith("file://") ? ourFailures : theirFailures).push(`${why} ${url}`);
    };
    page.on("response", (r) => { if (r.status() >= 400) record(r.url(), r.status()); });
    page.on("requestfailed", (r) => record(r.url(), (r.failure()?.errorText) || "failed"));
    await page.goto(new URL(`../${slug}index.html`, import.meta.url).href, { waitUntil: "load" });
    await page.waitForSelector(".caseHero", { timeout: 15000 });

    // The gallery figures are loading="lazy" and sit below the fold, so they
    // were never fetched here: deleting one of them still passed this test.
    // Force them in and wait, or the galleries go unchecked.
    await page.evaluate(() => {
      document.querySelectorAll("img[loading=lazy]").forEach((i) => { i.loading = "eager"; });
      window.scrollTo(0, document.body.scrollHeight);
    });
    await page.waitForFunction(
      () => [...document.querySelectorAll("img")].every((i) => i.complete),
      null, { timeout: 15000 }
    );

    const r = await page.evaluate(() => {
      const hero = document.querySelector(".heroMedia img");
      const box = hero.getBoundingClientRect();
      return {
        h1: document.querySelectorAll("h1").length,
        chose: hero.currentSrc.split("/").pop(),
        needed: Math.round(box.width * devicePixelRatio),
        broken: [...document.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth === 0).length,
        noAlt: [...document.querySelectorAll("img")].filter((i) => !i.getAttribute("alt")).length,
      };
    });

    assert.equal(r.h1, 1, `${slug}: expected exactly one h1`);
    assert.equal(r.broken, 0, `${slug}: broken images`);
    assert.equal(r.noAlt, 0, `${slug}: images without alt text`);
    assert.deepEqual(ourFailures, [], `${slug}: this repo failed to serve a file`);
    // console errors that are not a third-party fetch we already accounted for
    const ours = theirFailures.length ? consoleErrors.filter((m) => !/Failed to load resource/.test(m)) : consoleErrors;
    assert.deepEqual(ours, [], `${slug}: console errors (third-party: ${theirFailures.join("; ") || "none"})`);

    const picked = Number((r.chose.match(/-(\d+)\.webp$/) || [])[1] || 0);
    assert.ok(picked >= r.needed * 0.95,
      `${slug}: hero served ${picked}px for a screen needing ${r.needed}px (${r.chose})`);

    // A demo-account table or a wide screenshot can stretch its column past a
    // phone's edge; Velora's once ran 190px over.
    await page.setViewportSize({ width: 320, height: 800 });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.equal(over, 0, `${slug}: scrolls ${over}px sideways on a 320px phone`);
    await page.close();
  }
});

test("submitting the contact form offers both a WhatsApp and an email route", async () => {
  const page = await open(1280, 900);
  await page.fill("#contactForm [name=name]", "Recruiter Example");
  await page.fill("#contactForm [name=email]", "hr@example.com");
  await page.fill("#contactForm [name=message]", "Full-Stack role, remote.");
  await page.click("#contactForm .contactSubmit");

  const protocols = await page.locator("#contactStatus a").evaluateAll(list => list.map(a => a.protocol).sort());
  assert.deepEqual(protocols, ["https:", "mailto:"],
    "a visitor without WhatsApp must still have a way through");

  // the handoff must never navigate the page away and strand the visitor
  assert.ok(page.url().startsWith("file:"), "submitting should not navigate");
  await page.close();
});

test("stack map lines join the right boxes in both directions, and follow a pick", async () => {
  // The lines are measured, not laid out, so a mirrored page or a late font swap
  // can leave them pointing at empty space with no other symptom.
  for (const file of ["../index.html", "../ar/index.html"]) {
    for (const width of [1280, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(new URL(file, import.meta.url).href, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.locator("#stackMapBoard button").first().click();
      await page.waitForTimeout(400);
      const r = await page.evaluate(() => {
        const board = document.getElementById("stackMapBoard");
        const frame = board.getBoundingClientRect();
        const button = board.querySelector('button[aria-pressed="true"]');
        const from = button.getBoundingClientRect();
        const touches = (value, box) => Math.min(Math.abs(value - box.left), Math.abs(value - box.right)) < 1.5;
        const lit = [...board.querySelectorAll("path.isActive")].map((path) => {
          const end = path.getPointAtLength(path.getTotalLength());
          const start = path.getPointAtLength(0);
          const card = [...board.querySelectorAll("a.isActive")].find((a) => {
            const box = a.getBoundingClientRect();
            return touches(end.x + frame.left, box) && end.y + frame.top > box.top && end.y + frame.top < box.bottom;
          });
          return Boolean(card) && touches(start.x + frame.left, from);
        });
        return { lit, uses: button.dataset.uses.split(" ").length, cards: board.querySelectorAll("a.isActive").length };
      });
      assert.equal(r.lit.length, r.uses, `${file} at ${width}px lights one line per project`);
      assert.equal(r.cards, r.uses);
      assert.ok(r.lit.every(Boolean), `${file} at ${width}px has a line that misses its box`);
      await page.close();
    }
  }
});

test("the booking illustration gives one date to one family", async () => {
  for (const file of ["../case-studies/farahna/index.html", "../ar/case-studies/farahna/index.html"]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(new URL(file, import.meta.url).href, { waitUntil: "load" });
    const race = page.locator("[data-race]");
    const press = (act) => race.locator(`.raceControls [data-act="${act}"]`).click();
    const state = () => race.getAttribute("data-state");

    assert.equal(await state(), "free", file);
    await press("both");
    assert.equal(await state(), "held", file);
    assert.equal(await race.locator(".isWinner").count(), 1, file + ": exactly one family gets the date");
    assert.equal(await race.locator(".isLoser").count(), 1, file);
    await press("wait");
    assert.equal(await state(), "free", file + ": an unpaid hold has to let go");

    // the second family can win too, and keeps the date to the end
    await race.locator('[data-couple="1"] button').click();
    await press("pay");
    assert.equal(await state(), "review", file);
    await press("confirm");
    assert.equal(await state(), "booked", file);
    assert.match(await race.locator('[data-couple="1"]').getAttribute("class"), /isWinner/, file);
    await page.close();

    // without the script the page shows a held date and no dead buttons
    const context = await browser.newContext({ javaScriptEnabled: false });
    const still = await context.newPage();
    await still.goto(new URL(file, import.meta.url).href, { waitUntil: "load" });
    assert.equal(await still.locator("[data-race] button:visible").count(), 0, file + " offers buttons that do nothing");
    assert.ok(await still.locator("[data-race] .raceNote").isVisible(), file);
    await context.close();
  }
});

test("a chosen theme is applied at once and follows the visitor into a case study", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: "light" });
  const page = await context.newPage();
  await page.goto(home, { waitUntil: "load" });
  const look = () => page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    pressed: [...document.querySelectorAll('[data-theme-choice][aria-pressed="true"]')].map((b) => b.dataset.themeChoice),
    paper: getComputedStyle(document.documentElement).getPropertyValue("--paper").trim()
  }));
  const seen = new Set([(await look()).paper]);
  for (const theme of ["dark", "blend"]) {
    await page.goto(home, { waitUntil: "load" });
    await page.click(`[data-theme-choice="${theme}"]`);
    const chosen = await look();
    assert.deepEqual([chosen.theme, chosen.pressed], [theme, [theme]]);
    seen.add(chosen.paper);
    await page.goto(new URL("../ar/case-studies/farahna/index.html", import.meta.url).href, { waitUntil: "load" });
    assert.deepEqual(await look(), chosen, theme + " was lost on the way to the case study");
  }
  assert.equal(seen.size, 3, "three themes should look like three themes");
  await context.close();
});

test("on a phone the colour choices sit inside the menu, and picking one keeps the menu open", async () => {
  const desktop = await open(1280, 860);
  assert.equal(await desktop.locator(".navActions > .themePicker").isVisible(), true, "on a desktop the colour choices stay in the header");
  await desktop.close();

  for (const url of [home, arHome]) {
    const label = url === home ? "English" : "Arabic";
    const page = await open(390, 844, url);
    const choices = page.locator("#navLinks > .themePicker");
    assert.equal(await page.locator(".navActions .themePicker").count(), 0, label + ": the header keeps no colour choices on a phone");
    assert.equal(await choices.isVisible(), false, label + ": the choices stay hidden until the menu opens");

    await page.click("#menuToggle");
    const panel = await page.locator("#navLinks").boundingBox();
    const box = await choices.boundingBox();
    assert.ok(box && box.y >= panel.y && box.y + box.height <= panel.y + panel.height, label + ": the choices should sit inside the open menu");

    await page.click('#navLinks [data-theme-choice="dark"]');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "dark", label + ": the choice should apply");
    assert.equal(await page.evaluate(() => document.body.classList.contains("navOpen")), true, label + ": choosing a colour should keep the menu open");

    await page.setViewportSize({ width: 1280, height: 860 });
    await page.locator(".navActions > .themePicker").waitFor({ state: "visible" });
    await page.close();
  }
});

test("on a phone the footer still shows its CV links in both languages", async () => {
  for (const url of [home, arHome]) {
    const label = url === home ? "English" : "Arabic";
    const page = await open(390, 844, url);
    const links = page.locator(".footerLinks a");
    // the footer is content-visibility: auto, so bring it on screen before measuring
    await links.first().scrollIntoViewIfNeeded();
    assert.equal(await links.count(), 2, label + ": the footer should have both CV links");
    for (const link of await links.all()) {
      assert.equal(await link.isVisible(), true, label + ": a footer CV link is hidden on a phone");
    }
    await page.close();
  }
});

test("the featured pair sits side by side, the carousel steps one card at a time, the count follows a filter, and a phone reveals the card peeking in", async () => {
  const page = await open(1280, 900);
  await page.waitForSelector(".projectsGrid[data-carousel-ready]");
  const pair = await page.$$eval(".projectsFeatured > .projectCard", cards => cards.map(card => {
    const box = card.getBoundingClientRect();
    return { top: box.top, left: box.left };
  }));
  assert.equal(pair.length, 2, "two featured cards");
  assert.ok(Math.abs(pair[0].top - pair[1].top) < 2, "the featured pair shares one row");
  assert.ok(pair[0].left < pair[1].left, "Farahna sits before SmartStay");
  const heading = await page.locator(".projectsMoreHeading").boundingBox();
  const firstCompact = await page.locator(".projectsTrack > .projectCard").first().boundingBox();
  assert.ok(Math.abs(firstCompact.x - heading.x) < 1, "the first carousel card starts on the heading edge at rest");

  const prev = page.locator('[data-carousel="prev"]');
  const next = page.locator('[data-carousel="next"]');
  assert.equal(await prev.isDisabled(), true, "the carousel starts at its first card");
  assert.equal(await next.isDisabled(), false, "the rest of the carousel can be reached");

  await next.click();
  await page.waitForTimeout(700);
  const step = await page.evaluate(() => {
    const track = document.querySelector(".projectsTrack");
    const box = track.getBoundingClientRect();
    const second = track.querySelectorAll(".projectCard")[1].getBoundingClientRect();
    return { moved: track.scrollLeft, edge: second.left - box.left - parseFloat(getComputedStyle(track).paddingLeft) };
  });
  assert.ok(step.moved > 100, "one step moves the track");
  assert.ok(Math.abs(step.edge) < 3, "the step lands with the second card at the track's edge");
  assert.equal(await prev.isDisabled(), false, "a step back is possible");

  for (let guard = 0; guard < 6 && !(await next.isDisabled()); guard++) {
    await next.click();
    await page.waitForTimeout(600);
  }
  assert.equal(await next.isDisabled(), true, "the last step disables next");

  await page.click('[data-project-filter="ai"]');
  const filtered = await page.evaluate(() => ({
    count: document.querySelector(".projectsCountNumber").textContent,
    single: document.querySelector(".projectsFeatured").classList.contains("isSingle"),
    status: document.getElementById("projectsStatus").textContent
  }));
  assert.equal(filtered.count, "02", "AI & Data leaves two projects in the carousel");
  assert.equal(filtered.single, true, "one featured project spans the row");
  assert.equal(filtered.status, "Showing 3 of 7 projects");
  await page.close();

  // On a phone only a sliver of the second card shows at the right edge. The sliver
  // must reveal too, or the space beside the first card stays blank.
  const phone = await open(390, 844);
  await phone.waitForSelector(".projectsGrid[data-carousel-ready]");
  await phone.locator(".projectsTrack").scrollIntoViewIfNeeded();
  await phone.waitForTimeout(900);
  const peek = await phone.evaluate(() => {
    const track = document.querySelector(".projectsTrack");
    const card = track.querySelectorAll(":scope > .projectCard")[1];
    const t = track.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const visible = Math.max(0, Math.min(c.right, t.right) - Math.max(c.left, t.left));
    return { share: visible / c.width, revealed: card.classList.contains("isVisible"), opacity: getComputedStyle(card).opacity };
  });
  assert.ok(peek.share > 0, "at 390px the second card shows at least a sliver");
  assert.equal(peek.revealed, true, "the sliver reveals, so no blank gap sits beside the first card");
  assert.equal(peek.opacity, "1", "the revealed card is fully opaque");
  await phone.close();
});

test("in Arabic the carousel runs right to left, and next moves toward the start of the row", async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(new URL("../ar/index.html", import.meta.url).href, { waitUntil: "load" });
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.waitForSelector(".projectsGrid[data-carousel-ready]");
  await page.locator('[data-carousel="next"]').click();
  await page.waitForTimeout(700);
  const state = await page.evaluate(() => {
    const track = document.querySelector(".projectsTrack");
    const style = getComputedStyle(track);
    const box = track.getBoundingClientRect();
    const second = track.querySelectorAll(".projectCard")[1].getBoundingClientRect();
    return { direction: style.direction, moved: track.scrollLeft, edge: box.right - parseFloat(style.paddingRight) - second.right };
  });
  assert.equal(state.direction, "rtl");
  assert.ok(state.moved < -100, "scrollLeft goes negative in a right-to-left row");
  assert.ok(Math.abs(state.edge) < 3, "the second card lands at the right edge of the track");
  assert.equal(await page.locator('[data-carousel="prev"]').isDisabled(), false, "a step back is possible in Arabic");
  await page.close();
});
