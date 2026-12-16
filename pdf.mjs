// Builds kiff32-schedule.pdf (phone-sized, both "By Date" and "By Venue" views) from the data in index.html.
// Run after sync.mjs:  node pdf.mjs      Needs Chrome/Chromium: set CHROME=<path> if it isn't on PATH.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(DIR, "kiff32-schedule.pdf");
const SITE = "https://kiffguide.vercel.app";

const m = fs.readFileSync(path.join(DIR, "index.html"), "utf8").match(/window\.SCHEDULE = (\{[\s\S]*?\});\r?\n/);
if (!m) throw new Error("no schedule data in index.html");
const D = JSON.parse(m[1]);
const films = D.films, venues = D.venues.map(v => v.name);

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const dayName = (d, long) => new Date(2026, 11, d).toLocaleDateString("en-GB", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric" });
const time12 = t => { const [h, mi] = t.split(":").map(Number); return `${(h + 11) % 12 + 1}:${String(mi).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
const meta = f => [f.dir, f.country, f.year, f.mins && `${f.mins} min`].filter(Boolean).map(esc).join(" · ");
const order = (a, b) => a.day - b.day || a.time.localeCompare(b.time) || venues.indexOf(a.venue) - venues.indexOf(b.venue);
const n = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
const shows = D.screenings.slice().sort(order);
const days = [...new Set(shows.map(s => s.day))];

// one screening; `where` is the line that differs between views (venue in By Date, nothing extra in By Venue)
function item(s, where) {
  const ids = s.filmIds || [];
  let body;
  if (s.kind === "film") {
    const f = films[ids[0]];
    body = `<b>${esc(f.title)}</b>${f.eng ? ` <i>${esc(f.eng)}</i>` : ""}<div class="m">${meta(f)}</div>`;
  } else if (s.kind === "package") {
    body = `<b>${esc(s.title)}</b> <span class="tag">${ids.length} films</span><ul>${ids.map(id => films[id]).map(f =>
      `<li>${esc(f.title)}${f.eng ? ` <i>${esc(f.eng)}</i>` : ""} <span class="m">${meta(f)}</span></li>`).join("")}</ul>`;
  } else {
    body = `<b>${esc(s.title)}</b> <span class="tag">Talk</span>${s.note ? `<div class="m">${esc(s.note)}</div>` : ""}`;
  }
  const sec = s.kind === "package" || s.section === s.title ? "" : `<div class="sec">${esc(s.section)}</div>`;
  return `<div class="it"><div class="t">${time12(s.time)}</div><div class="b">${where}${body}${sec}</div></div>`;
}

const switcher = `<nav class="views"><a href="#by-date">By Date</a><a href="#by-venue">By Venue</a></nav>`;
const top = `<a class="up" href="#top">↑ Top</a>`;

const byDate = days.map(d => {
  const list = shows.filter(s => s.day === d);
  return `<h2 id="d${d}">${dayName(d, true)} <small>${n(list.length, "show")}</small>${top}</h2>` +
    list.map(s => item(s, `<div class="v">${esc(s.venue)}</div>`)).join("");
}).join("");

const usedVenues = venues.filter(v => shows.some(s => s.venue === v));
const byVenue = usedVenues.map((v, i) => {
  const list = shows.filter(s => s.venue === v);
  const maps = D.venues.find(x => x.name === v)?.maps;
  return `<h2 id="v${i}">${esc(v)} <small>${n(list.length, "show")}${maps ? ` · <a href="${esc(maps)}">Map</a>` : ""}</small>${top}</h2>` +
    [...new Set(list.map(s => s.day))].map(d => `<h3>${dayName(d, true)}</h3>` +
      list.filter(s => s.day === d).map(s => item(s, "")).join("")).join("");
}).join("");

const updated = new Date(D.generatedAt).toLocaleString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>KIFF 32 Schedule</title><style>
@page { size: 100mm 178mm; margin: 7mm 6mm 8mm; }  /* 9:16, reads at full width on a phone */
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 9.5pt/1.38 "Segoe UI", "DejaVu Sans", Arial, sans-serif; color: #1f1512; font-variant-ligatures: none; }  /* ligatures break copy/search ("o ffi cial") */
a { color: #c2410c; text-decoration: none; }
.cover { text-align: center; padding-top: 8mm; }
.cover h1 { margin: 0; font-size: 20pt; line-height: 1.1; color: #e65747; letter-spacing: -.02em; }
.cover .fest { margin-top: 2mm; font-size: 11pt; font-weight: 700; }
.cover .when { margin-top: 1.5mm; color: #5b4a45; }
.cover .upd { margin-top: 5mm; font-size: 8pt; color: #5b4a45; }
.views { display: flex; gap: 3mm; margin: 7mm 0 0; }
.views a { flex: 1; display: block; padding: 3.6mm 0; border-radius: 3mm; background: #e65747; color: #fff; font-weight: 700; font-size: 12pt; text-align: center; }
.views a + a { background: #f5c46b; color: #1f0906; }
.sec-top .views { margin: 0 0 4mm; } .sec-top .views a { padding: 2.4mm 0; font-size: 10pt; }
.chips { display: flex; flex-wrap: wrap; gap: 1.6mm; margin: 0 0 3mm; }
.chips a { padding: 1.2mm 2.4mm; border-radius: 99px; background: #fdf1d8; color: #1f1512; font-size: 8pt; font-weight: 600; }
.note { margin-top: 7mm; font-size: 7.5pt; line-height: 1.45; color: #5b4a45; text-align: left; }
section { break-before: page; }
section > h1 { margin: 0 0 3mm; font-size: 15pt; color: #e65747; }
h2 { display: flex; align-items: baseline; gap: 2mm; margin: 5mm 0 1.5mm; padding: 2mm 2.5mm; border-radius: 2mm; background: #1f1512; color: #faeb95; font-size: 11pt; break-after: avoid; }
h2 small { font-size: 7.5pt; font-weight: 400; color: #f5c46b; } h2 small a { color: #90dcca; }
h2 .up { margin-left: auto; font-size: 7.5pt; font-weight: 600; color: #90dcca; }
h3 { margin: 3mm 0 1mm; font-size: 9.5pt; color: #c2410c; break-after: avoid; }
.it { display: flex; gap: 2.5mm; padding: 1.8mm 0; border-bottom: .2mm solid #eadfd8; break-inside: avoid; }
.t { flex: none; width: 16.5mm; white-space: nowrap; font-weight: 700; color: #e65747; }
.b { min-width: 0; flex: 1; }
.b i { color: #5b4a45; }
.v { font-size: 8pt; font-weight: 700; color: #0f766e; }
.m, .sec { font-size: 7.6pt; color: #6b5a55; }
.sec { color: #a16207; }
.tag { padding: 0 1.4mm; border-radius: 99px; background: #fdf1d8; font-size: 7pt; font-weight: 600; }
ul { margin: 1mm 0 0; padding-left: 3.5mm; } li { margin: .6mm 0; font-size: 8.4pt; }
</style></head><body>
<div class="cover" id="top">
  <h1>KIFF 32 Schedule</h1>
  <div class="fest">32nd Kolkata International Film Festival</div>
  <div class="when">16 – 23 December 2026 · Kolkata</div>
  ${switcher}
  <div class="upd">${shows.length} screenings · ${Object.keys(films).length} films · ${usedVenues.length} venues<br>Updated ${esc(updated)} IST</div>
  <p class="note"><b>Unofficial guide.</b> All data is fetched four times a day from the official festival website, <a href="https://www.kiff.in/schedule">kiff.in</a>. Made with the help of AI agents; not affiliated with the festival. Check kiff.in before you travel. Latest version, posters and synopses: <a href="${SITE}">kiffguide.vercel.app</a></p>
</div>
<section id="by-date"><div class="sec-top">${switcher}</div><h1>By Date</h1>
  <div class="chips">${days.map(d => `<a href="#d${d}">${dayName(d)}</a>`).join("")}</div>${byDate}</section>
<section id="by-venue"><div class="sec-top">${switcher}</div><h1>By Venue</h1>
  <div class="chips">${usedVenues.map((v, i) => `<a href="#v${i}">${esc(v)}</a>`).join("")}</div>${byVenue}</section>
</body></html>`;

const tmp = path.join(os.tmpdir(), "kiff32-schedule-print.html");
fs.writeFileSync(tmp, html);
const chrome = process.env.CHROME || ["google-chrome", "chromium", "chromium-browser"].find(b => { try { execFileSync(b, ["--version"], { stdio: "ignore" }); return true; } catch { return false; } });
if (!chrome) throw new Error("Chrome/Chromium not found: set CHROME=<path to chrome>");
const TMP_PDF = OUT + ".tmp";
execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-sandbox", "--no-pdf-header-footer", "--generate-pdf-document-outline",
  `--print-to-pdf=${TMP_PDF}`, pathToFileURL(tmp).href], { stdio: "ignore", timeout: 120000 });
if (fs.readFileSync(TMP_PDF).subarray(0, 4).toString() !== "%PDF") throw new Error("Chrome did not write a PDF");
fs.renameSync(TMP_PDF, OUT); // never leave a half-written PDF in place
console.log(`wrote ${path.basename(OUT)} (${Math.round(fs.statSync(OUT).size / 1024)} KB, ${shows.length} screenings)`);
