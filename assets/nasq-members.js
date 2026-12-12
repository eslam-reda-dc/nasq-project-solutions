(() => {
  const root = new URL("../", document.currentScript.src);
  const endpoint = "https://rfeckufjvtbizjnjxfkp.supabase.co";
  const apiKey = "sb_publishable_kKqfyN4pBfniBFmyvGn9bA_WXPr5v-4";
  const visitKey = "nasq.visit.v1";
  const dismissKey = "nasq.member-notice.v1";
  const optOutKey = "nasq.metrics-off.v1";
  const visitTimeout = 30 * 60 * 1000;
  const page = "/" + location.pathname.slice(root.pathname.length).replace(/(?:index|ar|en|fr)\.html$/, "").toLowerCase();
  const ct = {
    ar: ["حساب نسق اختياري. كل الأدوات والتحميلات متاحة للجميع.", "حسابي / إنشاء حساب", "متابعة كزائر", "الخصوصية", "حفظ النموذج"],
    en: ["A NASQ account is optional. All tools and downloads are open to everyone.", "Account / Create account", "Continue as a guest", "Privacy", "Save template"],
    fr: ["Le compte NASQ est facultatif. Les outils et téléchargements sont accessibles à tous.", "Compte / Créer un compte", "Continuer en tant que visiteur", "Confidentialité", "Enregistrer le modèle"]
  };

  const read = (storage, key) => { try { return window[storage].getItem(key); } catch { return null; } };
  const write = (storage, key, value) => {
    try { window[storage].setItem(key, value); } catch { /* Private browsing can restrict storage. */ }
  };
  const lang = () => ["ar", "en", "fr"].includes(document.documentElement.lang)
    ? document.documentElement.lang : "en";
  function accountUrl(extra = {}) {
    const url = new URL("account/", root);
    url.search = new URLSearchParams({lang: lang(), ...extra});
    return url.href;
  }

  function referrerSource() {
    let ref = "";
    try { ref = new URL(document.referrer).hostname.toLowerCase(); } catch { /* Direct visit. */ }
    const tag = new URLSearchParams(location.search).get("utm_source")?.toLowerCase();
    if (["linkedin", "google", "bing", "facebook"].includes(tag)) return tag;
    if (!ref || ref === location.hostname) return "direct";
    if (/(^|\.)linkedin\.com$|(^|\.)lnkd\.in$/.test(ref)) return "linkedin";
    if (/(^|\.)google\.[a-z.]+$/.test(ref)) return "google";
    if (/(^|\.)bing\.com$/.test(ref)) return "bing";
    if (/(^|\.)facebook\.com$/.test(ref)) return "facebook";
    return "other";
  }

  let visit;
  function session() {
    try { visit = JSON.parse(read("sessionStorage", visitKey)) || visit; } catch { /* Recreate session below. */ }
    const now = Date.now();
    if (!visit || now - visit.last > visitTimeout) visit = {id: crypto.randomUUID(), source: referrerSource()};
    visit.last = now;
    write("sessionStorage", visitKey, JSON.stringify(visit));
    return visit;
  }

  function record(kind, item, language, format, pageOverride) {
    if (read("localStorage", optOutKey) === "1" || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
    try {
      const current = session();
      const body = {event_id:crypto.randomUUID(), session_key:current.id, kind, page_key:pageOverride || page,
        source_key:current.source, item_key:item || null, language_key:language || null, format_key:format || null};
      void fetch(endpoint + "/rest/v1/rpc/nasq_record_metric", {method:"POST", credentials:"omit",
        headers:{apikey:apiKey, "Content-Type":"application/json"}, body:JSON.stringify(body), keepalive:true}).catch(() => {});
    } catch { /* Site content remains available when metrics are unavailable. */ }
  }

  function metricsEnabled() {
    return read("localStorage", optOutKey) !== "1" && !navigator.globalPrivacyControl && navigator.doNotTrack !== "1";
  }

  window.nasqMembership = Object.freeze({
    endpoint, apiKey, root:root.href, accountUrl, metricsEnabled,
    favoriteLabel() { return ct[lang()][4]; },
    setMetricsEnabled(enabled) { write("localStorage", optOutKey, enabled ? "0" : "1"); },
    download(item, language, format) { record("download", item, language, format); },
    activity(name) {
      const meeting = ["assessment/start","assessment/result","training/lesson-complete","practice/exercise-complete"];
      const guide = /^(logs|covers|coding|procurement|archive|meetings|health|scope|dashboard)\/assessment\/(start|result)$/;
      if ((page === "/resources/meeting-management/" && meeting.includes(name)) || (page === "/resources/academy/" && guide.test(name))) record("view",null,lang(),null,page+name+"/");
    }
  });
  if (page === "/account/") return;

  document.addEventListener("click", event => {
    const anchor = event.target.closest?.("a[href]");
    if (!anchor) return;
    let url;
    try { url = new URL(anchor.href); } catch { return; }
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return;
    const file = url.pathname.split("/").pop();
    const parts = /^([a-z0-9._-]+)\.(xlsx|docx|pdf|zip|csv)$/i.exec(file);
    if (!parts) return;
    const stem = parts[1].replace(/^NASQ[-_]/i, "");
    const suffix = /[-_](ar[-_]en|ar[-_]fr|ar|en|fr)$/i.exec(stem);
    const language = suffix?.[1].toLowerCase().replace("_","-") || "unspecified";
    const product = (suffix ? stem.slice(0,-suffix[0].length) : stem).toUpperCase()
      .replace(/[^A-Z0-9-]/g, "-").slice(0,60);
    record("download", product, language, parts[2].toLowerCase());
  }, true);

  function textLink(label, href) {
    const a = document.createElement("a");
    a.textContent = label; a.href = href;
    return a;
  }

  function refresh() {
    const [message, account, dismiss, privacy, favorite] = ct[lang()];
    const notice = document.getElementById("nasq-members-banner");
    if (!notice || !document.getElementById("nasq-members-account") || !document.getElementById("nasq-members-privacy")) return;
    notice.firstChild.textContent = message;
    notice.querySelector("a").textContent = account;
    notice.querySelector("a").href = accountUrl();
    notice.querySelector("button").textContent = dismiss;
    const footerLink = document.getElementById("nasq-members-account");
    footerLink.textContent = account;
    footerLink.href = accountUrl();
    const privacyLink = document.getElementById("nasq-members-privacy");
    privacyLink.textContent = privacy;
    privacyLink.href = accountUrl() + "#privacy";
    document.querySelectorAll("[data-nasq-favorite]").forEach(link => {
      const type = link.dataset.nasqFavorite;
      link.textContent = favorite;
      link.href = accountUrl({save:type});
    });
  }

  let lastMetricPage = "";
  function trackSection(){
    const hash=location.hash.slice(1).split("/")[0];
    const valid=page==="/resources/meeting-management/"?["download","quick","guide","training","practice","assessment","faq","help","setup"]:page==="/resources/academy/"?["logs","covers","coding","procurement","archive","meetings","health","scope","dashboard","tool-labs","practical-labs","sandbox"]:[];
    const key=valid.includes(hash)?page+hash+"/":page;
    if(key===lastMetricPage)return;lastMetricPage=key;record("view",null,lang(),null,key);
  }
  function init() {
    const notice = document.createElement("aside");
    notice.id = "nasq-members-banner";
    notice.hidden = read("sessionStorage", dismissKey) === "1";
    const message = document.createElement("span");
    const account = textLink("", accountUrl());
    const close = document.createElement("button");
    close.type = "button";
    close.addEventListener("click", () => {
      notice.hidden = true;
      write("sessionStorage", dismissKey, "1");
      footerLink.focus();
    });
    notice.append(message, account, close);
    const footerLink = textLink("", accountUrl());
    footerLink.id = "nasq-members-account";
    const privacyLink = textLink("", accountUrl() + "#privacy");
    privacyLink.id = "nasq-members-privacy";
    const footer = document.querySelector("footer") || document.body;
    footer.append(footerLink, privacyLink);
    const main = document.querySelector("main") || document.body;
    const firstSection = main.querySelector(":scope > section");
    if (firstSection) firstSection.after(notice); else main.prepend(notice);
    refresh();
    new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
    trackSection();
    window.addEventListener("hashchange",trackSection);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
  else init();
})();
