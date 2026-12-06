const enc=new TextEncoder();
const b=value=>typeof value==='string'?enc.encode(value):value;
function concat(parts){
  const result=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));
  let offset=0;for(const part of parts){result.set(part,offset);offset+=part.length;}
  return result;
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{
  for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;
  return i>>>0;
});
function crc(bytes){
 let value=0xffffffff;for(const byte of bytes)value=crcTable[(value^byte)&255]^(value>>>8);
 return (value^0xffffffff)>>>0;
}
function record(size,fields){
 const bytes=new Uint8Array(size),view=new DataView(bytes.buffer);
 for(const [offset,value,width] of fields)width===4?view.setUint32(offset,value,true):view.setUint16(offset,value,true);
 return bytes;
}
export function zip(entries){
 const files=[],central=[];let offset=0,length=0;
 for(const [path,content] of Object.entries(entries)){
  const name=b(path),bytes=b(content),sum=crc(bytes);
  const local=record(30,[[0,0x04034b50,4],[4,20],[6,2048],[12,33],[14,sum,4],[18,bytes.length,4],[22,bytes.length,4],[26,name.length]]);
  const index=record(46,[[0,0x02014b50,4],[4,20],[6,20],[8,2048],[14,33],[16,sum,4],[20,bytes.length,4],[24,bytes.length,4],[28,name.length],[42,offset,4]]);
  files.push(local,name,bytes);central.push(index,name);offset+=local.length+name.length+bytes.length;length+=index.length+name.length;
 }
 return concat([...files,...central,record(22,[[0,0x06054b50,4],[8,central.length/2],[10,central.length/2],[12,length,4],[16,offset,4]])]);
}
const declaration='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const provider='http://schemas.openxmlformats.org';
const office=provider+'/officeDocument/2006/relationships';
const sheetNS=provider+'/spreadsheetml/2006/main';
const wordNS=provider+'/wordprocessingml/2006/main';
const typesNS=provider+'/package/2006/content-types';
const relsNS=provider+'/package/2006/relationships';
function esc(s){return String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));}
const relationships=(links)=>declaration+`<Relationships xmlns="${relsNS}">`+links.map(([id,kind,target])=>`<Relationship Id="${id}" Type="${office}/${kind}" Target="${target}"/>`).join('')+'</Relationships>';
const root=(target)=>relationships([['rId1','officeDocument',target]]);
function manifest(entries){
 return declaration+`<Types xmlns="${typesNS}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>`+entries.map(([path,type])=>`<Override PartName="/${path}" ContentType="${type}"/>`).join('')+'</Types>';
}
function col(num){let s='';for(num++;num;num=Math.floor((num-1)/26))s=String.fromCharCode(65+(num-1)%26)+s;return s;}
const tone={input:0,label:1,bar:2,title:3,center:4,choice:5,head:2};
const paper='paperSize="9" orientation="portrait"';
const sheetOptions='<printOptions horizontalCentered="1"/><pageMargins left="0.28" right="0.28" top="0.28" bottom="0.28" header="0.08" footer="0.08"/>';
function xCell(address,value,format=0){
 if(value?.formula)return `<c r="${address}" s="${format}"><f>${esc(value.formula)}</f><v>${Number(value.cache??0)}</v></c>`;
 if(typeof value==='number')return `<c r="${address}" s="${format}"><v>${value}</v></c>`;
 return `<c r="${address}" s="${format}" t="inlineStr"><is><t xml:space="preserve">${esc(value)}</t></is></c>`;
}
function sheetView(rtl,children=''){return `<sheetViews><sheetView workbookViewId="0" showGridLines="0"${rtl?' rightToLeft="1"':''}>${children}</sheetView></sheetViews>`;}
const xFormats=declaration+`<styleSheet xmlns="${sheetNS}">
 <fonts count="4"><font><sz val="10"/><name val="Arial"/><color rgb="FF183745"/></font><font><b/><sz val="9"/><name val="Arial"/><color rgb="FF173746"/></font><font><b/><sz val="10"/><name val="Arial"/><color rgb="FFFFFFFF"/></font><font><b/><sz val="15"/><name val="Arial"/><color rgb="FFFFFFFF"/></font></fonts>
 <fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF2F6"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF086961"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF153547"/><bgColor indexed="64"/></patternFill></fill></fills>
 <borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${['left','right','top','bottom'].map(k=>`<${k} style="thin"><color rgb="FFA6BBC5"/></${k}>`).join('')}<diagonal/></border></borders>
 <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
 <cellXfs count="6">${[[0,0,'general'],[1,2,'general'],[2,3,'left'],[3,4,'center'],[0,0,'center'],[0,0,'general']].map(([f,fill,align])=>`<xf numFmtId="0" fontId="${f}" fillId="${fill}" borderId="1" xfId="0" applyAlignment="1" applyFill="1" applyBorder="1" applyFont="1"><alignment vertical="center" horizontal="${align}" wrapText="1"/></xf>`).join('')}</cellXfs>
 <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
function excel(sheets,more={},overrides=[]){
 const entries={...more}, links=[['rIdStyles','styles','styles.xml']];
 const records=sheets.map(({name,source,print},i)=>{
  const j=i+1,path=`xl/worksheets/sheet${j}.xml`;
  entries[path]=source;
  links.push(['rId'+j,'worksheet',`worksheets/sheet${j}.xml`]);
  overrides.push([path,'application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml']);
  return `<sheet name="${esc(name)}" sheetId="${j}" r:id="rId${j}"/>`;
 });
 const prints=sheets.flatMap((s,i)=>s.print?[`<definedName name="_xlnm.Print_Area" localSheetId="${i}">'${esc(s.name)}'!${s.print}</definedName>`]:[]);
 entries['xl/workbook.xml']=declaration+`<workbook xmlns="${sheetNS}" xmlns:r="${office}"><bookViews><workbookView/></bookViews><sheets>${records.join('')}</sheets>${prints.length?'<definedNames>'+prints.join('')+'</definedNames>':''}<calcPr fullCalcOnLoad="1"/></workbook>`;
 entries['xl/_rels/workbook.xml.rels']=relationships(links);
 entries['xl/styles.xml']=xFormats;
 entries['_rels/.rels']=root('xl/workbook.xml');
 entries['[Content_Types].xml']=manifest([...overrides,['xl/workbook.xml','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml'],['xl/styles.xml','application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml']]);
 return zip(entries);
}

export function pourRegister(language,t){
 const keys=['serial','ref','rev','building','area','element','planned','actual','grade','volume','drawing','checks','rebar','formwork','embedded','status','responseDate','remarks','sendLink','replyLink'];
 const name='CPC',summary='Dashboard',end=304, last=col(keys.length-1),rtl=language.startsWith('ar');
 const options=['clear','hold','notClear','pending'];
 const header=xCell('A1',t('register'),3);
 const headings=keys.map((k,i)=>xCell(col(i)+'4',t(k),2)).join('');
 const body=Array.from({length:end-4},(_,i)=>{
  const r=i+5;
  return `<row r="${r}" ht="22" customHeight="1">${xCell('A'+r,{formula:`IF(B${r}="","",COUNTA(B$5:B${r}))`})}${keys.slice(1).map((_,j)=>xCell(col(j+1)+r,'')).join('')}</row>`;
 }).join('');
 const width=keys.map((k,i)=>`<col min="${i+1}" max="${i+1}" width="${k==='serial'?8:k.endsWith('Link')||k==='remarks'||k==='checks'?31:23}" customWidth="1"/>`).join('');
 const statusValues=options.map(t);
 const source=declaration+`<worksheet xmlns="${sheetNS}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>${sheetView(rtl,'<pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/>')}<cols>${width}</cols><sheetData><row r="1" ht="31" customHeight="1">${header}</row><row r="4" ht="32" customHeight="1">${headings}</row>${body}</sheetData><autoFilter ref="A4:${last}${end}"/><mergeCells count="1"><mergeCell ref="A1:${last}1"/></mergeCells><dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="P5:P1048576"><formula1>&quot;${esc(statusValues.join(','))}&quot;</formula1></dataValidation></dataValidations>${sheetOptions}<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
 const counts=[t('total'),...statusValues];
 const sumRows=counts.map((label,j)=>{
   const r=j+3,f=j===0?'COUNTIF(CPC!B5:B1048576,"?*")+COUNT(CPC!B5:B1048576)':j===4?`COUNTIFS(CPC!B5:B1048576,"<>",CPC!P5:P1048576,A${r})+COUNTIFS(CPC!B5:B1048576,"<>",CPC!P5:P1048576,"")`:`COUNTIFS(CPC!B5:B1048576,"<>",CPC!P5:P1048576,A${r})`;
   return `<row r="${r}" ht="26" customHeight="1">${xCell('A'+r,label,1)}${xCell('B'+r,{formula:f})}</row>`;
 }).join('');
 const overview=declaration+`<worksheet xmlns="${sheetNS}">${sheetView(rtl)}<cols><col min="1" max="1" width="54" customWidth="1"/><col min="2" max="2" width="15" customWidth="1"/></cols><sheetData><row r="1" ht="29" customHeight="1">${xCell('A1',t('dashboard'),3)}</row>${sumRows}</sheetData><mergeCells count="1"><mergeCell ref="A1:B1"/></mergeCells></worksheet>`;
 return excel([{name,source},{name:summary,source:overview}]);
}

function imageFromLogo(logo){return typeof logo==='string'?{src:logo,width:160,height:80}:logo;}
function logoBytes(logo){
 const {src}=imageFromLogo(logo);
 return Uint8Array.from(atob(src.split(',')[1]),ch=>ch.charCodeAt(0));
}
function region(logo,width,height){
 const info=imageFromLogo(logo);
 const factor=Math.min(width/info.width,height/info.height);
 return [Math.round(info.width*factor),Math.round(info.height*factor)];
}
const dw=provider+'/drawingml/2006/';
export function workbook(model){
 const merges=[],logos=[],validations=[],extra={},over=[];
 const physical=record=>model.rtl?record.cells.slice().reverse():record.cells;
 const rows=model.rows.map((rec,i)=>{
   const r=i+1;let n=0;
   const out=physical(rec).map(cell=>{
    const start=col(n)+r,end=col(n+cell.span-1)+r;
    if(cell.span>1)merges.push(`<mergeCell ref="${start}:${end}"/>`);
    if(cell.logo)logos.push({n,r,logo:cell.logo,span:cell.span});
    if(/^[☐☑] /.test(cell.value)){
      const label=cell.value.slice(2);
      if(label.length<118&&!/[,"\r\n]/.test(label))validations.push(`<dataValidation type="list" allowBlank="1" sqref="${start}"><formula1>&quot;☐ ${esc(label)},☑ ${esc(label)}&quot;</formula1></dataValidation>`);
    }
    n+=cell.span;
    return xCell(start,cell.value,tone[cell.tone]);
   });
   return `<row r="${r}" ht="${Math.round(Math.max(17,rec.height*.70))}" customHeight="1">${out.join('')}</row>`;
 }).join('');
 if(logos.length){
  const links=[];
  const pictures=logos.map(({n,r,logo,span},i)=>{
   const j=i+1,id='rId'+j;
   const file='logo'+j+'.png';extra['xl/media/'+file]=logoBytes(logo);
   links.push([id,'image','../media/'+file]);
   const [w,h]=region(logo,Math.min(155,span*46),31);
   return `<xdr:oneCellAnchor><xdr:from><xdr:col>${n}</xdr:col><xdr:colOff>152400</xdr:colOff><xdr:row>${r-1}</xdr:row><xdr:rowOff>76200</xdr:rowOff></xdr:from><xdr:ext cx="${w*9525}" cy="${h*9525}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${j}" name="Logo ${j}"/><xdr:cNvPicPr/></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`;
  });
  extra['xl/worksheets/_rels/sheet1.xml.rels']=relationships([['rId1','drawing','../drawings/drawing1.xml']]);
  extra['xl/drawings/_rels/drawing1.xml.rels']=relationships(links);
  extra['xl/drawings/drawing1.xml']=declaration+`<xdr:wsDr xmlns:xdr="${dw}spreadsheetDrawing" xmlns:a="${dw}main" xmlns:r="${office}">${pictures.join('')}</xdr:wsDr>`;
  over.push(['xl/drawings/drawing1.xml','application/vnd.openxmlformats-officedocument.drawing+xml']);
 }
 const source=declaration+`<worksheet xmlns="${sheetNS}" xmlns:r="${office}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>${sheetView(model.rtl)}<cols><col min="1" max="12" width="9.5" customWidth="1"/></cols><sheetData>${rows}</sheetData><mergeCells count="${merges.length}">${merges.join('')}</mergeCells>${validations.length?'<dataValidations count="'+validations.length+'">'+validations.join('')+'</dataValidations>':''}${sheetOptions}<pageSetup ${paper} fitToWidth="1" fitToHeight="${model.rows.length>55?0:1}"/>${logos.length?'<drawing r:id="rId1"/>':''}</worksheet>`;
 return excel([{name:'Cover',source,print:`$A$1:$L$${model.rows.length}`}],extra,over);
}
const wDraw=`xmlns:wp="${dw}wordprocessingDrawing" xmlns:a="${dw}main" xmlns:pic="${dw}picture"`;
function wParagraph(text,rtl,color='183745',bold=false,size=18){
 const rtlText=/[\u0600-\u06ff]/.test(text),align=rtl?'right':'left';
 return `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="210" w:lineRule="auto"/><w:jc w:val="${align}"/>${rtl?'<w:bidi/>':''}</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/>${bold?'<w:b/><w:bCs/>':''}${rtlText?'<w:rtl/>':''}</w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`;
}
function wLogo(id,index,logo){
 const [w,h]=region(logo,141,40),cx=w*9525,cy=h*9525;
 return `<w:p><w:r><w:drawing><wp:inline><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${index}" name="Logo ${index}"/><a:graphic><a:graphicData uri="${dw}picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${index}" name="Logo ${index}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}
function wTable(rows,rtl,addImage){
 const borders=['top','left','bottom','right','insideH','insideV'].map(k=>`<w:${k} w:val="single" w:sz="5" w:color="A6BBC5"/>`).join('');
 return '<w:tbl><w:tblPr><w:tblW w:w="10600" w:type="dxa"/>'+(rtl?'<w:bidiVisual/>':'')+'<w:tblBorders>'+borders+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="45" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="45" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+('<w:gridCol w:w="883"/>').repeat(12)+'</w:tblGrid>'+rows.map(({cells,height})=>`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${Math.round(height*9)}" w:hRule="atLeast"/></w:trPr>`+cells.map(cell=>{
  const bg={bar:'086961',title:'153547',label:'EAF2F6'}[cell.tone];
  const ink=cell.tone==='bar'||cell.tone==='title'?'FFFFFF':'183745';
  return `<w:tc><w:tcPr><w:tcW w:w="${cell.span*883}" w:type="dxa"/><w:gridSpan w:val="${cell.span}"/>${bg?`<w:shd w:fill="${bg}"/>`:''}<w:vAlign w:val="center"/></w:tcPr>`+(cell.logo?addImage(cell.logo):'')+cell.value.split('\n').map(line=>wParagraph(line,rtl,ink,!!bg,cell.tone==='title'?27:17)).join('')+'</w:tc>';
 }).join('')+'</w:tr>').join('')+'</w:tbl>';
}
export function word(model){
 const entries={},links=[];
 const addImage=logo=>{
   const n=links.length+1,id='rId'+n,file='logo'+n+'.png';
   entries['word/media/'+file]=logoBytes(logo);
   links.push([id,'image','media/'+file]);return wLogo(id,n,logo);
 };
 const w=`xmlns:w="${wordNS}" xmlns:r="${office}" ${wDraw}`;
 const header=wTable(model.header,model.rtl,addImage);
 entries['word/header1.xml']=declaration+`<w:hdr ${w}>${header}<w:p/></w:hdr>`;
 entries['word/footer1.xml']=declaration+`<w:ftr ${w}>${wTable(model.footer,model.rtl,addImage)}<w:p/></w:ftr>`;
 if(links.length)entries['word/_rels/header1.xml.rels']=relationships(links);
 entries['word/_rels/document.xml.rels']=relationships([['rIdHeader','header','header1.xml'],['rIdFooter','footer','footer1.xml']]);
 entries['word/document.xml']=declaration+`<w:document ${w}><w:body>${wTable(model.body,model.rtl,addImage)}<w:sectPr><w:headerReference w:type="default" r:id="rIdHeader"/><w:footerReference w:type="default" r:id="rIdFooter"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="3200" w:right="630" w:bottom="1000" w:left="630" w:header="420" w:footer="390"/>${model.rtl?'<w:bidi/>':''}</w:sectPr></w:body></w:document>`;
 entries['_rels/.rels']=root('word/document.xml');
 entries['[Content_Types].xml']=manifest([['word/document.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'],['word/header1.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml'],['word/footer1.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml']]);
 return zip(entries);
}

