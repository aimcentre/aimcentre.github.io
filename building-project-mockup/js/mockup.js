/* Community Hall mockup: renders the data in data.js and wires up the page. */
(function () {
  "use strict";
  const C = window.CAMPAIGN;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  const money = n => "$" + Math.round(n).toLocaleString("en-CA");
  const shortMoney = n => n >= 1e6 ? "$" + (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + "M" : n >= 1000 ? "$" + Math.round(n / 1000) + "K" : money(n);
  const monthName = ym => new Date(ym + "-15").toLocaleDateString("en-CA", { month: "short", year: "numeric" });
  const longDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-CA", { day: "numeric", month: "long", year: "numeric" });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Month helpers ---------- */
  // Months from one "yyyy-mm" to another (end month not included).
  const monthsBetween = (from, to) => {
    const [y1, m1] = from.split("-").map(Number), [y2, m2] = to.split("-").map(Number);
    return Math.max(0, (y2 - y1) * 12 + (m2 - m1));
  };
  const nextMonth = ym => { const [y, m] = ym.split("-").map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; };
  const nowMonth = C.lastUpdated.slice(0, 7);
  const firstNewMonth = nextMonth(nowMonth);   // first payment month for a new pledge
  // Forecasts count payments up to and including the target month.
  const afterTarget = nextMonth(C.targetDate);
  const monthsToTarget = monthsBetween(firstNewMonth, afterTarget);
  // One entry per donor (data.js can group donors with "count").
  C.pad.donors = C.pad.donors.flatMap(d => Array.from({ length: d.count || 1 }, () => d));

  /* ---------- Savings and monthly PADs, month by month ---------- */
  // Savings balance at the end of a month.
  const savingsAt = ym => ym < C.launchMonth ? 0 : C.openingSavings + C.savingsMonthly * monthsBetween(C.launchMonth, ym);
  // PAD payments a donor has made before a month (not counting that month).
  // Payments are not cut off after 36 months: they are counted up to the target date.
  const capTarget = ym => ym < afterTarget ? ym : afterTarget;
  const paidBefore = (d, endExcl) => monthsBetween(d.firstPayment, capTarget(endExcl));
  const paymentsToTarget = d => monthsBetween(d.firstPayment, afterTarget);
  // PAD position at the end of a month: received so far, confirmed still to come, and pledged.
  const padAt = ym => {
    const r = { received: 0, committed: 0, pledged: 0 };
    C.pad.donors.forEach(d => {
      if (ym < d.pledged) return;
      if (ym < d.firstPayment) { r.pledged += d.amount * paymentsToTarget(d); return; }
      const n = paidBefore(d, nextMonth(ym));
      r.received += d.amount * n;
      r.committed += d.amount * (paymentsToTarget(d) - n);
    });
    return r;
  };
  const confirmedDonors = C.pad.donors.filter(d => d.firstPayment <= nowMonth);
  const pledgedDonors = C.pad.donors.filter(d => d.pledged <= nowMonth && d.firstPayment > nowMonth);
  const sum = (list, f) => list.reduce((a, d) => a + f(d), 0);
  const padNow = padAt(nowMonth);
  // Summary figures used around the page.
  Object.assign(C.pad, {
    members: confirmedDonors.length,
    monthlyTotal: sum(confirmedDonors, d => d.amount),
    collected: padNow.received,
    startMonth: confirmedDonors.reduce((a, d) => d.firstPayment < a ? d.firstPayment : a, "9999-12"),
    pledged: {
      members: pledgedDonors.length,
      monthlyTotal: sum(pledgedDonors, d => d.amount),
      startMonth: pledgedDonors.reduce((a, d) => d.firstPayment < a ? d.firstPayment : a, "9999-12")
    }
  });
  // Monthly points for the chart, from launch to now.
  //  received = balance at the end of the month (savings + PAD payments received)
  //  base     = the same, before any first payments made that month (where the
  //             solid line arrives before it steps up)
  //  expected = base + one month's payment from every pledge made before this
  //             month and not confirmed before it (where the dotted line goes).
  //             A late pledge adds one month's amount, never a backlog.
  const monthPoint = mo => {
    const received = savingsAt(mo) + padAt(mo).received;
    const firstPayments = sum(C.pad.donors.filter(d => d.firstPayment === mo), d => d.amount);
    const pendingPrev = sum(C.pad.donors.filter(d => d.pledged < mo && d.firstPayment >= mo), d => d.amount);
    const base = received - firstPayments;
    return { month: mo, received, base, expected: base + pendingPrev, pending: pendingPrev, milestone: (C.milestones || {})[mo] };
  };
  C.history = [];
  for (let mo = C.launchMonth; mo <= nowMonth; mo = nextMonth(mo)) C.history.push(monthPoint(mo));

  /* ---------- Totals ---------- */
  const s = C.streams;
  const savings = savingsAt(nowMonth);
  const padCommittedTotal = padNow.received + padNow.committed;
  const receivedSinceLaunch = s.majorDonations.received + s.grants.received + s.general.received + padNow.received;
  const received = savings + receivedSinceLaunch;
  const committed = s.majorDonations.committed + s.grants.committed + s.general.committed + padNow.committed;
  const total = received + committed;
  const needed = Math.max(0, C.goal - total);
  const pct = v => Math.min(100, (v / C.goal) * 100);

  /* ---------- 3-year forecast to the target date ---------- */
  // PAD payments a donor makes from next month up to (not including) a given month.
  const paidFromNow = (d, endExcl) => paidBefore(d, endExcl) - paidBefore(d, firstNewMonth);
  const confirmedPadToCome = sum(confirmedDonors, d => d.amount * paidFromNow(d, afterTarget));
  const pledgedPadToCome = sum(pledgedDonors, d => d.amount * paidFromNow(d, afterTarget));
  // Monthly contributions from savings still to come, up to and including the target month.
  const savingsToCome = C.savingsMonthly * monthsToTarget;

  const confirmedForecast = received + savingsToCome + confirmedPadToCome;
  const pledgedForecast = confirmedForecast + pledgedPadToCome;
  const targetLabel = new Date(C.targetDate + "-15").toLocaleDateString("en-CA", { month: "long", year: "numeric" });
  const targetShort = new Date(C.targetDate + "-15").toLocaleDateString("en-CA", { month: "short", year: "numeric" });
  const pct1 = v => (Math.round(pct(v) * 10) / 10).toFixed(1) + "%";

  // Estimated donation tax credit for one year's gifts, if the donor gives nothing elsewhere.
  const tax = C.taxCredits;
  const taxCredit = yearly => Math.min(yearly, tax.threshold) * tax.lowRate + Math.max(0, yearly - tax.threshold) * tax.highRate;
  const afterTaxMonthly = monthly => (monthly * 12 - taxCredit(monthly * 12)) / 12;
  const wholePct = v => Math.round(v * 100) + "%";

  const binds = {
    taxYear: tax.year,
    taxThreshold: money(tax.threshold),
    taxLowRate: wholePct(tax.lowRate),
    taxHighRate: wholePct(tax.highRate),
    taxExample: money(tax.exampleYearly),
    taxExampleCredit: money(taxCredit(tax.exampleYearly)),
    goal: money(C.goal),
    totalRaised: money(total),
    percent: Math.round(pct(total)) + "%",
    received: money(received),
    committed: money(committed),
    needed: money(needed),
    neededByTarget: money(Math.max(0, C.goal - confirmedForecast)),
    openingSavings: money(C.openingSavings),
    savings: money(savings),
    padMembers: C.pad.members,
    pledgedMembers: C.pad.pledged.members,
    lastUpdated: longDate(C.lastUpdated),
    targetDate: targetLabel,
    targetShort: targetShort,
    confirmedForecast: money(confirmedForecast),
    pledgedForecast: money(pledgedForecast),
    pledgedPercent: pct1(pledgedForecast)
  };
  $$("[data-bind]").forEach(el => { const v = binds[el.dataset.bind]; if (v !== undefined) el.textContent = v; });

  /* ---------- Progress bars (animate when visible) ---------- */
  const segments = [
    { cls: "savings", value: savings, label: "Savings" },
    { cls: "received", value: receivedSinceLaunch, label: "Received" },
    { cls: "committed", value: committed, label: "Committed" }
  ];
  $$("[data-progress-bar]").forEach(bar => {
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label",
      `${money(total)} of ${money(C.goal)} goal: ${money(savings)} savings, ${money(receivedSinceLaunch)} received since launch, ${money(committed)} committed.`);
    bar.innerHTML = segments.map(sg =>
      `<div class="progress-bar__seg progress-bar__seg--${sg.cls}" style="width:0" data-w="${pct(sg.value)}" title="${sg.label}: ${money(sg.value)}"><span>${pct(sg.value) > 9 ? shortMoney(sg.value) : ""}</span></div>`
    ).join("");
  });

  // Hero bar: received, then confirmed PADs to come, then pledged PADs to come.
  // `extra` is the visitor's own donation from the impact calculator.
  function forecastBar(bar, extra, animate) {
    const segs = [
      { cls: "received",  value: received,           label: "Received to date" },
      { cls: "committed", value: savingsToCome + confirmedPadToCome, label: "Savings contributions and confirmed monthly donations to come" },
      { cls: "pledged",   value: pledgedPadToCome,   label: "Promised monthly donations to come" }
    ];
    if (extra > 0) segs.push({ cls: "yours", value: extra, label: "Your donation", min: 0.8 });
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", `${money(pledgedForecast + (extra || 0))} forecast by ${targetLabel}, of a ${money(C.goal)} goal.`);
    bar.innerHTML = segs.map(sg => {
      const w = Math.max(sg.min || 0, pct(sg.value));
      return `<div class="progress-bar__seg progress-bar__seg--${sg.cls}" style="width:${animate ? 0 : w}%" data-w="${w}" title="${sg.label}: ${money(sg.value)}"></div>`;
    }).join("");
  }
  $$("[data-hero-bar]").forEach(bar => forecastBar(bar, 0, true));

  const animateOnView = (selector, fn) => {
    const els = $$(selector);
    if (!("IntersectionObserver" in window)) { els.forEach(fn); return; }
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); }
    }), { threshold: 0.2 });
    els.forEach(el => io.observe(el));
  };
  const fillBars = () => animateOnView("[data-progress-bar], [data-hero-bar], .part__bar", el => {
    requestAnimationFrame(() => $$("[data-w]", el).forEach(seg => { seg.style.width = seg.dataset.w + "%"; }));
  });

  /* ---------- Building parts ---------- */
  const partsEl = $("[data-parts]");
  partsEl.innerHTML = C.parts.map(p => {
    const hasCost = typeof p.cost === "number" && p.cost > 0;   // cost: null means "TBD"
    const share = hasCost ? Math.min(100, (p.raised / p.cost) * 100) : 0;
    const done = hasCost && p.raised >= p.cost;
    return `<article class="part${done ? " part--done" : ""}">
      <div class="part__head">
        <i class="fas ${p.icon} part__icon" aria-hidden="true"></i>
        <h3 class="part__name">${esc(p.name)}</h3>
        <span class="part__cost${hasCost ? "" : " part__cost--tbd"}">${hasCost ? shortMoney(p.cost) : "TBD"}</span>
      </div>
      ${hasCost ? `<div class="part__bar" role="img" aria-label="${money(p.raised)} of ${money(p.cost)} raised"><span style="width:0" data-w="${share}"></span></div>` : ""}
      <div class="part__meta"><span>${money(p.raised)} raised</span><span>${done ? "Fully funded" : hasCost ? money(p.cost - p.raised) + " to go" : "Cost to be confirmed"}</span></div>
      <div class="part__foot">
        <span></span>
        ${done ? "" : `<button type="button" class="part__sponsor" data-give="part" data-part="${esc(p.name)}">Sponsor this <i class="fas fa-arrow-right" aria-hidden="true"></i></button>`}
      </div>
    </article>`;
  }).join("");
  fillBars();
  const partSelect = $("[data-part-select]");
  // No part is chosen by default: the donor has to pick one.
  // The choices are the parts in the Budget section, plus "Other".
  const sponsorOptions = C.parts.map(p => p.name).concat("Other");
  partSelect.innerHTML = `<option value="" disabled selected>Choose a part</option>` +
    sponsorOptions.map(o => `<option>${esc(o)}</option>`).join("");
  // "Other" shows a box to describe the part, and makes it required.
  function updatePartOther() {
    const box = $("[data-part-other]");
    const onPartTab = $('#give-dialog .tab[aria-selected="true"]')?.dataset.tab === "part";
    partSelect.required = onPartTab;   // a part must be chosen, but only on the "Sponsor a part" tab
    const other = partSelect.value === "Other" && onPartTab;
    box.hidden = !other;
    $("textarea", box).required = other;
  }
  partSelect.addEventListener("change", () => { updatePartOther(); if (partSelect.value === "Other") $("#g-part-other").focus(); });

  /* ---------- Funding streams ---------- */
  const streamCards = [
    { name: "Savings", icon: "fa-piggy-bank", value: savings, detail: `${money(C.openingSavings)} at launch, plus ${money(C.savingsMonthly)} a month` },
    { name: "Major donations", icon: "fa-gem", value: s.majorDonations.received + s.majorDonations.committed, detail: `${money(s.majorDonations.received)} received · ${money(s.majorDonations.committed)} committed` },
    { name: "Grants", icon: "fa-landmark", value: s.grants.received + s.grants.committed, detail: s.grants.received + s.grants.committed > 0
      ? `${money(s.grants.received)} received · ${money(s.grants.committed)} approved`
      : "Still in preparation" },
    { name: "Monthly Building-fund Donors", icon: "fa-calendar-check", value: padCommittedTotal, detail: `${C.pad.members} families · ${money(C.pad.monthlyTotal)}/month · ${money(C.pad.collected)} collected` }
  ];
  $("[data-streams]").innerHTML = streamCards.map(sc => `
    <div class="stream">
      <div class="stream__name"><i class="fas ${sc.icon}" aria-hidden="true"></i>${sc.name}</div>
      <div class="stream__value">${money(sc.value)}</div>
      <div class="stream__detail">${sc.detail}</div>
    </div>`).join("") ;

  /* ---------- Growth chart (SVG) ---------- */
  // Solid line: savings + received donations. Each month it rises by the savings
  // contribution and the confirmed PAD payments, then steps straight up at that
  // month's point when a pledge makes its first payment (it is confirmed).
  // Dotted line: from the previous month's balance to where the balance would be
  // if every pledge awaiting its first payment paid one month's amount. Once a
  // pledge pays, it is part of the solid line and the dotted line stops.
  // "since launch" ends with the next month, to show where today's pledges lead.
  // "projection" continues to the target date: dashed for the balance with the
  // savings contribution and confirmed PADs, dotted with pledges as well.
  const nextPoint = Object.assign(monthPoint(firstNewMonth), { projected: true });
  const projection = [];
  for (let mo = firstNewMonth; mo <= C.targetDate; mo = nextMonth(mo)) {
    const end = nextMonth(mo);
    const conf = sum(confirmedDonors, d => d.amount * paidFromNow(d, end));
    const pend = sum(pledgedDonors, d => d.amount * paidFromNow(d, end));
    const base = C.history[C.history.length - 1].received + C.savingsMonthly * monthsBetween(firstNewMonth, end);
    projection.push({ month: mo, projected: true, projConfirmed: base + conf, projPledged: base + conf + pend });
  }
  // "How far we have come" blocks use the same figures as the chart.
  const chartNow = C.history[C.history.length - 1].received;
  const chartPromised = projection[projection.length - 1].projPledged;   // same as the hero promised forecast
  const chartBinds = {
    chartReceived: money(chartNow),
    chartPromised: money(chartPromised),
    chartNeeded: money(Math.max(0, C.goal - chartPromised))
  };
  $$("[data-bind]").forEach(el => { const v = chartBinds[el.dataset.bind]; if (v !== undefined) el.textContent = v; });
  let chartView = "history";
  let chartSeen = false;

  // Round axis limits to tidy steps.
  function niceScale(lo, hi, count) {
    const raw = (hi - lo) / count;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(f => f * mag).find(st => st >= raw);
    const min = Math.floor(lo / step) * step, max = Math.ceil(hi / step) * step;
    const ticks = [];
    for (let t = min; t <= max + step / 2; t += step) ticks.push(t);
    return { min, max, ticks };
  }

  function drawChart() {
    const host = $("[data-chart]");
    const projView = chartView === "projection";
    const hist = C.history;
    const h = hist.concat(projView ? projection : [nextPoint]);
    const lastActual = hist.length - 1;
    const end = h.length - 1;
    const W = 900, H = 340, m = { t: projView ? 20 : 44, r: 24, b: 40, l: 64 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;

    const values = hist.flatMap(p => [p.received, p.base, p.expected])
      .concat(projView ? projection.map(p => p.projPledged) : [nextPoint.expected]);
    const sc = niceScale(Math.min(...values) * 0.97, Math.max(...values) * 1.03, 5);
    const x = i => m.l + (i / (h.length - 1)) * iw;
    const y = v => m.t + ih - ((v - sc.min) / (sc.max - sc.min)) * ih;

    const grid = sc.ticks.map(t => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/>`).join("");
    const yLabels = sc.ticks.map(t => `<text x="${m.l - 10}" y="${y(t) + 4}" text-anchor="end">${shortMoney(t)}</text>`).join("");
    // Since launch: every month. Projection: the first month, each January and July, and the target.
    const labelled = (p, i) => !projView || i === 0 || i === end || (/-(01|07)$/.test(p.month) && i >= 3 && i < end - 3);
    const xLabels = h.map((p, i) => labelled(p, i) ? `<text x="${x(i)}" y="${H - 12}" text-anchor="middle">${monthName(p.month)}</text>` : "").join("");

    const stroke = (color, dash) => `fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}`;
    const GOLD = "#c9a227", BROWN = "#8B4513";

    // Solid balance line with steps for first payments.
    let solid = `M${x(0)},${y(hist[0].received)}`;
    for (let i = 1; i <= lastActual; i++) solid += ` L${x(i)},${y(hist[i].base)} L${x(i)},${y(hist[i].received)}`;
    // Dotted pledge segments, including the one into the next month.
    const pledgeSegs = [];
    const lastHistIdx = projView ? lastActual : end;
    for (let i = 1; i <= lastHistIdx; i++) {
      if (h[i].pending > 0) pledgeSegs.push(`<line x1="${x(i - 1)}" y1="${y(h[i - 1].received)}" x2="${x(i)}" y2="${y(h[i].expected)}" ${stroke(GOLD, "1 6")}/>`);
    }
    let lines = pledgeSegs.join("") + `<path d="${solid}" ${stroke(BROWN)}/>`;
    if (projView) {
      const pts = f => h.slice(lastActual).map((p, j) => `${x(lastActual + j)},${y(p.projected ? f(p) : p.received)}`).join(" ");
      lines = `<polyline points="${pts(p => p.projPledged)}" ${stroke(GOLD, "1 6")}/>` +
              `<polyline points="${pts(p => p.projConfirmed)}" ${stroke(BROWN, "7 6")}/>` + lines;
    }

    const dot = (i, v, color, filled, label) => `<circle class="dot" cx="${x(i)}" cy="${y(v)}" r="${label ? 5 : 4}" fill="${filled ? color : "#fff"}" stroke="${filled ? "#fff" : color}" stroke-width="2" data-i="${i}"${label ? ` tabindex="0" aria-label="${label}"` : ""}/>`;
    const dots = h.map((p, i) => {
      if (projView && !p.projected) return "";   // past months: line only
      if (projView && p.projected) {
        if (!labelled(p, i)) return "";
        return dot(i, p.projPledged, GOLD, false) +
          dot(i, p.projConfirmed, BROWN, false, `${monthName(p.month)} (projected): ${money(p.projConfirmed)} savings and received donations, ${money(p.projPledged)} with pledges`);
      }
      if (p.projected) return dot(i, p.expected, GOLD, false, `${monthName(p.month)} (expected): ${money(p.expected)} if pledges make their first payment`);
      const exp = p.pending > 0 && p.expected !== p.received ? dot(i, p.expected, GOLD, false) : "";
      return exp + dot(i, p.received, BROWN, true, `${monthName(p.month)}: ${money(p.received)} savings and received donations` +
        (p.pending > 0 ? `, ${money(p.expected)} expected with pledges` : ""));
    }).join("");

    const milestones = projView ? "" : h.map((p, i) => p.milestone ? `<g class="milestone">
        <line x1="${x(i)}" x2="${x(i)}" y1="${y(Math.max(p.received, p.expected)) - 8}" y2="${m.t - 10}" stroke="#c9a77f" stroke-dasharray="2 3"/>
        <text x="${x(i)}" y="${m.t - 16}" text-anchor="middle">${esc(p.milestone)}</text></g>` : "").join("");

    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="chart-desc">
      <desc id="chart-desc">${projView
        ? `Line chart of savings plus received donations since launch, projected to ${targetLabel} with confirmed monthly PADs, and with pledges as well.`
        : "Line chart of savings plus received donations each month since launch, with dotted segments for pledges awaiting their first payment."}</desc>
      <defs><clipPath id="reveal"><rect x="0" y="0" width="0" height="${H}"><animate attributeName="width" from="0" to="${W}" dur="1.6s" fill="freeze" begin="indefinite"/></rect></clipPath></defs>
      <g class="grid">${grid}</g>
      <g class="axis">${yLabels}${xLabels}</g>
      <g clip-path="url(#reveal)">${lines}${milestones}${dots}</g>
    </svg><div class="chart-tip" aria-hidden="true"></div>`;

    // Reveal animation: once the chart scrolls into view, and again on each switch.
    const anim = $("animate", host);
    const reveal = () => { try { anim.beginElement(); } catch (e) { $("#reveal rect", host).setAttribute("width", W); } };
    if (chartSeen) reveal();
    else animateOnView("[data-chart]", () => { chartSeen = true; reveal(); });

    // Tooltip
    const tip = $(".chart-tip", host);
    const show = el => {
      const p = h[+el.dataset.i];
      const r = el.getBoundingClientRect(), hr = host.getBoundingClientRect();
      tip.innerHTML = projView && p.projected
        ? `<strong>${monthName(p.month)} (projected)</strong><br>Savings + received donations ${money(p.projConfirmed)}<br>With pledges ${money(p.projPledged)}`
        : p.projected
          ? `<strong>${monthName(p.month)} (expected)</strong><br>With pledges ${money(p.expected)}`
          : `<strong>${monthName(p.month)}</strong><br>Savings + received donations ${money(p.received)}` +
            (p.pending > 0 ? `<br>Expected with pledges ${money(p.expected)}` : "");
      tip.style.left = (r.left - hr.left + r.width / 2) + "px";
      tip.style.top = (r.top - hr.top) + "px";
      tip.style.opacity = 1;
    };
    $$(".dot", host).forEach(d => {
      d.addEventListener("mouseenter", () => show(d));
      d.addEventListener("focus", () => show(d));
      d.addEventListener("mouseleave", () => { tip.style.opacity = 0; });
      d.addEventListener("blur", () => { tip.style.opacity = 0; });
    });

    // Title and legend for the current view.
    $("[data-chart-title]").textContent = projView ? `Growth and projection to ${targetLabel}` : "Growth since launch";
    $("[data-chart-legend]").innerHTML = `
      <li><span class="swatch swatch--received"></span>Savings + received donations${projView ? " (dashed when projected)" : ""}</li>
      <li><span class="swatch swatch--line-dotted"></span>With pledges awaiting their first payment</li>`;

    // Numbers table.
    const cell = v => `<td class="num">${v == null ? "" : money(v)}</td>`;
    const rows = projView
      ? h.filter((p, i) => !p.projected || /-(03|06|09|12)$/.test(p.month) || i === end)
      : h;
    $("[data-chart-table]").innerHTML = `<table class="table">
      <thead><tr><th scope="col">Month</th><th scope="col" class="num">Savings + received donations</th><th scope="col" class="num">With pledges</th><th scope="col">Milestone</th></tr></thead>
      <tbody>${rows.map(p => projView && p.projected
        ? `<tr class="is-projected"><td>${monthName(p.month)} <em>(projected)</em></td>${cell(p.projConfirmed)}${cell(p.projPledged)}<td></td></tr>`
        : p.projected
          ? `<tr class="is-projected"><td>${monthName(p.month)} <em>(expected)</em></td>${cell(null)}${cell(p.expected)}<td></td></tr>`
          : `<tr><td>${monthName(p.month)}</td>${cell(p.received)}${cell(p.pending > 0 ? p.expected : null)}<td>${esc(p.milestone || "")}</td></tr>`).join("")}</tbody>
    </table>`;
  }
  drawChart();
  $$("[data-chart-view]").forEach(btn => btn.addEventListener("click", () => {
    chartView = btn.dataset.chartView;
    $$("[data-chart-view]").forEach(b => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", b === btn); });
    drawChart();
  }));

  /* ---------- Monthly calculator ---------- */
  const padResult = $("[data-pad-result]");
  const padCustom = $("[data-pad-custom]");
  function updatePad() {
    const custom = parseFloat(padCustom.value);
    const checked = $('input[name="pad"]:checked');
    const monthly = custom > 0 ? custom : (checked ? +checked.value : 100);
    const totalGift = monthly * C.pad.termMonths;
    const tier = C.tiers.find(t => totalGift >= t.min);
    padResult.innerHTML = `${money(monthly)} a month for 3 years = <strong>${money(totalGift)}</strong><br>` +
      `<span class="pad-calc__tax">After tax credits, it could cost you about <b>${money(afterTaxMonthly(monthly))} a month</b>. <button type="button" class="help-link" aria-controls="tax-help" aria-expanded="${!$("#tax-help").hidden}">How?</button></span>` +
      `<span class="fine">Your ${money(totalGift)} earns a place in the <em>${tier.name}</em> tier.</span>`;
  }
  $$('input[name="pad"]').forEach(r => r.addEventListener("change", () => { padCustom.value = ""; updatePad(); }));
  padCustom.addEventListener("input", () => { if (padCustom.value) $$('input[name="pad"]').forEach(r => { r.checked = false; }); updatePad(); });
  updatePad();

  /* ---------- Tax credits ---------- */
  // "How?" in the monthly calculator opens a small help popup under the link.
  // It closes with its X, "How?" again or Escape, but not on clicks elsewhere.
  const taxHelp = $("#tax-help");
  const helpLink = () => $(".help-link", padResult);   // rebuilt whenever the amount changes
  function placeTaxHelp() {
    const link = helpLink().getBoundingClientRect(), page = document.documentElement.clientWidth;
    const origin = taxHelp.offsetParent.getBoundingClientRect(), border = taxHelp.offsetParent;
    const width = Math.min(352, page - 32);
    const left = Math.max(16, Math.min(link.left + link.width / 2 - width / 2, page - width - 16));
    taxHelp.style.width = width + "px";
    taxHelp.style.left = left - origin.left - border.clientLeft + "px";
    taxHelp.style.top = link.bottom + 8 - origin.top - border.clientTop + "px";
  }
  function setTaxHelp(open) {
    taxHelp.hidden = !open;
    helpLink().setAttribute("aria-expanded", open);
    if (open) { placeTaxHelp(); taxHelp.scrollIntoView({ block: "nearest" }); }
  }
  padResult.addEventListener("click", e => { if (e.target.closest(".help-link")) setTaxHelp(taxHelp.hidden); });
  $("[data-tax-help-close]").addEventListener("click", () => { setTaxHelp(false); helpLink().focus(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !taxHelp.hidden) { setTaxHelp(false); helpLink().focus(); } });
  window.addEventListener("resize", () => { if (!taxHelp.hidden) placeTaxHelp(); });
  // The tax panel's link opens the full answer in the FAQ.
  document.addEventListener("click", e => {
    if (!e.target.closest("[data-tax-link]")) return;
    e.preventDefault();
    const answer = $("#faq-tax");
    answer.open = true;
    answer.scrollIntoView({ block: "center" });
    $("summary", answer).focus({ preventScroll: true });
  });

  /* ---------- Donor wall ---------- */
  // One alphabetical list of names. The scale picks the lowest tier to show:
  // choosing a tier shows it and every tier above it. Donors who asked for
  // "name only" are never tied to a tier, so they appear only when all tiers show.
  const tierIndex = id => C.tiers.findIndex(t => t.id === id);
  const lastLevel = C.tiers.length - 1;
  const scale = $("[data-level-scale]");
  scale.innerHTML = `<span class="level-scale__fill" aria-hidden="true"></span>` + C.tiers.map((t, i) =>
    `<label class="level-scale__stop"><input type="radio" name="donor-level" value="${i}" aria-label="${t.plural || t.name}" class="visually-hidden"${i === lastLevel ? " checked" : ""}><span>${t.plural || t.name}</span></label>`).join("");
  $("[data-level-help-list]").innerHTML = C.tiers.map(t => `<dt>${t.name}</dt><dd>${t.note}</dd>`).join("");

  function renderDonors(level) {
    const all = level === lastLevel;
    const shown = C.donors.filter(d => d.listing === "name-only" ? all : tierIndex(d.tier) <= level);
    const named = shown.filter(d => d.name !== "Anonymous").sort((a, b) => a.name.localeCompare(b.name));
    const anon = shown.length - named.length;
    $("[data-donor-wall]").innerHTML = named.length
      ? `<ul>${named.map(d => `<li${d.type === "tribute" ? ' class="is-tribute"' : ""}>${esc(d.name)}</li>`).join("")}</ul>`
      : `<p class="donor-names__empty">No named donors at this level yet. Yours could be the first.</p>`;
    if (anon) $("[data-donor-wall]").insertAdjacentHTML("beforeend",
      `<p class="donor-names__anon">and ${anon} ${anon === 1 ? "donor who" : "donors who"} asked not to be named</p>`);
    const range = all ? "all donors" : level === 0 ? `${C.tiers[0].plural || C.tiers[0].name} only` : `${C.tiers[0].name} to ${C.tiers[level].name}`;
    $("[data-level-status]").textContent = `Showing ${range} · ${shown.length} ${shown.length === 1 ? "donor" : "donors"}`;
    scale.style.setProperty("--level", level + 1);
    scale.style.setProperty("--levels", C.tiers.length);
    $$(".level-scale__stop", scale).forEach((s, i) => s.classList.toggle("is-in", i <= level));
  }
  renderDonors(lastLevel);
  scale.addEventListener("change", e => renderDonors(+e.target.value));

  const helpBtn = $("[data-level-help]"), helpPanel = $("[data-level-help-panel]");
  const setHelp = open => { helpPanel.hidden = !open; helpBtn.setAttribute("aria-expanded", open); };
  helpBtn.addEventListener("click", () => setHelp(helpPanel.hidden));
  $("[data-level-help-close]").addEventListener("click", () => { setHelp(false); helpBtn.focus(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !helpPanel.hidden) { setHelp(false); helpBtn.focus(); } });

  // Give form: "name only" means nothing when listed as Anonymous.
  $$('input[name="recog"]').forEach(r => r.addEventListener("change", () => {
    const anon = $('input[name="recog"]:checked').value === "anon";
    $("[data-name-only]").hidden = anon;
    $(".recognition__hint").hidden = anon;
  }));

  /* ---------- Updates and timeline ---------- */
  $("[data-updates]").innerHTML = C.updates.map(u => `
    <article class="update">
      <div class="update__image" role="img" aria-label=""></div>
      <div class="update__body">
        <div class="update__meta"><span class="update__tag">${esc(u.tag)}</span><time datetime="${u.date}">${longDate(u.date)}</time></div>
        <h3>${esc(u.title)}</h3>
        <p>${esc(u.text)}</p>
        <a href="#">Read more <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
      </div>
    </article>`).join("");

  $("[data-timeline]").innerHTML = C.timeline.map(t => `
    <li class="is-${t.status}">
      <span class="timeline__dot">${t.status === "done" ? '<i class="fas fa-check" aria-hidden="true"></i>' : ""}</span>
      <span class="timeline__when">${esc(t.when)}</span>
      <span class="timeline__title">${esc(t.title)}</span>
      <span class="visually-hidden">(${t.status === "done" ? "done" : t.status === "current" ? "in progress" : "upcoming"})</span>
    </li>`).join("");

  /* ---------- Give dialog ---------- */
  // No popup on this page closes on a click outside it, so nobody loses a half-filled form.
  const dialog = $("#give-dialog");
  function setTab(name) {
    $$(".tab", dialog).forEach(t => t.setAttribute("aria-selected", t.dataset.tab === name));
    $$("[data-show-for]", dialog).forEach(el => { el.hidden = !el.dataset.showFor.split(" ").includes(name); });
    // The one-time and sponsor tabs share the amount box: sponsoring a part is a major gift.
    $("#g-amount").placeholder = name === "part" ? "e.g. 5,000" : "e.g. 500";
  }
  $$(".tab", dialog).forEach(t => t.addEventListener("click", () => { setTab(t.dataset.tab); updatePartOther(); updateInstallments(); }));
  document.addEventListener("click", e => {
    const btn = e.target.closest("[data-give]");
    if (!btn) return;
    setTab(btn.dataset.give);
    if (btn.dataset.part) {
      // A budget card's part may not be in the drop-down: choose "Other" and fill in its name.
      const listed = sponsorOptions.includes(btn.dataset.part);
      partSelect.value = listed ? btn.dataset.part : "Other";
      $("#g-part-other").value = listed ? "" : btn.dataset.part;
    } else {
      partSelect.value = "";
      $("#g-part-other").value = "";
    }
    updatePartOther();
    updateInstallments();
    if (btn.dataset.give === "monthly") {
      const checked = $('input[name="pad"]:checked');
      $("#g-monthly").value = padCustom.value || (checked ? checked.value : "");
      updateMonthlyTotal();
    }
    $("[data-form-message]", dialog).hidden = true;
    $("[data-tax-hint]", dialog).open = false;
    dialog.showModal();
  });
  // E-transfer or cheque: show only the matching instruction.
  $$('input[name="pay"]', dialog).forEach(r => r.addEventListener("change", () => {
    $$("[data-pay]", dialog).forEach(el => { el.hidden = el.dataset.pay !== r.value; });
  }));
  // Tax credit estimate under the amount. "How?" expands in place, so the popup stays open.
  // Hidden with no amount, and for installments: the credit depends on the years they fall in.
  function updateTaxHint() {
    const tab = $('#give-dialog .tab[aria-selected="true"]')?.dataset.tab;
    const amount = parseFloat($(tab === "monthly" ? "#g-monthly" : "#g-amount").value) || 0;
    const inst = tab === "part" && $('input[name="schedule"]:checked', dialog).value === "installments";
    $("[data-tax-hint]", dialog).hidden = amount <= 0 || inst;
    $("[data-tax-estimate]", dialog).innerHTML = tab === "monthly"
      ? `After tax credits, it could cost you about <b>${money(afterTaxMonthly(amount))} a month</b>.`
      : `This could reduce your tax by about <b>${money(taxCredit(amount))}</b>.`;
  }
  // Sponsor a part: donate once, or in installments of the total amount.
  function updateInstallments() {
    const onPartTab = $('#give-dialog .tab[aria-selected="true"]')?.dataset.tab === "part";
    const inst = onPartTab && $('input[name="schedule"]:checked', dialog).value === "installments";
    $("[data-installments]", dialog).hidden = !inst;
    $("[data-amount-label]", dialog).textContent = inst ? "Total amount" : "Amount";
    const total = parseFloat($("#g-amount").value) || 0, count = +$("#g-inst-count").value;
    $("[data-inst-each]", dialog).textContent = total > 0
      ? `${count} installments of about ${money(total / count)} each` : "";
    updateTaxHint();
  }
  $$('input[name="schedule"]', dialog).forEach(r => r.addEventListener("change", updateInstallments));
  ["#g-inst-count", "#g-amount"].forEach(sel => $(sel).addEventListener("input", updateInstallments));
  $("#g-inst-count").addEventListener("change", updateInstallments);
  const monthlyInput = $("#g-monthly");
  function updateMonthlyTotal() {
    const v = parseFloat(monthlyInput.value);
    $("[data-monthly-total]").textContent = v > 0 ? `Total over 3 years: ${money(v * C.pad.termMonths)}` : "";
    updateTaxHint();
  }
  monthlyInput.addEventListener("input", updateMonthlyTotal);

  $$("[data-mock-form]").forEach(form => form.addEventListener("submit", e => {
    e.preventDefault();
    $("[data-form-message]", form).hidden = false;
  }));

  /* ---------- Organize a campaign ---------- */
  const campaign = $("#campaign-dialog");
  const cGross = $("[data-campaign-gross]", campaign), cCosts = $("[data-campaign-costs]", campaign), cNet = $("[data-campaign-net]", campaign);
  const cNote = $("[data-campaign-net-note]", campaign);
  function updateCampaignNet() {
    if (cGross.value === "" && cCosts.value === "") return;
    const net = Math.max(0, (parseFloat(cGross.value) || 0) - (parseFloat(cCosts.value) || 0));
    cNet.value = net;
    cNote.textContent = `Net revenue = ${money(parseFloat(cGross.value) || 0)} revenue − ${money(parseFloat(cCosts.value) || 0)} costs = ${money(net)}.`;
  }
  [cGross, cCosts].forEach(i => i.addEventListener("input", updateCampaignNet));
  // "Something else" shows a box to describe the help needed, and makes it required.
  const helpOther = $("[data-help-other]", campaign), helpOtherBox = $("[data-help-other-box]", campaign);
  helpOther.addEventListener("change", () => {
    helpOtherBox.hidden = !helpOther.checked;
    $("textarea", helpOtherBox).required = helpOther.checked;
    if (helpOther.checked) $("textarea", helpOtherBox).focus();
  });
  $$("[data-campaign]").forEach(btn => btn.addEventListener("click", () => {
    $("[data-form-message]", campaign).hidden = true;
    campaign.showModal();
  }));

  /* ---------- Offer your help ---------- */
  // One form for grants and the other ways to help. data-offer="grants" ticks that choice.
  const offer = $("#offer-dialog");
  const offerChoices = $$('input[name="offer"]', offer);
  function checkOfferChoice() {   // at least one way to help is required
    offerChoices[0].setCustomValidity(offerChoices.some(c => c.checked) ? "" : "Please choose at least one way to help.");
  }
  offerChoices.forEach(c => c.addEventListener("change", checkOfferChoice));
  $$("[data-offer]").forEach(btn => btn.addEventListener("click", () => {
    offerChoices.forEach(c => { c.checked = c.value === btn.dataset.offer; });
    checkOfferChoice();
    $("[data-form-message]", offer).hidden = true;
    offer.showModal();
  }));

  /* ---------- Impact calculator ---------- */
  const impact = $("#impact-dialog");
  const impactInput = $("#impact-amount");
  const quickAmounts = { monthly: [25, 50, 100, 250], lump: [500, 1000, 5000, 10000] };
  // The calculator opens with an amount already in, so it shows a worked example at once.
  const startAmounts = { monthly: 100, lump: 1000 };
  let impactMode = "monthly";

  function setImpactMode(mode, start) {
    impactMode = mode;
    impactInput.value = start || startAmounts[mode];
    $$("[data-impact-mode]", impact).forEach(t => t.setAttribute("aria-selected", t.dataset.impactMode === mode));
    $("[data-impact-label]", impact).textContent = mode === "monthly" ? "Monthly amount" : "Donation amount";
    $("[data-impact-hint]", impact).textContent = mode === "monthly"
      ? `a month, for ${monthsToTarget} months starting ${monthName(firstNewMonth)}`
      : "given once, before the target date";
    impactInput.placeholder = mode === "monthly" ? "e.g. 100" : "e.g. 1,000";
    $("[data-impact-quick]", impact).innerHTML = quickAmounts[mode]
      .map(a => `<button type="button" class="amount-chip" data-amount="${a}">${money(a)}${mode === "monthly" ? "/mo" : ""}</button>`).join("");
    updateImpact();
  }

  function updateImpact() {
    const amount = Math.max(0, parseFloat(impactInput.value) || 0);
    const months = monthsToTarget;
    const added = impactMode === "monthly" ? amount * months : amount;
    const after = pledgedForecast + added;

    $$("[data-amount]", impact).forEach(c => c.classList.toggle("is-active", +c.dataset.amount === amount));
    $("[data-impact-before]", impact).textContent = money(pledgedForecast);
    $("[data-impact-before-pct]", impact).textContent = pct1(pledgedForecast) + " of goal";
    $("[data-impact-after]", impact).textContent = money(after);
    $("[data-impact-after-pct]", impact).textContent = pct1(after) + " of goal";
    $(".impact__box--after", impact).classList.toggle("is-changed", added > 0);
    forecastBar($("[data-impact-bar]", impact), added, false);

    const result = $("[data-impact-result]", impact);
    const extra = $("[data-impact-extra]", impact);
    const gap = Math.max(0, C.goal - pledgedForecast);
    if (added <= 0) {
      result.innerHTML = "Enter an amount to see what it adds by " + targetLabel + ".";
      extra.textContent = "";
    } else {
      result.innerHTML = impactMode === "monthly"
        ? `Your <strong>${money(amount)} a month</strong> adds <strong class="impact__added">${money(added)}</strong> by ${targetLabel} (${months} monthly donations).`
        : `Your donation of <strong>${money(amount)}</strong> adds <strong class="impact__added">${money(added)}</strong> to the forecast.`;
      const families = 50;
      extra.innerHTML = `That is <strong>${(Math.min(added, gap) / Math.max(gap, 1) * 100).toFixed(1)}%</strong> of the ${money(gap)} still needed. ` +
        `If ${families} families gave the same, together you would add <strong>${money(added * families)}</strong>.`;
    }
    $("[data-impact-pledge]", impact).disabled = added <= 0;
  }

  // On touch screens the keyboard opens only when the visitor taps the field:
  // most people use the quick amounts, and the keyboard would cover the results.
  const touch = matchMedia("(pointer: coarse)");
  function focusImpactInput() {
    if (touch.matches) return;
    impactInput.focus();
    impactInput.select();
  }
  // Keep the popup inside the part of the screen the keyboard leaves visible.
  function fitImpactToKeyboard() {
    const vv = window.visualViewport;
    const typing = impact.open && touch.matches && document.activeElement === impactInput;
    impact.classList.toggle("is-typing", typing);
    const keyboard = typing && vv && window.innerHeight - vv.height > 120;
    impact.style.top = keyboard ? vv.offsetTop + 8 + "px" : "";
    impact.style.bottom = keyboard ? "auto" : "";
    impact.style.marginTop = keyboard ? "0" : "";
    impact.style.maxHeight = keyboard ? vv.height - 16 + "px" : "";
  }
  if (window.visualViewport) {
    visualViewport.addEventListener("resize", fitImpactToKeyboard);
    visualViewport.addEventListener("scroll", fitImpactToKeyboard);
  }
  impactInput.addEventListener("focus", fitImpactToKeyboard);
  impactInput.addEventListener("blur", () => setTimeout(fitImpactToKeyboard, 50));
  impact.addEventListener("close", fitImpactToKeyboard);
  // "Done" on the phone keyboard closes it, showing the whole result again.
  impactInput.addEventListener("keydown", e => {
    if (e.key === "Enter" && touch.matches) { e.preventDefault(); impactInput.blur(); }
  });

  $$("[data-impact-mode]", impact).forEach(t => t.addEventListener("click", () => { setImpactMode(t.dataset.impactMode); focusImpactInput(); }));
  impactInput.addEventListener("input", updateImpact);
  $("[data-impact-quick]", impact).addEventListener("click", e => {
    const chip = e.target.closest("[data-amount]");
    if (!chip) return;
    impactInput.value = chip.dataset.amount;
    updateImpact();
  });
  $$("[data-impact]").forEach(btn => btn.addEventListener("click", () => {
    // From the monthly donors card, start with the amount chosen there.
    const checked = $('input[name="pad"]:checked');
    const fromCard = btn.dataset.impact === "monthly" ? (parseFloat(padCustom.value) || (checked ? +checked.value : 0)) : 0;
    setImpactMode(btn.dataset.impact === "lump" ? "lump" : "monthly", fromCard);
    impact.showModal();
    focusImpactInput();
  }));
  $("[data-impact-pledge]", impact).addEventListener("click", () => {
    const amount = impactInput.value;
    impact.close();
    setTab(impactMode === "monthly" ? "monthly" : "one-time");
    if (impactMode === "monthly") { $("#g-monthly").value = amount; updateMonthlyTotal(); }
    else $("#g-amount").value = amount;
    updatePartOther();
    updateInstallments();
    $("[data-tax-hint]", dialog).open = false;
    $("[data-form-message]", dialog).hidden = true;
    dialog.showModal();
  });

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox");
  $$("[data-lightbox]").forEach(item => item.addEventListener("click", () => {
    $("img", lb).src = item.dataset.lightbox;
    $("img", lb).alt = $("img", item).alt;
    $(".lightbox__caption", lb).textContent = item.dataset.caption || "";
    lb.showModal();
  }));

  /* ---------- Header, sub navigation, ribbon, sticky button ---------- */
  const toggle = $(".nav-toggle"), nav = $("#site-nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
  });
  $(".mockup-ribbon__close").addEventListener("click", e => e.target.closest(".mockup-ribbon").remove());

  const subLinks = $$(".subnav a");
  const sections = subLinks.map(a => $(a.getAttribute("href")));
  const sticky = $("[data-sticky-actions]");
  const hero = $(".hero");
  const onScroll = () => {
    const pos = window.scrollY + $(".site-header").offsetHeight + $(".subnav").offsetHeight + 40;
    let current = 0;
    sections.forEach((sec, i) => { if (sec && sec.offsetTop <= pos) current = i; });
    subLinks.forEach((a, i) => a.classList.toggle("is-current", i === current && window.scrollY > hero.offsetHeight - 200));
    sticky.classList.toggle("is-shown", window.scrollY > hero.offsetHeight);
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  // Keep the section menu just below the site header, whatever its height.
  const header = $(".site-header"), subnav = $(".subnav");
  const placeSubnav = () => {
    subnav.style.top = header.offsetHeight + "px";
    document.documentElement.style.scrollPaddingTop = (header.offsetHeight + subnav.offsetHeight + 16) + "px";
  };
  window.addEventListener("resize", placeSubnav);
  placeSubnav();
  onScroll();

  animateOnView(".inspire__imagine", el => el.classList.add("is-visible"));
})();
