// Prints cv.html to the CV PDF, so the web page and the download can never say
// different things.
//
// Run: npm run cv:pdf   (needs the Playwright browser: npx playwright install chromium)
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const root = new URL("../../", import.meta.url);
// The second and third names are the ones earlier applications link to. They
// carry the same CV so those links never open an outdated one.
const FILES = ["Karim_Swidan_CV.pdf", "Kareem_Swidan_Full_Stack_CV.pdf", "Kareem_Swidan_ATS_CV.pdf"];

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  // Google sends modern browsers one variable font, which Chromium embeds as
  // Type 3 outlines. An old browser gets a file per weight, and the PDF then
  // carries real Inter fonts.
  await page.route("https://fonts.googleapis.com/**", (route) => route.continue({ headers: { ...route.request().headers(), "user-agent": "Mozilla/5.0 (Windows NT 6.1)" } }));
  await page.goto(new URL("cv.html", root).href, { waitUntil: "networkidle" });
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.fonts.check('700 12px Inter') && [...document.fonts].some((face) => face.family.includes("Inter") && face.status === "loaded");
  });
  if (!loaded) throw new Error("Inter did not load. Check the connection: the PDF would fall back to another font.");

  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
  const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
  if (pages !== 1) throw new Error(`The CV runs to ${pages} pages. Trim cv.html until it fits on one.`);

  // npm test compares this stamp with cv.html, and fails on a PDF that is out of date
  const source = (await readFile(new URL("cv.html", root), "utf8")).replace(/\r\n/g, "\n");
  const stamp = `\n% cv.html sha256 ${createHash("sha256").update(source).digest("hex")}\n`;
  for (const file of FILES) await writeFile(new URL(file, root), Buffer.concat([pdf, Buffer.from(stamp)]));
  console.log(`${FILES.join(", ")}: one page, ${Math.round(pdf.length / 1024)} KB`);
} finally {
  await browser.close();
}
