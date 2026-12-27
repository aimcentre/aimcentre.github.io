/* Homepage mockup behaviour. All lists are worked out from data.js and the preview date. */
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
  const programs = Object.fromEntries([...D.regular, ...D.monthly].map(p => [p.id, p]));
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
  const nextRegular = p => { for (let i = 0, d = now; i < 40; i++, d = add(d, 1)) { const r = regularOn(d).find(x => x.id === p.id); if (r) return d.getFullYear() === D.year ? r : null; } return null; };
  const nextMonthly = p => events.find(e => e.program === p.id && e.date >= iso(now));

  const langText = l => ({ en: "English", si: "Sinhala", both: "English and Sinhala" })[l] || "";
  const placeText = p => ({ centre: "At the centre", online: "Online, on Zoom" })[p] || p;
  const where = o => [placeText(o.place), langText(o.lang)].filter(Boolean).join(" · ");
  const tag = o => o.tentative ? ' <span class="tag">Tentative</span>' : "";
  const gloss = o => o.gloss ? ` <span class="gloss">${o.gloss}</span>` : "";

  // ---------- State ----------
  const asked = new URLSearchParams(location.search).get("date");
  const today = iso(new Date());
  const valid = s => /^\d{4}-\d\d-\d\d$/.test(s || "") && s.startsWith(D.year + "-") && iso(parse(s)) === s;
  let now = parse(valid(asked) ? asked : valid(today) ? today : D.defaultDate);
  let weekStart, month;
  const filter = { lang: "all", place: "all" };
  const passes = o => (filter.lang === "all" || !o.lang || o.lang === "both" || o.lang === filter.lang)
    && (filter.place === "all" || (filter.place === "online") === (o.place === "online"));

  // ---------- Hero strip ----------
  function renderNext() {
    let hit = null;
    for (let i = 0, d = now; i < 30 && !hit; i++, d = add(d, 1)) hit = on(d).find(o => o.kind !== "ceremony" && o.date >= iso(now));
    const b = $("next-up"); b.hidden = !hit; if (!hit) return;
    const isToday = hit.date === iso(now);
    b.dataset.open = hit.key; b.dataset.date = hit.date;
    b.innerHTML = `<span class="strip__label">Next program: ${isToday ? "today" : dateText(hit)}, ${hit.start ? time(hit.start) : hit.timeText}</span><strong>${hit.title}</strong><span>${where(hit)}</span><span class="strip__more">See details</span>`;
  }

  // ---------- Week ----------
  function renderWeek() {
    const cur = monday(now), end = add(weekStart, 6), isCur = iso(cur) === iso(weekStart);
    $("week-title").textContent = isCur ? "This week" : iso(weekStart) === iso(add(cur, 7)) ? "Next week" : "Week of " + MONTHS[weekStart.getMonth()] + " " + weekStart.getDate();
    $("week-range").textContent = `${MONTHS[weekStart.getMonth()]} ${weekStart.getDate()} to ${end.getMonth() === weekStart.getMonth() ? "" : MONTHS[end.getMonth()] + " "}${end.getDate()}`;
    $("week-now").disabled = isCur;
    $("week-prev").disabled = add(weekStart, -1).getFullYear() < D.year;
    $("week-next").disabled = add(weekStart, 7).getFullYear() > D.year;
    $("week-grid").innerHTML = Array.from({ length: 7 }, (_, i) => {
      const d = add(weekStart, i), s = iso(d), items = d.getFullYear() === D.year ? on(d).filter(passes) : [];
      const cls = s === iso(now) ? " is-today" : s < iso(now) ? " is-past" : "";
      return `<li class="day${cls}${items.length ? "" : " is-empty"}"><div class="day__name"><span>${s === iso(now) ? "Today" : DAY[d.getDay()]}</span><b>${d.getDate()}</b></div><div>${
        items.map(o => `<button type="button" class="item${o.kind === "ceremony" ? " item--ceremony" : ""}" data-open="${o.key}" data-date="${s}"><b>${o.title}</b><span>${o.start ? time(o.start) : o.timeText}</span><span>${where(o)}</span>${tag(o)}</button>`).join("") || '<p class="day__none">No programs</p>'
      }</div></li>`;
    }).join("");
  }

  // ---------- Month ----------
  function renderMonth() {
    const inMonth = events.filter(e => parse(e.date).getMonth() === month), t = iso(now);
    // Upcoming programs first, then the ones that have passed.
    const regs = inMonth.filter(e => e.register).sort((a, b) => (a.date < t) - (b.date < t)), rest = inMonth.filter(e => !e.register);
    $("month-title").textContent = `Register for ${MONTHS[month]}`;
    $("month-now").disabled = month === now.getMonth();
    $("month-prev").disabled = month === 0; $("month-next").disabled = month === 11;
    $("regs").innerHTML = regs.map(e => {
      const past = e.date < t;
      return `<article class="reg${past ? " is-past" : ""}"><img src="${e.image}" alt="" loading="lazy"><p class="reg__date">${dateText(e)}${tag(e)}</p><h3>${e.title}</h3>${e.gloss ? `<p class="gloss">${e.gloss}</p>` : ""}<p class="meta">${span(e)}<br>${where(e)}</p><div class="actions">${
        past ? '<span class="meta">Registration closed</span>' : `<button type="button" class="btn" data-register="${e.key}" aria-label="Register for ${e.title}">Register</button>`
      }<button type="button" class="link" data-open="${e.key}" aria-label="Details of ${e.title}">Details</button></div></article>`;
    }).join("");
    $("also").innerHTML = rest.length ? `<h3>Also in ${MONTHS[month]}</h3><ul>${rest.map(e =>
      `<li><button type="button" data-open="${e.key}"><time datetime="${e.date}">${short(parse(e.date))}</time><span><b>${e.title}</b>${gloss(e)}</span></button></li>`).join("")}</ul>` : "";
  }

  // ---------- Regular and monthly programs ----------
  function renderRegular() {
    const row = p => {
      const n = nextRegular(p);
      return `<div class="row"><div class="row__when"><b>${p.when}</b> <span class="meta">${span(p)}</span></div><div><div class="row__name">${p.title}${gloss(p)}</div><p class="meta">${p.short}</p><p class="meta"><b>${where(p)}</b></p></div><div class="row__next meta">${n ? "Next: " + short(parse(n.date)) : ""}</div><button type="button" class="link" data-open="${p.id}" aria-label="${p.register ? "Details and registration for" : "Details of"} ${p.title}">${p.register ? "Details and registration" : "Details"}</button></div>`;
    };
    const group = (name, list) => list.length ? `<div class="rows"><h3>${name}</h3>${list.map(row).join("")}</div>` : "";
    const list = D.regular.filter(passes);
    $("regular-list").innerHTML = group("Every week", list.filter(p => !p.nth)) + group("Twice a month", list.filter(p => p.nth))
      || '<p class="empty">No regular programs match these filters. Try “All languages” or “Anywhere”.</p>';
  }
  function renderMonthly() {
    $("monthly-list").innerHTML = D.monthly.map(p => {
      const n = nextMonthly(p);
      return `<article class="mon"><img src="${p.image}" alt="${p.alt}" loading="lazy"><div class="mon__body"><p class="mon__when">${p.when}, ${span(p)}</p><h3>${p.title}${gloss(p)}</h3><p>${p.short}</p><p class="meta mon__next">${n ? `Next: ${dateText(n)}${tag(n)}` : "New dates to be announced"}</p><button type="button" class="btn btn--line" data-open="${n ? n.key : p.id}" aria-label="Details of ${p.title}">See details</button></div></article>`;
    }).join("");
  }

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
    const o = current = find(key, date), past = o.end2 && o.end2 < iso(now);
    const fact = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : "";
    show(top(o.title) + (o.gloss ? `<p class="gloss">${o.gloss}</p>` : "") +
      `<dl class="dlg__facts">${fact("When", [o.program ? "" : o.when, o.date && (o.when && !o.program ? "next on " : "") + dateText(o)].filter(Boolean).join(", ") + tag(o))}${fact("Time", span(o))}${fact("Where", placeText(o.place))}${fact("Language", langText(o.lang) || (o.kind === "ceremony" || o.kind === "community" ? "" : "To be confirmed"))}</dl>` +
      (o.about ? `<p>${o.about}</p>` : "") + (o.registerNote ? `<p class="note">${o.registerNote}</p>` : "") +
      (o.tentative ? '<p class="note">The date is not final. Please check back before making plans.</p>' : "") +
      `<div class="actions">${past ? '<span class="meta">This date has passed.</span>' : (o.register ? '<button type="button" class="btn" data-register-current>Register</button>' : "") + (o.start && o.date ? '<button type="button" class="btn btn--line" data-ics>Add to calendar</button>' : "")}</div>`);
  }
  function openRegister(o) {
    current = o;
    show(top("Register") + `<p><strong>${o.title}</strong><br><span class="meta">${o.registerNote ? o.when : dateText(o)}, ${span(o)}<br>${where(o)}</span></p>
      <form id="reg-form"><label class="field">Your name<input name="name" autocomplete="name" required></label>
      <label class="field">Email<input name="email" type="email" autocomplete="email" required></label>
      <label class="check"><input type="checkbox" name="first"> This is my first time</label>
      <div class="actions"><button class="btn">Register</button></div><p class="note">Mockup only: nothing you type is sent or saved.</p></form>`);
  }
  function done(first) {
    show(top("You're registered") + `<p>We look forward to seeing you at <strong>${current.title}</strong>${first ? ". Since it's your first time, someone will be there to welcome you and show you around" : ""}.</p>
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

  // ---------- One-minute pause: 6 breaths of 4 seconds in, 6 out ----------
  let timers = [];
  function breathe() {
    const btn = $("breath-btn"), text = $("breath-text"), disc = document.querySelector(".breath__disc"), running = timers.length;
    timers.forEach(clearTimeout); timers = [];
    const rest = msg => { timers = []; disc.style.transitionDuration = "1s"; disc.style.transform = ""; text.textContent = msg; btn.textContent = msg === "Well done" ? "Do it again" : "Start one minute"; };
    if (running) return rest("Ready when you are");
    btn.textContent = "Stop";
    const at = (s, f) => timers.push(setTimeout(f, s * 1000));
    for (let i = 0; i < 6; i++) {
      at(i * 10, () => { text.textContent = "Breathe in"; disc.style.transitionDuration = "4s"; disc.style.transform = "scale(.96)"; });
      at(i * 10 + 4, () => { text.textContent = "Breathe out"; disc.style.transitionDuration = "6s"; disc.style.transform = "scale(.52)"; });
    }
    at(60, () => rest("Well done"));
  }

  // ---------- Wiring ----------
  function renderAll() {
    $("preview-date").value = iso(now);
    weekStart = monday(now); month = now.getMonth();
    // Late in the month, once every registration has passed, show the next month.
    if (month < 11 && !events.some(e => e.register && parse(e.date).getMonth() === month && e.date >= iso(now))) month++;
    renderNext(); renderWeek(); renderMonth(); renderRegular(); renderMonthly(); syncFilters();
    $("once").innerHTML = D.regular.filter(p => p.register).map(p => `<button type="button" class="link" data-open="${p.id}">${p.title}</button>`).join(" ");
    $("festivals").innerHTML = events.filter(e => e.kind === "ceremony").map(e => `<li><span>${short(parse(e.date))}</span><span>${e.title}</span></li>`).join("");
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest("button, a"); if (!b) { if (ev.target === dlg) dlg.close(); return; }
    if (b.dataset.k) { filter[b.dataset.k] = b.dataset.v; syncFilters(); renderWeek(); renderRegular(); }
    else if (b.dataset.open) openDetails(b.dataset.open, b.dataset.date);
    else if (b.dataset.register) openRegister(find(b.dataset.register));
    else if ("registerCurrent" in b.dataset) openRegister(current);
    else if ("ics" in b.dataset) ics(current);
    else if ("close" in b.dataset) dlg.close();
    else if (b.closest("#nav")) { $("nav").classList.remove("is-open"); menu.setAttribute("aria-expanded", "false"); }
  });
  dlg.addEventListener("submit", ev => { ev.preventDefault(); done(ev.target.first.checked); });
  const menu = document.querySelector(".menu-btn");
  menu.addEventListener("click", () => menu.setAttribute("aria-expanded", $("nav").classList.toggle("is-open")));
  $("week-prev").onclick = () => { weekStart = add(weekStart, -7); renderWeek(); };
  $("week-next").onclick = () => { weekStart = add(weekStart, 7); renderWeek(); };
  $("week-now").onclick = () => { weekStart = monday(now); renderWeek(); };
  $("month-prev").onclick = () => { month--; renderMonth(); };
  $("month-next").onclick = () => { month++; renderMonth(); };
  $("month-now").onclick = () => { month = now.getMonth(); renderMonth(); };
  $("breath-btn").onclick = breathe;
  $("preview-date").onchange = ev => { if (valid(ev.target.value)) { now = parse(ev.target.value); renderAll(); } };
  renderAll();
})();
