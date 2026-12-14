// Rebuilds the schedule inside index.html from the official KIFF website (kiff.in).
// Run daily:  node sync.mjs        (exits non-zero and leaves index.html untouched on any problem)
import fs from "node:fs";
import { createHash } from "node:crypto";

const YEAR = 2026;
const BASE = "https://www.kiff.in";
const PAGE = new URL("./index.html", import.meta.url);
// Bengali synopses, keyed by film id; used only while the English text still matches (en = sha1 prefix of it)
const BN = JSON.parse(fs.readFileSync(new URL("./synopses-bn.json", import.meta.url), "utf8"));
const sha = t => createHash("sha1").update(t).digest("hex").slice(0, 12);

// ---------- corrections: spellings checked against IMDb / Wikipedia (Dec 2026) ----------
const DIRECTOR_FIX = {
  "Shōhei Imammura": "Shōhei Imamura",
  "Javier Ambrossi, Javier Ambrossi": "Javier Calvo, Javier Ambrossi",
  "Tom Moore, Ross Stewart": "Tomm Moore, Ross Stewart",
  "Lance Dally": "Lance Daly",
  "Felix de Girvy": "Félix de Givry",
  "Rodrigo Pla": "Rodrigo Plá",
  "Ruthy": "Ruthy Pribar",
  "JATLA SIDDARTHA, LOVE AND SHUKLA": "Jatla Siddartha", // "Love and Shukla" is his earlier film, not a co-director
  "Yash Raj Chopra": "Yash Chopra",
  "John Abrahams": "John Abraham",
  "HAMAGUCHI Ryusuke": "Ryusuke Hamaguchi",
  "Andreï ZVIAGUINTSEV": "Andrey Zvyagintsev",
  "Pawel PAWLIKOWSKI": "Paweł Pawlikowski",
};
const TITLE_FIX = { "Bhavagad Geeta": "Bhagavad Geeta", "The Curious Little Rabit": "The Curious Little Rabbit", "FInding Their Voice": "Finding Their Voice" };
const SWAPPED = new Set(["Dreams for Whom", "The Initiation"]); // site has original and English titles the wrong way round
const YEAR_FIX = { "Bhavagad Geeta": 1993 }; // site says 1933; G. V. Iyer's Bhagavad Gita is 1993 (Wikipedia)
const CATEGORY_FIX = { "Alexzander Cluge": "Alexander Kluge", "Janesh Mukherjee": "Gyanesh Mukherjee", "50 Year's of Rocky: A Restored Glory": "50 Years of Rocky: A Restored Glory", "Competition on Indian Language's Films": "Competition on Indian Language Films" };
const EVENT_FIX = { "Fous Ireland": "Focus Ireland", "Utam Kumar at 100": "Uttam Kumar at 100", "opinoins": "opinions" };
const SECTION_PREFIX = { "Focus: Ireland": "Focus Ireland: ", "Centenary Tribute": "Centenary Tribute: ", "Special Tribute": "Special Tribute: ", "Short & Documentary": "" };
// Speaker details for talks, from the official KIFF programme PDF (the website lists none). Key: venue|date|time
// kiff.in's synopsis for Kuroi Ame (Black Rain) lost its first words; the film is set five years after the bombing.
// Each pair only applies while the broken text is still there.
const SYNOPSIS_FIX = [
  [/^e years following the atomic bombing/, "Five years following the atomic bombing"],
  [/Set against the sacred Kotebetta hill, this heartfelt drama$/, "It is a heartfelt drama set against the sacred Kotebetta hill."], // Kote Betta: kiff.in cuts off the last sentence
  ["nomination: Palme d'Or", "Nomination: Palme d'Or"],
  ["হিরোশিমায় পরমাণু বোমা ফেলার পরের বছরগুলোয়", "হিরোশিমায় পরমাণু বোমা ফেলার পাঁচ বছর পরে"],
];
const fixSynopsis = t => SYNOPSIS_FIX.reduce((s, [from, to]) => s.replace(from, to), t);
const EVENT_NOTES = {
  "Sisir Mancha|2026-12-17|3:00 PM": "Speaker: Anupam Kher · Introduced by Prosenjit Chatterjee",
  "Sisir Mancha|2026-12-18|3:00 PM": "Delegation from Ireland · Speaker: Swapan Mallick · Moderator: Ashoke Viswanathan",
  "Sisir Mancha|2026-12-19|3:00 PM": "Speakers: Dr. Swapan Dasgupta, Ashutosh Gowariker, Mithun Chakraborty, Prosenjit Chatterjee · Moderator: Dr. Swarup Prasad",
  "Sisir Mancha|2026-12-20|3:00 PM": "Speakers: Swapan Mallick, Atanu Ghosh, Prosenjit Chatterjee, Ratnottama Sengupta · Moderator: Shiladitya Sen",
  "Nandan-III|2026-12-21|2:00 PM": "Speakers: Cecilia Cenciarelli, Shivendra Singh Dungarpur, Shandilya Banerjee · Moderator: Malavika Banerjee",
  "Sisir Mancha|2026-12-21|3:00 PM": "Conversation with Michał Kwieciński · Panel: S V Raman, Sekhar Das, Amaresh Chakraborty, Delegation from Poland",
  "Nandan-III|2026-12-22|2:00 PM": "Panel: FIPRESCI Jury Members, Sekhar Das, Swapan Mallick",
  "Sisir Mancha|2026-12-22|3:00 PM": "Conducted by Ratnottama Sengupta & Kaushik Ganguly",
};
// Venues in display order, with the Google Maps link each one opens: a full URL is used as-is, other text becomes a Maps search.
const NANDAN = "https://maps.app.goo.gl/ScM7bYJZqgt1SjWG7"; // pin chosen by the site owner
const VENUES = [
  ["Nandan-I", NANDAN],
  ["Nandan-II", NANDAN],
  ["Nandan-III", NANDAN],
  ["Rabindra Sadan", "Rabindra Sadan, Kolkata"],
  ["Sisir Mancha", "Sisir Mancha, Kolkata"],
  ["Mohar Kunja", "Mohor Kunja, Kolkata"],
  ["Radha Studio", "Radha Studio, Kolkata"],
  ["New Empire", "New Empire Cinema, Kolkata"],
  ["Nazrul Tirtha I", "Nazrul Tirtha, New Town, Kolkata"],
  ["Nazrul Tirtha II", "Nazrul Tirtha, New Town, Kolkata"],
  ["Rabindra Okakura Bhavan", "Rabindra Okakura Bhavan, Salt Lake, Kolkata"],
  ["PVR Diamond Plaza", "PVR Diamond Plaza, Jessore Road, Kolkata"],
  ["PVR Mani Square", "PVR Mani Square Mall, Kolkata"],
  ["Inox South City", "INOX South City Mall, Kolkata"],
  ["Inox Quest Mall", "INOX Quest Mall, Kolkata"],
];
const VENUE_NAME = { "Nazrul Tirtha - II": "Nazrul Tirtha II", "PVR (Mani Square)": "PVR Mani Square", "PVR Cinema (Diamond Plaza)": "PVR Diamond Plaza", "Inox (Quest Mall)": "Inox Quest Mall", "Inox (South City)": "Inox South City" };

// ---------- helpers ----------
const clean = s => String(s ?? "").replace(/\s+/g, " ").trim();
const isCaps = s => /[A-Z]/.test(s) && !/[a-zà-ÿ]/.test(s);
const titleCase = s => s.toLowerCase().replace(/(^|[\s(\-–—:"'])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const punct = s => clean(s).replace(/\s*—\s*/g, " — ").replace(/\s+:/g, ":").replace(/\.$/, "");
// original-language titles: keep the site's casing, but fix ALL-CAPS words and a lowercase first letter
const tidy = s => { s = punct(s).split(" ").map(w => isCaps(w) && w.length > 1 ? titleCase(w) : w).join(" "); return s[0].toUpperCase() + s.slice(1); };
// English titles: standard title case ("The cave" -> "The Cave", "My Mother is a Liar" -> "My Mother Is a Liar")
const SMALL = new Set("a an and as at but by for from in into nor of on or the to vs".split(" "));
const engCase = s => punct(s).replace(/[\p{L}\p{N}'’]+/gu, (w, i, all) => {
  const lw = w.toLowerCase(), first = i === 0 || /([:—(]|\s-)\s*$/.test(all.slice(0, i));
  if (!first && SMALL.has(lw)) return lw;
  return w === lw || isCaps(w) ? lw[0].toUpperCase() + lw.slice(1) : w;
});
const tidyName = s => clean(s).split(" ").map(w => isCaps(w) && w.length > 2 ? titleCase(w) : w).join(" ");
const dedupe = s => [...new Set(s.split(/\s*,\s*/))].join(", ");
const to24 = t => { let [, h, m, ap] = t.match(/(\d+):(\d+)\s*(AM|PM)/i); h = +h % 12 + (/pm/i.test(ap) ? 12 : 0); return `${String(h).padStart(2, "0")}:${m}`; };
const get = async (path, tries = 3) => {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(BASE + path, { headers: { "User-Agent": "Mozilla/5.0 (KIFF schedule sync)" }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) { if (i >= tries) throw new Error(`${path}: ${e.message}`); await new Promise(r => setTimeout(r, 2000 * i)); }
  }
};

// ---------- fetch ----------
const [sched, sel] = await Promise.all([get(`/api/public/schedule?year=${YEAR}`), get("/api/public/official-selection")]);
if (!Array.isArray(sched) || sched.length < 100) throw new Error(`schedule looks wrong: ${sched?.length} rows`);
const selById = new Map(sel.films.map(f => [String(f.id), f]));
const parentOf = new Map(sel.categories.map(c => [clean(c.name), clean(c.parent_name)]));

const ids = [...new Set(sched.flatMap(x => x.films.map(f => String(f.movie_id))))];
const details = new Map();
for (let i = 0; i < ids.length; i += 4) // 4 at a time: polite to the festival server
  await Promise.all(ids.slice(i, i + 4).map(async id => details.set(id, (await get(`/api/public/movie/${id}`)).movie ?? {})));

// ---------- trailers ----------
// Only public YouTube / Vimeo links become trailers; Drive, Dropbox and password-protected links were sent privately to the festival.
// "how hard to get in without a delegate card", from a festival-goer's guide; keyed venue|day|time, so a moved show loses its rating
const ENTRY = JSON.parse(fs.readFileSync(new URL("./entry-guide.json", import.meta.url), "utf8"));
const EXTRA_TRAILERS = JSON.parse(fs.readFileSync(new URL("./trailers-extra.json", import.meta.url), "utf8")); // film id -> YouTube id, checked by hand
const videoOf = raw => { raw = String(raw || "").trim(); if (/password|pwd/i.test(raw)) return null;
  const u = raw.match(/https?:\/\/\S+/)?.[0] || "";
  const yt = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/);
  if (yt) return { yt: yt[1] };
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  return vm ? { vm: vm[1], ...(vm[2] && { h: vm[2] }) } : null; };
const videoURL = v => v.yt ? `https://www.youtube.com/watch?v=${v.yt}` : `https://vimeo.com/${v.vm}${v.h ? "/" + v.h : ""}`;
// oEmbed answers only for public videos that may be embedded; a network failure keeps the trailer
const embeddable = async v => { try { const ep = v.yt ? "https://www.youtube.com/oembed?format=json&url=" : "https://vimeo.com/api/oembed.json?url=";
  const r = await fetch(ep + encodeURIComponent(videoURL(v)), { signal: AbortSignal.timeout(15000) }); return r.ok || r.status >= 500; } catch { return true; } };

// ---------- build ----------
const films = {};
for (const x of sched) for (const f of x.films) {
  const id = String(f.movie_id);
  if (films[id]) continue;
  let org = clean(f.org_title), eng = clean(f.title);
  if (SWAPPED.has(org)) [org, eng] = [eng, org];
  const rawOrg = org;
  const english = org.toLowerCase() === eng.toLowerCase();
  org = TITLE_FIX[org] ?? org; eng = TITLE_FIX[eng] ?? eng;
  const both = english && org.match(/^(.+?)\s*\((.+)\)$/); // "NATI (The female actor)" in both fields
  if (both) [org, eng] = [both[1], both[2]];
  org = english && !both ? engCase(org) : tidy(org); eng = engCase(eng);
  const paren = eng.match(/^(.+?)\s*\((.+)\)$/); // "Gaangshalik (River Bird)" -> "River Bird"
  if (paren && paren[1].toLowerCase() === org.toLowerCase()) eng = paren[2];
  const orgParen = org.match(/^(.+?)\s*\((.+)\)$/);
  if (orgParen && orgParen[2].toLowerCase() === eng.toLowerCase()) org = orgParen[1];
  if (eng.toLowerCase() === org.toLowerCase()) eng = "";
  const dir = DIRECTOR_FIX[clean(f.director)] ?? tidyName(dedupe(clean(f.director)));
  const s = selById.get(id) || {}, m = details.get(id) || {};
  films[id] = {
    id: +id, title: org, eng, dir,
    year: YEAR_FIX[rawOrg] ?? (+f.prod_year || null),
    country: clean(f.country).replace("United States of America (USA)", "USA"),
    mins: +f.film_length ? Math.round(+f.film_length) : null,
    poster: s.film_poster ? `${BASE}/uploads/film_poster/${s.film_poster}` : "",
    thumb: s.poster_url ? BASE + s.poster_url : "",
    synopsis: fixSynopsis(clean(m.synopsis)),
    synopsis_bn: fixSynopsis(BN[id] && m.synopsis && BN[id].en === sha(clean(m.synopsis)) ? BN[id].bn : ""),
    trailer: videoOf(m.trailer_link) || (EXTRA_TRAILERS[id] ? { yt: EXTRA_TRAILERS[id] } : null),
  };
}
// ---------- posters: kept in the repo as small WebP copies, so the page doesn't pull kiff.in's full-size files ----------
// thumbs show at most ~170 css px (384 covers 2x screens); full posters only in the details panel
const POSTER_DIR = new URL("./posters/", import.meta.url);
fs.mkdirSync(POSTER_DIR, { recursive: true });
const want = new Map(); // source URL -> [file, width]
for (const f of Object.values(films)) {
  if (f.thumb) want.set(f.thumb, [`${sha(f.thumb)}.webp`, 384]);
  if (f.poster) want.set(f.poster, [`${sha(f.poster)}.webp`, 640]);
}
let sharp = null;
try { sharp = (await import("sharp")).default; } catch { console.warn("sharp not installed: keeping saved posters, new ones load from kiff.in"); }
const todo = [...want].filter(([, [file]]) => !fs.existsSync(new URL(file, POSTER_DIR)));
let made = 0;
if (sharp) for (let i = 0; i < todo.length; i += 4) await Promise.all(todo.slice(i, i + 4).map(async ([url, [file, width]]) => {
  try {
    if (!url.startsWith(BASE + "/uploads/")) return; // only the festival's own uploads
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (KIFF schedule sync)" }, signal: AbortSignal.timeout(30000) });
    if (!r.ok || !/^image\//.test(r.headers.get("content-type") || "")) return;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 40e6) return; // some festival PNGs are ~16 MB
    fs.writeFileSync(new URL(file, POSTER_DIR), await sharp(buf).resize({ width, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer());
    made++;
  } catch (e) { console.warn("poster skipped:", url, e.message); } // page falls back to kiff.in's file
}));
const posters = {}; // what the page swaps in; only files that exist
for (const [url, [file]] of want) if (fs.existsSync(new URL(file, POSTER_DIR))) posters[url] = "posters/" + file;
const keep = new Set(Object.values(posters).map(p => p.slice(8)));
let removed = 0;
for (const file of fs.readdirSync(POSTER_DIR)) if (!keep.has(file)) { fs.unlinkSync(new URL(file, POSTER_DIR)); removed++; }
console.log(`posters: ${Object.keys(posters).length} saved (${made} new, ${removed} removed, ${want.size - Object.keys(posters).length} from kiff.in)`);

const titles = Object.values(films).map(f => f.title);
const dupTitles = titles.filter((t, i) => titles.indexOf(t) !== i);
if (dupTitles.length) throw new Error("two films share a title (page looks films up by title): " + dupTitles.join(", "));

const sectionOf = cat => {
  const name = CATEGORY_FIX[clean(cat)] ?? clean(cat), parent = parentOf.get(clean(cat)) || "";
  return parent in SECTION_PREFIX ? SECTION_PREFIX[parent] + name : parent ? `${parent}: ${name}` : name;
};
const fixEvent = t => Object.entries(EVENT_FIX).reduce((s, [a, b]) => s.replace(a, b), clean(t));

const order = new Map(VENUES.map(([v], i) => [v, i]));
const rows = sched.filter(x => x.status == 1 && x.del == 0)
  .map(x => ({ x, venue: VENUE_NAME[x.venue_name] ?? clean(x.venue_name), time: to24(x.start_time) }))
  .sort((a, b) => a.x.date.localeCompare(b.x.date) || a.time.localeCompare(b.time) || (order.get(a.venue) ?? 99) - (order.get(b.venue) ?? 99));
const screenings = rows.map(({ x, venue, time }, id) => {
  const s = { id, venue, day: +x.date.slice(8, 10), time };
  const entry = ENTRY[`${venue}|${s.day}|${time}`]; if (entry) s.entry = entry;
  if (x.films.length) {
    s.section = sectionOf(x.films[0].category);
    s.filmIds = x.films.map(f => +f.movie_id);
    s.kind = x.films.length > 1 ? "package" : "film";
    s.title = s.kind === "film" ? films[x.films[0].movie_id].title : s.section;
  } else {
    const e = x.events[0] || {};
    s.kind = "event"; s.title = fixEvent(e.title); s.section = clean(e.type_label) || "Event";
    s.note = EVENT_NOTES[`${x.venue_name}|${x.date}|${x.start_time}`] ?? (clean(e.description) === s.section ? "" : clean(e.description));
  }
  return s;
});
const venueList = [...new Set(screenings.map(s => s.venue))].sort((a, b) => (order.get(a) ?? 99) - (order.get(b) ?? 99));
const mapsFor = v => { const q = VENUES.find(([n]) => n === v)?.[1] ?? v + ", Kolkata";
  return /^https:\/\//.test(q) ? q : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); };
const venues = venueList.map(v => ({ name: v, maps: mapsFor(v) }));

const data = { generatedAt: new Date().toISOString(), source: `${BASE}/schedule`, venues, films, posters, screenings };

const withTrailer = Object.values(films).filter(f => f.trailer);
for (let i = 0; i < withTrailer.length; i += 4)
  await Promise.all(withTrailer.slice(i, i + 4).map(async f => { if (await embeddable(f.trailer)) return;
    const extra = EXTRA_TRAILERS[f.id]; f.trailer = extra && extra !== f.trailer.yt ? { yt: extra } : null; })); // dead kiff.in link: use the checked YouTube one
console.log(`trailers: ${Object.values(films).filter(f => f.trailer).length} films`);

// ---------- write ----------
const html = fs.readFileSync(PAGE, "utf8");
const re = /(<script id="data">)[\s\S]*?(<\/script>)/;
if (!re.test(html)) throw new Error('index.html has no <script id="data"> block');
const json = JSON.stringify(data).replace(/</g, "\\u003c"); // can't close the script tag early
// Plain-text copy of the schedule for crawlers and AI tools that don't run JavaScript.
// It sits inside <main>, which the page's script replaces with the interactive view.
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const t12 = tm => { const [h, m] = tm.split(":").map(Number); return `${(h + 11) % 12 + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
const dayLabel = d => new Date(Date.UTC(YEAR, 11, d)).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const filmsOf = s => (s.filmIds || []).map(id => films[id]).filter(Boolean);
const byTime = (a, b) => a.day - b.day || a.time.localeCompare(b.time) || a.venue.localeCompare(b.venue);
const sorted = [...screenings].sort(byTime);
const days = [...new Set(sorted.map(s => s.day))];
const filmLine = f => [f.eng && f.eng !== f.title ? `“${f.eng}”` : "", f.dir && `dir. ${f.dir}`, f.country, f.year, f.mins && `${f.mins} min`].filter(Boolean).join(", ");
const showText = s => { const fs_ = filmsOf(s);
  const extra = s.kind === "event" ? s.note || "" : fs_.length === 1 ? filmLine(fs_[0]) : fs_.length ? "Short films: " + fs_.map(f => f.title).join("; ") : "";
  return { head: `${t12(s.time)} · ${s.venue} · ${s.title}`, extra }; };
const staticHTML = `<section class="static-sched"><h2>KIFF 2026 schedule: all ${screenings.length} screenings, day by day</h2>` +
  days.map(d => `<h3>${dayLabel(d)} 2026</h3><ul>` + sorted.filter(s => s.day === d).map(s => { const { head, extra } = showText(s);
    return `<li>${esc(head)}${extra ? ` <small>(${esc(extra)})</small>` : ""}</li>`; }).join("") + "</ul>").join("") + "</section>";
const totalFilms = new Set(screenings.flatMap(s => filmsOf(s).map(f => f.title))).size;
const stat = { films: totalFilms, shows: screenings.length, venues: venues.length };
let out = html.replace(re, (m, a, b) => `${a}\nwindow.SCHEDULE = ${json};\n${b}`);
if (!/<!--static-->[\s\S]*?<!--\/static-->/.test(out)) throw new Error("index.html has no <!--static--> block");
out = out.replace(/<!--static-->[\s\S]*?<!--\/static-->/, () => `<!--static-->${staticHTML}<!--/static-->`)
  .replace(/(<b data-count="(\w+)">)[^<]*(<\/b>)/g, (m, a, k, b) => a + (stat[k] ?? 0) + b);
const TMP = new URL("./index.html.tmp", import.meta.url);
fs.writeFileSync(TMP, out);
fs.renameSync(TMP, PAGE); // atomic: never leaves a half-written page
// keep the sitemap's lastmod in step with the data
const SITEMAP = new URL("./sitemap.xml", import.meta.url);
// llms-full.txt: the whole schedule and every film as plain text, for AI tools
const filmScreens = id => sorted.filter(s => (s.filmIds || []).includes(+id)).map(s => `${dayLabel(s.day)}, ${t12(s.time)}, ${s.venue}`);
const full = [
  "# KIFF 32 Schedule — full text", "",
  `> Unofficial guide to the 32nd Kolkata International Film Festival (KIFF), 16–23 December 2026, Kolkata, India. ${stat.shows} screenings, ${stat.films} films, ${stat.venues} venues. Data from the official website ${BASE}/schedule, last fetched ${data.generatedAt.slice(0, 16).replace("T", " ")} UTC. Interactive version: https://kiffguide.vercel.app/`, "",
  "## Venues", "", ...venues.map(v => `- ${v.name}: ${v.maps}`), "",
  "## Schedule by day", "",
  ...days.flatMap(d => [`### ${dayLabel(d)} 2026`, "", ...sorted.filter(s => s.day === d).map(s => { const { head, extra } = showText(s); return `- ${head}${extra ? ` (${extra})` : ""}`; }), ""]),
  "## Films A–Z", "",
  ...Object.entries(films).sort((a, b) => a[1].title.localeCompare(b[1].title)).flatMap(([id, f]) => [
    `### ${f.title}`, "", filmLine(f) ? `- ${filmLine(f)}` : "", ...filmScreens(id).map(x => `- Screening: ${x}`), "", f.synopsis ? clean(f.synopsis) : "", ""].filter((x, i, a) => x !== "" || a[i - 1] !== "")),
].join("\n");
fs.writeFileSync(new URL("./llms-full.txt", import.meta.url), full + "\n");
fs.writeFileSync(SITEMAP, fs.readFileSync(SITEMAP, "utf8").replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${data.generatedAt.slice(0, 10)}</lastmod>`));
console.log(`${new Date().toLocaleString()}  synced ${screenings.length} screenings, ${Object.keys(films).length} films, ${venues.length} venues`);
