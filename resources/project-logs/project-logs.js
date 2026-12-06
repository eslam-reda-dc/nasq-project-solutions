import {logCatalog, translations} from "./catalog.js?v=20261206-3";

const locale = window.nasqLocale;
const get = id => document.getElementById(id);
const fileLanguage = get("workbook-language");
let lang = locale.current();
let selectedLanguage = null;

function downloadPath(id) {
  const code = fileLanguage.value;
  const filename = id === "bundle" ? `NASQ-Project-Logs-${code}.zip` : `NASQ-${id}-${code}.xlsx`;
  return `downloads/${code}/${filename}`;
}

function updateDownloadLinks() {
  get("bundle").href = downloadPath("bundle");
  document.querySelectorAll("[data-download]").forEach(link => { link.href = downloadPath(link.dataset.download); });
  document.querySelectorAll("[data-cover]").forEach(link => { link.href = `../submittal-covers/?lang=${lang}&type=${link.dataset.cover}&coverLang=${fileLanguage.value}`; });
}

function element(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function render() {
  const copy = translations[lang];
  if(!document.documentElement.hasAttribute("data-nasq-language-page")) document.title = `${copy.title} | NASQ Project Solutions`;
  for (const [id, text] of Object.entries({
    title:copy.title, intro:copy.intro, "home-link":copy.home, "guide-link":copy.guide,
    "file-language-label":copy.label, bundle:copy.bundle, "bundle-note":copy.bundleNote,
    "catalog-title":copy.catalog, requirements:copy.requirements, "guide-title":copy.guide, "preview-caption":copy.preview
  })) get(id).textContent = text;
  get("home-link").href = `../../?lang=${lang}`;
  const archive = {ar:"أرشيف مشروع اختياري",en:"Optional project archive",fr:"Archive de projet facultative"}[lang];
  for(const id of ["archive-link","archive-cta"]) {
    get(id).textContent=archive;
    get(id).href=`../project-archive/?lang=${lang}`;
  }
  document.querySelector(".logs-preview img").alt = copy.preview;
  fileLanguage.value = selectedLanguage ?? lang;
  const index = {ar:0,en:1,fr:2}[lang];
  get("logs-grid").replaceChildren(...logCatalog.map(([id,titles,detail]) => {
    const article = element("article","","content-card");
    article.id = "log-" + id;
    const code = element("span",id,"log-code");
    code.dir = "ltr";
    const link = element("a",copy.download,"secondary");
    link.dataset.download = id;
    link.download = "";
    link.setAttribute("aria-label",`${copy.download} · ${titles[index]}`);
    article.append(code,element("h3",titles[index]),element("p",detail[index]),link);
    const covers=element('a',{ar:'كفر التقديم',en:'Submittal form',fr:'Formulaire de soumission'}[lang],'link form-link');
    covers.href=`../submittal-covers/?lang=${lang}&type=${id}&coverLang=${fileLanguage.value}`;
    covers.dataset.cover=id;
    const membership=window.nasqMembership;
    const favorite=element("a",membership?.favoriteLabel()||{ar:"حفظ النموذج",en:"Save template",fr:"Enregistrer le modèle"}[lang],"link form-link");
    favorite.dataset.nasqFavorite="log:"+id;
    favorite.href=membership?.accountUrl({save:"log:"+id})||"../../account/?lang="+lang+"&save="+encodeURIComponent("log:"+id);
    article.append(covers,favorite);
    return article;
  }));
  get("guide-steps").replaceChildren(...copy.steps.map(([heading,body]) => {
    const article = element("article","","content-card");
    article.append(element("h3",heading),element("p",body));
    return article;
  }));
  updateDownloadLinks();
}

locale.picker(get("site-language"), next => { lang=next; render(); });
fileLanguage.addEventListener("change", () => { selectedLanguage=fileLanguage.value; updateDownloadLinks(); });
render();


if (/^#log-[A-Z0-9-]+$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
