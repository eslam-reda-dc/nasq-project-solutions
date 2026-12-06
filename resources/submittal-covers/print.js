const WIDTH=1050, HEIGHT=1485, M=37, INNER=WIDTH-2*M;
const colors={input:['#fff','#153547'],label:['#eaf2f6','#173746'],bar:['#086961','#fff'],title:['#153547','#fff'],center:['#fff','#153547'],choice:['#fff','#153547'],letterPlain:['#fff','#153547'],letterBrand:['#fff','#086961'],letterSubject:['#fff','#153547']};
const scaleR=1.45;
function textRuns(ctx,value,max){
 const rows=[];
 for(const paragraph of value.split('\n')){
  let line='';
  for(const token of paragraph.trim().split(/\s+/).filter(Boolean)){
   const addition=line?line+' '+token:token;
   if(ctx.measureText(addition).width<=max){line=addition;continue;}
   if(line)rows.push(line);
   if(ctx.measureText(token).width<=max){line=token;continue;}
   line='';
   for(const ch of Array.from(token)){
    if(line&&ctx.measureText(line+ch).width>max){rows.push(line);line='';}
    line+=ch;
   }
  }
  rows.push(line);
 }
 return rows;
}
function metrics(ctx,record){
 const cells=record.cells.map(cell=>{
  const w=INNER*cell.span/12;
  const size=['title','letterBrand'].includes(cell.tone)?29:cell.tone==='bar'?18:15;
  const font=(['title','label','bar','letterBrand','letterSubject'].includes(cell.tone)?'700 ':'400 ')+size+'px Arial, sans-serif';
  ctx.font=font;
  const lines=textRuns(ctx,cell.value,w-18);
  return {cell,w,size,font,lines,imgHeight:cell.logo?(cell.tone==='letterPlain'?66:39):0};
 });
 const height=Math.max(record.height,...cells.map(c=>c.lines.length*(c.size+4)+c.imgHeight+9));
 return {cells,height};
}
function imagePromise(logo){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>resolve(img);
  img.onerror=reject;
  img.src=logo.src;
 });
}
function rtlText(value,fallback){
 const first=value.match(/[A-Za-zÀ-ÿ\u0600-\u06ff]/u)?.[0];
 return first?/[\u0600-\u06ff]/u.test(first):fallback;
}
function drawing(ctx,row,y,rtl,imgs){
 let offset=0;
 for(const {cell,w,size,font,lines,imgHeight} of row.cells){
  const x=rtl?M+INNER-offset-w:M+offset;
  const [bg,ink]=colors[cell.tone];
  ctx.fillStyle=bg;ctx.fillRect(x,y,w,row.height);
  if(!cell.tone.startsWith('letter')){ctx.strokeStyle='#a6bbc5';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w,row.height);}
  if(row.cells.some(c=>c.cell.tone==='letterBrand')){ctx.fillStyle='#08766E';ctx.fillRect(x,y+row.height-2,w,2);}
  let imageH=0;
  if(cell.logo){
   const img=imgs.get(cell.logo.src), factor=Math.min((w-18)/img.width,imgHeight/img.height);
   const iw=img.width*factor,ih=img.height*factor;
   ctx.drawImage(img,x+(w-iw)/2,y+5,iw,ih);imageH=imgHeight;
  }
  ctx.font=font;ctx.fillStyle=ink;ctx.textBaseline='middle';
  lines.forEach((line,i)=>{
   const right=rtlText(line,rtl),center=['title','center','choice'].includes(cell.tone);
   ctx.direction=right?'rtl':'ltr';ctx.textAlign=center?'center':right?'right':'left';
   ctx.fillText(line,center?x+w/2:right?x+w-9:x+9,y+imageH+(row.height-imageH-lines.length*(size+4))/2+(i+.5)*(size+4));
  });
  offset+=w;
 }
}
function splitTall(record, max){
 if(record.height<=max)return [record];
 const per=Math.max(1,Math.floor((max-14)/34)),parts=Math.ceil(Math.max(...record.cells.map(c=>c.lines.length))/per);
 return Array.from({length:parts},(_,j)=>{
  const cells=record.cells.map(c=>({...c,lines:c.lines.slice(j*per,(j+1)*per)}));
  return {cells,height:Math.min(max, Math.max(...cells.map(c=>c.lines.length*(c.size+4)+(j===0?c.imgHeight:0)+10)))};
 });
}
export async function renderPages(model){
 const logos=new Map();
 for(const {cells} of model.header)for(const {logo} of cells)if(logo&&!logos.has(logo.src))logos.set(logo.src,await imagePromise(logo));
 const calc=document.createElement('canvas').getContext('2d');
 const calcAll=seq=>seq.map(r=>metrics(calc,r));
 const header=calcAll(model.header),footer=calcAll(model.footer);
 const sum=seq=>seq.reduce((a,r)=>a+r.height,0);
 const avail=HEIGHT-2*M,normalBody=calcAll(model.body);
 const total=sum(header)+sum(normalBody)+sum(footer);
 let groups=[],factor=1;
 if(total<=avail/0.82){
  factor=Math.min(1,avail/total);
  groups=[normalBody];
 }else{
  const limit=avail-sum(header)-sum(footer);
  let page=[],used=0;
  for(const whole of normalBody){
   for(const record of splitTall(whole,limit)){
    if(used+record.height>limit&&page.length){groups.push(page);page=[];used=0;}
    page.push(record);used+=record.height;
   }
  }
  if(page.length)groups.push(page);
 }
 return groups.map(group=>{
  const canvas=document.createElement('canvas');
  canvas.width=WIDTH*scaleR;canvas.height=Math.round(HEIGHT*scaleR);
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.scale(scaleR,scaleR);
  if(factor<1){ctx.translate(WIDTH*(1-factor)/2,M*(1-factor));ctx.scale(factor,factor);}
  let y=M;
  for(const line of [...header,...group]){drawing(ctx,line,y,model.rtl,logos);y+=line.height;}
  y=Math.max(y,(HEIGHT-M)/factor-(M*(1-factor))/factor-sum(footer));
  for(const line of footer){drawing(ctx,line,y,model.rtl,logos);y+=line.height;}
  return canvas;
 });
}
const enc=new TextEncoder();
export function pdfFromJpegs(images){
 let size=0;const chunks=[],offsets=[0];
 const out=(value)=>{const data=typeof value==='string'?enc.encode(value):value;chunks.push(data);size+=data.length;};
 const add=(id,parts)=>{offsets[id]=size;out(id+' 0 obj\n');parts.forEach(out);out('\nendobj\n');};
 out('%PDF-1.4\n%NASQ\n');
 add(1,['<< /Type /Catalog /Pages 2 0 R >>']);
 add(2,[`<< /Type /Pages /Count ${images.length} /Kids [${images.map((_,i)=>3+i*3+' 0 R').join(' ')}] >>`]);
 images.forEach(({jpeg,width,height},i)=>{
  const page=3+i*3,img=page+1,stream=page+2,payload='q\n595.28 0 0 841.89 0 0 cm\n/P Do\nQ\n';
  add(page,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /P ${img} 0 R >> >> /Contents ${stream} 0 R >>`]);
  add(img,[`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,jpeg,'\nendstream']);
  add(stream,[`<< /Length ${payload.length} >>\nstream\n`,payload,'endstream']);
 });
 const xref=size;
 out('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 offsets.slice(1).forEach(o=>out(String(o).padStart(10,'0')+' 00000 n \n'));
 out('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}
export async function createPdf(model){
 const pages=await renderPages(model);
 return pdfFromJpegs(pages.map(canvas=>({
  width:canvas.width,height:canvas.height,
  jpeg:Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.93).split(',')[1]),c=>c.charCodeAt(0))
 })));
}

