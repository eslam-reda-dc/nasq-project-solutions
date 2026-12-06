import {labels,discipline,choices,codes,types,title,text,translation,specialSections,materialColumns} from './catalog.js?v=20261206-3';
const range=['A','B','C','D','E','F'];
const actions=['clear','hold','notClear'];
const item=(value,span=12,tone='input',logo)=>({value:String(value??''),span,tone,logo});
const row=(cells,height=27)=>({cells,height});
const bar=value=>row([item(value,12,'bar')],26);
export const routeKeys=(type,flags)=>[...(flags.sub?['submitSub']:[]),'submitMain','receiveConsultant','decision',...(flags.owner?['receiveOwner']:[])];
const ncrStatuses=['openNcr','followNcr','closedNcr'];

function letterModel(type,language,data,logo){
  const t=key=>text(key,language);
  const name=[data.companyAr,data.companyEn].filter(Boolean).join(' / ');
  const lhs=language.startsWith('ar');
  const nameCell=item(name||t('letterhead'),9,'letterBrand');
  const logoCell=item('',3,'letterPlain',logo);
  const header=[row([nameCell,logoCell],90)];
  const body=[];
  const entry=(label,value,span=12,tone='letterPlain')=>item(t(label)+': '+(value||''),span,tone);
  body.push(row([entry('letterRef',data.ref,7),entry('issueDate',data.issueDate,5)],35));
  for(const k of ['from','to','attention','project'])body.push(row([entry(k,data[k])],32));
  body.push(row([entry('subject',data.subject,12,'letterSubject')],42));
  body.push(row([item(data.greeting||'',12,'letterPlain')],38));
  for(const line of (data.body||'').split('\n'))body.push(row([item(line,12,'letterPlain')],35));
  if(!data.body)body.push(row([item('',12,'letterPlain')],110));
  body.push(row([item(data.closing||'',12,'letterPlain')],38));
  for(const key of ['signer','position','signature','files','cc']){
    body.push(row([entry(key,data[key])],key==='signature'?48:32));
  }
  const footer=[row(['phone','address','email'].map(k=>item(t(k)+'\n'+(data[k]||''),4,'letterPlain')),60)];
  return {type,language,rtl:lhs,word:true,header,body,footer,rows:[...header,...body,...footer]};
}

function technicalModel(type,language,data,logos){
  const t=key=>text(key,language);
  const part=(key,span)=>item(t(key),span,'label');
  const value=(key,span)=>item(key==='ncrStatus'&&data.ncrStatus?t(data.ncrStatus):data[key],span);
  const parties=type==='NCR'?['consultant','main','owner']:['main','consultant','owner'];
  const header=[
    row([item(title(type,language)+'  ['+type+']',12,'title')],46),
    row(parties.map(k=>item(t(k),4,'label'))),
    row(parties.map(k=>item('',4,'center',logos[k])),46),
    row(parties.map(k=>item(data[k],4,'center')),26)
  ];
  const body=[];
  const signatures={issueNcr:['issueNcr','receiveMain'],contractorReply:['contractorReply'],verifyNcr:['verifyNcr'],rfiRequest:[],response:['response']};
  for(const [stage,fields] of specialSections[type]){
    body.push(bar(t(stage)));
    let pending=[];
    const flush=()=>{if(pending.length){const k=pending.pop();body.push(row([part(k,3),value(k,9)],29));}};
    for(const field of fields){
      const key=field.replace(/\*$/,'');
      if(field.endsWith('*')){
        flush();body.push(row([part(key,3),value(key,9)],key==='response'?175:67));
      }else if(pending.length){
        const first=pending.pop();body.push(row([part(first,2),value(first,4),part(key,2),value(key,4)],29));
      }else pending.push(key);
    }
    flush();
    for(const k of signatures[stage])body.push(row([item(t(k),3,'label'),item(t('signature'),2,'label'),item('',3),item(t('stamp'),2,'label'),item('',2)],33));
  }
  return {type,language,rtl:language.startsWith('ar'),word:false,header,body,footer:[],rows:[...header,...body]};
}
export {ncrStatuses};
export function coverModel(type,language,flags={},data={},logos={}){
  if(types[type].word)return letterModel(type,language,data,logos.letterLogo);
  if(specialSections[type])return technicalModel(type,language,data,logos);
  const d=types[type], t=k=>text(k,language), x=v=>translation(v,language);
  const display=value=>String(value??'').replace(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/, '$1 $2');
  const columns=['owner','consultant','main',...(flags.sub?['sub']:[])];
  const header=[
    row([item(title(type,language)+'  ['+type+']',12,'title')],46),
    row(columns.map(k=>item(t(k),12/columns.length,'label')),29),
    row(columns.map(k=>item('',12/columns.length,'center',logos[k])),47),
    row(columns.map(k=>item(data[k],12/columns.length,'center')),26)
  ];
  const body=[];
  const pair=(k,v,span=6)=>[item(t(k),Math.floor(span/2),'label'),item(display(v),Math.ceil(span/2),'input')];
  const pairs=keys=>{for(let i=0;i<keys.length;i+=2){
    if(!keys[i+1])body.push(row(pair(keys[i],data[keys[i]],12)));
    else body.push(row([...pair(keys[i],data[keys[i]]),...pair(keys[i+1],data[keys[i+1]])]));
  }};
  pairs(['project','projectCode','ref','rev','date','cref',...(flags.sub?['sref','subdate']:[])]);
  body.push(bar(t('discipline')));
  for(let i=0;i<6;i+=3)body.push(row(Object.entries(discipline).slice(i,i+3).map(([k,name])=>item((data['d_'+k]?'☑ ':'☐ ')+x(name),4,'choice')),26));
  body.push(bar(t('details')));
  let short=[];
  d.fields.forEach(f=>{
    if(f.endsWith('*')){
      pairs(short);short=[];
      const k=f.slice(0,-1);
      body.push(row([item(t(k),3,'label'),item(data[k],9)],64));
    }else short.push(f);
  });
  pairs(short);
  if(type==='SD'){
    body.push(bar(t('schedules')));
    const fields=['serial','drawingNo','drawingTitle','rev','reference','approvalCode'],width=[1,2,3,1,2,3];
    body.push(row(fields.map((k,i)=>item(t(k),width[i],'label')),43));
    const drawings=data.drawings?.length?data.drawings:[{},{},{}];
    drawings.forEach((entry,i)=>body.push(row(fields.map((k,j)=>item(j===0?i+1:entry[k],width[j],j===0?'center':'input')),28)));
  }
  if(type==='MIR'){
    body.push(bar(t('materials')));
    const fields=['serial',...materialColumns],width=[1,3,2,1,1,2,2];
    body.push(row(fields.map((k,i)=>item(t(k),width[i],'label')),52));
    const materials=data.materials?.length?data.materials:[{},{},{},{}];
    materials.forEach((entry,i)=>body.push(row(fields.map((k,j)=>item(j===0?i+1:entry[k],width[j],j===0?'center':'input')),32)));
  }
  const markRows=(marks,slug)=>marks.split(';').filter(Boolean).forEach((line,i)=>{
    const values=line.split(' ');
    body.push(row(values.map((k,j)=>item((data[slug+'_'+i+'_'+k]?'☑ ':'☐ ')+x(choices[k]),
      Math.floor(12/values.length)+(j<12%values.length?1:0),'choice')),29));
  });
  markRows(d.marks[0],'opts');
  body.push(bar(t('attachments')));
  markRows(d.marks[1],'files');
  body.push(row([item(t('files'),4,'label'),item(data.files,8)],28));
  if(type==='CPC'){
    body.push(bar(t('checks')));
    ['rebar','formwork','embedded'].forEach(k=>body.push(row([item((data[k+'_ok']?'☑ ':'☐ ')+t(k),4,'label'),item(data[k],8)],26)));
    body.push(bar(t('signoff')));
    body.push(row([item(t('discipline'),3,'label'),item(t('person'),3,'label'),item(t('result'),2,'label'),item(t('dates'),2,'label'),item(t('signature'),2,'label')],36));
    ['ST','AR','SV','EL','ME'].forEach(k=>body.push(row([
      item(x(discipline[k]),3,'label'),item(data['name_'+k],3),item(data['outcome_'+k]?t(data['outcome_'+k]):'',2),item(display(data['when_'+k]),2),item('',2)
    ],28)));
    body.push(bar(t('decision')));
    body.push(row(actions.map(k=>item((data.decision===k?'☑ ':'☐ ')+t(k),4,'choice')),37));
  }else if(!d.word){
    body.push(bar(t('codebook')));
    for(let i=0;i<3;i++)body.push(row([range[i],range[i+3]].map(k=>{
      const label=data['code_'+k]?.trim()||x(codes[k]);
      const pre=type==='SD'?'':(data.decision===k?'☑ ':'☐ ');
      return item(pre+k+' — '+label,6,'choice');
    }),28));
  }
  if(!d.word)body.push(row([item(t('remarks'),3,'label'),item(data.remarks,9)],73));
  body.push(bar(t('routing')));
  body.push(row([item(t('stage'),4,'label'),item(t('person'),2,'label'),item(t('dates'),2,'label'),item(t('signature'),2,'label'),item(t('stamp'),2,'label')],33));
  for(const k of routeKeys(type,flags))body.push(row([
    item(t(k),4,'label'),item(data['person_'+k],2),item(display(data['date_'+k]),2),item('',2),item('',2)
  ],45));
  const footer=[];
  return {type,language,rtl:language.startsWith('ar'),word:d.word,header,body,footer,rows:[...header,...body,...footer]};
}
const arabic={ا:'A',أ:'A',إ:'E',آ:'A',ب:'B',ت:'T',ث:'TH',ج:'J',ح:'H',خ:'KH',د:'D',ذ:'DH',ر:'R',ز:'Z',س:'S',ش:'SH',ص:'S',ض:'D',ط:'T',ظ:'Z',ع:'A',غ:'GH',ف:'F',ق:'Q',ك:'K',ل:'L',م:'M',ن:'N',ه:'H',و:'W',ي:'Y',ى:'A',ة:'H',ؤ:'W',ئ:'Y'};
export function abbreviate(value){
  const parts=String(value||'').normalize('NFKD').replace(/\p{M}/gu,'').trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const flat=parts.map(p=>Array.from(p).map(c=>arabic[c]??c).join('').toUpperCase().replace(/[^A-Z0-9]/g,'')).filter(Boolean);
  return (flat.length>1?flat.map(w=>w[0]).join(''):flat[0]??'').slice(0,8);
}
export const clean=value=>String(value||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);
export function makeCode({project,owner,issuer,discipline,type,zone,serial,rev}){
  if(!types[type]||!clean(project)||!clean(issuer)||!/^\d{1,5}$/.test(serial)||+serial<1||(!types[type].word&&!/^\d{1,2}$/.test(rev)))return '';
  return [clean(project),clean(owner),clean(issuer),clean(zone),clean(discipline),type,String(serial).padStart(5,'0'),types[type].word?'':String(rev).padStart(2,'0')].filter(Boolean).join('-');
}

