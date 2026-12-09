'use strict';
const $=id=>document.getElementById(id), C=window.STUDY.chapters;
const F='abcdefgh', ranks='12345678', square=(x,y)=>F[x]+(8-y);
let ci=0, ni=0, flipped=false, selected='', preferred=new Map();
const glyph={
P:'<circle cx="24" cy="15" r="7"/><path d="M20 22h8c0 8 3 11 7 14l1 5H12l1-5c4-3 7-6 7-14Z"/>',
N:'<path d="M11 39c2-10 7-14 14-18l-6 1-5 5-6-1 4-9 6-4 2-6 6 4c8 2 13 10 13 20l-1 8H11Z"/><circle cx="19" cy="17" r="1.8" fill="var(--stroke)" stroke="none"/>',
B:'<path d="M24 7c-2 0-3 2-3 4-5 3-9 8-9 12 0 4 3 7 8 8-2 4-5 6-8 7l-1 3h26l-1-3c-3-1-6-3-8-7 5-1 8-4 8-8 0-4-4-9-9-12 0-2-1-4-3-4Z"/><path d="m24 14-4 9" fill="none"/>',
R:'<path d="M11 9h6v6h4V9h6v6h4V9h6v11l-5 5 2 11 4 2v4H10v-4l4-2 2-11-5-5Z"/><path d="M16 25h16M14 36h20" fill="none"/>',
Q:'<path d="m10 17 9 8 5-12 5 12 9-8-4 18 3 6H11l3-6Z"/><circle cx="8" cy="13" r="3"/><circle cx="24" cy="9" r="3"/><circle cx="40" cy="13" r="3"/><path d="M14 35h20" fill="none"/>',
K:'<path d="M24 19c-7-8-17-2-16 5 1 4 4 7 7 10l-2 7h22l-2-7c3-3 6-6 7-10 1-7-9-13-16-5Z"/><path d="M24 7v22M19 12h10M15 34h18" fill="none"/>'
};
const pieceName={P:'хүү',N:'морь',B:'тэмээ',R:'тэрэг',Q:'бэрс',K:'ноён'};
const nags={1:'!',2:'?',3:'!!',4:'??',5:'!?',6:'?!',10:'=',11:'=',14:'⩲',15:'⩱',16:'±',17:'∓',18:'＋−',19:'−＋'};
const colors={G:'#386b39',R:'#bc414d',Y:'#e5ae3d',B:'#3d6eb1'};
function piece(p){
 const isWhite=p===p.toUpperCase(), fill=isWhite?'#fffef3':'#232b26',stroke=isWhite?'#26332a':'#f2f3e5';
 return '<svg viewBox="0 0 48 48" aria-hidden="true" style="--stroke:'+stroke+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+glyph[p.toUpperCase()]+'</svg>';
}
function state(){const c=C[ci];return [c,c.nodes[ni]]}
function expand(f){return f.replaceAll('/','').replace(/[1-8]/g,s=>'.'.repeat(Number(s)))}
function setAttr(node,name,value){node.setAttribute(name,value)}
function preferPath(i){const c=C[ci];for(let j=i;j!==0;){let p=c.nodes[j].p;preferred.set(p,j);j=p}}
function jump(i){const c=C[ci];if(i==null||!c.nodes[i])return;ni=i;selected='';preferPath(i);render()}
function nextId(i=ni){const kids=C[ci].nodes[i].c,p=preferred.get(i);return kids.includes(p)?p:kids[0]}
function boundary(end){if(!end){jump(0);return}let i=ni;while(nextId(i)!=null)i=nextId(i);jump(i)}
const compactPicker=matchMedia('(max-width: 620px)');
function selectChapter(i){
 ci=i;ni=0;preferred.clear();selected='';renderLibrary();render();
 if(compactPicker.matches)setAttr($('toggleChapters'),'aria-expanded','false');
 $('chapterTitle').focus({preventScroll:true});
 if(compactPicker.matches)$('chapterTitle').scrollIntoView({block:'nearest'});
}
function filterKey(s){return s.normalize('NFKC').toLocaleLowerCase().trim()}
function renderLibrary(){
 const term=filterKey($('chapterSearch').value),frag=document.createDocumentFragment();
 let count=0;
 for (const [i,c] of C.entries()){
   if(term&&!filterKey(c.title+' '+Object.values(c.meta).join(' ')+' '+(c.nodes[0].n||'')).includes(term))continue;
   count++;
   let b=document.createElement('button');b.className='chapter';b.dataset.chapter=i;b.type='button';
   setAttr(b,'aria-current',String(i===ci));
   let num=document.createElement('span');num.className='idx';num.textContent=String(i+1).padStart(2,'0');
   b.append(num,document.createTextNode(c.title));frag.append(b);
 }
 if(!count){
   const msg=document.createElement('p');msg.className='library-empty muted';msg.textContent='Илэрц олдсонгүй.';frag.append(msg);
 }
 $('chapterList').replaceChildren(frag);$('searchCount').textContent=count===C.length?count+' байрлал':count+' / '+C.length+' олдлоо';
}
function xy(s){
 const x=F.indexOf(s[0]), y=8-Number(s[1]);
 return [(flipped?7-x:x)*100+50,(flipped?7-y:y)*100+50];
}
function drawArrows(marks){
 const svg=$('arrows');svg.replaceChildren();
 const node=(name,attrs)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))setAttr(el,k,v);svg.append(el)};
 for(const a of marks){
   const c=colors[a[0]], [x,y]=xy(a.slice(1,3));
   if(a.length===3){node('circle',{cx:x,cy:y,r:44,fill:'none',stroke:c,'stroke-opacity':.77,'stroke-width':8});continue}
   const [tx,ty]=xy(a.slice(3)),h=Math.hypot(tx-x,ty-y);if(!h)continue;
   const ux=(tx-x)/h,uy=(ty-y)/h,bx=tx-24*ux,by=ty-24*uy;
   node('path',{d:'M'+x+' '+y+' L'+bx+' '+by,fill:'none',stroke:c,'stroke-opacity':.81,'stroke-width':15,'stroke-linecap':'round'});
   node('polygon',{points:[[tx,ty],[bx-15*uy,by+15*ux],[bx+15*uy,by-15*ux]].map(q=>q.join(',')).join(' '),fill:c,'fill-opacity':.9});
 }
}
function drawBoard(n){
 const squares=expand(n.f), curr=n.u==='0000'?'':n.u||'', [c]=state(), f=document.createDocumentFragment();
 const available=n.c.map(i=>c.nodes[i].u||'');
 const focused=document.activeElement?.dataset?.sq;
 for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  const x=flipped?7-col:col,y=flipped?7-row:row,q=square(x,y),p=squares[y*8+x],btn=document.createElement('button');
  btn.type='button';btn.dataset.sq=q;btn.tabIndex=(focused?q===focused:row===7&&col===0)?0:-1;
  btn.className='sq'+((x+y)%2?' dark':'')+(curr&&(q===curr.slice(0,2)||q===curr.slice(2,4))?' last':'')+(selected===q?' selected':'')+(selected&&available.some(u=>u.slice(0,2)===selected&&u.slice(2,4)===q)?' goal':'');
  setAttr(btn,'aria-label',q+(p==='.'?'':', '+(p===p.toUpperCase()?'цагаан ':'хар ')+pieceName[p.toUpperCase()]));
  if(p!=='.')btn.innerHTML=piece(p);
  if(col===0){let s=document.createElement('span');s.className='coord rank';s.textContent=q[1];btn.append(s)}
  if(row===7){let s=document.createElement('span');s.className='coord file';s.textContent=q[0];btn.append(s)}
  f.append(btn);
 }
 $('board').replaceChildren(f);drawArrows(n.a);
 if(focused)$('board').querySelector('[data-sq="'+focused+'"]')?.focus({preventScroll:true});
}
function routeFromStart(){
 const result=[0];
 while(nextId(result.at(-1))!=null)result.push(nextId(result.at(-1)));
 return result;
}
function adjacentNote(c, route, direction){
 const at=route.indexOf(ni);
 for(let j=at+direction;j>=0&&j<route.length;j+=direction)
   if(c.nodes[route[j]].n)return route[j];
 return null;
}
function commentDot(){
 const dot=document.createElement('span');dot.className='comment-dot';setAttr(dot,'aria-hidden','true');return dot;
}
function renderNote(c,n,line){
 $('moveTitle').textContent=n.s||'Эхний байрлал';
 const original=Boolean(n.n);
 $('noteType').textContent=original?'Эх файлаас':'';
 $('note').parentElement.dataset.original=String(original);
 const fallback=ni===0
   ? (n.c.length?'Эхний байрлалд бичгэн тэмдэглэл байхгүй.':'Эх файлд зөвхөн байрлалын зураглал байна.')
   : n.u==='0000'
     ? 'Эх файлд энэ алхмыг нүүдэл алгассан гэж тэмдэглэсэн.'
     : 'Энэ нүүдэлд эх файлаас бичгэн тэмдэглэл байхгүй.';
 $('note').textContent=original?n.n:fallback;
 $('prevNote').disabled=adjacentNote(c,line,-1)==null;
 $('nextNote').disabled=adjacentNote(c,line,1)==null;
}
function render(){
 const [c,n]=state();$('chapterTitle').textContent=c.title;
 $('chapterType').textContent=c.kind==='Гараа'?'Гараа':'Төгсгөлийн байрлал';
 $('annotator').hidden=!c.meta.Annotator;
 $('annotator').textContent=c.meta.Annotator?'Тэмдэглэсэн: '+c.meta.Annotator:'';
 $('turn').textContent=n.t==='w'?'Цагаан нүүнэ':'Хар нүүнэ';
 const line=routeFromStart(),route=line.slice(1);
 $('moveProgress').textContent=(n.d||0)+' / '+route.length+' алхам';
 renderNote(c,n,line);
 setAttr($('flip'),'aria-pressed',String(flipped));
 $('first').disabled=$('prev').disabled=ni===0;$('last').disabled=$('next').disabled=!n.c.length;
 $('mainline').hidden=preferred.size===0||!Array.from(preferred.entries()).some(([p,i])=>c.nodes[p].c[0]!==i);
 drawBoard(n);
 const bm=document.createDocumentFragment();
 for(const [pos,i] of n.c.entries()){
    const b=document.createElement('button');b.type='button';b.className='branch';b.dataset.move=i;
    const label=document.createElement('span');label.textContent=pos?'Хувилбар':'Үндсэн';b.append(label, document.createTextNode(c.nodes[i].s));bm.append(b)
 }
 $('branchBlock').hidden=n.c.length<2;$('branches').replaceChildren(bm);
 const f=document.createDocumentFragment(), old=$('moves').scrollTop, oldFocus=document.activeElement?.dataset?.move;
 if(!route.length){
   const empty=document.createElement('span');empty.className='muted';empty.textContent='Нүүдэл байхгүй';f.append(empty);
 }else if(c.nodes[0].t==='b'){
   const blank=document.createElement('span');blank.className='move-blank';setAttr(blank,'aria-hidden','true');f.append(blank);
 }
 let anyNote=false;
 for(const i of route){
   const m=c.nodes[i],b=document.createElement('button');b.type='button';b.dataset.move=i;b.className='move';
   const san=document.createElement('span');san.className='move-san';san.textContent=m.s;b.append(san);
   const marks=m.g.map(g=>nags[g]||'').join('');
   if(marks){const t=document.createElement('span');t.className='annot';t.textContent=marks;b.append(t)}
   if(m.n){
     b.append(commentDot());b.title='Эх файлд бичвэртэй';setAttr(b,'aria-label',m.s+(marks?' '+marks:'')+', бичгэн тэмдэглэлтэй');anyNote=true;
   }
   if(i===ni)setAttr(b,'aria-current','step');f.append(b)
 }
 $('noteLegend').hidden=!anyNote;
 $('moves').replaceChildren(f);$('moves').scrollTop=old;
 if(oldFocus)$('moves').querySelector('[data-move="'+oldFocus+'"]')?.focus({preventScroll:true});
 const active=$('moves').querySelector('[aria-current="step"]');
 if(active){
   const a=active.getBoundingClientRect(),p=$('moves').getBoundingClientRect();
   if(a.bottom>p.bottom+1)$('moves').scrollTop+=a.bottom-p.bottom;
   if(a.top<p.top-1)$('moves').scrollTop-=p.top-a.top;
 }
}
function handleSquare(q){
 const [c,n]=state(), avail=n.c.map(i=>({i,u:c.nodes[i].u||''}));
 const matches=selected?avail.filter(({u})=>u.slice(0,2)===selected&&u.slice(2,4)===q):[];
 if(matches.length===1)return jump(matches[0].i);
 if(matches.length>1){
    $('branches').replaceChildren(...matches.map(({i})=>{
     const b=document.createElement('button');b.type='button';b.className='branch';b.dataset.move=i;b.textContent=c.nodes[i].s;return b
    }));$('branchBlock').hidden=false;$('branches').firstChild?.focus();return;
 }
 selected=selected!==q&&avail.some(({u})=>u.slice(0,2)===q)?q:'';
 drawBoard(n);
}
function page(){
 const show=location.hash==='#videos';
 $('video-page').hidden=!show;$('study-page').hidden=show;
 $('goStudy').toggleAttribute('aria-current',!show);if(!show)setAttr($('goStudy'),'aria-current','page');
 $('goVideos').toggleAttribute('aria-current',show);if(show)setAttr($('goVideos'),'aria-current','page');
}
$('toggleChapters').addEventListener('click',()=>{
 const toggle=$('toggleChapters');
 setAttr(toggle,'aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
});
for(const [id,direction] of [['prevNote',-1],['nextNote',1]]){
 $(id).addEventListener('click',()=>jump(adjacentNote(state()[0],routeFromStart(),direction)));
}
$('chapterSearch').addEventListener('input',renderLibrary);
$('chapterList').addEventListener('click',e=>{const b=e.target.closest('[data-chapter]');if(b)selectChapter(Number(b.dataset.chapter))});
$('board').addEventListener('click',e=>{const b=e.target.closest('[data-sq]');if(b)handleSquare(b.dataset.sq)});
for(const id of ['branches','moves'])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-move]');if(b)jump(Number(b.dataset.move))});
$('first').addEventListener('click',()=>boundary(false));$('last').addEventListener('click',()=>boundary(true));
$('prev').addEventListener('click',()=>jump(state()[1].p));$('next').addEventListener('click',()=>jump(nextId()));
$('flip').addEventListener('click',()=>{flipped=!flipped;selected='';render()});
$('mainline').addEventListener('click',()=>{const [c,n]=state();preferred.clear();jump(c.main[Math.max(0,n.d-1)]??0)});
document.addEventListener('keydown',e=>{
 if($('study-page').hidden||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
 if(e.target.dataset?.sq&&['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(e.key)){
  const sqs=Array.from($('board').children),idx=sqs.indexOf(e.target),step={ArrowUp:-8,ArrowDown:8,ArrowLeft:-1,ArrowRight:1}[e.key];
  if((step===-1&&idx%8===0)||(step===1&&idx%8===7)){e.preventDefault();return}
  const to=sqs[idx+step];if(to){e.target.tabIndex=-1;to.tabIndex=0;to.focus({preventScroll:true})};e.preventDefault();return;
 }
 const fn={ArrowLeft:()=>jump(state()[1].p),ArrowRight:()=>jump(nextId()),Home:()=>boundary(false),End:()=>boundary(true)}[e.key];
 if(fn){e.preventDefault();fn()}
});
window.addEventListener('hashchange',page);renderLibrary();render();page();
