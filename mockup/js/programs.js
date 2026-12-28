/* Programs page behaviour. Everything shared with other pages is in common.js. */
(() => {
  const { D, $, S, parse, iso, add, short, time, span, dateText, programs, events, regularOn, where, langText, tag, gloss, passes, start } = window.Site;
  const NTH = ["", "1st", "2nd", "3rd", "4th"];
  const isMonthly = p => D.monthly.includes(p);

  // The next few dates of a program
  function nextDates(p, max = 3) {
    if (isMonthly(p)) return events.filter(e => e.program === p.id && e.date >= iso(S.now)).slice(0, max);
    const out = [];
    if (p.dow === undefined) return out;
    for (let d = S.now; out.length < max && d.getFullYear() === D.year; d = add(d, 1)) out.push(...regularOn(d).filter(r => r.id === p.id));
    return out;
  }

  // ---------- Newcomer strip ----------
  function renderFirst() {
    const n = nextDates(programs.beginners, 1)[0];
    $("first").innerHTML = `<p><strong>New to meditation?</strong> Start with our Monday class, ${time(programs.beginners.start)} to ${time(programs.beginners.end)}. No experience needed.${n ? ` The next one is ${n.date === iso(S.now) ? "today" : short(parse(n.date))}.` : ""}</p>
      <div class="actions"><button type="button" class="btn btn--light" data-register="beginners">Register</button><a href="#beginners">About the class</a></div>`;
  }

  // ---------- A typical month ----------
  function renderRhythm() {
    const cols = [["Monday", 1], ["Wednesday", 3], ["Friday", 5], ["Saturday", 6, "daytime"], ["Saturday", 6, "evening"], ["Sunday", 0]];
    const items = [...D.regular.map(p => ({ p, dow: p.dow, nth: p.nth })), ...D.monthly.map(p => ({ p, dow: p.slot[0], nth: [p.slot[1]] }))].sort((a, b) => (a.nth || [0])[0] - (b.nth || [0])[0]);
    const cell = ({ p, nth }, i) => `<a href="#${p.id}" data-p="${p.id}" class="slot slot--${p.place}${i ? " slot--again" : ""}"${i ? ' aria-hidden="true" tabindex="-1"' : ""} style="grid-row:${nth ? 1 + nth[i] : "2 / span 4"}">
        <b>${p.title}</b><span class="slot__nth">${nth ? nth.map(n => NTH[n]).join(" and ") + " of the month" : "Every week"}</span><span>${span(p)}</span><span>${[langText(p.lang), p.place === "online" ? "Online" : "In person"].filter(Boolean).join(", ")}</span></a>`;
    $("rhythm").innerHTML = `<div class="rhythm__rows" aria-hidden="true">${[1, 2, 3, 4].map(n => `<span style="grid-row:${n + 1}">${NTH[n]}</span>`).join("")}</div>` +
      cols.map(([name, dow, part]) => `<section><h3>${name}${part ? ` <span>${part}</span>` : ""}</h3>${
        items.filter(x => x.dow === dow && (!part || (x.p.start < "17:00") === (part === "daytime"))).map(x => (x.nth || [0]).map((_, i) => cell(x, i)).join("")).join("")}</section>`).join("");
  }

  // ---------- Program sections ----------
  function join(p, dates) {
    if (p.link) return `<a class="btn" href="${p.link[1]}">${p.link[0]}</a>${p.joinNote ? `<p class="note">${p.joinNote}</p>` : ""}`;
    if (isMonthly(p)) return dates[0] ? `<button type="button" class="btn" data-register="${dates[0].key}" aria-label="Register for ${p.title}">Register for ${short(parse(dates[0].date))}</button>` : "";
    return `<button type="button" class="btn" data-register="${p.id}" aria-label="${p.register ? "Register for" : "Get the Zoom link for"} ${p.title}">${p.register ? "Register" : "Get the Zoom link"}</button>${p.registerNote ? `<p class="note">${p.registerNote}</p>` : ""}`;
  }
  function program(p, open) {
    const dates = nextDates(p), fact = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : "";
    return `<details class="prog" id="${p.id}" data-p="${p.id}"${open.has(p.id) ? " open" : ""}>
      <summary><span class="prog__main"><span class="row__name">${p.title}${gloss(p)}</span><span class="prog__short">${p.short}</span>${p.easy ? '<span class="prog__easy">No experience needed</span>' : ""}</span>
        <span class="prog__when"><b>${p.when}</b>${p.start ? `<span>${span(p)}</span>` : ""}<span>${where(p)}</span></span></summary>
      <div class="prog__body"><p>${p.about}</p>
        <div class="prog__side"><dl>${fact("Next dates", dates.map(d => `<span>${dateText(d)}${tag(d)}</span>`).join("") || (isMonthly(p) ? "To be announced" : ""))}${fact("Language", isMonthly(p) && !p.lang ? "To be confirmed" : "")}</dl>${join(p, dates)}</div></div>
    </details>`;
  }
  function renderGroups() {
    const open = new Set([...document.querySelectorAll(".prog[open]")].map(d => d.id));
    $("groups").innerHTML = D.groups.map((g, i) => {
      const special = g.events ? events.filter(e => e.group === g.events && e.end2 >= iso(S.now)) : [];
      return `<section class="section${i % 2 ? "" : " section--tint"}" id="${g.id}"><div class="wrap group">
        <div class="group__side"><h2>${g.title}</h2><p>${g.intro}</p><img src="${g.image}" alt="${g.alt}" loading="lazy"></div>
        <div>${g.items.map(id => program(programs[id], open)).join("")}<p class="empty" hidden>Nothing here matches your filters. <button type="button" class="link" data-reset>Show all programs</button></p>
        ${special.length ? `<div class="also special"><h3>${g.eventsTitle}</h3><ul>${special.map(e => `<li><button type="button" data-open="${e.key}"><time datetime="${e.date}">${dateText(e)}</time><span><b>${e.title}</b>${tag(e)}<br><span class="meta">${[span(e), where(e)].filter(Boolean).join(" · ")}</span></span></button></li>`).join("")}</ul></div>` : ""}</div>
      </div></section>`;
    }).join("");
  }

  // ---------- Filters: hide in the lists, fade in the month ----------
  function applyFilter() {
    document.querySelectorAll("[data-p]").forEach(el => {
      const ok = passes(programs[el.dataset.p]);
      if (el.matches(".prog")) el.hidden = !ok; else el.classList.toggle("is-off", !ok);
    });
    document.querySelectorAll(".group").forEach(g => g.querySelector(".empty").hidden = !!g.querySelector(".prog:not([hidden])"));
  }
  const reset = () => ["lang", "place"].forEach(k => document.querySelector(`[data-k="${k}"][data-v="all"]`).click());

  // A link such as programs.html#dhammapada opens that program.
  function openHash() {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    if (el.matches(".prog")) { if (el.hidden) reset(); el.open = true; }
    el.scrollIntoView();
  }

  $("jump").innerHTML = D.groups.map(g => `<a href="#${g.id}">${g.nav}</a>`).join("");
  start({ render: () => { renderFirst(); renderRhythm(); renderGroups(); applyFilter(); }, onFilter: applyFilter });
  document.addEventListener("click", ev => {
    if (ev.target.closest("[data-reset]")) reset();
    // Choosing the same program twice doesn't change the address, so open it here.
    const a = ev.target.closest('a[href^="#"]'); if (a && a.getAttribute("href") === location.hash) { ev.preventDefault(); openHash(); }
  });
  addEventListener("hashchange", openHash);
  if (location.hash) openHash();
})();
