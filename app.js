const menu=document.querySelector('.menu-button'),mobile=document.querySelector('#mobile-nav');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));mobile.hidden=!open;});
mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mobile.hidden=true;menu.setAttribute('aria-expanded','false');}));
const tabs=[...document.querySelectorAll('[data-tab]')];
function selectTab(tab,focus=false){tabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;document.querySelector('#panel-'+t.dataset.tab).hidden=!active;});if(focus)tab.focus();}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>selectTab(tab));tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();selectTab(tabs[next],true);}});});
const suitNames=['红心','梅花','方片','黑桃'];
document.querySelectorAll('[data-suit]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-suit]').forEach(b=>{const active=b===button;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});document.querySelectorAll('.face-cards .playing-card').forEach(c=>c.style.setProperty('--row',button.dataset.suit));document.querySelector('.face-cards').setAttribute('aria-label','JezzLatro '+suitNames[Number(button.dataset.suit)]+' J、Q、K 卡面');}));
fetch('release.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(r=>{document.querySelector('#installer-size').textContent=(r.installer_bytes/1000000).toFixed(2)+' MB';}).catch(()=>{});
