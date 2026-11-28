const menu=document.querySelector('.menu-button'),mobile=document.querySelector('#mobile-nav');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));mobile.hidden=!open;});
mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mobile.hidden=true;menu.setAttribute('aria-expanded','false');}));
const tabs=[...document.querySelectorAll('[data-tab]')];
function selectTab(tab,focus=false){tabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;document.querySelector('#panel-'+t.dataset.tab).hidden=!active;});if(focus)tab.focus();}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>selectTab(tab));tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();selectTab(tabs[next],true);}});});
const suitNames=['红心','梅花','方片','黑桃'];
document.querySelectorAll('[data-suit]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-suit]').forEach(b=>{const active=b===button;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});document.querySelectorAll('.face-cards .playing-card').forEach(c=>c.style.setProperty('--row',button.dataset.suit));document.querySelector('.face-cards').setAttribute('aria-label','JezzLatro '+suitNames[Number(button.dataset.suit)]+' J、Q、K 卡面');}));
fetch('release.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(r=>{document.querySelector('#installer-size').textContent=(r.installer_bytes/1000000).toFixed(2)+' MB';}).catch(()=>{});

// A separate cloud counter for this release page. A retry keeps the same ID.
(()=>{
 const button=document.querySelector('#love-button'),output=document.querySelector('#love-count'),status=document.querySelector('#love-status');
 const endpoint='https://dr-dorr-balatro-hearts.yklab2014.chatgpt.site/api/hearts';let total=-1,pending=0;
 function show(count){if(!Number.isSafeInteger(count)||count<0)throw Error('Invalid count');total=Math.max(total,count);output.value=new Intl.NumberFormat('zh-CN').format(total);}
 async function request(method,requestId){const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);try{const response=await fetch(endpoint,{method,mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal,...(method==='POST'?{headers:{'Content-Type':'application/json'},body:JSON.stringify({requestId})}:{})});if(!response.ok)throw Error('Counter unavailable');const data=await response.json();show(data.count);}finally{clearTimeout(timeout);}}
 const refresh=()=>request('GET').catch(()=>{});refresh();
 button.addEventListener('click',async()=>{const requestId=crypto.randomUUID();pending++;button.setAttribute('aria-busy','true');button.classList.remove('heart-pop');void button.offsetWidth;button.classList.add('heart-pop');status.textContent='';try{try{await request('POST',requestId);}catch{await request('POST',requestId);}status.textContent='收到啦，谢谢你 ♡';}catch{status.textContent='暂时没连上，请稍后再试。';}finally{pending--;if(!pending)button.removeAttribute('aria-busy');}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});window.addEventListener('focus',refresh);setInterval(()=>{if(!document.hidden)refresh();},30000);
})();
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
