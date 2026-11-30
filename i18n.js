(()=>{
 'use strict';
 const script=document.currentScript,base=new URL('.',script.src),storageKey='dr-dorr-balatro:locale:v1';
 const records=new WeakMap(),attributeRecords=new WeakMap(),memo=new Map();
 let registry=[],strings={},layout={},locale='zh-CN',matcher=null,observer,dialog,trigger,readyResolve;
 const ready=new Promise(resolve=>readyResolve=resolve);
 const ignored='script,style,noscript,code,pre,[translate="no"],[data-i18n-ignore],.reader-flip-sheet,.reader-paper-underlay';
 function t(value){
  const source=String(value??'');if(locale==='zh-CN')return source;if(memo.has(source))return memo.get(source);
  const trimmed=source.trim();let result=source;
  if(Object.hasOwn(strings,trimmed))result=source.replace(trimmed,strings[trimmed]);
  else if(matcher)result=source.replace(matcher,match=>strings[match]);
  memo.set(source,result);return result;
 }
 function format(source,values={}){return t(source).replace(/\{(\w+)\}/g,(match,key)=>Object.hasOwn(values,key)?String(values[key]):match);}
 function skip(node){const el=node.nodeType===1?node:node.parentElement;if(!el||el.closest(ignored))return true;const canonical=el.closest('body.beasts-gallery>main,body.beasts-gallery>header,body.beasts-gallery>footer');return Boolean(canonical);}
 function textNode(node){if(skip(node))return;const previous=records.get(node);if(previous?.rendered===node.nodeValue)return;const source=node.nodeValue,rendered=t(source);records.set(node,{source,rendered});if(source!==rendered)node.nodeValue=rendered;}
 function attributes(el){
  if(skip(el))return;let entries=attributeRecords.get(el);if(!entries){entries={};attributeRecords.set(el,entries);}
  for(const name of ['alt','title','aria-label','placeholder']){if(!el.hasAttribute(name))continue;const value=el.getAttribute(name);if(entries[name]?.rendered===value)continue;const translated=t(value);entries[name]={source:value,rendered:translated};if(translated!==value)el.setAttribute(name,translated);}
 }
 function translateTree(root){
  if(!root||locale==='zh-CN'||skip(root))return;
  if(root.nodeType===3){textNode(root);return;}
  if(root.nodeType===1)attributes(root);
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){const node=walker.currentNode;if(node.nodeType===3)textNode(node);else attributes(node);}
 }
 function chosen(){
  const query=new URL(location.href).searchParams.get('lang');if(query)return query;
  try{const saved=localStorage.getItem(storageKey);if(saved)return saved;}catch{}
  try{if(parent!==window&&parent.DorrI18n?.locale)return parent.DorrI18n.locale;}catch{}
  return 'zh-CN';
 }
 function announce(message){let notice=document.querySelector('.language-notice');if(!notice){notice=document.createElement('div');notice.className='language-notice';notice.setAttribute('role','status');notice.setAttribute('data-i18n-ignore','');document.body.append(notice);}notice.textContent=message;}
 function setLocale(code){
  if(!registry.some(row=>row.code===code&&row.status==='ready'))return;
  try{localStorage.setItem(storageKey,code);}catch{}
  const url=new URL(location.href);url.searchParams.set('lang',code);history.replaceState(history.state,'',url.href);location.reload();
 }
 function makePicker(){
  if(new URLSearchParams(location.search).get('from')==='book')return;
  const host=document.querySelector('.reader-toolbar nav')||document.querySelector('.header>.nav')||document.querySelector('.top-inner nav');if(!host)return;
  if(!trigger){trigger=document.createElement('button');trigger.type='button';trigger.className='language-trigger';trigger.setAttribute('data-i18n-ignore','');trigger.setAttribute('aria-haspopup','dialog');trigger.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg><span></span><small>⌄</small>';trigger.addEventListener('click',openPicker);}
  trigger.setAttribute('aria-label',t('选择语言'));trigger.querySelector('span').textContent=registry.find(row=>row.code===locale)?.name||'简体中文';if(trigger.parentNode!==host)host.append(trigger);
 }
 function openPicker(){
  if(!dialog){
   dialog=document.createElement('dialog');dialog.className='language-dialog';dialog.setAttribute('data-i18n-ignore','');dialog.setAttribute('aria-labelledby','language-dialog-title');
   const top=document.createElement('div');top.className='language-dialog-heading';const copy=document.createElement('div'),eyebrow=document.createElement('p'),title=document.createElement('h2'),close=document.createElement('button');eyebrow.className='language-eyebrow';eyebrow.textContent='DR.DORR · LANGUAGES';title.id='language-dialog-title';title.textContent=t('选择语言');copy.append(eyebrow,title);close.type='button';close.className='language-close';close.textContent='×';close.setAttribute('aria-label',t('关闭'));close.addEventListener('click',()=>dialog.close());top.append(copy,close);
   const hint=document.createElement('p');hint.className='language-hint';hint.textContent=t('已记住，全站生效');const input=document.createElement('input');input.type='search';input.className='language-search';input.placeholder=t('搜索语言或名称');input.setAttribute('aria-label',input.placeholder);const list=document.createElement('div');list.className='language-list';const status=document.createElement('p');status.className='language-results';status.setAttribute('role','status');
   const render=()=>{const q=input.value.trim().toLocaleLowerCase();list.replaceChildren();const visible=registry.filter(row=>[row.name,row.english,row.chinese,row.code].join(' ').toLocaleLowerCase().includes(q)).sort((a,b)=>(a.status!=='ready')-(b.status!=='ready')||a.name.localeCompare(b.name,locale));status.textContent=q?(visible.length?format('{count} 种匹配语言',{count:visible.length}):t('未找到匹配语言')):format('{ready} 种已开放 · {pending} 种待翻译',{ready:registry.filter(row=>row.status==='ready').length,pending:registry.filter(row=>row.status!=='ready').length});for(const row of visible){const button=document.createElement('button');button.type='button';button.className='language-option';button.lang=row.code;button.dir=row.dir;const name=document.createElement('strong'),detail=document.createElement('small');name.textContent=row.name;detail.textContent=row.english;button.append(name,detail);if(row.code===locale){button.classList.add('is-selected');button.setAttribute('aria-current','true');}if(row.status!=='ready'){button.disabled=true;const pending=document.createElement('span');pending.textContent=t('尚待翻译');button.append(pending);button.title=t('暂未提供此语种的完整译文');}else button.addEventListener('click',()=>setLocale(row.code));list.append(button);}};
   input.addEventListener('input',render);dialog.append(top,hint,input,status,list);dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});document.body.append(dialog);render();
  }
  dialog.showModal();dialog.querySelector('input').focus();
 }
 async function load(){
  try{const response=await fetch(new URL('i18n/languages.json?v=2',base));if(!response.ok)throw Error('Language catalogue unavailable');registry=(await response.json()).languages;try{const names=new Intl.DisplayNames(['zh-CN'],{type:'language'});registry.forEach(row=>row.chinese=names.of(row.code));}catch{}const requested=chosen(),row=registry.find(item=>item.code===requested&&item.status==='ready');locale=row?.code||'zh-CN';
   if(locale!=='zh-CN'){const response=await fetch(new URL('i18n/'+encodeURIComponent(locale)+'.json?v=2',base));if(!response.ok)throw Error('Language catalogue unavailable');const catalogue=await response.json();strings=catalogue.strings;layout=catalogue.layout||{};const keys=Object.keys(strings).filter(key=>key.length>1&&/[\u3400-\u9fff]/u.test(key)).sort((a,b)=>b.length-a.length);matcher=keys.length?new RegExp(keys.map(key=>key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu'):null;}
   const current=registry.find(row=>row.code===locale);document.documentElement.lang=locale;document.documentElement.dir=current?.dir||'ltr';document.documentElement.dataset.locale=locale;
  }catch(error){locale='zh-CN';strings={};console.warn('Original language retained:',error.message);document.documentElement.lang='zh-CN';document.documentElement.dir='ltr';document.documentElement.dataset.locale='zh-CN';const notify=()=>announce('译文暂时无法载入，已保留中文原文。');if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',notify,{once:true});else notify();}
  readyResolve();
 }
 function boot(){
  ready.then(()=>{translateTree(document.body);if(!locale.startsWith('zh'))for(const title of document.querySelectorAll('.chronicle-book .book-title'))title.textContent=t('四大家族编年史');const prophecy=document.getElementById('prophecy-title');if(prophecy&&Array.isArray(layout.prophecy)){prophecy.replaceChildren();for(const parts of layout.prophecy){const line=document.createElement('span');line.className='prophecy-title-line';for(const part of parts){if(typeof part==='string')line.append(document.createTextNode(part));else if(part&&typeof part.fire==='string'){const fire=document.createElement('span');fire.className='prophecy-fireword';fire.textContent=part.fire;line.append(fire);}}prophecy.append(line);}}document.title=t(document.title);for(const meta of document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]'))meta.content=t(meta.content);makePicker();
   observer=new MutationObserver(records=>{for(const record of records){if(record.type==='characterData')textNode(record.target);else if(record.type==='attributes')attributes(record.target);else for(const node of record.addedNodes)translateTree(node);}if(!trigger?.isConnected)makePicker();});observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['alt','title','aria-label','placeholder']});
  });
 }
 document.addEventListener('click',event=>{const anchor=event.target.closest('a[href]');if(!anchor||anchor.hasAttribute('download'))return;const url=new URL(anchor.href,location.href);if(url.origin===location.origin&&url.pathname.startsWith(base.pathname)&&(/\.html$/.test(url.pathname)||url.pathname===base.pathname)&&locale!=='zh-CN'){url.searchParams.set('lang',locale);anchor.href=url.href;}},true);
 window.addEventListener('storage',event=>{if(event.key===storageKey&&event.newValue!==locale&&registry.some(row=>row.code===event.newValue&&row.status==='ready')){const url=new URL(location.href);url.searchParams.set('lang',event.newValue);history.replaceState(history.state,'',url.href);location.reload();}});
 window.DorrI18n={ready,t,format,translateTree,setLocale,get locale(){return locale;},get languages(){return registry;}};
 load();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
