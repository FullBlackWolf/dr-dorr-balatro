import {countries,regions,countryById} from './kingdoms.mjs';
import {campaigns,campaignById,illustrations,portraits,costumePlate,routeStyles} from './campaigns.mjs';
import {cards} from './cards-data.mjs';
import {findCountry,renderAtlas,renderStrategy,mapWidth,mapHeight,countriesOffLand} from './cartography.mjs';

const byId = id=>document.getElementById(id);
const escape = value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const cardById = new Map(cards.map(card=>[card.id,card]));
const selected = {country:null,campaign:null,sites:true,zoom:1};
const map=byId('atlas-map'), scrollBox=byId('map-scroll'), preview=byId('map-preview');
const layer=byId('campaign-layer'), sitesBox=byId('show-sites'), key=byId('map-key');
const countryEntries=byId('country-list'), region=byId('country-region'), countrySearch=byId('country-search');
const cardEntries=byId('card-list'), suit=byId('suit-filter'), cardSearch=byId('card-search');
const countryAnchor=country=>`country-${country.id}`;
const cardAnchor=card=>`atlas-card-${card.id}`;
const eventAnchor=campaign=>`event-${campaign.id}`;
const cardGallery=card=>`cards.html#card-${card.id}`;
const lineTag=([,type])=>{
 const style=routeStyles[type];
 return `<span class="line-swatch" aria-hidden="true" style="color:${style.color};border-top-style:${style.dash.length?'dashed':'solid'}"></span>`;
};
function redraw() {
 renderAtlas(map,{selected:selected.country?.id,campaign:selected.campaign,sitesVisible:selected.sites});
 const colorKey=Object.values(regions).map(({name,color})=>`<span><i aria-hidden="true" class="swatch" style="background:${color}"></i>${escape(name)}</span>`).join('');
 const routeKey=selected.campaign?[...new Set(selected.campaign.routes.map(([,type])=>type))].map(type=>`<span>${lineTag(['',type])}${routeStyles[type].label}</span>`).join(''):'<span>蓝点 港埠　方点 关卡　红点 圣所</span>';
 key.innerHTML=colorKey+routeKey;
}
function focusMap(x,mapY) {
 scrollBox.scrollLeft=Math.max(0,x*map.clientWidth/mapWidth-scrollBox.clientWidth/2);
 scrollBox.scrollTop=Math.max(0,mapY*map.clientHeight/mapHeight-scrollBox.clientHeight/2);
}
function chooseCountry(country,fromList=false){
 selected.country=country;
 redraw();
 preview.innerHTML=`<p><strong>${escape(country.name)}</strong>${escape(country.species)} · ${escape(regions[country.region].name)}</p>
   <p>首府 ${escape(country.seat)} · 港埠与关隘 ${escape(country.port)}</p>
   <p class="preview-links"><a href="#${countryAnchor(country)}">读该国完整档案</a></p>`;
 if(fromList){
  if(scrollBox.clientWidth<620&&selected.zoom<2.25)zoomTo(2.25);
  focusMap(country.x,country.y);
 }
}
function chooseCampaign(id,scroll=false){
 selected.campaign=campaignById.get(id)??null;
 layer.value=selected.campaign?.id??'';
 redraw();
 if(selected.campaign){
  const campaign=selected.campaign;
  preview.innerHTML=`<p><strong>${escape(campaign.title)}</strong>${escape(campaign.date)}</p><p class="preview-links"><a href="#${eventAnchor(campaign)}">读战略图与故事</a></p>`;
  if(scroll){
   if(scrollBox.clientWidth<620&&selected.zoom<1.65)zoomTo(1.65);
   focusMap(...campaign.focus);
  }
 } else if (selected.country) chooseCountry(selected.country);
 else preview.innerHTML='<p>点击地图上的国名或领土，查看该国的首府、资源、港口和历史。</p>';
}
function zoomTo(factor) {
 const previousWidth=map.clientWidth;
 const previousHeight=map.clientHeight;
 const oldCenterX=(scrollBox.scrollLeft+scrollBox.clientWidth/2)/previousWidth;
 const oldCenterY=(scrollBox.scrollTop+scrollBox.clientHeight/2)/previousHeight;
 selected.zoom=Math.min(3.5,Math.max(1,factor));
 map.style.setProperty('--map-size',selected.zoom*100+'%');
 focusMap(oldCenterX*mapWidth,oldCenterY*mapHeight);
}
function drawCountries(){
 const q=countrySearch.value.trim().toLowerCase();
 let visible=0;
 for(const country of countries){
   const matches=(!region.value || country.region===region.value) && (!q || Object.values(country).join(' ').toLowerCase().includes(q));
   byId(countryAnchor(country)).hidden=!matches;
   if(matches)visible++;
 }
 byId('country-count').textContent=visible+' 国'+(visible!==countries.length?'／共 '+countries.length+' 国':'');
 byId('no-countries').hidden=visible>0;
}
function drawCards(){
 const q=cardSearch.value.trim().toLowerCase().replace(/\s+/g,'');
 let visible=0;
 for(const card of cards){
  const campaign=campaignById.get(card.campaign);
  const words=[card.label,card.symbol,card.tarot,card.species,card.caption,card.story,campaign.title,...card.places.map(id=>countryById.get(id).name)];
  const matches=(!suit.value || suit.value===card.suit) && (!q || words.join(' ').toLowerCase().replace(/\s+/g,'').includes(q));
  byId(cardAnchor(card)).hidden=!matches;
  if(matches)visible++;
 }
 byId('no-cards').hidden=visible>0;
}
function openHash(){
 const target=byId(decodeURIComponent(location.hash.slice(1)));
 if(!(target instanceof HTMLDetailsElement))return;
 if(target.hidden) {
  if(target.classList.contains('country')){countrySearch.value='';region.value='';drawCountries();}
  else {cardSearch.value='';suit.value='';drawCards();}
 }
 target.open=true;
 requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
}
const labels=[['首府','seat'],['港口与关隘','port'],['地形与物产','resources'],['语言','language'],['宗教渊源','faith'],['特色服饰','clothing'],['历史与利害','history']];
countryEntries.innerHTML=countries.map(country=>{
 const references=cards.filter(card=>card.places.includes(country.id));
 const related=references.map(card=>`<a href="#${cardAnchor(card)}">${card.label}</a>`).join('');
 return `<details class="country" id="${countryAnchor(country)}" style="--region:${regions[country.region].color}"><summary><strong>${escape(country.name)}</strong><span>${escape(country.species)}</span></summary>
 <div class="country-body"><dl>${labels.map(([label,value])=>`<dt>${label}</dt><dd>${escape(country[value])}</dd>`).join('')}</dl>
 <button type="button" class="btn" data-country-pin="${country.id}">在地图定位</button>${related?`<div class="country-card-links"><span>关联卡面</span>${related}</div>`:''}</div></details>`;
}).join('');
region.insertAdjacentHTML('beforeend',Object.entries(regions).map(([id,{name}])=>`<option value="${id}">${escape(name)}</option>`).join(''));
byId('costume-plate').innerHTML=`<a href="assets/atlas/${costumePlate.id}.jpg"><img src="assets/atlas/${costumePlate.id}.jpg" alt="${escape(costumePlate.alt)}" width="1536" height="1024" loading="lazy"></a><figcaption>${escape(costumePlate.caption)}</figcaption>`;

for(const campaign of campaigns)layer.add(new Option(campaign.title,campaign.id));
byId('campaign-nav').innerHTML=campaigns.map(campaign=>`<a href="#${eventAnchor(campaign)}">${escape(campaign.title)}</a>`).join('');
byId('campaign-list').innerHTML=campaigns.map(campaign=>{
 const art=illustrations[campaign.art];
 return `<article id="${eventAnchor(campaign)}" class="campaign">
 <p class="campaign-date">${escape(campaign.date)}</p><h3>${escape(campaign.title)}</h3>
 <div class="campaign-layout">
 <div><p>${escape(campaign.scene)}</p><ol>${campaign.shifts.map(([title,body])=>`<li><strong>${escape(title)}</strong>　${escape(body)}</li>`).join('')}</ol>
 <button type="button" class="btn" data-campaign-layer="${campaign.id}">把路线叠在全图上</button></div>
 <figure class="strategy">
 <canvas id="strategy-${campaign.id}" width="770" height="450" role="img" aria-label="${escape(campaign.title+'路线图。'+campaign.routes.map(([name])=>name).join('，'))}"></canvas>
 <figcaption>${campaign.routes.map(route=>`<span>${lineTag(route)}${escape(route[0])}</span>`).join('')}<a class="strategy-download" data-strategy-download="${campaign.id}" href="#${eventAnchor(campaign)}" download="${campaign.id}.png">下载路线图</a></figcaption>
 </figure></div>
 ${art?`<figure class="story-art"><a href="assets/atlas/${campaign.art}.jpg"><img src="assets/atlas/${campaign.art}.jpg" alt="${escape(art.alt)}" width="1536" height="1024" loading="lazy"></a><figcaption>${escape(art.caption)}</figcaption></figure>`:''}
 </article>`;
}).join('');
byId('portrait-list').innerHTML=portraits.map(portrait=>{
 const card=cardById.get(portrait.card);
 return `<figure class="portrait"><a href="assets/atlas/${portrait.id}.jpg"><img src="assets/atlas/${portrait.id}.jpg" alt="${escape(portrait.name)}" width="1024" height="1536" loading="lazy"></a>
 <figcaption><strong>${escape(portrait.name)}</strong><a href="#${cardAnchor(card)}">${card.label} · ${escape(card.tarot)}</a>。${escape(portrait.text)}</figcaption></figure>`;
}).join('');
cardEntries.innerHTML=cards.map(card=>{
 const campaign=campaignById.get(card.campaign);
 const countriesList=card.places.map(id=>countryById.get(id));
 return `<details class="card-row" id="${cardAnchor(card)}">
 <summary><strong>${card.symbol} ${card.label} · ${escape(card.tarot)}</strong><span class="card-meta">${escape(card.species)}</span></summary>
 <div class="card-body">
 <a href="${cardGallery(card)}"><img src="assets/beasts/${card.id}.jpg" alt="${escape(card.label+' '+card.tarot)}" loading="lazy" width="256" height="350"></a>
 <div><p>${escape(card.story)}</p><ul>${countriesList.map(country=>`<li><a href="#${countryAnchor(country)}">${escape(country.name)}</a></li>`).join('')}</ul>
 <p><a href="#${eventAnchor(campaign)}">${escape(campaign.title)}</a> · <a href="${cardGallery(card)}">原牌与简介</a></p></div>
 </div></details>`;
}).join('');

map.addEventListener('click',event=>{
 const rect=map.getBoundingClientRect();
 const country=findCountry((event.clientX-rect.left)*mapWidth/rect.width,(event.clientY-rect.top)*mapHeight/rect.height);
 if(country)chooseCountry(country);
});
layer.addEventListener('change',()=>chooseCampaign(layer.value,true));
sitesBox.addEventListener('change',()=>{selected.sites=sitesBox.checked;redraw();});
byId('zoom-in').addEventListener('click',()=>zoomTo(selected.zoom*1.35));
byId('zoom-out').addEventListener('click',()=>zoomTo(selected.zoom/1.35));
byId('zoom-home').addEventListener('click',()=>{zoomTo(1);scrollBox.scrollTo(0,0);});
countrySearch.addEventListener('input',drawCountries);
region.addEventListener('change',drawCountries);
cardSearch.addEventListener('input',drawCards);
suit.addEventListener('change',drawCards);
document.addEventListener('click',event=>{
 const control=event.target.closest('[data-country-pin],[data-campaign-layer]');
 if(!control)return;
 if(control.dataset.countryPin) chooseCountry(countryById.get(control.dataset.countryPin),true);
 else chooseCampaign(control.dataset.campaignLayer,true);
 byId('map').scrollIntoView({block:'start'});
});
window.addEventListener('hashchange',openHash);
redraw();
drawCountries();
drawCards();
openHash();
for(const campaign of campaigns){
 const canvas=byId('strategy-'+campaign.id);
 renderStrategy(canvas,campaign);
 document.querySelector('[data-strategy-download="'+campaign.id+'"]').href=canvas.toDataURL('image/png');
}
document.documentElement.dataset.atlasReady='true';
document.documentElement.dataset.offLand=countriesOffLand().join(',');
