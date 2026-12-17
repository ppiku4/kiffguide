// Builds today.html from index.html (same design and data). Run after sync.mjs.
import fs from "node:fs";
const at = f => new URL("./" + f, import.meta.url);
let html = fs.readFileSync(at("index.html"), "utf8");
const D = JSON.parse(html.match(/window\.SCHEDULE = (.*);\n/)[1]);
const ist = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const day = ist < "2026-12-16" ? 16 : Math.min(+ist.slice(8), 23);
const shows = D.screenings.filter(s => s.day === day);
const films = new Set(shows.flatMap(s => s.filmIds || [])).size;
const venues = new Set(shows.map(s => s.venue)).size;
const sub = (from, to) => { if (!(typeof from === "string" ? html.includes(from) : from.test(html))) throw new Error("today.mjs: not found " + from); html = html.replace(from, () => to); };

const title = "KIFF 2026 Schedule Today: Show Times &amp; Venues | Kolkata Film Festival";
const desc = "Today's KIFF 2026 schedule: every show time and venue at the 32nd Kolkata International Film Festival, plus the full movie list and PDF download. Unofficial guide.";
html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
  .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*/g, `$1${title}`)
  .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*/g, `$1${desc}`)
  .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, "$1https://kiffguide.vercel.app/today.html");

// crawler copy: only this day's list
const list = html.match(new RegExp(`<h3>\\w+ ${day} December 2026</h3><ul>[\\s\\S]*?</ul>`))[0];
const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const dayLong = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(Date.UTC(2026, 11, day)));
const facts = `<p>KIFF 2026, the 32nd Kolkata International Film Festival, runs from 16 to 23 December 2026: ${D.screenings.length} screenings across ${D.venues.length} venues. On ${dayLong}: ${pl(shows.length, "screening")} of ${pl(films, "film")} at ${pl(venues, "venue")}. <a href="kiff32-schedule.pdf">Download the full schedule as a PDF</a>.</p>`;
sub(/<!--static-->[\s\S]*?<!--\/static-->/, `<!--static--><section class="static-sched"><h2>KIFF 2026 schedule today: ${dayLong}</h2>${facts}${list}</section><!--/static-->`);
for (const [k, v] of Object.entries({ films, shows: shows.length, venues }))
  html = html.replace(new RegExp(`(<b data-count="${k}">)[^<]*`), `$1${v}`);

// Q&A about this day: visible on the page (en + bn) and as FAQPage schema, so search and AI answers can quote it
const date = new Date(Date.UTC(2026, 11, day));
const fmt = loc => new Intl.DateTimeFormat(loc, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(date);
const bnNum = n => new Intl.NumberFormat("bn-IN", { useGrouping: false }).format(n);
const t12 = tm => { const [h, m] = tm.split(":").map(Number); return `${(h + 11) % 12 + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
const tBn = tm => { const h = +tm.split(":")[0]; const part = h < 12 ? "সকাল" : h < 16 ? "দুপুর" : "সন্ধ্যে";
  return `${part} ${t12(tm).replace(/ [AP]M$/, "").replace(/\d/g, d => bnNum(d))}`; };
const byTime = [...shows].sort((a, b) => a.time.localeCompare(b.time));
const first = byTime[0], last = byTime.at(-1);
const dayVenues = [...new Set(byTime.map(s => s.venue))];
const picks = [...new Set(byTime.filter(s => s.kind === "film").map(s => s.title))].slice(0, 3);
const list3 = (a, and) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + ` ${and} ` + a.at(-1);
const timesEn = first === last ? `The only show is at ${t12(first.time)} at ${first.venue}.`
  : `The first show starts at ${t12(first.time)} at ${first.venue}, and the last at ${t12(last.time)} at ${last.venue}.`;
const timesBn = first === last ? `একটিই শো, ${tBn(first.time)}-এ, ${first.venue}-এ।`
  : `প্রথম শো ${tBn(first.time)}-এ, ${first.venue}-এ; শেষ শো ${tBn(last.time)}-এ, ${last.venue}-এ।`;
const faq = {
  en: {
    tfaqH: `KIFF 2026 today: ${fmt("en-GB")}`,
    tq1: `What's showing at KIFF 2026 today (${fmt("en-GB")})?`,
    ta1: `${pl(shows.length, "screening")} of ${pl(films, "film")} at ${pl(venues, "venue")}${picks.length ? (picks.length >= films ? `: ${list3(picks, "and")}` : `, including ${list3(picks, "and")}`) : ""}. Every show is listed above.`,
    tq2: "Where are today's screenings?",
    ta2: `At ${list3(dayVenues, "and")}.`,
    tq3: "What time do shows start and end today?",
    ta3: timesEn,
    tq4: "Can I download the full KIFF 2026 schedule?",
    ta4: `Yes. <a href="kiff32-schedule.pdf">Download the full schedule as a PDF</a>, or <a href="./">browse all ${D.screenings.length} screenings</a> from 16 to 23 December.`,
  },
  bn: {
    tfaqH: `আজ KIFF ২০২৬: ${fmt("bn-IN")}`,
    tq1: `আজ (${fmt("bn-IN")}) KIFF ২০২৬-এ কী দেখানো হচ্ছে?`,
    ta1: `${bnNum(venues)}টি প্রেক্ষাগৃহে ${bnNum(films)}টি ছবির ${bnNum(shows.length)}টি প্রদর্শনী${picks.length ? (picks.length >= films ? `: ${list3(picks, "ও")}` : `, যার মধ্যে আছে ${list3(picks, "ও")}`) : ""}। সব শো ওপরে দেওয়া আছে।`,
    tq2: "আজকের প্রদর্শনী কোথায়?",
    ta2: `${list3(dayVenues, "ও")}-এ।`,
    tq3: "আজ শো কখন শুরু ও শেষ?",
    ta3: timesBn,
    tq4: "পুরো KIFF ২০২৬ সূচি কি ডাউনলোড করা যায়?",
    ta4: `হ্যাঁ। <a href="kiff32-schedule.pdf">পুরো সূচি PDF ডাউনলোড করুন</a>, অথবা ১৬ থেকে ২৩ ডিসেম্বরের <a href="./">সব ${bnNum(D.screenings.length)}টি প্রদর্শনী দেখুন</a>।`,
  },
};
const entries = l => Object.entries(faq[l]).map(([k, v]) => `\n    ${k}: ${JSON.stringify(v)},`).join("");
sub("\n    faqH: 'Questions about KIFF 2026',", `\n    faqH: 'Questions about KIFF 2026',${entries("en")}`);
sub("\n    faqH: 'KIFF ২০২৬ নিয়ে প্রশ্ন',", `\n    faqH: 'KIFF ২০২৬ নিয়ে প্রশ্ন',${entries("bn")}`);
const qa = [1, 2, 3, 4].map(i => `<details><summary data-i18n="tq${i}">${faq.en["tq" + i]}</summary><p data-i18n="ta${i}">${faq.en["ta" + i]}</p></details>`).join("");
sub(/<section class="faq">[\s\S]*?<\/section>\n/, `<section class="faq"><h2 data-i18n="tfaqH">${faq.en.tfaqH}</h2>${qa}</section>\n`);

// schema: this page, the festival (from the main page) and the Q&A above
const festival = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]).find(x => x["@type"] === "Festival");
const plain = s => s.replace(/<[^>]+>/g, "");
const ld = [
  { "@context": "https://schema.org", "@type": "WebPage", name: title.replace("&amp;", "&"), url: "https://kiffguide.vercel.app/today.html", description: desc,
    inLanguage: ["en", "bn"], isPartOf: { "@type": "WebSite", name: "KIFF 32 Schedule (unofficial guide)", url: "https://kiffguide.vercel.app/" }, about: { "@type": "Festival", name: festival.name } },
  festival,
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [1, 2, 3, 4].map(i => ({ "@type": "Question", name: faq.en["tq" + i], acceptedAnswer: { "@type": "Answer", text: plain(faq.en["ta" + i]) } })) },
];
sub(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/, `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n`);

// in the browser the day follows the visitor's clock (IST), even if this build is old
sub("let lang = \"en\";", `const IST = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const TODAY = IST < "2026-12-16" ? 16 : Math.min(+IST.slice(8), 23);
[I18N.en.subhead, I18N.bn.subhead] = IST < "2026-12-16" ? ["Opening day · 16 December", "উদ্বোধনী দিন · ১৬ ডিসেম্বর"]
  : IST > "2026-12-23" ? ["Festival ended · closing day", "উৎসব শেষ · সমাপনী দিন"] : ["Today's screenings", "আজকের প্রদর্শন"];
let lang = "en";`);
sub("const groupsFor = ", `state.group.date = TODAY;
const todays = screenings.filter(s => s.day === TODAY);
state.group.venue = VENUES.find(v => todays.some(s => s.venue === v)) ?? VENUES[0];
const groupsFor = `);
sub("(saved || screenings).filter(matches)", "(saved || todays).filter(matches)");
sub('$(".pills").hidden = isMine;', '$(".pills").hidden = isMine || state.mode === "date";');
sub('<a class="top-link" href="today.html">', '<a class="top-link" href="./">');
sub('data-i18n="todayLink">Today\'s screenings', 'data-i18n="todayLink">Full Schedule');
sub('todayLink: "Today\'s screenings"', 'todayLink: "Full Schedule"');
sub('todayLink: "আজকের প্রদর্শন"', 'todayLink: "পুরো সূচি"');
sub("const featureFilms = [...new Map(screenings.filter(", "const featureFilms = [...new Map(todays.filter(");
// header numbers follow the visitor's day too
sub(/const stats = \{[^}]*\};/, `const stats = { films: new Set(todays.flatMap(s => s.filmIds || [])).size, shows: todays.length, venues: new Set(todays.map(s => s.venue)).size };`);
// open at the next show you can still catch: the first time slot that hasn't started yet (India time)
sub('if (shared >= 0) { updateBadge(); setMode("mine"); if (shared) toast(t("imported", shared)); }', `if (shared >= 0) { updateBadge(); setMode("mine"); if (shared) toast(t("imported", shared)); }
if (shared < 0) setTimeout(() => {
  const ist = new Date(Date.now() + 330 * 60000), nowMin = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  if (state.mode !== "date" || ist.getUTCMonth() !== 11 || ist.getUTCDate() !== TODAY) return; // only on a festival day
  const slot = [...main.querySelectorAll(".slot[data-slot]")].find(el => { const [h, m] = el.dataset.slot.split(":").map(Number); return h * 60 + m >= nowMin; });
  if (slot) scrollTo({ top: slot.getBoundingClientRect().top + scrollY - $(".bar").offsetHeight - 12, behavior: RM ? "auto" : "smooth" });
}, 700); // after the opening animation`);
fs.writeFileSync(at("today.html"), html);
console.log(`today.html: day ${day}, ${shows.length} shows`);
