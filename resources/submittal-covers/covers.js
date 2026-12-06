import {types,discipline,choices,codes,languageNames,text,title,translation,specialSections,letterFields,materialColumns} from './catalog.js?v=20261206-3';
import {coverModel,routeKeys,abbreviate,makeCode,ncrStatuses} from './model.js?v=20261206-3';
import {word,workbook,zip} from './office.js?v=20261206-3';
import {createPdf,renderPages} from './print.js?v=20261206-3';
import {strings,help} from './help.js?v=20261206-3';

const get=id=>document.getElementById(id);
const locale=window.nasqLocale;
const query=new URLSearchParams(location.search);
const projectKeys=['project','projectCode','owner','consultant','main','sub','companyAr','companyEn','phone','address','email'];
const logoKeys=['owner','consultant','main','sub','letterLogo'];
const saveKey='nasq-cover-project-v1';
let site=locale.current(),language=Object.hasOwn(languageNames,query.get('coverLang'))?query.get('coverLang'):site;
let languageChosen=query.has('coverLang');
let type=Object.hasOwn(types,query.get('type'))?query.get('type'):'SD';
let numbers={},project={},logos={},drafts={},previewGeneration=0;
const flags=()=>({sub:get('route-sub').checked,owner:get('route-owner').checked});
const active=()=>drafts[type]??=({rev:'00',...(type==='SD'?{drawings:[{}]}:type==='MIR'?{materials:[{}]}:{})});
const current=()=>({...project,...active()});
const tr=k=>strings[site][k];
const x=(value)=>translation(value,language);
const t=k=>text(k,language);
const notice=(message)=>{get('status').textContent=message;get('editor-notice').textContent=message;};
function el(tag,content,cls){
 const item=document.createElement(tag);
 if(content!==undefined)item.textContent=content;
 if(cls)item.className=cls;
 return item;
}
function opt(value,label){const o=el('option',label);o.value=value;return o;}
function setOptions(input,entries,value){input.replaceChildren(...entries.map(([k,v])=>opt(k,v)));input.value=value;}
function field(label,value,onChange,options={}){
 const wrap=el('label',undefined,'field'+(options.wide?' wide':''));
 const caption=el('span',label+(options.required?' *':''));
 const control=el(options.choices?'select':options.long?'textarea':'input');
 if(options.choices)setOptions(control,options.choices,value||'');
 else {
  if(!options.long)control.type=options.type||'text';
  control.value=value??'';control.maxLength=options.max??(options.long?550:165);
  if(options.long)control.rows=3;
  if(options.min!==undefined)control.min=options.min;
  if(options.step!==undefined)control.step=options.step;
  control.placeholder=options.placeholder||'';
 }
 if(options.required)control.required=true;
 control.addEventListener('input',()=>{onChange(control.value);control.removeAttribute('aria-invalid');});
 if(options.id)control.id=options.id;
 wrap.append(caption,control);
 return {wrap,control};
}
function section(title0){
 const container=el('fieldset');const grid=el('div',undefined,'form-grid');
 container.append(el('legend',title0),grid);return {container,grid};
}
function checkbox(label,value,callback){
 const row=el('label'),input=el('input');input.type='checkbox';input.checked=!!value;
 input.addEventListener('change',()=>callback(input.checked));row.append(input,el('span',label));return row;
}
function button(label,fn,style='secondary'){
 const node=el('button',label,style);node.type='button';node.addEventListener('click',fn);return node;
}
function fieldFor(key,target,options={}){
 const date=['date','received','delivery','originalDate','due','observed','issueDate','responseOn','closeDate'].includes(key);
 const time=['inspection','actualInspection','planned','actual'].includes(key);
 const number=['volume','itemQuantity'].includes(key);
 return field(t(key),target[key],v=>{target[key]=v;},{type:date?'date':time?'datetime-local':number?'number':'text',...(number?{min:0,step:'any'}:{}),...options});
}
async function readLogo(file){
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>8*1024*1024)throw Error('logo');
 const image=await createImageBitmap(file);
 const ratio=Math.min(1,360/image.width,140/image.height),canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio));
 const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,canvas.width,canvas.height);image.close();
 return {src:canvas.toDataURL('image/png'),width:canvas.width,height:canvas.height};
}
function logoField(k){
 const group=el('div',undefined,'logo-field');
 const label=el('label',tr('logo')+' · '+t(k)), input=el('input');
 input.type='file';input.accept='image/png,image/jpeg,image/webp';label.append(input);group.append(label);
 if(logos[k]){
  const image=el('img',undefined,'logo-preview');image.src=logos[k].src;image.alt=t(k);
  group.append(image,button(tr('take'),()=>{delete logos[k];renderForm();}));
 }
 input.addEventListener('change',async()=>{
  if(!input.files.length)return;
  try{logos[k]=await readLogo(input.files[0]);renderForm();notice('');}catch{notice(tr('uploadError'));}
 });
 return group;
}
function specialDraft(data,d){
 const pr=section(d.word?t('letterhead'):tr('project'));
 const parties=d.word?['companyAr','companyEn','phone','address','email']:['consultant','main','owner'];
 parties.forEach(k=>pr.grid.append(fieldFor(k,project).wrap));
 (d.word?['letterLogo']:parties).forEach(k=>pr.grid.append(logoField(k)));
 const defs=d.word?[[null,letterFields]]:specialSections[type];
 return [pr.container,...defs.map(([label,fields])=>{
  const block=section(label?t(label):tr('doc'));
  for(const entry of fields){
   const k=entry.replace(/\*$/,''),long=entry.endsWith('*')||k==='body';
   const target=k==='project'?project:data;
   const label0=k==='ref'&&d.word?t('letterRef'):t(k);
   const required=k==='ref'||k==='subject'||k==='finding'||k==='question';
   const choices0=k==='ncrStatus'?[['',tr('select')],...ncrStatuses.map(key=>[key,t(key)])]:
    k==='discipline'?[['',tr('select')],...Object.values(discipline).map(v=>[x(v),x(v)])]:undefined;
   const initial=k==='from'&&!d.word?(type==='NCR'?project.consultant:project.main):
    k==='to'&&!d.word?(type==='NCR'?project.main:project.consultant):undefined;
   const options={long,wide:long,required,id:'field-'+k,choices:choices0,max:k==='body'?6000:long?1200:165,placeholder:initial};
   const part=k==='ref'?field(label0,target[k],v=>target[k]=v,options):fieldFor(k,target,options);
   if(k==='ref'&&d.word)part.wrap.append(button(tr('generator'),openGenerator));
   block.grid.append(part.wrap);
  }
  return block.container;
 })];
}
function formDraft(){
 const data=active(),d=types[type],f=flags(),sections=[];
 if(d.word||specialSections[type])return specialDraft(data,d);
 const pr=section(tr('project'));
 const parties=['project','projectCode','owner','consultant','main',...(f.sub?['sub']:[])];
 if(d.word)parties.push('companyAr','companyEn','phone','address','email');
 parties.forEach(k=>pr.grid.append(fieldFor(k,project).wrap));
 ['owner','consultant','main',...(f.sub?['sub']:[])].forEach(k=>pr.grid.append(logoField(k)));
 sections.push(pr.container);
 const details=section(tr('doc'));
 for(const k of ['ref','rev',type==='LETR-IN'?'received':'date','cref',...(f.sub?['sref','subdate']:[])]){
  const part=fieldFor(k,data,{id:'field-'+k,required:k==='ref',max:k==='rev'?6:120});
  if(k==='ref'){const make=button(tr('generator'),openGenerator);part.wrap.append(make);}
  details.grid.append(part.wrap);
 }
 const dList=el('div',undefined,'field wide');dList.append(el('strong',t('discipline')));
 const checks=el('div',undefined,'checks');
 for(const [k,value] of Object.entries(discipline))checks.append(checkbox(x(value),data['d_'+k],v=>data['d_'+k]=v));
 dList.append(checks);details.grid.append(dList);
 const required={IR:'description',DS:'title',MS:'material',VAR:'vendor','LETR-IN':'subject','LETR-OUT':'subject',RFI:'question',NCR:'finding',CPC:'element'}[type];
 for(const entry of d.fields){const k=entry.replace('*',''),long=entry.endsWith('*');details.grid.append(fieldFor(k,data,{long,wide:long,required:k===required}).wrap);}
 if(type==='SD'||type==='MIR'){
  const mir=type==='MIR',rows=mir?data.materials:data.drawings;
  const columns=mir?materialColumns:['drawingNo','drawingTitle','rev','reference','approvalCode'];
  const key=mir?'material':'drawingNo';
  const holder=el('div',undefined,'field wide');holder.append(el('strong',t(mir?'materials':'schedules')));
  for(const [i,entry] of rows.entries()){
   const line=el('div',undefined,'inner-row');line.append(el('strong',(mir?t('material'):t('drawing'))+' '+(i+1)));
   const grid=el('div',undefined,'form-grid');
   for(const k of columns){
    const extra=k==='approvalCode'?{choices:[['',tr('select')],...Object.keys(codes).map(c=>[c,c])]}:{required:i===0&&k===key};
    grid.append(fieldFor(k,entry,extra).wrap);
   }
   line.append(grid);holder.append(line);
  }
  const bar=el('div',undefined,'toolbar');
  bar.append(button(mir?t('addMaterial'):tr('add'),()=>{if(rows.length>=12){notice(mir?t('materialLimit'):tr('max'));return;}rows.push({});renderForm();}),
    button(mir?t('removeMaterial'):tr('remove'),()=>{if(rows.length>1){rows.pop();renderForm();}}));
  holder.append(bar);details.grid.append(holder);
 }
 const marks=(pattern,prefix)=>pattern.split(';').filter(Boolean).map((line,i)=>{
  const hy=el('div',undefined,'checks field wide');
  hy.classList.remove('field');
  for(const k of line.split(' '))hy.append(checkbox(x(choices[k]),data[prefix+'_'+i+'_'+k],v=>data[prefix+'_'+i+'_'+k]=v));
  return hy;
 });
 details.grid.append(...marks(d.marks[0],'opts'),...marks(d.marks[1],'files'),fieldFor('files',data,{wide:true}).wrap);
 sections.push(details.container);
 if(!d.word){
  const review=section(tr('review'));
  const legend=el('p',tr('noDecision'),'field wide');review.grid.append(legend);
  if(type==='CPC'){
   for(const k of ['rebar','formwork','embedded']){
    const o=el('div',undefined,'field');
    o.append(checkbox(t(k),data[k+'_ok'],v=>data[k+'_ok']=v),field(t('reference'),data[k],v=>data[k]=v).wrap);
    review.grid.append(o);
   }
   for(const k of ['ST','AR','SV','EL','ME']){
    const line=el('div',undefined,'inner-row field wide');
    line.append(el('strong',x(discipline[k])));
    const mini=el('div',undefined,'form-grid');
    mini.append(field(t('person'),data['name_'+k],v=>data['name_'+k]=v).wrap,
      field(t('result'),data['outcome_'+k],v=>data['outcome_'+k]=v,{choices:[['',tr('select')],...['accepted','observations','na'].map(j=>[j,t(j)])]}).wrap,
      field(t('dates'),data['when_'+k],v=>data['when_'+k]=v,{type:'datetime-local'}).wrap);
    line.append(mini);review.grid.append(line);
   }
  }
  if(type!=='SD'){
   const keys=type==='CPC'?['clear','hold','notClear']:Object.keys(codes);
   review.grid.append(field(t('decision'),data.decision,v=>data.decision=v,{choices:[['',tr('select')],...keys.map(k=>[k,type==='CPC'?t(k):k+' — '+(data['code_'+k]||x(codes[k]))])]}).wrap);
  }
  if(type!=='CPC'){
   const dictionary=el('details',undefined,'field wide'),grid=el('div',undefined,'form-grid');
   dictionary.append(el('summary',tr('codes')),el('p',tr('codeNote')),grid);
   Object.keys(codes).forEach(k=>grid.append(field(k,data['code_'+k],v=>data['code_'+k]=v,{placeholder:x(codes[k]),max:130}).wrap));
   review.grid.append(dictionary);
  }
  review.grid.append(fieldFor('remarks',data,{long:true,wide:true}).wrap);
  sections.push(review.container);
 }
 const routing=section(tr('routing'));
 for(const k of routeKeys(type,f)){
  const group=el('div',undefined,'inner-row field wide'),grid=el('div',undefined,'form-grid');
  group.append(el('strong',t(k)),grid);
  grid.append(field(t('person'),data['person_'+k],v=>data['person_'+k]=v).wrap,field(t('dates'),data['date_'+k],v=>data['date_'+k]=v).wrap);
  routing.grid.append(group);
 }
 sections.push(routing.container);
 return sections;
}
function renderForm(){get('fields').replaceChildren(...formDraft());}
function renderHelp(){
 const h=help[site];
 get('steps').replaceChildren(...h.steps.map(([headline,detail],i)=>{
  const block=el('article');block.append(el('h3',(i+1)+'. '+headline),el('p',detail));return block;
 }));
 get('faq-list').replaceChildren(...h.qa.map(([q,a])=>{
  const block=el('details');block.append(el('summary',q),el('p',a));return block;
 }));
}
function render(){
 if(!document.documentElement.hasAttribute('data-nasq-language-page')) document.title=tr('title')+' | NASQ';
 get('route-sub').closest('.toggles').hidden=!!(types[type].word||specialSections[type]);
 const labels={home:'home',logs:'logs',title:'title',intro:'intro','type-label':'type','language-label':'language','sub-label':'sub','owner-label':'owner',blank:'blank',pack:'all','show-form':'fill','guide-link':'guide','faq-link':'faq','fill-title':'fill',local:'local',sample:'sample',save:'save',load:'load',erase:'erase','preview-title':'preview',refresh:'refresh',pdf:'pdf',editable:'office',guide:'guide','faq-title':'faq','generator-title':'genTitle','generator-intro':'genIntro',close:'close','apply-code':'use','copy-code':'copy'};
 for(const [id,k] of Object.entries(labels))get(id).textContent=tr(k);
 get('home').href='../../?lang='+site;get('logs').href='../project-logs/?lang='+site;
 setOptions(get('type'),Object.keys(types).map(k=>[k,k+' · '+title(k,site)]),type);
 setOptions(get('language'),Object.entries(languageNames),language);
 const favorite=get('cover-favorite'), membership=window.nasqMembership;
 favorite.dataset.nasqFavorite='cover:'+type;
 favorite.href=membership?.accountUrl({save:'cover:'+type})||'../../account/?lang='+site+'&save='+encodeURIComponent('cover:'+type);
 favorite.textContent=membership?.favoriteLabel()||{ar:'حفظ النموذج',en:'Save template',fr:'Enregistrer le modèle'}[site];
 renderHelp();renderForm();get('preview').replaceChildren();
}
function openGenerator(){
 const data=active(),p=project;
 numbers={
  project:p.projectCode||abbreviate(p.project),owner:abbreviate(p.owner),
  main:abbreviate(p.main),sub:abbreviate(p.sub),consultant:abbreviate(p.consultant),issuerChoice:flags().sub?'sub':'main',
  includeOwner:false,discipline:Object.keys(discipline).find(k=>data['d_'+k])||'',
  zone:'',serial:'00001',rev:/^\d{1,2}$/.test(data.rev||'')?data.rev:'00',
 };
 const letter=types[type].word;
 const box=get('code-fields');box.replaceChildren();
 const field0=(k,label,opts)=>field(label,numbers[k],v=>{numbers[k]=v;updateCode();},opts).wrap;
 for(const [k,label] of [['project',t('projectCode')],['owner',t('owner')],['main',t('main')],['consultant',t('consultant')],...(flags().sub?[['sub',t('sub')]]:[]),['zone',tr('zone')],['serial',tr('seq')],...(letter?[]:[['rev',t('rev')]])])box.append(field0(k,label,{max:12}));
 box.append(field0('issuerChoice',t('issuer'),{choices:[['main',t('main')],['consultant',t('consultant')],['owner',t('owner')],...(flags().sub?[['sub',t('sub')]]:[])]}));
 box.append(field0('discipline',t('discipline'),{choices:[['',tr('select')],...Object.entries(discipline).map(([k,v])=>[k,x(v)])]}));
 box.append(checkbox(tr('ownerCode'),false,v=>{numbers.includeOwner=v;updateCode();}));
 get('code-message').textContent='';updateCode();get('generator').showModal();
}
function updateCode(){
 const code=makeCode({...numbers,owner:numbers.includeOwner?numbers.owner:'',issuer:numbers[numbers.issuerChoice],type});
 get('generated').value=code;
 get('generated').textContent=code||tr('invalid');
 get('apply-code').disabled=!code;get('copy-code').disabled=!code;
}
function download(bytes,file,mime,item,selectedLanguage){
 const blob=bytes instanceof Blob?bytes:new Blob([bytes],{type:mime});
 const url=URL.createObjectURL(blob),link=el('a');link.href=url;link.download=file;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),25000);
 window.nasqMembership?.download(item,selectedLanguage,file.split('.').pop());
}
const XLS='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',DOC='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
function office(m){return m.word?word(m):workbook(m);}
function filename(kind,suffix,live=false){
 const ref=live?String(active().ref||'').replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,90):'';
 return 'NASQ-'+(ref||kind)+'-'+language+'.'+suffix;
}
function build(type0=type,data=current(),assets=logos){
 if(specialSections[type0]){
  const ncr=type0==='NCR';
  data={...data,from:data.from||(ncr?data.consultant:data.main),to:data.to||(ncr?data.main:data.consultant)};
 }
 return coverModel(type0,language,flags(),data,assets);
}
async function run(fn){
 try{notice(tr('progress'));await fn();notice(tr('done'));}catch(error){console.error(error);notice(tr('error'));}
}
async function preview(){
 const token=++previewGeneration,model=build();
 get('refresh').disabled=true;
 try{
  const pages=await renderPages(model);
  if(token!==previewGeneration)return;
  pages.forEach((page,i)=>page.setAttribute('aria-label',tr('previewLabel')+' '+(i+1)));
  get('preview').replaceChildren(...pages);
 }catch(error){notice(tr('error'));console.error(error);}
 finally{get('refresh').disabled=false;}
}
function validate(){
 const missing=get('fields').querySelector(':invalid');
 if(!missing)return true;
 missing.setAttribute('aria-invalid','true');missing.focus();notice(tr('dataCheck'));return false;
}
const editNotice=el('p');editNotice.id='editor-notice';editNotice.setAttribute('role','status');get('fields').before(editNotice);
get('route-sub').addEventListener('change',()=>{previewGeneration++;get('preview').replaceChildren();renderForm();});
get('route-owner').addEventListener('change',()=>{previewGeneration++;get('preview').replaceChildren();renderForm();});
get('type').addEventListener('change',e=>{type=e.target.value;previewGeneration++;render();});
get('language').addEventListener('change',e=>{language=e.target.value;languageChosen=true;previewGeneration++;render();});
get('show-form').addEventListener('click',()=>{
 get('editor').hidden=false;get('show-form').setAttribute('aria-expanded','true');
 get('fields').querySelector('input')?.focus();
});
get('fields').addEventListener('submit',e=>e.preventDefault());
get('blank').addEventListener('click',()=>run(()=>{
 const m=build(type,{},{});download(office(m),filename(type,m.word?'docx':'xlsx'),m.word?DOC:XLS,'COVER-'+type,language);
}));
get('pack').addEventListener('click',()=>run(()=>{
 const all={};for(const type0 of Object.keys(types)){
  const m=build(type0,{},{});all[filename(type0,m.word?'docx':'xlsx')]=office(m);
 }
 download(zip(all),'NASQ-Submittal-Covers-'+language+'.zip','application/zip','SUBMITTAL-COVERS',language);
}));
get('refresh').addEventListener('click',preview);
get('editable').addEventListener('click',()=>{
 if(validate())run(()=>{const m=build();download(office(m),filename(type,m.word?'docx':'xlsx',true),m.word?DOC:XLS,'COVER-'+type,language);});
});
get('pdf').addEventListener('click',async()=>{
 if(!validate())return;
 const button0=get('pdf');button0.disabled=true;
 const model=build(), file=filename(type,'pdf',true), item='COVER-'+type, selectedLanguage=language;
 try{await run(async()=>download(await createPdf(model),file,'application/pdf',item,selectedLanguage));}
 finally{button0.disabled=false;}
});
get('close').addEventListener('click',()=>get('generator').close());
get('apply-code').addEventListener('click',()=>{
 const code=get('generated').value;if(!code)return;
 active().ref=code;if(!types[type].word)active().rev=numbers.rev.padStart(2,'0');
 if(numbers.discipline)active()['d_'+numbers.discipline]=true;
 if(!project.projectCode)project.projectCode=numbers.project;
 get('generator').close();renderForm();get('field-ref').focus();
});
get('copy-code').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(get('generated').value);get('code-message').textContent=tr('copied');}
 catch{
  const selection=window.getSelection();
  const range0=document.createRange();range0.selectNodeContents(get('generated'));selection.removeAllRanges();selection.addRange(range0);
 }
});
get('sample').addEventListener('click',()=>{
 const filled=Object.entries(active()).some(([k,v])=>!['rev','drawings','materials'].includes(k)&&v)||(active().drawings||active().materials)?.some(row=>Object.values(row).some(Boolean));
 if(filled&&!confirm(tr('demoWarning')))return;
 project={...project,project:site==='ar'?'مشروع نسق التجريبي':site==='fr'?'Projet de démonstration NASQ':'NASQ demonstration project',projectCode:'DEMO'};
 const day=new Date().toISOString().slice(0,10);
 const model={ref:'DEMO-MC-ST-'+type+'-00001'+(types[type].word?'':'-00'),rev:'00',date:day,issueDate:day,d_ST:true};
 const sample=site==='ar'?'مثال توضيحي قابل للتعديل':site==='fr'?'Exemple modifiable':'Editable training example';
 for(const entry of types[type].fields)if(entry.endsWith('*')||['element','subject','material','vendor'].includes(entry))model[entry.replace('*','')]=sample;
 if(types[type].word)Object.assign(model,{subject:sample,body:sample});
 if(type==='MIR')model.materials=[{material:sample,itemQuantity:'10'},{material:sample,itemQuantity:'25'}];
 if(type==='SD')model.drawings=[{drawingNo:'SD-DEMO-001',drawingTitle:sample,rev:'00'}];
 drafts[type]=model;renderForm();preview();
});
get('save').addEventListener('click',()=>{
 try{localStorage.setItem(saveKey,JSON.stringify({project,logos}));notice(tr('saved'));}catch{notice(tr('error'));}
});
get('load').addEventListener('click',()=>{
 try{
  const item=JSON.parse(localStorage.getItem(saveKey)||'null');
  if(!item){notice(tr('none'));return;}
  project=Object.fromEntries(projectKeys.filter(k=>typeof item.project?.[k]==='string').map(k=>[k,item.project[k]]));
  logos=Object.fromEntries(logoKeys.filter(k=>item.logos?.[k]?.src?.startsWith('data:image/png;base64,')).map(k=>[k,item.logos[k]]));
  renderForm();notice(tr('loaded'));
 }catch{notice(tr('error'));}
});
get('erase').addEventListener('click',()=>{
 try{localStorage.removeItem(saveKey);notice(tr('erased'));}catch{notice(tr('error'));}
});
locale.picker(get('site-language'),next=>{site=next;if(!languageChosen)language=site;previewGeneration++;render();});
render();

