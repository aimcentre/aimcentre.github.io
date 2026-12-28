/* Mockup only: switches between the colour sets in css/themes.css. Loaded in the <head> so a page never flashes the wrong colours. */
(() => {
  const THEMES = [["original", "Original", "#1f4538", "#e3bd62"], ["spruce", "Spruce", "#1f4538", "#8b4513"], ["cedar", "Cedar", "#7a3b10", "#eba83a"], ["sage", '<span><span class="themes__long">Cream and </span><span class="themes__cap">sage</span></span>', "#4c6952", "#f0e6cc"]];
  const root = document.documentElement, KEY = "aimc-theme-2";
  const known = t => THEMES.some(([id]) => id === t) ? t : null;
  // Storage can be blocked, for example when the page is opened straight from a folder.
  const read = store => { try { return known(window[store].getItem(KEY)); } catch { return null; } };
  const save = (store, t) => { try { window[store].setItem(KEY, t); } catch { /* the link still carries it */ } };

  function apply(t) {
    root.dataset.theme = t;
    document.querySelectorAll("[data-theme-choice]").forEach(b => b.setAttribute("aria-pressed", b.dataset.themeChoice === t));
  }
  // Keep the choice in the address, so a copied link opens the same colours.
  function remember(t) {
    save("sessionStorage", t); save("localStorage", t);
    try { const u = new URL(location.href); u.searchParams.set("theme", t); history.replaceState(history.state, "", u); } catch { /* not allowed for local files */ }
    // The calendar's arrows are links that start with "?".
    document.querySelectorAll('a[href^="?"]').forEach(a => { const q = new URLSearchParams(a.getAttribute("href")); q.set("theme", t); a.setAttribute("href", "?" + q); });
  }

  // The tab's own choice comes before the last choice anywhere, so two tabs can show different colours.
  // Going back must not bring back the colours an older address asks for.
  const asked = known(new URLSearchParams(location.search).get("theme")), tab = read("sessionStorage");
  const nav = performance.getEntriesByType("navigation")[0];
  const chosen = (nav && nav.type === "back_forward" ? tab || asked : asked || tab) || read("localStorage");
  apply(chosen || "original");
  if (chosen) remember(chosen);
  addEventListener("pageshow", ev => { const t = read("sessionStorage"); if (ev.persisted && t) { apply(t); remember(t); } });

  // Links to the other pages carry the choice too, in case storage is blocked.
  document.addEventListener("click", ev => {
    const a = ev.target.closest && ev.target.closest("a[href]"), href = a && a.getAttribute("href");
    const m = href && href.match(/^([\w-]+\.html)(\?[^#]*)?(#.*)?$/); if (!m) return;
    const q = new URLSearchParams(m[2] || ""); q.set("theme", root.dataset.theme);
    a.setAttribute("href", `${m[1]}?${q}${m[3] || ""}`);
  }, true);

  document.addEventListener("DOMContentLoaded", () => {
    const box = document.createElement("div");
    box.className = "themes"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Colours (mockup only)");
    box.innerHTML = '<span class="themes__label" aria-hidden="true">Colours</span>' + THEMES.map(([id, name, a, b]) =>
      `<button type="button" data-theme-choice="${id}"><i style="background:linear-gradient(135deg, ${a} 50%, ${b} 50%)"></i>${name}</button>`).join("");
    box.addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) { apply(b.dataset.themeChoice); remember(b.dataset.themeChoice); } });
    document.body.append(box);
    apply(root.dataset.theme);
  });
})();
