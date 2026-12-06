(() => {
  const languages = {ar:"العربية",en:"English",fr:"Français"};
  const labels = {ar:"لغة الموقع",en:"Site language",fr:"Langue du site"};
  const key = "nasq_language";
  function current() {
    const query = new URLSearchParams(location.search).get("lang");
    if (Object.hasOwn(languages,query)) {
      try { localStorage.setItem(key,query); } catch {}
      return query;
    }
    if (document.documentElement.hasAttribute("data-nasq-language-page")) return document.documentElement.lang;
    try {
      const saved=localStorage.getItem(key);
      if (Object.hasOwn(languages,saved)) return saved;
    } catch {}
    return "en";
  }
  function apply(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }
  function save(lang) {
    try { localStorage.setItem(key,lang); } catch {}
    const url = new URL(location.href);
    const alternate = document.querySelector(`link[rel="alternate"][hreflang="${lang}"]`);
    if (alternate && document.documentElement.hasAttribute("data-nasq-language-page")) {
      url.pathname = new URL(alternate.href).pathname;
      url.searchParams.delete("lang");
    } else url.searchParams.set("lang",lang);
    history.replaceState(history.state,"",url);
    apply(lang);
  }
  function picker(element, onChange) {
    element.replaceChildren();
    for (const [code,label] of Object.entries(languages)) {
      const option = document.createElement("option");
      option.value = code;
      option.lang = code;
      option.textContent = label;
      element.append(option);
    }
    element.value = current();
    element.setAttribute("aria-label", labels[element.value]);
    element.addEventListener("change", () => {
      save(element.value);
      element.setAttribute("aria-label",labels[element.value]);
      onChange(element.value);
    });
  }
  window.nasqLocale = {current, apply, picker};
  apply(current());
})();

