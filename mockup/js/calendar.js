/*
 * Stands in for the server on the Calendar page of the mockup.
 * It turns sample events into the same markup as _GoogleCalendarBlock.cshtml, with the same rules as CalendarViewBuilder.cs.
 * js/google-calendar.js, an exact copy of the live script, then runs the page as it does on the real site.
 *
 * In the address: period=month|week|year and timing=sliding|fixed try the block's other settings.
 */
(() => {
  const { $, S, DAY, MONTHS, parse, iso, add, monday, span, events, regularOn, placeText, start } = window.Site;
  const ID = "mockup", KEY = "gc_" + ID, ask = new URLSearchParams(location.search);
  const period = ["week", "year"].includes(ask.get("period")) ? ask.get("period") : "month", fixed = ask.get("timing") === "fixed", compact = period === "year";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ---------- Sample events, worded as they are in the centre's Google Calendar ----------
  const CENTRE = "Alberta Insight Meditation Centre (AIM Centre), 26302 Township Rd 514, Spruce Grove, AB";
  const NAMES = {
    beginners: "Guided Meditation and Dhamma Discussion (English)",
    "samma-ditti": "Samma Ditti Meditation Program (Sinhala) / සම්මාදිට්ඨි භාවනා වැඩසටහන සහ ධර්ම සාකච්ඡාව (සිංහල)",
    ogha: "Ogha Tharana Sutta Study (Sinhala) / ඕඝතරණ සූත්‍ර අධ්‍යයන වැඩසටහන (සිංහල)",
    dhammapada: "Dhammapada Program (Sinhala) / සදහම් වැඩසටහන - ධම්ම පදය (සිංහල)",
    vimansa: "Vimativinodani Sutta Discussion (Sinhala) / විමතිවිනොදනී - සූත්‍ර සාකච්ඡාව (සිංහල)",
    "ask-a-monk": "Ask a Buddhist Monk: Dhamma Reflections and Discussion",
    "great-disciples": "The Great Disciples of the Buddha (English)",
    sil: "Monthly Sil Program (Sinhala and English) / පොහොය සීල භාවනා වැඩසටහන (සිංහල සහ ඉංග්‍රීසි)"
  };
  const COLOR = { monthly: ["#039be5", "#ffffff"], ceremony: ["#0b8043", "#ffffff"], school: ["#8e24aa", "#ffffff"], schoolOnline: ["#b39ddb", "#1d1d1d"] };
  const clock = t => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
  const view = (o, color) => ({
    title: (o.tentative ? "[Tentative] " : "") + (NAMES[o.program || o.id] || o.title), first: o.date, last: o.end2, sort: o.start || "",
    when: o.start ? (o.end2 > o.date ? `${md(o.date)}, ${clock(o.start)} – ${md(o.end2)}, ${clock(o.end)}` : `${clock(o.start)} – ${clock(o.end)}`) : "All day",
    location: o.place === "centre" ? CENTRE : placeText(o.place),
    description: [o.start ? "" : span(o), o.about, (o.program || o.dow !== undefined) && "Program details: https://aimcentre.abva.org/programs"].filter(Boolean).join("\n\n"), color
  });
  const md = s => { const d = parse(s); return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`; };
  const dated = events.map(e => view(e, e.kind === "ceremony" ? COLOR.ceremony : e.program || e.register ? COLOR.monthly : null));
  function school(d) { // Sundays, except in summer. The first of the month is in person.
    if (d.getFullYear() !== 2027 || d.getDay() || [6, 7].includes(d.getMonth())) return [];
    const inPerson = d.getDate() < 8;
    return [view({ title: `Dhamma School ${inPerson ? "In-person" : "Online"} Classes`, date: iso(d), end2: iso(d), start: "14:00", end: "15:30", place: inPerson ? "centre" : "online",
      about: "Lessons and activities for children. More about the school: https://dhammaschool.abva.org" }, inPerson ? COLOR.school : COLOR.schoolOnline)];
  }
  const onDay = d => {
    const s = iso(d);
    return [...dated.filter(e => e.first <= s && e.last >= s), ...(d.getFullYear() === 2027 ? regularOn(d).map(p => view(p)) : []), ...school(d)]
      .sort((a, b) => (a.when !== "All day") - (b.when !== "All day") || a.first.localeCompare(b.first) || a.sort.localeCompare(b.sort) || a.title.localeCompare(b.title));
  };

  // ---------- Dates shown (CalendarWindows.cs) ----------
  const months = (d, n) => { const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate(); return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)); };
  const shift = (d, n) => period === "week" ? add(d, 7 * n) : months(d, (compact ? 12 : 1) * n);
  const sunday = d => add(monday(d), 6);
  function windowFor(a) { // first and last day, both included
    if (fixed && period === "week") return [monday(a), sunday(a)];
    if (fixed) return compact ? [new Date(a.getFullYear(), 0, 1), new Date(a.getFullYear(), 11, 31)] : [new Date(a.getFullYear(), a.getMonth(), 1), new Date(a.getFullYear(), a.getMonth() + 1, 0)];
    const end = add(shift(a, 1), -1); return [a, period === "month" ? sunday(end) : end];
  }
  function describe([a, b]) {
    if (fixed && period !== "week") return compact ? String(a.getFullYear()) : `${MONTHS[a.getMonth()]} ${a.getFullYear()}`;
    const x = md(iso(a)), y = md(iso(b));
    if (a.getFullYear() !== b.getFullYear()) return `${x}, ${a.getFullYear()} – ${y}, ${b.getFullYear()}`;
    return a.getMonth() === b.getMonth() ? `${x}–${b.getDate()}, ${a.getFullYear()}` : `${x} – ${y}, ${b.getFullYear()}`;
  }

  // ---------- Markup (_GoogleCalendarBlock.cshtml) ----------
  const button = (e, cls) => `<span class="google-calendar__event-host"><button type="button" class="${cls}" data-gc-event aria-haspopup="dialog" aria-expanded="false" data-gc-title="${esc(e.title)}" data-gc-when="${esc(e.when)}" data-gc-location="${esc(e.location)}" data-gc-url="https://calendar.google.com/"${
    e.color ? ` style="background:${e.color[0]};color:${e.color[1]};border-left-color:${e.color[1]}"` : ""}>${esc(e.title)}</button><span class="google-calendar__event-details" hidden>${esc(e.description)}</span></span>`;
  function cell(d, inside, mark) {
    const today = iso(d) === iso(S.now), list = inside ? onDay(d) : [], limit = compact ? 3 : 8;
    return `<td class="google-calendar__day${inside ? "" : " google-calendar__day--outside"}"${today ? ' aria-current="date"' : ""}><span class="google-calendar__day-label">${mark ? `<span class="google-calendar__month-mark">${MONTHS[d.getMonth()].slice(0, 3)}</span>` : ""}<span class="google-calendar__date${today ? " google-calendar__date--today" : ""}">${d.getDate()}</span></span>${
      list.slice(0, limit).map(e => button(e, "google-calendar__event")).join("")}${list.length > limit ? `<span class="google-calendar__more">+${list.length - limit}</span>` : ""}</td>`;
  }
  function table(from, to, inside, marks, caption = "") {
    let rows = "";
    for (let d = from; d <= to; d = add(d, 7)) rows += `<tr>${Array.from({ length: 7 }, (_, i) => add(d, i)).map((x, i) => cell(x, inside(x), marks && (+x === +from || x.getDate() === 1))).join("")}</tr>`;
    return `<table class="google-calendar__table">${caption}<thead><tr>${Array.from({ length: 7 }, (_, i) => `<th scope="col">${DAY[add(from, i).getDay()]}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`;
  }
  function block(anchor) {
    const win = windowFor(anchor), [a, b] = win, within = d => d >= a && d <= b, label = describe(win);
    let grid = "";
    if (period === "week") grid = table(a, b, within, false, `<caption class="google-calendar__sr">${label}</caption>`);
    else {
      if (period === "month" && !fixed) grid = table(monday(a), sunday(b), within, true);
      else for (let m = new Date(a.getFullYear(), a.getMonth(), 1); m <= b; m = months(m, 1)) {
        const month = m.getMonth();
        grid += table(monday(m), sunday(new Date(m.getFullYear(), month + 1, 0)), d => d.getMonth() === month && within(d), false, compact ? `<caption class="google-calendar__month-label">${MONTHS[month]} ${m.getFullYear()}</caption>` : "");
      }
      grid = `<div class="google-calendar__months ${compact ? "google-calendar__months--compact" : ""}">${grid}</div>`;
    }
    let agenda = "";
    for (let d = a; d <= b; d = add(d, 1)) {
      const list = onDay(d); if (!list.length) continue;
      const name = `${d.toLocaleDateString("en-CA", { weekday: "long" })}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
      agenda += `<section class="google-calendar__agenda-day"><ul class="google-calendar__agenda-list">${list.map(e => `<li class="google-calendar__agenda-item">${button(e, "google-calendar__event-title")}
        <p class="google-calendar__event-date">${name}${iso(d) === iso(S.now) ? ' <span class="google-calendar__today-flag">Today</span>' : ""}</p><p class="google-calendar__event-when">${e.when}</p><p class="google-calendar__event-location">${esc(e.location)}</p>${
        e.description ? `<p class="google-calendar__event-description">${esc(e.description)}</p>` : ""}</li>`).join("")}</ul></section>`;
    }
    const href = d => { const q = new URLSearchParams(location.search); if (S.dated) q.set("date", iso(S.now)); q.set(KEY, iso(d)); return "?" + q; };
    const nav = (id, text, d) => `<a data-gc-nav="${id}" href="${href(d)}">${text}</a>`, mode = m => `<button type="button" data-gc-mode="${m}" aria-pressed="${m === "Calendar"}">${m}</button>`;
    return `<section class="google-calendar" data-google-calendar data-block-id="${ID}" data-display="Calendar">
      <div class="google-calendar__toolbar"><nav class="google-calendar__nav" aria-label="Calendar period">${nav("previous", "Previous", shift(anchor, -1))}${nav("today", "Today", S.now)}${nav("next", "Next", shift(anchor, 1))}</nav>
        <p class="google-calendar__range">${label}</p><div class="google-calendar__modes" role="group" aria-label="Display mode">${mode("Calendar")}${mode("Agenda")}</div></div>
      <div class="google-calendar__panel google-calendar__panel--calendar">${grid}</div>
      <div class="google-calendar__panel google-calendar__panel--agenda">${agenda || '<p class="google-calendar__empty">No events in this period.</p>'}</div>
      <div class="google-calendar__popup" hidden role="dialog" aria-modal="false" aria-label="Event description"><button type="button" class="google-calendar__popup-close" data-gc-close aria-label="Close" hidden>&times;</button>
        <p class="google-calendar__popup-title"></p><p class="google-calendar__popup-when"></p><p class="google-calendar__popup-location" hidden></p><p class="google-calendar__popup-description"></p><a class="google-calendar__popup-link" hidden target="_blank" rel="noopener noreferrer">Open in Google Calendar</a></div></section>`;
  }

  // ---------- The live script asks the server for another period. Answer it here. ----------
  const anchorIn = search => { const s = new URLSearchParams(search).get(KEY); return /^\d{4}-\d\d-\d\d$/.test(s || "") ? parse(s) : S.now; };
  const realFetch = window.fetch;
  window.fetch = (url, options) => { const q = String(url).split("?")[1] || ""; return q.includes(KEY + "=") ? Promise.resolve(new Response(block(anchorIn(q)))) : realFetch(url, options); };

  let drawn = false;
  start({ onFilter() {}, render() {
    if (drawn) { location.search = "?date=" + iso(S.now); return; } // a new preview date
    drawn = true;
    $("calendar-block").innerHTML = block(anchorIn(location.search));
    // The live block restores the visitor's last view with a small inline script.
    try { const m = sessionStorage.getItem("gc-display:" + ID); if (m === "Calendar" || m === "Agenda") $("calendar-block").firstElementChild.dataset.display = m; } catch { }
  } });
})();
