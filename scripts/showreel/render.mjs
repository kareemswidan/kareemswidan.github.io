// Renders the showreel: reel.html frame by frame, music.py underneath, one MP4 per language.
//   node scripts/showreel/render.mjs [outDir] [en|ar ...]
// Needs ffmpeg and Python with numpy on the PATH, and the repo's Playwright.
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.REPO || path.resolve(here, "../..");
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const out = path.resolve(process.argv[2] || path.join(root, "media"));
const langs = process.argv.slice(3).length ? process.argv.slice(3) : ["en", "ar"];
const FPS = 60, WORKERS = 4, POSTER = 6.6, NAME = "karim-swidan-showreel-v19";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "showreel-"));
const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] });
// Chromium's JPEGs are full-range BT.601; HD video is expected to be limited-range BT.709
const colour = "scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p";
const tags = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"];

async function segment(lang, from, to, file) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(`${pathToFileURL(path.join(here, "reel.html")).href}?lang=${lang}`);
  if (!(await page.evaluate(() => window.ready))) throw new Error("the showreel fonts did not load");
  const enc = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", FPS, "-c:v", "mjpeg", "-i", "-", "-vf", colour, ...tags, "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", file], { stdio: ["pipe", "inherit", "inherit"] });
  const done = once(enc, "close");
  for (let f = from; f < to; f++) {
    await page.evaluate((t) => window.seek(t), f / FPS);
    const shot = await page.screenshot({ type: "jpeg", quality: 96 });
    if (!enc.stdin.write(shot)) await once(enc.stdin, "drain");
  }
  enc.stdin.end();
  const [code] = await done;
  await browser.close();
  if (code) throw new Error(`ffmpeg failed on ${file}`);
}

const music = path.join(tmp, "music.wav");
execFileSync("python", [path.join(here, "music.py"), music], { stdio: "inherit" });
// One fixed gain to -16 LUFS. Automatic levelling would flatten the quiet scenes.
const report = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", music, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const gain = -16 - Number(report.match(/I:\s+(-[\d.]+) LUFS/)[1]);
for (const lang of langs) {
  const frames = 52 * FPS, size = Math.ceil(frames / WORKERS);
  const parts = [...Array(WORKERS)].map((_, i) => [i * size, Math.min(frames, (i + 1) * size), path.join(tmp, `${lang}-${i}.mp4`)]);
  await Promise.all(parts.map(([a, b, file]) => segment(lang, a, b, file)));
  const list = path.join(tmp, `${lang}.txt`);
  fs.writeFileSync(list, parts.map(([, , file]) => `file '${file.replace(/\\/g, "/")}'`).join("\n"));
  const target = path.join(out, `${NAME}-${lang}.mp4`);
  ff(["-f", "concat", "-safe", "0", "-i", list, "-i", music, "-map", "0:v", "-map", "1:a", "-af", `volume=${gain.toFixed(2)}dB`, "-ar", "48000", "-c:a", "aac", "-b:a", "160k",
    "-c:v", "libx264", "-preset", "slower", "-crf", "25", "-aq-mode", "3", "-pix_fmt", "yuv420p", ...tags, "-movflags", "+faststart", "-shortest", target]);
  ff(["-ss", String(POSTER), "-i", target, "-frames:v", "1", "-vf", "scale=1600:-2:in_color_matrix=bt709:out_color_matrix=bt601:out_range=full", "-q:v", "4", target.replace(".mp4", "-poster.jpg")]);
  console.log(path.basename(target), (fs.statSync(target).size / 1048576).toFixed(1) + " MB");
}
fs.rmSync(tmp, { recursive: true, force: true });
