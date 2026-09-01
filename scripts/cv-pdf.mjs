// Renders both CV PDFs from cv.html.
//
// The two PDFs that shipped before were built by ReportLab from a script that
// is not in this repo, so nothing could be corrected in them — adding the IBM
// certificates to the web CV left the downloadable copies saying something
// different, which is the version a recruiter actually reads.
//
// cv.html is the single source now. Chromium prints real, selectable text, so
// the ATS edition is machine-parseable rather than a picture of a CV.
//
// Run: npm run cv:pdf   (needs Chromium: npx playwright install chromium)
//
// Deliberately NOT part of `npm run build`: a PDF embeds a creation date and a
// document id, so two runs never produce identical bytes and the CI check for
// stale generated output would fail on every push.

import { chromium } from "playwright";
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const source = pathToFileURL(path.join(root, "cv.html")).href;

// Everything an applicant tracking system dislikes: colour it cannot read
// meaning from, rules it may mistake for table edges, and a display font. The
// heading order and the text stay exactly as they are on the web CV.
const ATS_STYLESHEET = `
  body { background: #fff !important; }
  .page {
    width: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    box-shadow: none !important;
    border-top: 0 !important;
    font-family: Arial, Helvetica, sans-serif !important;
    color: #000 !important;
  }
  .page *, .page a { color: #000 !important; background: transparent !important; }
  .name { font-size: 20pt !important; }
  h2 { border: 0 !important; padding: 0 !important; margin: 16px 0 6px !important; font-size: 12pt !important; }
  h3 { font-size: 11pt !important; margin: 10px 0 2px !important; }
  .page p, .page li { font-size: 10pt !important; line-height: 1.45 !important; }
  .actions { display: none !important; }
`;

// cv.html carries 30px of page padding for the screen. Printed, that sits on top
// of the PDF margin and pushed a two-page CV onto a third page — which for a
// graduate is a worse CV, not a longer one.
const PRINT_STYLESHEET = `
  .page { padding: 0 !important; }
  .section { margin-top: 14px !important; }
  .entry { margin-top: 10px !important; }
  .page p, .page li { line-height: 1.45 !important; }
  .page li { margin-bottom: 2px !important; }
`;

const editions = [
  { file: "Kareem_Swidan_Full_Stack_CV.pdf", stylesheet: PRINT_STYLESHEET, background: true, margin: "13mm" },
  { file: "Kareem_Swidan_ATS_CV.pdf", stylesheet: ATS_STYLESHEET, background: false, margin: "16mm" }
];

const browser = await chromium.launch();

for (const edition of editions) {
  const page = await browser.newPage();
  await page.goto(source, { waitUntil: "load" });
  await page.emulateMedia({ media: "print" });
  if (edition.stylesheet) await page.addStyleTag({ content: edition.stylesheet });

  await page.pdf({
    path: path.join(root, edition.file),
    format: "A4",
    printBackground: edition.background,
    margin: { top: edition.margin, right: edition.margin, bottom: edition.margin, left: edition.margin }
  });
  await page.close();
  console.log("wrote", edition.file);
}

await browser.close();

// The PDFs are binary and their text is font-subset encoded, so no test can read
// them back and check they say what cv.html says. Record what they were built
// from instead: the suite compares this against cv.html and fails when someone
// edits the CV and forgets to regenerate the copies a recruiter downloads.
// normalised for the same reason the asset hashes are: CRLF on Windows, LF on CI
const sha1 = createHash("sha1")
  .update((await readFile(path.join(root, "cv.html"), "utf8")).replace(/\r\n/g, "\n"))
  .digest("hex");
await writeFile(
  path.join(root, "cv-pdf.lock.json"),
  JSON.stringify({ source: "cv.html", sha1, editions: editions.map((e) => e.file) }, null, 2) + "\n"
);
console.log("wrote cv-pdf.lock.json");
