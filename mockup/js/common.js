/* Shared by every page of the mockup: dates, program data, filters, dialogs, menu and preview date. */
(() => {
  const D = window.AIMC, $ = id => document.getElementById(id);
  const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // ---------- Dates (local, no time zones) ----------
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const monday = d => add(d, -((d.getDay() + 6) % 7));
  const short = d => `${DAY[d.getDay()]}, ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
  const time = t => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "am" : "pm"}`; };
  const span = o => o.timeText || (o.start ? `${time(o.start)} to ${time(o.end)}` : "");
  const dateText = o => {
    const a = parse(o.date); if (!o.endDate) return short(a);
    const b = parse(o.endDate); return `${short(a)} to ${short(b)}`;
  };

  // ---------- Data ----------
  const programs = Object.fromEntries([...D.regular, ...D.monthly, ...D.other].map(p => [p.id, p]));
  // An event tied to a monthly program inherits its details.
  const events = D.events.map((e, i) => {
    const p = programs[e.program];
    return { place: "centre", kind: "meditation", ...(p ? { ...p, register: true } : {}), ...e, key: "e" + i, end2: e.endDate || e.date };
  });
  const regularOn = d => D.regular.filter(p => p.dow === d.getDay() && (!p.nth || p.nth.includes(Math.ceil(d.getDate() / 7))))
    .map(p => ({ ...p, date: iso(d), end2: iso(d), key: p.id }));
  const on = d => {
    const s = iso(d);
    return [...events.filter(e => e.date <= s && e.end2 >= s), ...regularOn(d)].sort((a, b) => (a.start || "99").localeCompare(b.start || "99"));
  };
  const nextRegular = p => { for (let i = 0, d = S.now; i < 40; i++, d = add(d, 1)) { const r = regularOn(d).find(x => x.id === p.id); if (r) return d.getFullYear() === D.year ? r : null; } return null; };
  const nextMonthly = p => events.find(e => e.program === p.id && e.date >= iso(S.now));

  const langText = l => ({ en: "English", si: "Sinhala", both: "English and Sinhala" })[l] || "";
  const placeText = p => ({ centre: "At the centre", online: "Online, on Zoom" })[p] || p;
  const where = o => [placeText(o.place), langText(o.lang)].filter(Boolean).join(" · ");
  const tag = o => o.tentative ? ' <span class="tag">Tentative</span>' : "";
  const gloss = o => o.gloss ? ` <span class="gloss">${o.gloss}</span>` : "";

  // ---------- State ----------
  const today = iso(new Date());
  const valid = s => /^\d{4}-\d\d-\d\d$/.test(s || "") && s.startsWith(D.year + "-") && iso(parse(s)) === s;
  const asked = new URLSearchParams(location.search).get("date");
  const S = { now: parse(valid(asked) ? asked : valid(today) ? today : D.defaultDate), dated: valid(asked) };
  const filter = { lang: "all", place: "all" };
  const passes = o => (filter.lang === "all" || !o.lang || o.lang === "both" || o.lang === filter.lang)
    && (filter.place === "all" || !o.place || (filter.place === "online") === (o.place === "online"));

  // ---------- Filters (shared by the week and regular lists) ----------
  const groups = [["lang", "Language", [["all", "All languages"], ["en", "English"], ["si", "Sinhala"]]], ["place", "Place", [["all", "Anywhere"], ["centre", "In person"], ["online", "Online"]]]];
  document.querySelectorAll("[data-filters]").forEach(el => el.innerHTML = groups.map(([k, name, opts]) =>
    `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, t]) => `<button type="button" data-k="${k}" data-v="${v}">${t}</button>`).join("")}</div>`).join(""));
  const syncFilters = () => document.querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-pressed", filter[b.dataset.k] === b.dataset.v));

  // ---------- Dialog ----------
  const dlg = $("dialog"), body = $("dlg-body");
  const find = (key, date) => {
    const e = events.find(x => x.key === key); if (e) return e;
    const p = programs[key], n = date ? { date } : p.nth || p.dow !== undefined ? nextRegular(p) : null;
    return { ...p, date: n && n.date, end2: n && n.date, key };
  };
  const top = t => `<div class="dlg__top"><h2 id="dlg-title">${t}</h2><button type="button" class="dlg__close" data-close aria-label="Close">×</button></div>`;
  const show = html => { body.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
  let current;

  function openDetails(key, date) {
    const o = current = find(key, date), past = o.end2 && o.end2 < iso(S.now);
    const fact = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : "";
    show(top(o.title) + (o.gloss ? `<p class="gloss">${o.gloss}</p>` : "") +
      `<dl class="dlg__facts">${fact("When", [o.program ? "" : o.when, o.date && (o.when && !o.program ? "next on " : "") + dateText(o)].filter(Boolean).join(", ") + tag(o))}${fact("Time", span(o))}${fact("Where", placeText(o.place))}${fact("Language", langText(o.lang) || (o.kind === "ceremony" || o.kind === "community" ? "" : "To be confirmed"))}</dl>` +
      (o.about ? `<p>${o.about}</p>` : "") + (o.registerNote ? `<p class="note">${o.registerNote}</p>` : "") +
      (o.tentative ? '<p class="note">The date is not final. Please check back before making plans.</p>' : "") +
      `<div class="actions">${past ? '<span class="meta">This date has passed.</span>' : (o.register || (o.dow !== undefined && o.place === "online") ? `<button type="button" class="btn" data-register-current>${o.register ? "Register" : "Get the Zoom link"}</button>` : "") + (o.start && o.date ? '<button type="button" class="btn btn--line" data-ics>Add to calendar</button>' : "")}</div>` +
      (programs[o.program || o.id] && $("next-up") ? `<p class="note"><a href="programs.html${S.dated ? "?date=" + iso(S.now) : ""}#${o.program || o.id}">More about this program</a></p>` : ""));
  }
  function openRegister(o) {
    current = o;
    const link = !o.register;
    show(top(link ? "Get the Zoom link" : "Register") + `<p><strong>${o.title}</strong><br><span class="meta">${o.registerNote || link ? o.when : dateText(o)}, ${span(o)}<br>${where(o)}</span></p>
      <form id="reg-form"><label class="field">Your name<input name="name" autocomplete="name" required></label>
      <label class="field">Email<input name="email" type="email" autocomplete="email" required></label>
      <label class="check"><input type="checkbox" name="first"> This is my first time</label>
      <div class="actions"><button class="btn">${link ? "Send me the link" : "Register"}</button></div><p class="note">Mockup only: nothing you type is sent or saved.</p></form>`);
  }
  function done(first) {
    show(top(current.register ? "You're registered" : "Check your email") + `<p>We look forward to seeing you at <strong>${current.title}</strong>${first ? ". Since it's your first time, someone will be there to welcome you and show you around" : ""}.</p>
      <p class="note">Mockup only: no registration was made. On the real site, a confirmation email would follow.</p>
      <div class="actions">${current.start && current.date ? '<button type="button" class="btn" data-ics>Add to calendar</button>' : ""}<button type="button" class="btn btn--line" data-close>Close</button></div>`);
    body.querySelector(".btn").focus();
  }
  function ics(o) {
    const st = (d, t) => d.replace(/-/g, "") + "T" + t.replace(":", "") + "00";
    const days = Math.round((parse(o.end2) - parse(o.date)) / 864e5) + 1;
    const loc = o.place === "centre" ? "26302 Township Road 514\\, Spruce Grove\\, AB" : placeText(o.place).replace(/,/g, "\\,");
    const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AIM Centre//Homepage mockup//EN", "BEGIN:VEVENT", `UID:${o.key}-${o.date}@mockup.invalid`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;TZID=America/Edmonton:${st(o.date, o.start)}`, `DTEND;TZID=America/Edmonton:${st(o.date, o.end)}`,
      ...(days > 1 ? [`RRULE:FREQ=DAILY;COUNT=${days}`] : []), `SUMMARY:${o.title}`, `LOCATION:${loc}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar" })); a.download = `${o.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ---------- Wiring ----------
  // Each page passes how to draw itself, and what to redraw when a filter changes.
  function start({ render, onFilter }) {
    const all = () => {
      $("preview-date").value = iso(S.now);
      // Keep a chosen preview date when moving between pages.
      document.querySelectorAll('a[href^="index.html"], a[href^="programs.html"], a[href^="teachings.html"], a[href^="gallery.html"], a[href^="about.html"], a[href^="calendar.html"], a[href^="contact.html"], a[href^="donate.html"], a[href^="community-hall.html"]').forEach(a => {
        const [, page, hash = ""] = a.getAttribute("href").match(/^([^?#]+)[^#]*(#.*)?$/);
        a.setAttribute("href", page + (S.dated ? "?date=" + iso(S.now) : "") + hash);
      });
      render(); syncFilters();
    };
    const menu = document.querySelector(".menu-btn");
    document.addEventListener("click", ev => {
      const b = ev.target.closest("button, a"); if (!b) { if (ev.target === dlg) dlg.close(); return; }
      if (b.dataset.k) { filter[b.dataset.k] = b.dataset.v; syncFilters(); onFilter(); }
      else if (b.dataset.open) openDetails(b.dataset.open, b.dataset.date);
      else if (b.dataset.register) openRegister(find(b.dataset.register));
      else if ("registerCurrent" in b.dataset) openRegister(current);
      else if ("ics" in b.dataset) ics(current);
      else if ("close" in b.dataset) dlg.close();
      else if (b.closest("#nav")) { $("nav").classList.remove("is-open"); menu.setAttribute("aria-expanded", "false"); }
    });
    dlg.addEventListener("submit", ev => { ev.preventDefault(); done(ev.target.first.checked); });
    menu.addEventListener("click", () => menu.setAttribute("aria-expanded", $("nav").classList.toggle("is-open")));
    $("preview-date").onchange = ev => { if (valid(ev.target.value)) { S.now = parse(ev.target.value); S.dated = true; all(); } };
    all();
  }

  window.Site = { D, $, S, DAY, MONTHS, parse, iso, add, monday, short, time, span, dateText, programs, events, regularOn, on, nextRegular, nextMonthly, langText, placeText, where, tag, gloss, passes, start };
})();
