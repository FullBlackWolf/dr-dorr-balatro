const menu=document.querySelector('.menu-button'),mobile=document.querySelector('#mobile-nav');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));mobile.hidden=!open;});
mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mobile.hidden=true;menu.setAttribute('aria-expanded','false');}));
const tabs=[...document.querySelectorAll('[data-tab]')];
function selectTab(tab,focus=false){tabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;document.querySelector('#panel-'+t.dataset.tab).hidden=!active;});if(focus)tab.focus();}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>selectTab(tab));tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();selectTab(tabs[next],true);}});});
const suitNames=['红心','梅花','方片','黑桃'];
document.querySelectorAll('[data-suit]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-suit]').forEach(b=>{const active=b===button;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});document.querySelectorAll('.face-cards .playing-card').forEach(c=>c.style.setProperty('--row',button.dataset.suit));document.querySelector('.face-cards').setAttribute('aria-label','JezzLatro '+suitNames[Number(button.dataset.suit)]+' J、Q、K 卡面');}));
fetch('release.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(r=>{document.querySelector('#installer-size').textContent=(r.installer_bytes/1000000).toFixed(2)+' MB';}).catch(()=>{});

const modHeartEndpoint='https://dorr-hearts-counter.snowfox-8392.chatgpt.site/api/balatro-hearts';
const homeHeartEndpoint='https://countapi.mileshilliard.com/api/v1/get/fullblackwolf_dr_dorr_home_love_20261128_9b8e21';
const formatHearts={format:value=>new Intl.NumberFormat(window.DorrI18n?.locale||'zh-CN').format(value)};
const validHeartCount=value=>Number.isSafeInteger(value)&&value>=0;

// A separate cloud counter for this release page. A retry keeps the same ID.
(()=>{
 const buttons=[document.querySelector('#love-button'),document.querySelector('#download-love-button')];
 const outputs=[document.querySelector('#love-count'),document.querySelector('#download-love-count')];
 const statuses=[document.querySelector('#love-status'),document.querySelector('#download-love-status')];
 let total=-1,pending=0;
 function show(count){
  if(!validHeartCount(count))throw Error('Invalid count');
  total=Math.max(total,count);
  outputs.forEach(output=>{output.value=formatHearts.format(total);});
 }
 const setStatus=message=>statuses.forEach(status=>{status.textContent=message;});
 async function request(method,requestId){const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);try{const response=await fetch(modHeartEndpoint,{method,mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal,...(method==='POST'?{headers:{'Content-Type':'application/json'},body:JSON.stringify({requestId})}:{})});if(!response.ok)throw Error('Counter unavailable');const data=await response.json();show(data.count);}finally{clearTimeout(timeout);}}
 const refresh=()=>request('GET').catch(()=>{});refresh();
 buttons.forEach(button=>button.addEventListener('click',async()=>{
  const requestId=crypto.randomUUID();
  pending++;
  buttons.forEach(item=>item.setAttribute('aria-busy','true'));
  button.classList.remove('heart-pop');
  void button.offsetWidth;
  button.classList.add('heart-pop');
  setStatus('');
  try {
   try{await request('POST',requestId);}catch{await request('POST',requestId);}
   setStatus('收到啦，谢谢你 ♡');
  }catch{
   setStatus('暂时没连上，请稍后再试。');
  }finally{
   pending--;
   if(!pending)buttons.forEach(item=>item.removeAttribute('aria-busy'));
  }
 }));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});window.addEventListener('focus',refresh);setInterval(()=>{if(!document.hidden)refresh();},30000);
})();

const statsButton=document.querySelector('#love-stats-button');
const statsDialog=document.querySelector('#love-stats-dialog');
const snapshotEndpoint='https://raw.githubusercontent.com/FullBlackWolf/dr-dorr-balatro/heart-stats/heart-stats.json';
async function readHeartData(url){
 const response=await fetch(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(6000)});
 if(!response.ok)throw Error('Heart statistics unavailable');
 return response.json();
}
let statsRequest=0;
statsButton.addEventListener('click',async()=>{
 const request=++statsRequest;
 const total=document.querySelector('#love-stats-total');
 const home=document.querySelector('#love-stats-home');
 const mod=document.querySelector('#love-stats-mod');
 const detail=document.querySelector('#love-stats-detail');
 [total,home,mod].forEach(field=>{field.textContent='—';});
 detail.textContent='正在读取两个站点的计数…';
 statsDialog.showModal();
 const [homeResult,modResult]=await Promise.allSettled([
  readHeartData(homeHeartEndpoint).then(data=>data.value),
  readHeartData(modHeartEndpoint).then(data=>data.count)
 ]);
 let homeCount=homeResult.value,modCount=modResult.value;
 let timeDescription='';
 if(!validHeartCount(homeCount)||!validHeartCount(modCount)){
  const snapshot=await readHeartData(snapshotEndpoint).catch(()=>readHeartData('heart-stats.json')).catch(()=>null);
  if(snapshot&&validHeartCount(snapshot.home)&&validHeartCount(snapshot.mod)&&Number.isFinite(Date.parse(snapshot.checkedAt))){
   homeCount=snapshot.home;
   modCount=snapshot.mod;
   timeDescription='更新时间 '+new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'short'}).format(new Date(snapshot.checkedAt))+'。';
  }
 }
 if(request!==statsRequest||!statsDialog.open)return;
 if(validHeartCount(homeCount))home.textContent=formatHearts.format(homeCount);
 if(validHeartCount(modCount))mod.textContent=formatHearts.format(modCount);
 if(validHeartCount(homeCount)&&validHeartCount(modCount)&&validHeartCount(homeCount+modCount)){
  total.textContent=formatHearts.format(homeCount+modCount)+' 次';
  detail.textContent=timeDescription||'刚刚从两个站点读取。';
 }else{
  detail.textContent='部分站点暂未返回数据，请稍后再试。';
 }
});
statsDialog.querySelector('.dialog-close').addEventListener('click',()=>statsDialog.close());
statsDialog.addEventListener('close',()=>statsButton.focus());
const comic=document.querySelector('.comic-footer'),motionButton=document.querySelector('.comic-motion'),motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let comicPaused=motionPreference.matches;
function syncComic(){comic.classList.toggle('paused',comicPaused);motionButton.setAttribute('aria-pressed',String(comicPaused));motionButton.textContent=comicPaused?'播放动画':'暂停动画';}
motionButton.addEventListener('click',()=>{comicPaused=!comicPaused;syncComic();});motionPreference.addEventListener('change',e=>{comicPaused=e.matches;syncComic();});syncComic();

const contactDialog=document.querySelector('#contact-dialog');let contactOpener;
document.querySelectorAll('[data-contact]').forEach(button=>button.addEventListener('click',()=>{contactOpener=button;document.querySelector('#copy-status').textContent='';document.querySelector('#copy-email').textContent='复制邮箱';contactDialog.showModal();}));
contactDialog.querySelector('.dialog-close').addEventListener('click',()=>contactDialog.close());
contactDialog.addEventListener('click',event=>{if(event.target===contactDialog){const r=contactDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)contactDialog.close();}});
contactDialog.addEventListener('close',()=>contactOpener?.focus());
document.querySelector('#copy-email').addEventListener('click',async()=>{const email=document.querySelector('#contact-email');try{await navigator.clipboard.writeText(email.value);document.querySelector('#copy-email').textContent='已复制';document.querySelector('#copy-status').textContent='邮箱已复制。';}catch{email.focus();email.select();document.querySelector('#copy-status').textContent='请手动复制已选中的邮箱。';}});
const imageDialog=document.querySelector('#image-dialog'),zoomImage=document.querySelector('#zoom-image');let imageOpener;
document.querySelectorAll('[data-image]').forEach(button=>button.addEventListener('click',()=>{imageOpener=button;zoomImage.src=button.dataset.image;zoomImage.alt=button.dataset.caption;document.querySelector('#image-caption').textContent=button.dataset.caption;imageDialog.showModal();}));
imageDialog.querySelector('.image-close').addEventListener('click',()=>imageDialog.close());
imageDialog.addEventListener('click',event=>{if(event.target===imageDialog){const r=imageDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)imageDialog.close();}});
imageDialog.addEventListener('close',()=>imageOpener?.focus());
