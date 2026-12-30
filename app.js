const $=id=>document.getElementById(id);
const MONTHS='January February March April May June July August September October November December'.split(' ');
const E=['Food','Petrol/Travel','House','Gifts','Wants','Needs','Random','Health'],T=['Income','Recurring Deposit','Tithe','Generosity'];
const exp=l=>l==='Home'?[...E,'Insurance Premium']:E,inc=l=>l==='Home'?[...T,'Stock','Crypto']:[...T,'Sent to India'],CUR={Home:'₹',Abroad:'QAR'};
let loc='Home',timer,cat='Food',rows=[],totals=null,buf=null,name='',ready=null,armed=false;
try{rows=JSON.parse(localStorage.getItem('pending'))||[];totals=JSON.parse(localStorage.getItem('totals'))}catch(e){}
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){$('m').textContent='This phone can’t save data in the app.'}}
function el(tag,text){const x=document.createElement(tag);x.textContent=text;return x}
function group(id,list,sel,on){$(id).replaceChildren(...list.map(v=>{const b=el('button','');
    if(id!=='loc'){b.append(icon(v))}
    b.append(v==='Insurance Premium'?'Insurance':v);b.type='button';b.setAttribute('aria-pressed',v===sel);b.onclick=()=>{on(v);draw()};return b}))}
const ICONS={Food:'M6 3v7a2 2 0 0 0 4 0V3M8 3v18M17 3c-2 1-3 4-3 8h3v10',
'Petrol/Travel':'M5 21V4h9v17M3 21h13M5 10h9M14 8l4 3v7a2 2 0 0 0 3 0V9l-3-3',
House:'M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6',
Gifts:'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C7 7 7 2 9 3s3 4 3 4 1-3 3-4 2 4-3 4',
Wants:'M12 3l2.5 5.8 6.5.6-5 4.3 1.5 6.3-5.500-3.400-5.500 3.400L8 13.700 3 9.400l6.500-.600z',
Needs:'M3 4h3l2 11h10l3-8H7M9 20h.1M17 20h.1',
Random:'M4 4h16v16H4zM8 8h.1M16 16h.1M12 12h.1M16 8h.1M8 16h.1',
Health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
'Insurance Premium':'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4',
Income:'M3 6h18v13H3zM3 10h18M16 15h2',
'Recurring Deposit':'M3 9l9-5 9 5zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18',
Tithe:'M12 21C3 15 3 9 5 7s5-2 7 1c2-3 5-3 7-1s2 8-7 14z',
Generosity:'M3 17l4-3h6a2 2 0 0 1 0 4H9M13 18l7-3c2 0 1 2 0 3l-7 3-10-2M15 4a3 3 0 1 0 .1 0',
Stock:'M3 17l6-6 4 4 8-8M15 7h6v6',
Crypto:'M12 3a9 9 0 1 0 .1 0M9 8h4a2 2 0 0 1 0 4H9h5a2 2 0 0 1 0 4H9M10 7v10',
'Sent to India':'M21 3L3 11l7 3 3 7zM10 14L21 3'};
function icon(v){const n='http://www.w3.org/2000/svg',s=document.createElementNS(n,'svg'),p=document.createElementNS(n,'path');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',ICONS[v]);s.append(p);return s}
function reset(){ready=null;$('put').textContent='Add to my budget file'}
function draw(){
  group('loc',['Home','Abroad'],loc,v=>loc=v);
  group('cat',exp(loc),null,add);
  group('icat',inc(loc),null,add);
  const c=CUR[loc],month=MONTHS[$('d').selectedIndex],fmt=n=>c+' '+n.toLocaleString('en-IN',{maximumFractionDigits:2});
  $('cur').textContent=c;
  const saved=totals&&totals[loc][$('d').selectedIndex],t={...saved};
  const waiting=rows.filter(r=>r[0]===loc&&r[1]===month&&exp(loc).includes(r[2]));
  waiting.forEach(r=>t[r[2]]=(t[r[2]]||0)+ +r[3]);
  const used=t?exp(loc).filter(k=>t[k]):[],sum=used.reduce((s,k)=>s+t[k],0);
  $('sum').replaceChildren(el('small',month+(saved?' spending':waiting.length?' · new entries only':' spending · load your file')),el('strong',saved||waiting.length?fmt(sum):'—'));
  $('br').replaceChildren(...used.map(k=>{const d=el('div','');d.className='row';d.append(el('span',k),el('span',fmt(t[k])));return d}));
  $('fa').textContent=buf||totals?'Change':'Choose';
  $('fs').textContent=buf?'Budget file loaded':totals?'Saved totals shown':'Budget file';
  $('t').textContent=rows.length?rows.length+' waiting':'';
  $('put').hidden=!(buf&&rows.length);
  $('r').replaceChildren(...rows.map((r,i)=>{const d=el('div',''),b=el('button','×');d.className='row';b.setAttribute('aria-label','Delete entry');
    b.onclick=()=>{rows.splice(i,1);store('pending',rows);reset();draw()};
    d.append(el('span',[r[0],r[1],r[2],CUR[r[0]]+' '+r[3],r[4]].filter(Boolean).join(' · ')),b);return d}));
}
function calc(s){const t=s.match(/\d+(\.\d+)?|[-+*\/()]/g)||[];let i=0;
  const atom=()=>{const x=t[i++];if(x==='-')return -atom();if(x==='+')return atom();if(x==='('){const v=sum();i++;return v}return +x};
  const term=()=>{let v=atom();while(t[i]==='*'||t[i]==='/')v=t[i++]==='*'?v*atom():v/atom();return v};
  const sum=()=>{let v=term();while(t[i]==='+'||t[i]==='-')v=t[i++]==='+'?v+term():v-term();return v};
  return sum()}
async function read(b){
  const z=await JSZip.loadAsync(b),wb=await xml(z,'xl/workbook.xml'),rels=await xml(z,'xl/_rels/workbook.xml.rels');
  const ss=z.file('xl/sharedStrings.xml')?all(await xml(z,'xl/sharedStrings.xml'),'si').map(s=>all(s,'t').map(t=>t.textContent).join('')):[];
  const load=async s=>{let p=[...rels.getElementsByTagName('Relationship')].find(r=>r.getAttribute('Id')===s.getAttribute('r:id')).getAttribute('Target');
    const d=await xml(z,p.startsWith('/')?p.slice(1):'xl/'+p),m={};
    for(const c of all(d,'c')){const v=all(c,'v')[0],t=c.getAttribute('t'),f=all(c,'f')[0];
      m[c.getAttribute('r')]={f:f?f.textContent:'',v:t==='s'?ss[+v.textContent]:t==='inlineStr'?c.textContent:v?v.textContent:''}}
    return m};
  const sheets=all(wb,'sheet'),entry=sheets.find(s=>s.getAttribute('name')==='Add Entry');
  if(!entry)throw Error('This file has no Add Entry tab');
  const main=await load(sheets[0]),log=await load(entry),added={};
  for(const ref in log){const m=ref.match(/^D(\d+)$/);if(!m||m[1]==='1')continue;
    const k=['A','B','C'].map(x=>log[x+m[1]]?.v).join('|');added[k]=(added[k]||0)+(+log[ref].v||0)}
  const out={Home:MONTHS.map(()=>({})),Abroad:MONTHS.map(()=>({}))};let block=0;
  const nums=Object.keys(main).filter(k=>/^A\d+$/.test(k)).map(k=>+k.slice(1)).sort((a,b)=>a-b);
  for(const n of nums){const k=main['A'+n].v;if(k==='Income')block++;
    const l=block===1?'Home':'Abroad';if(!block||!exp(l).includes(k))continue;
    MONTHS.forEach((mo,i)=>{const c=main['BCDEFGHIJKLM'[i]+n];let v=0;
      if(c){const base=c.f.split('+SUMIFS')[0];
        v=c.f.includes('+SUMIFS')&&/^[\d.+\-*\/() ]+$/.test(base)?calc(base)+(added[l+'|'+mo+'|'+k]||0):+c.v||0}
      out[l][i][k]=v})}
  return out}
const NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const xml=async(z,p)=>new DOMParser().parseFromString(await z.file(p).async('string'),'application/xml');
const all=(n,t)=>[...n.getElementsByTagNameNS(NS,t)];
function cell(doc,ref,val,num){
  const c=doc.createElementNS(NS,'c');c.setAttribute('r',ref);
  if(num){const v=doc.createElementNS(NS,'v');v.textContent=val;c.append(v)}
  else{c.setAttribute('t','inlineStr');const is=doc.createElementNS(NS,'is'),t=doc.createElementNS(NS,'t');t.textContent=val;is.append(t);c.append(is)}
  return c}
async function fill(buf,entries){
  const z=await JSZip.loadAsync(buf);
  const wb=await xml(z,'xl/workbook.xml'),rels=await xml(z,'xl/_rels/workbook.xml.rels');
  const sheet=all(wb,'sheet').find(s=>s.getAttribute('name')==='Add Entry');
  if(!sheet)throw Error('This file has no Add Entry tab. Choose Budget_expense_entry.xlsx.');
  const id=sheet.getAttribute('r:id');
  let path=[...rels.getElementsByTagName('Relationship')].find(r=>r.getAttribute('Id')===id).getAttribute('Target');
  path=path.startsWith('/')?path.slice(1):'xl/'+path;
  const doc=await xml(z,path),data=all(doc,'sheetData')[0];
  let last=1;
  for(const c of all(data,'c')){const m=c.getAttribute('r').match(/^[A-D](\d+)$/);if(m&&c.textContent!=='')last=Math.max(last,+m[1])}
  entries.forEach((e,i)=>{
    const n=last+1+i;
    let row=all(data,'row').find(r=>+r.getAttribute('r')===n);
    if(!row){row=doc.createElementNS(NS,'row');row.setAttribute('r',n);data.insertBefore(row,all(data,'row').find(r=>+r.getAttribute('r')>n)||null)}
    row.removeAttribute('spans');
    all(row,'c').filter(c=>/^[A-E]\d/.test(c.getAttribute('r'))).forEach(c=>c.remove());
    const first=row.firstChild;
    e.forEach((v,j)=>row.insertBefore(cell(doc,'ABCDE'[j]+n,v,j===3),first));
  });
  const a1=all(data,'c').find(c=>c.getAttribute('r')==='A1');
  if(a1){const h=cell(doc,'A1','Location');if(a1.hasAttribute('s'))h.setAttribute('s',a1.getAttribute('s'));a1.replaceWith(h)}
  z.file(path,new XMLSerializer().serializeToString(doc));
  let calc=all(wb,'calcPr')[0];
  if(calc)calc.setAttribute('fullCalcOnLoad','1');
  z.file('xl/workbook.xml',new XMLSerializer().serializeToString(wb));
  return z.generateAsync({type:'blob',compression:'DEFLATE'})}
MONTHS.forEach(m=>$('d').add(new Option(m)));$('d').selectedIndex=new Date().getMonth();
$('d').onchange=draw;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!ready){$('d').selectedIndex=new Date().getMonth();draw()}});
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;reset();
  try{const b=await f.arrayBuffer();totals=await read(b);buf=b;name=f.name;store('totals',totals);$('m').textContent=''}
  catch(e){buf=null;$('m').textContent='Couldn’t read that file: '+e.message}
  $('file').value='';draw()};
function add(v){
  const amt=$('a').value;
  if(!amt||!$('a').checkValidity()){$('ok').textContent='Type an amount first, then tap a category.';$('a').focus();return}
  let note=$('n').value.replace(/\t/g,' ');if(/^[=+\-@"]/.test(note))note="'"+note;
  const row=[loc,MONTHS[$('d').selectedIndex],v,amt,note];rows.push(row);store('pending',rows);reset();
  clearTimeout(timer);$('ok').textContent='';draw();
  $('a').value='';$('n').value='';$('n').hidden=true;$('a').blur();$('m').textContent=''}
$('f').onsubmit=e=>e.preventDefault();
$('nb').onclick=()=>{$('n').hidden=!$('n').hidden;if(!$('n').hidden)$('n').focus()};
$('put').onclick=async()=>{try{
  if(!ready){if(!rows.length){$('m').textContent='Add an entry first.';return}
    if(!buf){$('m').textContent='Choose your budget file, then tap this again.';$('file').click();return}
    const sent=rows.slice(),out=await fill(buf,sent);
    ready={sent,file:new File([out],name,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})};
    $('put').textContent='Save updated file';$('m').textContent='Ready. Tap Save updated file.';return}
  const {file,sent}=ready;
  if(navigator.canShare&&navigator.canShare({files:[file]}))await navigator.share({files:[file]});
  else{const l=document.createElement('a');l.href=URL.createObjectURL(file);l.download=file.name;l.click()}
  buf=await file.arrayBuffer();totals=await read(buf);store('totals',totals);
  rows=rows.filter(r=>!sent.includes(r));store('pending',rows);reset();draw();$('m').textContent='Done. Check the saved file.'}
  catch(e){$('m').textContent='Not saved: '+e.message+'. Your entries are still here.'}};
$('copy').onclick=async()=>{if(!rows.length){$('m').textContent='Nothing to copy yet.';return}const text=rows.map(r=>r.join('\t')).join('\n');
  try{await navigator.clipboard.writeText(text);$('m').textContent='Copied. Paste into column A of the first empty row in Add Entry.'}
  catch(e){$('x').hidden=false;$('x').value=text;$('x').select();$('m').textContent='Copy the selected text.'}};
$('clear').onclick=()=>{if(!armed){armed=true;$('clear').textContent='Tap again to clear';setTimeout(()=>{armed=false;$('clear').textContent='Clear pasted entries'},3000);return}
  armed=false;$('clear').textContent='Clear pasted entries';rows=[];store('pending',rows);reset();$('x').hidden=true;draw()};
draw();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js');
