/* Homepage behaviour. Everything shared with other pages is in common.js. */
(() => {
  const { D, $, S, DAY, MONTHS, parse, iso, add, monday, short, time, span, dateText, events, on, nextRegular, nextMonthly, where, tag, gloss, passes, start } = window.Site;
  let weekStart, month;

  // ---------- Hero strip ----------
  function renderNext() {
    let hit = null;
    for (let i = 0, d = S.now; i < 30 && !hit; i++, d = add(d, 1)) hit = on(d).find(o => o.kind !== "ceremony" && o.date >= iso(S.now));
    const b = $("next-up"); b.hidden = !hit; if (!hit) return;
    const isToday = hit.date === iso(S.now);
    b.dataset.open = hit.key; b.dataset.date = hit.date;
    b.innerHTML = `<span class="strip__label">Next program: ${isToday ? "today" : dateText(hit)}, ${hit.start ? time(hit.start) : hit.timeText}</span><strong>${hit.title}</strong><span>${where(hit)}</span><span class="strip__more">See details</span>`;
  }

  // ---------- Week ----------
  function renderWeek() {
    const cur = monday(S.now), end = add(weekStart, 6), isCur = iso(cur) === iso(weekStart);
    $("week-title").textContent = isCur ? "This week" : iso(weekStart) === iso(add(cur, 7)) ? "Next week" : "Week of " + MONTHS[weekStart.getMonth()] + " " + weekStart.getDate();
    $("week-range").textContent = `${MONTHS[weekStart.getMonth()]} ${weekStart.getDate()} to ${end.getMonth() === weekStart.getMonth() ? "" : MONTHS[end.getMonth()] + " "}${end.getDate()}`;
    $("week-now").disabled = isCur;
    $("week-prev").disabled = add(weekStart, -1).getFullYear() < D.year;
    $("week-next").disabled = add(weekStart, 7).getFullYear() > D.year;
    $("week-grid").innerHTML = Array.from({ length: 7 }, (_, i) => {
      const d = add(weekStart, i), s = iso(d), items = d.getFullYear() === D.year ? on(d).filter(passes) : [];
      const cls = s === iso(S.now) ? " is-today" : s < iso(S.now) ? " is-past" : "";
      return `<li class="day${cls}${items.length ? "" : " is-empty"}"><div class="day__name"><span>${s === iso(S.now) ? "Today" : DAY[d.getDay()]}</span><b>${d.getDate()}</b></div><div>${
        items.map(o => `<button type="button" class="item${o.kind === "ceremony" ? " item--ceremony" : ""}" data-open="${o.key}" data-date="${s}"><b>${o.title}</b><span>${o.start ? time(o.start) : o.timeText}</span><span>${where(o)}</span>${tag(o)}</button>`).join("") || '<p class="day__none">No programs</p>'
      }</div></li>`;
    }).join("");
  }

  // ---------- Month ----------
  function renderMonth() {
    const inMonth = events.filter(e => parse(e.date).getMonth() === month), t = iso(S.now);
    // Upcoming programs first, then the ones that have passed.
    const regs = inMonth.filter(e => e.register).sort((a, b) => (a.date < t) - (b.date < t)), rest = inMonth.filter(e => !e.register);
    $("month-title").textContent = `Register for ${MONTHS[month]}`;
    $("month-now").disabled = month === S.now.getMonth();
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
  function render() {
    weekStart = monday(S.now); month = S.now.getMonth();
    // Late in the month, once every registration has passed, show the next month.
    if (month < 11 && !events.some(e => e.register && parse(e.date).getMonth() === month && e.date >= iso(S.now))) month++;
    renderNext(); renderWeek(); renderMonth(); renderRegular(); renderMonthly();
    $("once").innerHTML = D.regular.filter(p => p.register).map(p => `<button type="button" class="link" data-open="${p.id}">${p.title}</button>`).join(" ");
    $("festivals").innerHTML = events.filter(e => e.kind === "ceremony").map(e => `<li><span>${short(parse(e.date))}</span><span>${e.title}</span></li>`).join("");
  }
  $("week-prev").onclick = () => { weekStart = add(weekStart, -7); renderWeek(); };
  $("week-next").onclick = () => { weekStart = add(weekStart, 7); renderWeek(); };
  $("week-now").onclick = () => { weekStart = monday(S.now); renderWeek(); };
  $("month-prev").onclick = () => { month--; renderMonth(); };
  $("month-next").onclick = () => { month++; renderMonth(); };
  $("month-now").onclick = () => { month = S.now.getMonth(); renderMonth(); };
  $("breath-btn").onclick = breathe;
  start({ render, onFilter: () => { renderWeek(); renderRegular(); } });
})();
