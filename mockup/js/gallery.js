/* Gallery page behaviour. The albums are in albums.js; everything shared with other pages is in common.js. */
(() => {
  const { $, MONTHS, parse, start } = window.Site;
  const RECENT = 3; // years shown before "Show older albums" is pressed
  const plain = t => t.normalize("NFD").replace(/[\u0300-\u036f\u200c\u200d]/g, "").toLowerCase();
  const safe = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const sinhala = t => t.replace(/[\u0d80-\u0dff][\u0d80-\u0dff\u200c\u200d ]*/g, s => `<span lang="si">${s}</span>`);
  const count = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
  const day = s => { const d = parse(s); return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; };

  const albums = window.ALBUMS.map(([url, title, date, photos]) => ({ url, title, date, photos, year: date.slice(0, 4), id: url.split("/").pop(), text: plain(`${title} ${day(date)}`) }))
    .sort((a, b) => b.date.localeCompare(a.date));
  const years = [...new Set(albums.map(a => a.year))];
  $("year").innerHTML = '<option value="">All years</option>' + years.map(y => `<option>${y}</option>`).join("");

  const card = a => `<li><a class="album" href="${a.url}" target="_blank" rel="noopener">
      <img src="images/gallery/${a.id}.jpg" alt="" width="480" height="360" loading="lazy">
      <h3>${sinhala(safe(a.title))}</h3>
      <p class="meta">${day(a.date)} · ${count(a.photos, "photo")}<span class="sr">, opens Google Photos in a new tab</span></p></a></li>`;

  let older = false;
  function render() {
    const words = plain($("q").value).split(/\s+/).filter(Boolean), year = $("year").value, now = !!(words.length || year);
    const found = albums.filter(a => (!year || a.year === year) && words.every(w => a.text.includes(w)));
    const all = years.filter(y => found.some(a => a.year === y)), shown = now || older ? all : all.slice(0, RECENT), rest = all.slice(shown.length);
    $("albums").innerHTML = shown.map(y => {
      const list = found.filter(a => a.year === y);
      return `<section class="year" aria-labelledby="y${y}"><div class="year__head"><h2 id="y${y}" tabindex="-1">${y}</h2><span class="meta">${count(list.length, "album")}</span></div><ul class="albums">${list.map(card).join("")}</ul></section>`;
    }).join("");
    $("count").textContent = now ? `${count(found.length, "album")} found.` : `${albums.length} albums, going back to ${years[years.length - 1]}.`;
    $("count").hidden = !found.length; $("none").hidden = !!found.length; $("clear").hidden = !now;
    $("older").hidden = !rest.length;
    if (rest.length) $("older").textContent = `Show older albums, ${rest[rest.length - 1]} to ${rest[0]}`;
  }

  start({ render, onFilter: render });
  $("find").addEventListener("input", render);
  $("find").addEventListener("submit", ev => ev.preventDefault());
  $("clear").addEventListener("click", () => { $("find").reset(); render(); $("q").focus(); });
  $("older").addEventListener("click", () => { older = true; render(); $("y" + years[RECENT]).focus({ preventScroll: true }); });
})();
