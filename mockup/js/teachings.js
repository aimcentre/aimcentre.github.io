/* Teachings page behaviour. The content is in recordings.js; everything shared with other pages is in common.js. */
(() => {
  const { $, S, MONTHS, iso, parse, programs, start } = window.Site, T = window.TEACHINGS;
  const KIND = { meditation: "Guided meditation", talk: "Talk", study: "Study session", chanting: "Chanting" };
  const list = v => v ? [].concat(v) : [];
  const day = d => { const x = parse(d); return `${MONTHS[x.getMonth()].slice(0, 3)} ${x.getDate()}`; };
  const full = r => `${r.added ? "Added " : ""}${day(r.date)}, ${r.date.slice(0, 4)}`;
  const length = s => { const m = Math.round(s / 60), h = Math.floor(m / 60); return h ? `${h} hr${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`; };
  const names = by => by.map(b => T.teachers[b]).join(" and ");
  const si = t => t ? ` <span class="gloss" lang="si">${t}</span>` : "";
  // Search ignores accents, capitals, the invisible joiners in Sinhala words, and long or short u (සූත්‍ර, සුත්‍ර).
  const plain = t => t.normalize("NFD").replace(/[\u0300-\u036f\u200c\u200d]/g, "").replace(/\u0dd6/g, "\u0dd4").toLowerCase();

  // ---------- Every recording, with what it takes from its series ----------
  const all = [];
  T.series.forEach(s => {
    s.parts = s.items || s.sessions.map(([yt, date, sec]) => ({ yt, date, sec, title: `${day(date)}, ${date.slice(0, 4)}`, group: date.slice(0, 4) })).reverse();
    s.parts.forEach(r => {
      Object.assign(r, { series: s, kind: r.kind || s.kind, by: list(r.by || s.by) });
      r.text = plain([s.title, s.si, s.short, r.title, r.si, r.group, s.groupSi && s.groupSi[r.group], r.ref && r.ref[1], KIND[r.kind], names(r.by), r.date, MONTHS[parse(r.date).getMonth()], r.date.slice(0, 4)].filter(Boolean).join(" "));
      if (r.yt) all.push(r);
    });
    s.count = s.parts.filter(r => r.yt).length;
    const y = s.parts.map(r => r.date.slice(0, 4)).sort();
    s.years = y[0] === y[y.length - 1] ? y[0] : `${y[0]} to ${y[y.length - 1]}`;
  });
  const index = r => all.indexOf(r);

  // ---------- Library ----------
  const link = x => `<li>${x.first ? '<span class="lib__first">A good first read</span><br>' : ""}<a href="${x.url}" target="_blank" rel="noopener">${x.name}</a>${x.text ? `<p>${x.text}</p>` : ""}</li>`;
  $("lib").innerHTML = T.library.map(g => `<div id="${g.id}"><h3>${g.title}${si(g.si)}</h3><ul>${g.items.map(link).join("")}</ul></div>`).join("");
  $("lib-more").innerHTML = T.more.map(g => `<div><h3>${g.title}</h3>${g.note ? `<p class="lib__note">${g.note}</p>` : ""}<ul class="lib__row">${g.items.map(link).join("")}</ul></div>`).join("");

  // ---------- Latest recording ----------
  const latest = all.reduce((a, b) => b.date > a.date ? b : a);
  $("latest").innerHTML = `<p><strong>Latest recording:</strong> ${latest.title}${latest.by.length ? `, with ${names(latest.by)}` : ""}. ${full(latest)}, in Sinhala.</p>
    <div class="actions"><button type="button" class="btn btn--light" data-rec="${index(latest)}">Watch</button><a href="#recordings">See all recordings</a></div>`;
  $("total").textContent = `${all.length} talks, study sessions and guided meditations from our programs, going back to ${all.map(r => r.date).sort()[0].slice(0, 4)}.`;

  // ---------- Series ----------
  const options = (first, o) => `<option value="">${first}</option>` + Object.entries(o).map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
  $("kind").innerHTML = options("All kinds", T.kinds);
  $("by").innerHTML = options("All teachers", T.teachers);

  function rec(r) {
    if (r.missing) return `<li class="rec rec--missing"><span>${r.title}<span class="meta">${full(r)} · Not available yet</span></span></li>`;
    const about = [r.kind !== r.series.kind && KIND[r.kind], !list(r.series.by).length && names(r.by), full(r), length(r.sec)].filter(Boolean).join(" · ");
    return `<li class="rec"><button type="button" class="rec__play" data-rec="${index(r)}"><span><b>${r.title}</b>${si(r.si)}<span class="meta">${about}</span></span></button>${
      r.ref ? `<a class="rec__ref" href="https://suttacentral.net/${r.ref[0]}" target="_blank" rel="noopener" aria-label="Read in English: ${r.ref[1]}">Read it in English</a>` : ""}</li>`;
  }
  const date = r => `<li><button type="button" data-rec="${index(r)}" aria-label="${full(r)}, ${length(r.sec)}"><b>${day(r.date)}</b><span>${length(r.sec)}</span></button></li>`;
  function parts(s, rs) {
    const groups = [...new Set(rs.map(r => r.group))];
    return groups.map(g => (g ? `<h4>${g}${si(s.groupSi && s.groupSi[g])}</h4>` : "") + `<ul${s.sessions ? ' class="dates"' : ""}>${rs.filter(r => r.group === g).map(s.sessions ? date : rec).join("")}</ul>`).join("");
  }
  const howMany = n => `${n} recording${n === 1 ? "" : "s"}`;

  let open = new Set(), searching = false;
  function render() {
    const words = plain($("q").value).split(/\s+/).filter(Boolean), kind = $("kind").value, by = $("by").value;
    const now = !!(words.length || kind || by);
    // Remember what was open before a search, and put it back afterwards.
    if (now && !searching) open = new Set([...document.querySelectorAll(".ser[open]")].map(d => d.id));
    searching = now;
    const ok = r => (!now || r.yt) && words.every(w => r.text.includes(w)) && (!kind || r.kind === kind) && (!by || r.by.includes(by));
    let found = 0, shown = 0;
    $("series").innerHTML = T.series.map(s => {
      const rs = s.parts.filter(ok); if (!rs.length) return "";
      const n = rs.filter(r => r.yt).length, live = programs[s.live]; found += n; shown++;
      return `<details class="prog ser" id="${s.id}"${now || open.has(s.id) ? " open" : ""}>
        <summary><span class="prog__main"><span class="row__name">${s.title}${si(s.si)}</span><span class="prog__short">${s.short}</span></span>
          <span class="prog__when"><b>${now ? `${n} of ${howMany(s.count)}` : howMany(n)}</b><span>${s.years}</span>${list(s.by).length ? `<span>${names(list(s.by))}</span>` : ""}</span></summary>
        <div class="prog__body"><div class="ser__links">${live ? `<a class="link" href="programs.html${S.dated ? "?date=" + iso(S.now) : ""}#${live.id}">Join it live: ${live.when}</a>` : ""}${s.playlist ? `<a class="link" href="https://www.youtube.com/playlist?list=${s.playlist}" target="_blank" rel="noopener">Playlist on YouTube</a>` : ""}</div>${parts(s, rs)}</div>
      </details>`;
    }).join("");
    $("count").textContent = now ? `${howMany(found)} found in ${shown} series.` : `${T.series.length} series. Open one to see its recordings.`;
    $("count").hidden = now && !found; $("none").hidden = !!found; $("clear").hidden = !now;
  }

  // ---------- Player: YouTube loads only after someone chooses a recording ----------
  const dlg = $("dialog"), body = $("dlg-body");
  function play(r) {
    const same = r.series.parts.filter(x => x.yt), i = same.indexOf(r);
    // Lists that show the newest first still play forward in time.
    const step = r.series.sessions ? -1 : 1, prev = same[i - step], next = same[i + step];
    const btn = (x, t) => `<button type="button" class="btn btn--line" ${x ? `data-rec="${index(x)}"` : "disabled"}>${t}</button>`;
    body.innerHTML = `<div class="dlg__top"><div><h2 id="dlg-title">${r.series.sessions ? r.series.title : r.title}</h2><p class="meta">${[r.series.sessions ? "" : r.series.title, names(r.by), full(r), length(r.sec), "In Sinhala"].filter(Boolean).join(" · ")}</p></div><button type="button" class="dlg__close" data-close aria-label="Close">×</button></div>
      <iframe class="video" src="https://www.youtube-nocookie.com/embed/${r.yt}?rel=0" title="${r.series.title}: ${r.title}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
      <div class="actions video__nav"><div class="actions">${btn(prev, "Previous")}${btn(next, "Next")}</div><span><a class="link" href="https://youtu.be/${r.yt}" target="_blank" rel="noopener">Watch on YouTube</a>${r.ref ? ` &nbsp; <a class="link" href="https://suttacentral.net/${r.ref[0]}" target="_blank" rel="noopener">Read it in English</a>` : ""}</span></div>`;
    dlg.classList.add("is-video");
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  // Emptying the dialog stops the sound.
  dlg.addEventListener("close", () => { body.innerHTML = ""; dlg.classList.remove("is-video"); });

  // A link such as teachings.html#ogha-tharana opens that series.
  function openHash() {
    const id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    if (T.series.some(s => s.id === id)) { clear(); $(id).open = true; }
    if ($(id)) $(id).scrollIntoView();
  }
  function clear() { $("find").reset(); if (searching) render(); }

  start({ render, onFilter: render });
  $("find").addEventListener("input", render);
  $("find").addEventListener("submit", ev => ev.preventDefault());
  $("clear").addEventListener("click", () => { clear(); $("q").focus(); });
  document.addEventListener("click", ev => { const b = ev.target.closest("[data-rec]"); if (b) play(all[b.dataset.rec]); });
  addEventListener("hashchange", openHash);
  openHash();
})();
