import {paperGeometry,paperEase} from './paper-geometry.mjs?v=1';
await (window.DorrI18n?.ready??Promise.resolve());
const tr=value=>window.DorrI18n?.t(value)??String(value),localize=node=>window.DorrI18n?.translateTree(node),localizedFormat=(value,data)=>window.DorrI18n?.format(value,data)??value.replace(/\{(\w+)\}/g,(_,key)=>data[key]);
const originalMain=document.querySelector('body>main');
const originals={header:document.querySelector('body>header'),main:originalMain,footer:document.querySelector('body>footer')};
const entries=[];const byId=new Map();const cardLookup=new Map();
const groups=[['families','四大家族 · 五十二张牌'],['chronicle','断冠之约 · 编年与盟约'],['atlas','诸国图志与插画']];
const add=entry=>{entry.order=entries.length;entries.push(entry);byId.set(entry.id,entry);};
for(const section of originalMain.querySelectorAll(':scope>.gallery-suit')){
 const figures=[...section.querySelectorAll('.gallery-grid>figure')];
 add({id:section.id,title:section.querySelector('h2').textContent,kind:'cards',group:'families',figures});
 figures.forEach((figure,index)=>cardLookup.set(figure.id,{entry:section.id,index}));
}
const record=originalMain.querySelector('.world-record');
if(record){
 add({id:'world-record',title:'断冠之约 · 卷首与档案说明',kind:'text',group:'chronicle',source:record.querySelector('.record-intro')});
 [...record.querySelectorAll('.record-chapter')].forEach((chapter,index)=>add({id:'chronicle-chapter-'+(index+1),title:chapter.querySelector('summary').textContent.trim(),kind:'text',group:'chronicle',source:chapter.querySelector('.record-chapter-body')}));
}
for(const [id,title,target] of [['kingdom-atlas','诸国地图与要道','map'],['countries','王国档案与物产','countries'],['cities','都城与城史','cities'],['campaigns','战事与盟约记录','campaigns'],['atlas-stories','五十二张牌的族史与人物传记','cards']])add({id,title,kind:'atlas',group:'atlas',target});
for(const [id,title] of [['portraits','王庭人物肖像'],['faith-illustrations','诸神信仰与历史插画']]){
 const section=originalMain.querySelector('#'+id);
 const figures=section?[...section.querySelectorAll('figure')]:[];
 if(figures.length)add({id,title,kind:'art',group:'atlas',figures});else add({id,title,kind:'atlas',group:'atlas',target:id});
}
const shell=document.createElement('div');shell.className='reader-shell';shell.id='chronicle-reader';
shell.innerHTML=`<header class="reader-toolbar"><span class="reader-brand">四大家族编年史</span><nav aria-label="阅读器导航"><a href="https://furryscience.net/">博士主页</a><a href="index.html#art">汉化主页</a><a href="atlas.html">诸国地图</a></nav></header><main class="reader-book" aria-label="四大家族编年史古书阅读器"><section class="reader-page reader-toc-page" aria-labelledby="reader-toc-title"><p class="reader-eyebrow">BEASTS OF ICE AND FIRE</p><h1 id="reader-toc-title">四大家族编年史</h1><p class="reader-toc-intro">目 录 · 选择篇目，翻开对应书页。</p><nav class="reader-toc" aria-label="古书目录"></nav><div class="reader-leaf-label"><span>四顶王冠，一部编年。</span><span>目 录</span></div></section><section class="reader-page reader-reading-page" aria-labelledby="reader-entry-title"><h2 class="reader-entry-title" id="reader-entry-title">卷首</h2><div class="reader-viewport"></div><div class="reader-controls"><button type="button" data-book-prev aria-label="上一页">← 上一页</button><output class="reader-folio" aria-live="polite"></output><button type="button" data-book-next aria-label="下一页">下一页 →</button></div></section></main><footer class="reader-status"><button class="reader-toc-toggle" type="button">返回目录</button><span>左右方向键翻页 · Esc 返回目录</span></footer>`;
const book=shell.querySelector('.reader-book'),toc=shell.querySelector('.reader-toc'),readingPage=shell.querySelector('.reader-reading-page'),tocPage=shell.querySelector('.reader-toc-page'),viewport=shell.querySelector('.reader-viewport'),title=shell.querySelector('.reader-entry-title'),folio=shell.querySelector('.reader-folio'),previous=shell.querySelector('[data-book-prev]'),next=shell.querySelector('[data-book-next]');
let tocPageIndex=0,tocPageSize=10;
const tocPager=document.createElement('div');tocPager.className='reader-toc-pagination';tocPager.innerHTML='<button type="button" data-toc-prev aria-label="目录上一页">← 目录</button><output aria-live="polite"></output><button type="button" data-toc-next aria-label="目录下一页">目录 →</button>';toc.after(tocPager);
function renderToc(){
 toc.replaceChildren();toc.dataset.entryTotal=String(entries.length);const visible=entries.slice(tocPageIndex*tocPageSize,(tocPageIndex+1)*tocPageSize);
 for(const [key,label] of groups){const items=visible.filter(entry=>entry.group===key);if(!items.length)continue;const group=document.createElement('section');group.className='reader-toc-group';const heading=document.createElement('h2');heading.textContent=tr(label);group.append(heading);
  for(const entry of items){const button=document.createElement('button');button.type='button';button.dataset.entry=entry.id;const name=document.createElement('span');name.textContent=tr(entry.title);const index=document.createElement('small');index.textContent=String(entry.order+1).padStart(2,'0');button.append(name,index);if(current?.id===entry.id)button.setAttribute('aria-current','page');button.addEventListener('click',()=>turn(()=>openEntry(entry.id,0,true),1));group.append(button);}toc.append(group);
 }
 const pages=Math.ceil(entries.length/tocPageSize);tocPager.querySelector('[data-toc-prev]').disabled=tocPageIndex===0;tocPager.querySelector('[data-toc-next]').disabled=tocPageIndex===pages-1;tocPager.querySelector('output').textContent=localizedFormat('目录 {page} / {total} 页',{page:tocPageIndex+1,total:pages});
}
function resizeToc(){if(!toc.clientHeight)return;const size=Math.max(4,Math.min(10,Math.floor((toc.clientHeight-55)/42)));if(size!==tocPageSize){const first=tocPageIndex*tocPageSize;tocPageSize=size;tocPageIndex=Math.min(Math.floor(first/size),Math.ceil(entries.length/size)-1);renderToc();}}
tocPager.querySelector('[data-toc-prev]').addEventListener('click',()=>{if(tocPageIndex>0){tocPageIndex--;renderToc();}});
tocPager.querySelector('[data-toc-next]').addEventListener('click',()=>{if((tocPageIndex+1)*tocPageSize<entries.length){tocPageIndex++;renderToc();}});
shell.insertAdjacentHTML('afterbegin','<div class="reader-desk-scene" aria-hidden="true"><img class="reader-desk-left" src="assets/reader-desk-left.svg" alt="" decoding="async"><img class="reader-desk-right" src="assets/reader-desk-right.svg" alt="" decoding="async"></div>');
let current=null,pageIndex=0,pageCount=1,cardsPerPage=2,busy=false,flow=null,reflowQueued=false,pendingAtlasPage=null;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function cleanClone(source){const node=source.cloneNode(true);if(node.nodeType===1){node.removeAttribute('id');node.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));node.querySelectorAll('img').forEach(e=>{e.loading='eager';e.decoding='async';});}return node;}
function tableRecords(root){
 for(const table of [...root.querySelectorAll('table')]){
  const rows=[...table.rows];const heading=rows[0]&&[...rows[0].cells].every(cell=>cell.tagName==='TH')?[...rows.shift().cells].map(c=>c.textContent.trim()):[];
  const list=document.createElement('div');list.className='reader-table-data';
  rows.forEach(row=>{const dl=document.createElement('dl');dl.className='reader-table-record';[...row.cells].forEach((cell,i)=>{if(heading[i]){const dt=document.createElement('dt');dt.textContent=heading[i];dl.append(dt);}const dd=document.createElement('dd');for(const child of cell.childNodes)dd.append(cleanClone(child));dl.append(dd);});list.append(dl);});
  const container=table.closest('.record-table');if(container&&container.querySelectorAll('table').length===1)container.replaceWith(list);else table.replaceWith(list);
 }
}
function showFrontispiece(){
 current=null;flow=null;pageIndex=0;pageCount=1;book.classList.remove('is-reading');title.textContent=tr('卷首');viewport.replaceChildren();
 const front=document.createElement('div');front.className='reader-frontispiece';front.innerHTML='<span class="reader-seal" aria-hidden="true"></span><h2>冰与火之兽<br>四大家族编年史</h2><div class="reader-four" aria-hidden="true"></div><p>从目录选择家族或章节，<br>翻开这一页。</p>';
 for(const suit of ['diamonds','spades','clubs','hearts']){const img=document.createElement('img');img.src='assets/beasts/'+suit+'_A.jpg';img.alt='';img.width=460;img.height=618;front.querySelector('.reader-four').append(img);}
 localize(front);viewport.append(front);resizeToc();renderToc();toc.querySelectorAll('[aria-current]').forEach(b=>b.removeAttribute('aria-current'));updateControls();
}
function makeCards(){
 viewport.replaceChildren();flow=null;const spread=document.createElement('div');spread.className='reader-card-spread';spread.style.setProperty('--cards-per-page',cardsPerPage);if(cardsPerPage===1)spread.classList.add('single');
 current.figures.slice(pageIndex*cardsPerPage,(pageIndex+1)*cardsPerPage).forEach(source=>{const figure=cleanClone(source);figure.className='reader-card';spread.append(figure);});localize(spread);viewport.append(spread);
}
function makeArt(){
 viewport.replaceChildren();flow=null;const figure=cleanClone(current.figures[pageIndex]);figure.className='reader-art-page';
 // Existing galleries sometimes use a zoom button rather than an image link.
 const button=figure.querySelector('button[data-image]');if(button){const anchor=document.createElement('a');anchor.href=button.dataset.image;while(button.firstChild)anchor.append(button.firstChild);button.replaceWith(anchor);}
 localize(figure);viewport.append(figure);
}
function makeAtlas(){
 viewport.replaceChildren();flow=null;const page=document.createElement('div');page.className='reader-map-page';const link=document.createElement('a');link.href='atlas.html#'+current.target;link.target='_blank';link.rel='noopener';link.textContent=tr('展开独立图志')+' ↗';
 const frame=document.createElement('iframe');frame.title=tr(current.title);frame.src='atlas.html?from=book&lang='+encodeURIComponent(window.DorrI18n?.locale||'zh-CN')+'#'+current.target;
 frame.addEventListener('load',()=>{try{for(const anchor of frame.contentDocument.querySelectorAll('a[href]')){const url=new URL(anchor.href,location.href);if(url.origin===location.origin&&(/\/(?:cards|index)\.html$/.test(url.pathname)||url.pathname==='/'))anchor.target='_top';else if(/\.(?:png|jpe?g|webp)$/i.test(url.pathname)&&!anchor.hasAttribute('download')){anchor.target='_blank';anchor.rel='noopener';}}}catch{}});
 page.append(link,frame);viewport.append(page);
}
function makeText(){
 viewport.replaceChildren();flow=document.createElement('div');flow.className='reader-flow';for(const child of current.source.childNodes)flow.append(cleanClone(child));tableRecords(flow);localize(flow);viewport.append(flow);
}
function resizePages(){
 resizeToc();if(!current)return;
 if(current.kind==='text'){
  const width=Math.max(1,viewport.clientWidth),height=Math.max(1,viewport.clientHeight);flow.style.width=width+'px';flow.style.height=height+'px';flow.style.columnWidth=width+'px';flow.style.setProperty('--reader-column',width+'px');flow.style.transform='none';
  pageCount=Math.max(1,Math.ceil((flow.scrollWidth+40)/(width+40)-.015));pageIndex=Math.min(pageIndex,pageCount-1);flow.style.transform=`translateX(${-pageIndex*(width+40)}px)`;
 }else if(current.kind==='cards'){
  const old=cardsPerPage;cardsPerPage=viewport.clientWidth<340||viewport.clientHeight<330?1:2;const first=pageIndex*old;pageCount=Math.ceil(current.figures.length/cardsPerPage);pageIndex=Math.min(Math.floor(first/cardsPerPage),pageCount-1);makeCards();
 }else if(current.kind==='art'){pageCount=current.figures.length;pageIndex=Math.min(pageIndex,pageCount-1);makeArt();}
 updateControls();
}
function updateControls(){
 previous.disabled=!current;next.disabled=!!current&&current.order===entries.length-1&&pageIndex===pageCount-1;
 folio.textContent=current?localizedFormat('{page} / {total} 页',{page:pageIndex+1,total:pageCount}):tr('卷首');
 if(current){const state={bookEntry:current.id,bookPage:pageIndex};if(location.hash.slice(1)===current.id)history.replaceState(state,'');}
}
function openEntry(id,page=0,push=false,last=false){
 const entry=byId.get(id);if(!entry)return;current=entry;pageIndex=Math.max(0,page);pageCount=1;book.classList.add('is-reading');title.textContent=tr(entry.title);tocPageIndex=Math.floor(entry.order/tocPageSize);renderToc();pendingAtlasPage=entry.kind==='atlas'?(last?-1:page):null;
 if(entry.kind==='text')makeText();else if(entry.kind==='cards'){cardsPerPage=viewport.clientWidth<340||viewport.clientHeight<330?1:2;pageCount=Math.ceil(entry.figures.length/cardsPerPage);pageIndex=Math.min(pageIndex,pageCount-1);makeCards();}else if(entry.kind==='art'){pageCount=entry.figures.length;pageIndex=Math.min(pageIndex,pageCount-1);makeArt();}else makeAtlas();
 if(entry.kind==='text')resizePages();if(last){pageIndex=pageCount-1;if(entry.kind==='text')resizePages();else if(entry.kind==='cards')makeCards();else if(entry.kind==='art')makeArt();}
 if(push){history.pushState({bookEntry:id,bookPage:pageIndex},'','#'+id);title.tabIndex=-1;title.focus({preventScroll:true});}updateControls();
}
let finishTurn=null;
// Snapshots are temporary visual layers. The complete live page stays in the reader.
function pageSnapshot(source){
 const copy=cleanClone(source);
 for(const [i,frame] of [...source.querySelectorAll('iframe')].entries()){
  const target=copy.querySelectorAll('iframe')[i];if(!target)continue;
  const surface=document.createElement('div');surface.className='reader-frame-snapshot';
  try{
   const doc=frame.contentDocument,original=doc.querySelector('body>main'),inner=cleanClone(original);
   const from=[original,...original.querySelectorAll('*')],to=[inner,...inner.querySelectorAll('*')];
   for(let n=0;n<from.length;n++){
    const style=frame.contentWindow.getComputedStyle(from[n]);
    for(const key of ['display','box-sizing','position','float','clear','width','height','min-width','min-height','max-width','max-height','margin','padding','border','border-radius','background','background-size','background-position','color','font','font-family','font-size','font-weight','line-height','letter-spacing','text-align','text-decoration','text-indent','white-space','overflow','overflow-wrap','grid-template-columns','grid-template-rows','gap','align-items','justify-content','flex','flex-direction','object-fit','opacity','box-shadow','list-style','vertical-align'])to[n].style.setProperty(key,style.getPropertyValue(key));
    if(from[n].tagName==='CANVAS'){const img=document.createElement('img');img.src=from[n].toDataURL();img.style.cssText=to[n].style.cssText;img.width=from[n].width;img.height=from[n].height;to[n].replaceWith(img);}
   }
   inner.style.transform=`translateY(${-frame.contentWindow.scrollY}px)`;surface.append(inner);
  }catch{surface.style.background='url(assets/contract-parchment.svg) #eedcb5';}
  target.replaceWith(surface);
 }
 copy.querySelectorAll('script,link[rel="stylesheet"],[autofocus]').forEach(e=>{if(e.hasAttribute('autofocus'))e.removeAttribute('autofocus');else e.remove();});
 copy.setAttribute('aria-hidden','true');copy.inert=true;return copy;
}
function turn(action,direction){
 if(busy)return;if(reduced.matches||!Element.prototype.animate){action();return;}
 const mobile=window.matchMedia('(max-width:760px)').matches;
 const oldSource=mobile&&!book.classList.contains('is-reading')?tocPage:readingPage;
 const before=direction<0?pageSnapshot(oldSource):null;
 const oldRect=oldSource.getBoundingClientRect(),bookRect=book.getBoundingClientRect();
 const oldWidth=oldRect.width||oldSource.clientWidth,oldHeight=oldRect.height||oldSource.clientHeight;
 const outgoing=direction>0?pageSnapshot(oldSource):null;
 busy=true;
 try{action();}catch(error){busy=false;throw error;}
 const source=mobile&&!book.classList.contains('is-reading')?tocPage:readingPage;
 const rect=direction>0?oldRect:source.getBoundingClientRect();
 const width=rect.width||oldWidth,height=rect.height||oldHeight;
 const left=rect.left-bookRect.left-book.clientLeft,top=rect.top-bookRect.top-book.clientTop;
 const count=mobile?12:18,duration=mobile?740:860,steps=48;
 const sheet=document.createElement('div');sheet.className='reader-flip-sheet'+(direction<0?' reverse':'');sheet.setAttribute('aria-hidden','true');sheet.inert=true;
 const bounds=`left:${left}px;top:${top}px;width:${width}px;height:${height}px;`;
 sheet.style.cssText=bounds;
 const shadow=document.createElement('div');shadow.className='reader-turn-shadow';shadow.style.cssText=bounds;shadow.setAttribute('aria-hidden','true');
 let underlay=null;
 if(before){underlay=document.createElement('div');underlay.className='reader-paper-underlay';underlay.style.cssText=bounds;underlay.setAttribute('aria-hidden','true');before.style.cssText=`width:${width}px;height:${height}px;`;underlay.append(before);book.append(underlay);}
 const snapshot=outgoing||pageSnapshot(source);
 const frames=Array.from({length:steps+1},(_,i)=>{const t=i/steps;return {t,shape:paperGeometry(direction>0?paperEase(t):1-paperEase(t),width,count)};});
 const animations=[];
 for(let i=0;i<count;i++){
  const strip=document.createElement('div');strip.className='reader-paper-strip';strip.style.width=(width/count+.6)+'px';
  const front=document.createElement('div');front.className='reader-paper-face reader-paper-front';
  const content=snapshot.cloneNode(true);content.classList.add('reader-paper-copy');content.style.cssText=`left:${-i*width/count}px;width:${width}px;height:${height}px;`;front.append(content);
  const back=document.createElement('div');back.className='reader-paper-face reader-paper-back';back.style.backgroundPosition=`${-i*width/count}px 0`;back.style.backgroundSize=`${width}px ${height}px,300px 300px`;
  const shade=document.createElement('div');shade.className='reader-paper-shading';shade.style.width=(width/count)+'px';strip.append(front,back,shade);sheet.append(strip);
  animations.push({node:strip,keyframes:frames.map(({t,shape})=>({offset:t,transform:'matrix3d('+shape.strips[i].matrix.map(n=>+n.toFixed(6)).join(',')+')'}))});
  animations.push({node:shade,keyframes:frames.map(({t,shape})=>({offset:t,opacity:shape.strips[i].shade}))});
  const fade=direction>0?[{opacity:1,offset:0},{opacity:1,offset:.86},{opacity:0,offset:1}]:[{opacity:0,offset:0},{opacity:1,offset:.12},{opacity:1,offset:1}];
  animations.push({node:front,keyframes:fade},{node:back,keyframes:fade});
 }
 book.append(shadow,sheet);book.classList.add('is-turning');
 let done=false,timer;const running=[];
 const finish=()=>{if(done)return;done=true;clearTimeout(timer);for(const animation of running)animation.cancel();sheet.remove();shadow.remove();underlay?.remove();book.classList.remove('is-turning');busy=false;finishTurn=null;};finishTurn=finish;
 try{
  const options={duration,easing:'linear',fill:'both'};
  for(const {node,keyframes} of animations)running.push(node.animate(keyframes,options));
  running.push(shadow.animate(frames.map(({t,shape})=>({offset:t,opacity:Math.sin(Math.PI*t)*.42,transform:`scaleX(${.38+.62*Math.abs(shape.tip.x/width)})`})),options));
  // A shared clock keeps adjacent pieces joined; the 3D container never fades/flattens.
  const start=document.timeline?.currentTime;if(start!=null)for(const animation of running)animation.startTime=start;
  Promise.all(running.map(animation=>animation.finished)).then(finish,finish);
  timer=window.setTimeout(finish,duration+160);
 }catch{finish();}
}
window.addEventListener('resize',()=>finishTurn?.());
reduced.addEventListener('change',()=>{if(reduced.matches)finishTurn?.();});
function advance(direction){
 if(!current){turn(()=>openEntry(entries[0].id,0,true),1);return;}
 const nextPage=pageIndex+direction;
 if(nextPage>=0&&nextPage<pageCount){turn(()=>{pageIndex=nextPage;if(current.kind==='text')resizePages();else if(current.kind==='cards')makeCards();else if(current.kind==='art')makeArt();else if(current.kind==='atlas')viewport.querySelector('iframe')?.contentWindow.postMessage({type:'book:set-page',page:pageIndex},location.origin);updateControls();},direction);return;}
 const entry=entries[current.order+direction];if(entry)turn(()=>openEntry(entry.id,0,true,direction<0),direction);else if(direction<0)goToc();
}
function goToc(){if(!current)return;turn(()=>{showFrontispiece();history.pushState({bookEntry:null},'',location.pathname+location.search);const heading=tocPage.querySelector('h1');heading.tabIndex=-1;heading.focus({preventScroll:true});},-1);}
function route(){
 finishTurn?.();
 const hash=decodeURIComponent(location.hash.slice(1));const card=cardLookup.get(hash);
 if(card){const per=viewport.clientWidth<340||viewport.clientHeight<330?1:2;openEntry(card.entry,Math.floor(card.index/per));return;}
 if(byId.has(hash)){openEntry(hash,history.state?.bookPage||0);return;}
 if(hash==='map'){openEntry('kingdom-atlas');return;}
 if(hash==='cards'){openEntry('atlas-stories');return;}
 if(/^(country-|city-|event-|atlas-card-)/.test(hash)){openEntry('kingdom-atlas');const frame=viewport.querySelector('iframe');if(frame)frame.src='atlas.html?from=book&lang='+encodeURIComponent(window.DorrI18n?.locale||'zh-CN')+'#'+hash;return;}
 showFrontispiece();
}
const zoom=document.createElement('dialog');zoom.className='reader-zoom';zoom.setAttribute('aria-label','卡面与插画放大查看');const close=document.createElement('button');close.type='button';close.textContent='关闭 ×';const zoomImage=document.createElement('img');zoom.append(close,zoomImage);close.addEventListener('click',()=>zoom.close());zoom.addEventListener('click',event=>{if(event.target===zoom)zoom.close();});
shell.addEventListener('click',event=>{const anchor=event.target.closest('a[href]');if(!anchor||anchor.hasAttribute('download'))return;const url=new URL(anchor.href,location.href);if(url.origin===location.origin&&/\.(?:png|jpe?g|webp)$/i.test(url.pathname)){event.preventDefault();zoomImage.src=anchor.href;zoomImage.alt=anchor.querySelector('img')?.alt||'插画大图';zoom.showModal();}});
previous.addEventListener('click',()=>advance(-1));next.addEventListener('click',()=>advance(1));shell.querySelector('.reader-toc-toggle').addEventListener('click',goToc);
window.addEventListener('message',event=>{
 const frame=viewport.querySelector('iframe'),data=event.data;
 if(!current||current.kind!=='atlas'||!frame||event.source!==frame.contentWindow||event.origin!==location.origin||data?.type!=='atlas:page'||!Number.isInteger(data.total)||!Number.isInteger(data.page)||data.total<1||data.total>10000)return;
 const entryId=({map:'kingdom-atlas',cards:'atlas-stories'})[data.section]??data.section;
 if(byId.has(entryId)&&byId.get(entryId).kind==='atlas'){if(current.id!==entryId)history.pushState({bookEntry:entryId,bookPage:data.page},'','#'+entryId);current=byId.get(entryId);title.textContent=tr(current.title);tocPageIndex=Math.floor(current.order/tocPageSize);renderToc();}
 pageCount=data.total;pageIndex=Math.max(0,Math.min(data.page,data.total-1));
 if(pendingAtlasPage!==null){const requested=pendingAtlasPage===-1?pageCount-1:Math.min(pendingAtlasPage,pageCount-1);pendingAtlasPage=null;if(requested!==pageIndex){pageIndex=requested;frame.contentWindow.postMessage({type:'book:set-page',page:requested},location.origin);}}
 updateControls();
});
window.addEventListener('popstate',route);window.addEventListener('hashchange',route);
window.addEventListener('keydown',event=>{if(zoom.open||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('input,textarea,select,[contenteditable=true]'))return;if(event.key==='ArrowRight'){event.preventDefault();advance(1);}else if(event.key==='ArrowLeft'){event.preventDefault();advance(-1);}else if(event.key==='Escape'){event.preventDefault();goToc();}});
try{
 if(entries.filter(e=>e.kind==='cards').reduce((n,e)=>n+e.figures.length,0)!==52)throw Error('Incomplete card catalog');
 localize(shell);localize(zoom);document.body.append(shell,zoom);document.body.classList.add('book-reader-on');document.title=tr('四大家族编年史')+' · '+tr('冰与火之兽');route();
 new ResizeObserver(()=>{if(reflowQueued)return;reflowQueued=true;requestAnimationFrame(()=>{reflowQueued=false;resizePages();});}).observe(viewport);
 document.fonts?.ready.then(resizePages);
}catch(error){shell.remove();zoom.remove();document.body.classList.remove('book-reader-on');console.error('Reader unavailable; the complete original gallery remains available.',error);}
