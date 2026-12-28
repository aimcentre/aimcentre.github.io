/* Community Hall page. js/building-project.js and js/building-forms.js are exact copies of the live page's scripts.
   This file stands in for the server, so the forms can be tried without sending anything. */
(() => {
  const real = window.fetch.bind(window);
  window.fetch = (url, options) => {
    if (!String(url).startsWith("/building-forms/")) return real(url, options);
    const body = String(url).endsWith("/token") ? { field: "mockup", value: "" } : {};
    return Promise.resolve(new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } }));
  };
  window.Site.start({ render() {}, onFilter() {} });
})();
