// Builds "coming soon" pages for festivals whose schedule isn't out yet: node coming-soon.mjs
// Each page ranks for "<festival> 2027 schedule" searches before the schedule exists. When a schedule is
// published, swap the page for a full guide. Only state what a source says; mark last year's facts as such.
import fs from "node:fs";
const at = f => new URL("./" + f, import.meta.url);
const SITE = "https://kiffguide.vercel.app/";
const CHECKED = "22 December 2026";

const FESTIVALS = [
  {
    slug: "piff", short: "PIFF 2027", name: "Pune International Film Festival", edition: "25th", city: "Pune", region: "Maharashtra",
    dates: "14–21 January 2027", start: "2027-01-14", end: "2027-01-21", official: "https://www.piffindia.com/",
    title: "PIFF 2027 Schedule & Film List (14–21 Jan) | Pune Film Festival",
    desc: "PIFF 2027 schedule, film list and venues for the 25th Pune International Film Festival, 14–21 January 2027. Coming soon: show times by date and venue.",
    known: [
      "The 25th Pune International Film Festival is listed for <b>14 to 21 January 2027</b> in Pune, in the festival's call for entries. The festival hasn't confirmed the dates on its own site yet.",
      "The film list and screening schedule haven't been published yet. We'll put the full schedule here, by date and venue, as soon as the festival releases it.",
    ],
    lastYear: "The 24th PIFF ran from 15 to 22 January 2026 on 10 screens:",
    venues: [["PVR, Pavilion Mall", "Senapati Bapat Road", "6 screens"], ["E-Square", "Savitribai Phule Pune University Road", "3 screens"], ["National Film Archive of India (NFAI)", "Law College Road", "1 screen"]],
    venueNote: "Venues can change from year to year: in 2025 the festival used PVR Icon at Pavilion Mall, Inox in Camp and Cinepolis at Westend Mall, Aundh.",
    passes: "In 2026, delegate registration cost <b>₹800</b>, online at piffindia.com, with on-the-spot registration at the screening venues from 5 January.",
    faq: [
      ["When is PIFF 2027?", "The 25th Pune International Film Festival is listed for 14 to 21 January 2027. Check the official website, piffindia.com, for confirmation."],
      ["Where are PIFF films shown?", "In 2026, screenings were at PVR Pavilion Mall on Senapati Bapat Road, E-Square on University Road and the National Film Archive of India on Law College Road. The 2027 venues haven't been announced yet."],
      ["How much is PIFF delegate registration?", "It was ₹800 in 2026, online at piffindia.com or at the venues. The 2027 fee hasn't been announced yet."],
      ["When will the PIFF 2027 schedule be out?", "The festival hasn't published it yet. This page will show the full schedule, by date and venue, as soon as it does."],
      ["Is this the official PIFF website?", "No. This is an independent guide. The official website is piffindia.com."],
    ],
    sources: [["PIFF 2027 call for entries (Asian Film Festivals)", "https://asianfilmfestivals.com/2026/06/17/pune-international-film-festival-call-for-entry-2027/"],
      ["PIFF 2026 dates, venues and fee (Free Press Journal)", "https://www.freepressjournal.in/pune/pune-international-film-festival-2026-dates-venues-films-tickets-all-you-need-to-know"],
      ["PIFF 2026 announcement (The Bridge Chronicle)", "https://www.thebridgechronicle.com/pune/24th-pune-international-film-festival-2026-january-agn97"],
      ["PIFF 2025 venues (Free Press Journal)", "https://www.freepressjournal.in/pune/piff-2025-schedule-released-get-all-the-details-on-tickets-venues-theatres-screens-timings-and-dates"]],
  },
  {
    slug: "biffes", short: "BIFFes 2027", name: "Bengaluru International Film Festival", edition: "18th", city: "Bengaluru", region: "Karnataka",
    dates: "late January to early February 2027", official: "https://biffes.org/",
    title: "BIFFes 2027 Schedule & Film List | Bengaluru Film Festival",
    desc: "BIFFes 2027 schedule, film list and venues for the 18th Bengaluru International Film Festival, late January to early February 2027. Coming soon.",
    known: [
      "The official BIFFes website says the 18th edition will be held from the <b>last week of January to the first week of February 2027</b>. Exact dates haven't been announced yet.",
      "The film list and screening schedule haven't been published yet. We'll put the full schedule here, by date and venue, as soon as the festival releases it.",
    ],
    lastYear: "The 17th BIFFes ran from 29 January to 6 February 2026, with 110 films from 60 countries, at three venues:",
    venues: [["Cinepolis, Lulu Mall", "Rajajinagar", "11 screens"], ["Dr. Rajkumar Bhavana (Kalavidara Sangha)", "Chamarajpet", ""], ["Suchitra Film Society", "Banashankari", ""]],
    venueNote: "2026 was the first year at Lulu Mall, after the festival moved from Orion Mall. The nearest metro station, Krantivira Sangolli Rayanna, is about a 700-metre walk away.",
    passes: "In 2026, delegate registration opened on 16 January through the official website, biffes.org. The 2027 fee hasn't been announced yet.",
    faq: [
      ["When is BIFFes 2027?", "The 18th Bengaluru International Film Festival will be held from the last week of January to the first week of February 2027, according to biffes.org. Exact dates haven't been announced yet."],
      ["Where are BIFFes films shown?", "In 2026, screenings were at Cinepolis in Lulu Mall, Rajajinagar, Dr. Rajkumar Bhavana in Chamarajpet and Suchitra Film Society in Banashankari. The 2027 venues haven't been announced yet."],
      ["How do I register as a BIFFes delegate?", "Registration is through the official website, biffes.org. In 2026 it opened on 16 January."],
      ["When will the BIFFes 2027 schedule be out?", "The festival hasn't published it yet. This page will show the full schedule, by date and venue, as soon as it does."],
      ["Is this the official BIFFes website?", "No. This is an independent guide. The official website is biffes.org."],
    ],
    sources: [["BIFFes official website", "https://biffes.org/"],
      ["BIFFes 2026 dates (Deccan Herald)", "https://www.deccanherald.com/india/karnataka/bengaluru/bengaluru-international-film-festival-from-january-29-to-february-6-3820414"],
      ["BIFFes 2026 venues (Oneindia)", "https://www.oneindia.com/bengaluru/bengaluru-international-film-festival-expands-to-three-venues-in-2026-7948806.html"],
      ["Lulu Mall access (Deccan Herald)", "https://www.deccanherald.com/india/karnataka/bengaluru/bengaluru-film-festivals-new-venue-sparks-access-concerns-3842138"],
      ["BIFFes 2026 report (FIPRESCI)", "https://fipresci.org/report/the-garden-citys-cinematic-renaissance-a-report-on-biffes-2026/"]],
  },
];

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const maps = (n, area, city) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${n}, ${area}, ${city}`);

function page(f) {
  const url = `${SITE}${f.slug}.html`;
  const others = FESTIVALS.filter(o => o !== f);
  const ld = [
    { "@context": "https://schema.org", "@type": "WebPage", name: f.title, url, description: f.desc, inLanguage: "en",
      isPartOf: { "@type": "WebSite", name: "Film festival guide (unofficial)", url: SITE } },
    // Festival schema only when exact dates are known: Google needs a full start date
    ...(f.start ? [{ "@context": "https://schema.org", "@type": "Festival", name: `${f.edition} ${f.name}`, alternateName: [f.short, f.short.split(" ")[0]],
      startDate: f.start, endDate: f.end, eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      url: f.official, location: { "@type": "Place", name: f.city, address: { "@type": "PostalAddress", addressLocality: f.city, addressRegion: f.region, addressCountry: "IN" } } }] : []),
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: f.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(f.title)}</title>
<meta name="description" content="${esc(f.desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(f.title)}">
<meta property="og:description" content="${esc(f.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#120d0c">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<style>
:root { --coral: #e65747; --mustard: #f5c46b; --butter: #faeb95; --mint: #90dcca; --bg: #120d0c; --surface: #1d1614; --line: rgba(250,235,149,.09);
  --text: #fdf8e6; --text-2: rgba(253,248,230,.68); --text-3: rgba(253,248,230,.52); --on-accent: #1f0906; --ease: cubic-bezier(.2,.8,.2,1); }
* { box-sizing: border-box; margin: 0; }
html { -webkit-text-size-adjust: 100%; }
body { background: var(--bg); color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; line-height: 1.55; -webkit-font-smoothing: antialiased; }
a { color: inherit; }
.wrap { max-width: 760px; margin: 0 auto; padding: 0 20px; }
header { padding: 18px 0; border-bottom: 1px solid var(--line); }
header .wrap { display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: .88rem; }
header b { font-weight: 700; letter-spacing: -.01em; }
header nav { display: flex; gap: 14px; color: var(--text-2); }
header nav a { text-decoration: none; } header nav a:hover, header nav a[aria-current] { color: var(--text); }
.hero { padding: 64px 0 36px; }
.status { display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 999px; background: rgba(245,196,107,.12); box-shadow: inset 0 0 0 1px rgba(245,196,107,.4); color: var(--mustard); font-size: .78rem; font-weight: 600; }
.status::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--mustard); animation: pulse 1.8s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: .3; } }
@media (prefers-reduced-motion: reduce) { .status::before { animation: none; } }
h1 { font-size: clamp(2rem, 7vw, 3.2rem); line-height: 1.05; letter-spacing: -.035em; margin: 18px 0 12px; }
h1 em { font-style: normal; color: var(--coral); }
.dates { font-size: 1.15rem; color: var(--butter); font-weight: 600; }
.lede { color: var(--text-2); margin-top: 10px; max-width: 600px; }
section { padding: 28px 0; border-top: 1px solid var(--line); }
h2 { font-size: 1.2rem; letter-spacing: -.02em; margin-bottom: 12px; }
p + p { margin-top: 10px; }
section > p, li { color: var(--text-2); }
section b { color: var(--text); }
ul.venues { list-style: none; padding: 0; display: grid; gap: 10px; margin: 14px 0; }
ul.venues li { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 14px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
ul.venues strong { color: var(--text); display: block; font-weight: 600; }
ul.venues small { color: var(--text-3); font-size: .8rem; }
ul.venues a { flex: none; font-size: .78rem; font-weight: 600; color: var(--mint); text-decoration: none; padding: 6px 10px; border-radius: 999px; box-shadow: inset 0 0 0 1px rgba(144,220,202,.35); }
.note { font-size: .85rem; color: var(--text-3); }
.btn { display: inline-flex; align-items: center; gap: 8px; margin-top: 16px; padding: 11px 18px; border-radius: 999px; background: var(--coral); color: var(--on-accent); font-weight: 700; font-size: .9rem; text-decoration: none; }
.btn:active { transform: scale(.97); }
details { border-top: 1px solid var(--line); }
details:last-of-type { border-bottom: 1px solid var(--line); }
summary { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 14px 2px; font-weight: 600; font-size: .95rem; cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
summary::after { content: ""; flex: none; width: 8px; height: 8px; border: solid var(--text-3); border-width: 0 1.6px 1.6px 0; rotate: 45deg; translate: 0 -3px; transition: rotate .25s var(--ease), translate .25s var(--ease); }
details[open] summary::after { rotate: -135deg; translate: 0 2px; }
summary:focus-visible, a:focus-visible { outline: 2px solid var(--mint); outline-offset: 2px; border-radius: 6px; }
details p { padding: 0 2px 16px; color: var(--text-3); font-size: .9rem; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
.cards a { display: block; padding: 16px; border-radius: 14px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); text-decoration: none; }
.cards a:hover { box-shadow: inset 0 0 0 1px rgba(250,235,149,.25); }
.cards b { display: block; } .cards span { font-size: .82rem; color: var(--text-3); }
footer { padding: 32px 0 56px; border-top: 1px solid var(--line); font-size: .78rem; color: var(--text-3); }
footer ul { padding-left: 18px; margin-top: 8px; } footer li { color: var(--text-3); }
</style>
</head>
<body>
<header><div class="wrap"><b>Film Fest Guide</b><nav aria-label="Festivals"><a href="./">KIFF 2026</a>${FESTIVALS.map(o => `<a href="${o.slug}.html"${o === f ? ' aria-current="page"' : ""}>${o.short.split(" ")[0]}</a>`).join("")}</nav></div></header>
<main class="wrap">
<div class="hero">
  <span class="status">Schedule coming soon</span>
  <h1>${esc(f.short)} schedule &amp; film list <em>— coming soon</em></h1>
  <p class="dates">${f.edition} ${esc(f.name)} · ${esc(f.dates)} · ${esc(f.city)}</p>
  <p class="lede">An independent guide to every ${esc(f.short.split(" ")[0])} screening by date and venue, with show times, synopses and maps, like our <a href="./">KIFF 2026 guide</a>. It goes live here the day the festival publishes its schedule.</p>
</div>
<section><h2>What we know so far</h2>${f.known.map(k => `<p>${k}</p>`).join("")}<p class="note">Last checked ${CHECKED}.</p></section>
<section><h2>Venues last year</h2><p>${f.lastYear}</p>
  <ul class="venues">${f.venues.map(([n, area, screens]) => `<li><div><strong>${esc(n)}</strong><small>${esc(area)}${screens ? ` · ${esc(screens)}` : ""}</small></div><a href="${maps(n, area, f.city)}" target="_blank" rel="noopener">Map ↗</a></li>`).join("")}</ul>
  <p class="note">${esc(f.venueNote)}</p></section>
<section><h2>Passes and registration</h2><p>${f.passes}</p><a class="btn" href="${f.official}" target="_blank" rel="noopener">Official website ↗</a></section>
<section><h2>Questions about ${esc(f.short)}</h2>${f.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
<section><h2>Other festival guides</h2><div class="cards"><a href="./"><b>KIFF 2026</b><span>Kolkata · 16–23 December 2026 · full schedule</span></a>${others.map(o => `<a href="${o.slug}.html"><b>${esc(o.short)}</b><span>${esc(o.city)} · ${esc(o.dates)} · coming soon</span></a>`).join("")}</div></section>
</main>
<footer><div class="wrap"><p>An independent guide, not affiliated with the ${esc(f.name)}. Details come from these sources and may change: check the <a href="${f.official}" target="_blank" rel="noopener">official website</a>.</p>
<ul>${f.sources.map(([l, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join("")}</ul></div></footer>
</body>
</html>
`;
}

for (const f of FESTIVALS) fs.writeFileSync(at(`${f.slug}.html`), page(f));

// list each page in the sitemap once
let sm = fs.readFileSync(at("sitemap.xml"), "utf8");
for (const f of FESTIVALS) {
  const loc = `${SITE}${f.slug}.html`;
  if (!sm.includes(loc)) sm = sm.replace("</urlset>", `  <url><loc>${loc}</loc></url>\n</urlset>`);
}
fs.writeFileSync(at("sitemap.xml"), sm);
console.log("built", FESTIVALS.map(f => f.slug + ".html").join(", "));
