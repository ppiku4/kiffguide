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
  .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, "$1https://kiffguide.vercel.app/today.html")
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/, "");

// crawler copy: only this day's list
const list = html.match(new RegExp(`<h3>\\w+ ${day} December 2026</h3><ul>[\\s\\S]*?</ul>`))[0];
sub(/<!--static-->[\s\S]*?<!--\/static-->/, `<!--static--><section class="static-sched"><h2>KIFF 2026 screenings</h2>${list}</section><!--/static-->`);
for (const [k, v] of Object.entries({ films, shows: shows.length, venues }))
  html = html.replace(new RegExp(`(<b data-count="${k}">)[^<]*`), `$1${v}`);

// the Q&A lives on the main page only
sub(/<section class="faq">[\s\S]*?<\/section>\n/, "");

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
fs.writeFileSync(at("today.html"), html);
console.log(`today.html: day ${day}, ${shows.length} shows`);
