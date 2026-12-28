/* Contact page: the message and mailing list forms. Nothing is sent. */
(() => {
  const { $, start } = window.Site;
  const form = $("contact-form"), topic = $("topic"), to = $("topic-to"), sent = $("contact-sent");
  const goesTo = () => { const o = topic.selectedOptions[0]; to.textContent = o.value ? `Your message goes to ${o.dataset.to}.` : ""; };

  topic.addEventListener("change", goesTo);
  form.addEventListener("submit", ev => {
    ev.preventDefault();
    $("sent-to").textContent = topic.selectedOptions[0].dataset.to;
    $("sent-email").textContent = form.elements.email.value;
    form.hidden = true; sent.hidden = false; sent.focus();
  });
  $("contact-again").addEventListener("click", () => { form.reset(); goesTo(); sent.hidden = true; form.hidden = false; topic.focus(); });

  const news = $("news-form"), joined = $("news-done");
  news.addEventListener("submit", ev => {
    ev.preventDefault();
    $("news-email").textContent = news.elements.email.value;
    news.hidden = true; joined.hidden = false; joined.focus();
  });

  start({ render() {}, onFilter() {} });
  goesTo();
})();
