(() => {
  const localizer = window.nasqLocale;
  const eventKey = "nasq_local_events";
  const globalCoverage = {
    en: "Global remote support",
    ar: "دعم عالمي عن بُعد"
  };
  let locale = localizer?.current() ?? "en";

  function normalizeSitewideContent() {
    document.querySelectorAll("[data-en][data-ar]").forEach((el) => {
      if (el.dataset.en === "Egypt & Saudi Arabia" || el.dataset.ar === "مصر والسعودية") {
        el.dataset.en = globalCoverage.en;
        el.dataset.ar = globalCoverage.ar;
      }
    });

    document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
      link.href = link.href.replace(/wa\.me\/\d+/, "wa.me/201091131666");
    });
  }

  window.nasqText = (en, ar) => locale === "ar" ? ar : locale === "fr" ? (window.nasqFrench?.[en] ?? en) : en;

  function apply() {
    normalizeSitewideContent();
    localizer?.apply(locale);
    document.querySelectorAll("[data-en][data-ar]").forEach((el) => {
      const {en, ar, fr} = el.dataset;
      el.textContent = locale === "fr" && fr ? fr : window.nasqText(en, ar);
    });
    const heading = document.querySelector("h1[data-en]");
    if (heading) document.title = heading.textContent + " | NASQ Project Solutions";
    document.dispatchEvent(new Event("nasq:language"));
  }

  document.querySelectorAll("select.lang").forEach(el => {
    localizer?.picker(el, next => { locale = next; apply(); });
  });

  window.nasqTrack = (event, details = {}) => {
    try {
      const items = JSON.parse(localStorage.getItem(eventKey) || "[]");
      items.push({ event, path: location.pathname, time: new Date().toISOString(), ...details });
      localStorage.setItem(eventKey, JSON.stringify(items.slice(-100)));
      if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event, ...details });
    } catch (e) {}
  };

  document.querySelectorAll("[data-track]").forEach((el) => {
    el.addEventListener("click", () => window.nasqTrack(el.dataset.track, { label: el.dataset.label || el.textContent.trim() }));
  });

  apply();
})();
