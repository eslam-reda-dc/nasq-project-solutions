import {guide} from "./guide-content.js";

const labels = {
  ar:{example:"مثال التسجيل والربط",input:"خانة إدخال مسار المستند",button:"زر محسوب تلقائيًا",open:"فتح المستند",caption:"مثال لمخطط إنشائي SD-0001، إصدار Rev.00"},
  en:{example:"Register and link an example",input:"Document path input",button:"Calculated button",open:"Open document",caption:"Structural drawing SD-0001, Rev.00"},
  fr:{example:"Exemple de saisie et de liaison",input:"Chemin du document",button:"Bouton calculé",open:"Ouvrir le document",caption:"Plan de structure SD-0001, Rev.00"}
};
const get=id=>document.getElementById(id);
const locale=window.nasqLocale;
const selection=get("archive-language");
let lang=locale.current();
let chosen=null;
function element(tag,text) {
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}
function updateDownload(){
  const code=selection.value;
  get("download").href=`downloads/NASQ-Project-Archive-${code}.zip`;
}
function render(){
  const copy=guide[lang];
  const details=labels[lang];
  document.title=`${copy.title} | NASQ Project Solutions`;
  const translated={
    "home-link":copy.home,"logs-link":copy.logs,title:copy.title,intro:copy.intro,
    "language-label":copy.language,download:copy.download,optional:copy.optional,contents:copy.contents,
    "start-jump":copy.start,"example-jump":details.example,"faq-jump":copy.faq,
    start:copy.start,"example-title":copy.example,"example-caption":details.caption,"input-label":details.input,
    "button-label":details.button,"open-label":details.open,"faq-title":copy.faq
  };
  for(const [id,text] of Object.entries(translated)) get(id).textContent=text;
  get("home-link").href=`../../?lang=${lang}`;
  get("logs-link").href=`../project-logs/?lang=${lang}`;
  const transitionLink=get("transition-toolkit-link"); if(transitionLink){transitionLink.textContent=({ar:"حزمة التحول إلى الأرشفة الإلكترونية",en:"Electronic Archiving Transition Toolkit",fr:"Kit de transition vers l’archivage électronique"})[lang];transitionLink.href="transition-toolkit/?lang="+lang;} get("items").replaceChildren(...copy.items.map(item=>element("li",item)));
  get("steps").replaceChildren(...copy.steps.map(([title,text])=>{
    const article=element("article","");
    article.append(element("h3",title),element("p",text));
    return article;
  }));
  get("faq").replaceChildren(...copy.qa.map(([question,answer])=>{
    const details=element("details","");
    details.append(element("summary",question),element("p",answer));
    return details;
  }));
  selection.value=chosen??lang;
  updateDownload();
}
locale.picker(get("site-language"), next=>{lang=next;render();});
selection.addEventListener("change",()=>{chosen=selection.value;updateDownload();});
render();

