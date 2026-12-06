const site = window.nasqMembership;
const $ = id => document.getElementById(id);
const publicUrl = new URL("account/",site.root);
const params = new URLSearchParams(location.search);
const favorite = params.get("save");
const validFavorite = favorite && /^(cover|log):[A-Z0-9-]{2,16}$/.test(favorite) ? favorite : null;
const localeKey = "nasq.account.lang";
const languageCode = ["ar","en","fr"];
const copy = {
 ar:{
  languageLabel:"لغة الموقع",heading:"حساب نسق",intro:"كل الأدوات والتحميلات متاحة للجميع. الحساب اختياري لحفظ النماذج المفضلة.",loginTitle:"الدخول أو إنشاء حساب",emailLabel:"البريد الإلكتروني",send:"إرسال رابط الدخول",guest:"متابعة كزائر",favoritesTitle:"نماذجي المفضلة",logout:"تسجيل الخروج",statsTitle:"إحصائيات نسق",periodLabel:"آخر عدد أيام",privacyTitle:"الخصوصية",privacyNote:"نسجل إحصائيات استخدام تشمل الصفحة، ومصدر الزيارة، والاختيار عند بدء التحميل. إحصائيات الاستخدام لا تتضمن بريدك أو محتوى نماذجك. بريدك يُستخدم للدخول وحفظ مفضلاتك.",optLabel:"السماح بإحصائيات الاستخدام على هذا المتصفح",metricsDefinition:"الزيارات محسوبة حسب جلسات التصفح. التحميلات تعني بدء التحميل من داخل نسق.",visits:"الزيارات",views:"مشاهدات الصفحات",downloads:"مرات بدء التحميل",newMembers:"حسابات مؤكدة جديدة",sources:"مصادر الزيارات",pages:"الصفحات",byDownload:"التحميل حسب النموذج واللغة والصيغة",total:"العدد",item:"النموذج",language:"اللغة",format:"الصيغة",page:"الصفحة",source:"المصدر",direct:"مباشر",other:"مصدر آخر",save:"حفظ",remove:"حذف",empty:"مفيش بيانات لسه.",sent:"لو الإيميل صحيح، راجع صندوق الوارد وافتح رابط الدخول من نفس المتصفح.",error:"حصلت مشكلة في الاتصال. جرّب تاني بعد شوية.",invalidLink:"رابط الدخول قديم أو اتفتح في متصفح مختلف. اطلب رابط جديد من هنا.",saved:"تم حفظ النموذج.",removed:"تم حذف النموذج من المفضلة.",cover:"كفر",log:"لوج"
 },
 en:{
  languageLabel:"Site language",heading:"NASQ account",intro:"All tools and downloads are open to everyone. An account is optional and lets you save favorite templates.",loginTitle:"Sign in or create an account",emailLabel:"Email address",send:"Send sign-in link",guest:"Continue as a guest",favoritesTitle:"My favorite templates",logout:"Sign out",statsTitle:"NASQ statistics",periodLabel:"Days to show",privacyTitle:"Privacy",privacyNote:"Usage statistics include the page, visit source and template selected when a download starts. They do not include your email address or form content. Your email is used for sign-in and saved favorites.",optLabel:"Allow usage statistics on this browser",metricsDefinition:"Visits are browsing sessions. Downloads count starts from within NASQ.",visits:"Visits",views:"Page views",downloads:"Download starts",newMembers:"New confirmed accounts",sources:"Visit sources",pages:"Pages",byDownload:"Downloads by template, language and format",total:"Count",item:"Template",language:"Language",format:"Format",page:"Page",source:"Source",direct:"Direct",other:"Other source",save:"Save",remove:"Remove",empty:"No data yet.",sent:"Check your inbox and open the sign-in link in this browser.",error:"Could not connect. Please try again in a moment.",invalidLink:"The link expired or was opened in another browser. Request a new one here.",saved:"Template saved.",removed:"Template removed.",cover:"Form",log:"Log"
 },
 fr:{
  languageLabel:"Langue du site",heading:"Compte NASQ",intro:"Les outils et téléchargements sont ouverts à tous. Le compte facultatif permet de garder vos modèles favoris.",loginTitle:"Connexion ou création de compte",emailLabel:"Adresse e-mail",send:"Envoyer le lien de connexion",guest:"Continuer en tant que visiteur",favoritesTitle:"Mes modèles favoris",logout:"Déconnexion",statsTitle:"Statistiques NASQ",periodLabel:"Période en jours",privacyTitle:"Confidentialité",privacyNote:"Les statistiques indiquent la page, la source de visite et le modèle choisi au lancement du téléchargement. Elles ne contiennent ni adresse e-mail ni contenu saisi dans les formulaires. Votre e-mail sert à la connexion et aux favoris.",optLabel:"Autoriser les statistiques sur ce navigateur",metricsDefinition:"Les visites correspondent aux sessions. Les téléchargements sont comptés à leur lancement depuis NASQ.",visits:"Visites",views:"Pages vues",downloads:"Téléchargements lancés",newMembers:"Nouveaux comptes confirmés",sources:"Sources de visite",pages:"Pages",byDownload:"Téléchargements par modèle, langue et format",total:"Nombre",item:"Modèle",language:"Langue",format:"Format",page:"Page",source:"Source",direct:"Accès direct",other:"Autre source",save:"Enregistrer",remove:"Retirer",empty:"Aucune donnée pour le moment.",sent:"Consultez votre boîte de réception et ouvrez le lien dans ce navigateur.",error:"Connexion impossible. Réessayez dans quelques instants.",invalidLink:"Ce lien a expiré ou a été ouvert dans un autre navigateur. Demandez un nouveau lien ici.",saved:"Modèle enregistré.",removed:"Modèle retiré.",cover:"Formulaire",log:"Registre"
 }
};

const labels = {
 "language-label":"languageLabel",heading:"heading",intro:"intro","login-title":"loginTitle","email-label":"emailLabel",
 send:"send",guest:"guest","favorites-title":"favoritesTitle",logout:"logout","stats-title":"statsTitle",
 "period-label":"periodLabel","privacy-title":"privacyTitle","privacy-note":"privacyNote","opt-label":"optLabel",
 "metrics-definition":"metricsDefinition"
};
let lang = params.get("lang");
if (!languageCode.includes(lang)) {
 try { lang = localStorage.getItem(localeKey); } catch { /* Use default below. */ }
}
if (!languageCode.includes(lang)) lang = "ar";
let client, user, favorites = [], stats, message, syncEpoch = 0, dashboardRequest = 0;
const t = key => copy[lang][key];
const formatNumber = value => new Intl.NumberFormat(lang).format(value ?? 0);
function node(tag, content) {
 const el = document.createElement(tag);
 if (content != null) el.textContent = content;
 return el;
}
function setMessage(key) {
 message = key;
 $("message").textContent = key ? t(key) : "";
}
function itemTitle(value) {
 const [kind, code] = value.split(":");
 return t(kind) + " " + code;
}
function itemLink(value) {
 const [kind, code] = value.split(":");
 const data = new URLSearchParams({lang});
 if (kind === "cover") data.set("type",code);
 const url = new URL(kind === "cover" ? "resources/submittal-covers/" : "resources/project-logs/",site.root);
 url.search = data; 
 if (kind === "log") url.hash = "log-" + code;
 return url.href;
}
function drawFavorites() {
 $("save").hidden = !validFavorite || favorites.some(row => row.item === validFavorite);
 if (validFavorite) $("save").textContent = t("save") + " · " + itemTitle(validFavorite);
 $("favorites").replaceChildren(...(favorites.length ? favorites.map(({item}) => {
  const row = node("li"), link = node("a",itemTitle(item)), remove = node("button",t("remove"));
  link.href = itemLink(item);
  remove.type = "button";
  remove.addEventListener("click",() => changeFavorite(item,remove,false));
  row.append(link,remove);
  return row;
 }) : [node("li",t("empty"))]));
}
function statsTable(title, headers, rows) {
 const section = node("div"), table = node("table"), head = node("thead"), body = node("tbody"), heading = node("tr");
 for (const label of headers) {
  const th = node("th",t(label)); th.scope = "col"; heading.append(th);
 }
 for (const values of rows) {
  const row = node("tr"); row.append(...values.map(value => node("td",value))); body.append(row);
 }
 head.append(heading); table.append(head,body);
 section.append(node("h3",t(title)),rows.length ? table : node("p",t("empty")));
 return section;
}
function drawStats() {
 if (!stats) return;
 $("totals").replaceChildren(...[["visits","visits"],["views","views"],["downloads","downloads"],["newMembers","new_members"]].map(([label,key]) => {
  const card = node("div"); card.append(node("dt",t(label)),node("dd",formatNumber(stats[key]))); return card;
 }));
 $("breakdowns").replaceChildren(
  statsTable("sources",["source","total"],stats.sources.map(x => [t(x.source) || x.source,formatNumber(x.total)])),
  statsTable("pages",["page","total"],stats.pages.map(x => [x.page,formatNumber(x.total)])),
  statsTable("byDownload",["item","language","format","total"],stats.by_download.map(x => [x.item,x.language,x.format,formatNumber(x.total)]))
 );
}
function render() {
 document.documentElement.lang = lang;
 document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
 document.title = t("heading") + " | NASQ Project Solutions";
 $("site-language").value = lang;
 $("home").href = new URL("?lang="+lang,site.root);
 $("guest").href = new URL("resources/?lang="+lang,site.root);
 $("metrics-toggle").checked = site.metricsEnabled();
 $("metrics-toggle").disabled = navigator.globalPrivacyControl || navigator.doNotTrack === "1";
 for (const [id,key] of Object.entries(labels)) $(id).textContent=t(key);
 setMessage(message);
 drawFavorites(); drawStats();
}
async function readStats(epoch) {
 const request = ++dashboardRequest;
 const {data,error} = await client.rpc("nasq_dashboard",{day_count:Number($("period").value)});
 if (epoch !== syncEpoch || request !== dashboardRequest) return;
 stats = error ? null : data;
 $("dashboard").hidden = !stats;
 drawStats();
}
async function readFavorites(epoch) {
 const {data,error} = await client.from("nasq_favorites").select("item").order("item");
 if (epoch !== syncEpoch) return;
 if (error) { setMessage("error"); return; }
 favorites = data;
 drawFavorites();
}
async function sync(session) {
 const epoch = ++syncEpoch;
 user = session?.user || null;
 favorites = []; stats = null;
 $("identity").textContent = user?.email || "";
 $("signed-out").hidden = Boolean(user);
 $("dashboard").hidden = true;
 $("member").hidden = !user;
 $("save").disabled = !user;
 $("send").disabled = !client;
 drawFavorites();
 if (user) await Promise.all([readFavorites(epoch),readStats(epoch)]);
}
async function changeFavorite(item,button,save) {
 if (!user) return;
 button.disabled = true;
 const epoch = syncEpoch;
 try {
  const query = client.from("nasq_favorites");
  const {error} = await (save ? query.insert({item}) : query.delete().eq("item",item));
  if (error && !(save && error.code === "23505")) { setMessage("error"); return; }
  if (epoch !== syncEpoch) return;
  setMessage(save ? "saved" : "removed");
  await readFavorites(epoch);
 } finally {
  if (epoch === syncEpoch) button.disabled = false;
 }
}
$("site-language").addEventListener("change",event => {
 lang = event.target.value;
 try { localStorage.setItem(localeKey,lang); } catch { /* In-memory language remains available. */ }
 const url = new URL(location.href); url.searchParams.set("lang",lang); history.replaceState(null,"",url);
 render();
});
$("metrics-toggle").addEventListener("change",event => {
 site.setMetricsEnabled(event.target.checked); event.target.checked = site.metricsEnabled();
});
$("login").addEventListener("submit",async event => {
 event.preventDefault();
 if (!client) return;
 $("send").disabled = true;
 try {
  localStorage.setItem(localeKey,lang);
  if (validFavorite) localStorage.setItem("nasq.pending-favorite",validFavorite);
  const {error} = await client.auth.signInWithOtp({email:$("email").value.trim(),options:{emailRedirectTo:publicUrl.href}});
  setMessage(error ? "error" : "sent");
 } catch { setMessage("error"); }
 finally { $("send").disabled = false; }
});
$("save").addEventListener("click",() => { if (validFavorite) void changeFavorite(validFavorite,$("save"),true); });
$("logout").addEventListener("click",async () => {
 $("logout").disabled = true;
 try { 
  const {error} = await client.auth.signOut({scope:"local"});
  setMessage(error ? "error" : null);
 } finally { $("logout").disabled = false; }
});
$("period").addEventListener("change",() => { if (user) void readStats(syncEpoch); });
render();
try {
 const {createClient} = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm");
 client = createClient(site.endpoint,site.apiKey,{auth:{flowType:"pkce",storageKey:"nasq-auth-v1"}});
 const redirectError = params.has("error") || new URLSearchParams(location.hash.slice(1)).has("error");
 const {data,error} = await client.auth.getSession();
 if (error || redirectError) setMessage("invalidLink");
 if (data.session && !validFavorite) {
  const pending = localStorage.getItem("nasq.pending-favorite");
  if (pending && /^(cover|log):[A-Z0-9-]{2,16}$/.test(pending)) {
   localStorage.removeItem("nasq.pending-favorite");
   const url = new URL(location.href); url.searchParams.set("save",pending); url.searchParams.set("lang",lang);
   location.replace(url);
  }
 }
 await sync(data.session);
 client.auth.onAuthStateChange((event,session) => {
  if (["SIGNED_OUT","SIGNED_IN","USER_UPDATED"].includes(event)) setTimeout(() => { void sync(session); },0);
 });
} catch { setMessage("error"); }
