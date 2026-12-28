/* Donate page: choosing how to send a one-time gift, and copying the e-transfer address. */
(() => {
  const { $, start } = window.Site;
  const ways = [...document.querySelectorAll("[data-way]")];
  ways.forEach(b => b.addEventListener("click", () => ways.forEach(w => {
    w.setAttribute("aria-pressed", w === b);
    $("way-" + w.dataset.way).hidden = w !== b;
  })));

  $("copy-email").addEventListener("click", async () => {
    let text = "Copied";
    try { await navigator.clipboard.writeText($("pay-email").textContent); }
    catch { getSelection().selectAllChildren($("pay-email")); text = "Address selected. Copy it from here."; }
    $("copy-done").textContent = text;
  });

  start({ render() {}, onFilter() {} });
})();
