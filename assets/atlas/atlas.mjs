import {countries,regions,countryById} from './kingdoms.mjs';
import {campaigns,campaignById,illustrations,portraits,costumePlate,routeStyles} from './campaigns.mjs';
import {cards} from './cards-data.mjs';
import {findCountry,renderAtlas,renderStrategy,mapWidth,mapHeight,countriesOffLand,modernPalette} from './cartography.mjs';
import {cities,urbanSources} from './cities.mjs';
import {eras,eraById,eraForCampaign,groupFor} from './eras.mjs';
import {paintFigure,uncertainIdentities} from './peoples.mjs';

const byId = id=>document.getElementById(id);
const embedded = Boolean(byId('kingdom-atlas'));
const campaignHeading = embedded ? 'h4' : 'h3';
const escape = value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const cardById = new Map(cards.map(card=>[card.id,card]));
const selected = {country:null,campaign:null,era:eras.at(-1),sites:true,peoples:true,zoom:1};
const map=byId('atlas-map'), scrollBox=byId('map-scroll'), preview=byId('map-preview');
const layer=byId('campaign-layer'), sitesBox=byId('show-sites'), key=byId('map-key');
const eraControl=byId('map-era'), peopleControl=byId('show-peoples'), eraSummary=byId('era-summary');
const countryEntries=byId('country-list'), region=byId('country-region'), countrySearch=byId('country-search');
const cardEntries=byId('card-list'), suit=byId('suit-filter'), cardSearch=byId('card-search');
const cityEntries=byId('city-list'), citySearch=byId('city-search');
const countryAnchor=country=>`country-${country.id}`;
const cityAnchor=country=>`city-${country.id}`;
const cardAnchor=card=>`atlas-card-${card.id}`;
const eventAnchor=campaign=>`event-${campaign.id}`;
const cardGallery=card=>`${embedded ? '' : 'cards.html'}#card-${card.id}`;
const lineTag=([,type])=>{
 const style=routeStyles[type];
 return `<span class="line-swatch" aria-hidden="true" style="color:${style.color};border-top-style:${style.dash.length?'dashed':'solid'}"></span>`;
};
function mapOptions() {
 return {selected:selected.country?.id,campaign:selected.campaign,era:selected.era,sitesVisible:selected.sites,portraitsVisible:selected.peoples};
}
function redraw() {
 renderAtlas(map,mapOptions());
 const colors=selected.era.groups.length
  ? [...selected.era.groups.map(([,name,color])=>[name,color]),['其余诸国沿用区域底色','#c2b295']]
  : Object.entries(regions).map(([id,{name}])=>[name,modernPalette[id]]);
 const colorKey=colors.map(([name,color])=>`<span><i aria-hidden="true" class="swatch" style="background:${color}"></i>${escape(name)}</span>`).join('');
 const routeKey=selected.campaign?[...new Set(selected.campaign.routes.map(([,type])=>type))].map(type=>`<span>${lineTag(['',type])}${routeStyles[type].label}</span>`).join(''):'<span>蓝点 港埠　方点 关卡　红点 圣所</span>';
 key.innerHTML=colorKey+routeKey+(selected.era.occupied?'<span>斜线 霜河暂时控制区</span>':'')+(selected.peoples&&selected.era.id==='modern'?'<a href="#identity-clues" class="identity-link">⁕ 活动点与族籍线索</a>':'');
 eraSummary.innerHTML=`<h4>${escape(selected.era.title)}</h4><p>${escape(selected.era.description)}</p><ul>${selected.era.changes.map(change=>`<li>${escape(change)}</li>`).join('')}</ul>`;
}
function focusMap(x,mapY) {
 scrollBox.scrollLeft=Math.max(0,x*map.clientWidth/mapWidth-scrollBox.clientWidth/2);
 scrollBox.scrollTop=Math.max(0,mapY*map.clientHeight/mapHeight-scrollBox.clientHeight/2);
}
function chooseCountry(country,fromList=false){
 selected.country=country;
 redraw();
 const historic=groupFor(selected.era,country);
 preview.innerHTML=`<p><strong>${escape(country.name)}</strong>${escape(country.species)} · ${escape(regions[country.region].name)}</p>
   <p>首府 ${escape(country.seat)} · 港埠与关隘 ${escape(country.port)}</p>
   ${historic?`<p>本年代归属 ${escape(historic.label)}</p>`:''}
   <p class="preview-links"><a href="#${countryAnchor(country)}">读该国完整档案</a><a href="#${cityAnchor(country)}">查看首府与城市配图</a></p>`;
 if(fromList){
  if(scrollBox.clientWidth<620&&selected.zoom<2.25)zoomTo(2.25);
  focusMap(country.x,country.y);
 }
}
function chooseCampaign(id,scroll=false){
 selected.campaign=campaignById.get(id)??null;
 layer.value=selected.campaign?.id??'';
 if(selected.campaign&&scroll){
  selected.era=eraForCampaign(selected.campaign.id);
  eraControl.value=selected.era.id;
 }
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
function drawCities(){
 const q=citySearch.value.trim().toLowerCase();
 let visible=0;
 for(const country of countries) {
  const city=cities.get(country.id);
  const words=[country.name,country.species,country.seat,country.port,...Object.values(city)];
  const matches=!q||words.join(' ').toLowerCase().includes(q);
  byId(cityAnchor(country)).hidden=!matches;
  if(matches)visible++;
 }
 byId('no-cities').hidden=visible>0;
 byId('city-count').textContent=visible+' 座'+(visible!==cities.size?'／共 '+cities.size+' 座':'');
}
function openHash(){
 const target=byId(location.hash.slice(1));
 if(!(target instanceof HTMLDetailsElement))return;
 if(target.hidden) {
  if(target.classList.contains('country')){countrySearch.value='';region.value='';drawCountries();}
  else if(target.classList.contains('city')){citySearch.value='';drawCities();}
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
 <div class="country-actions"><button type="button" class="btn" data-country-pin="${country.id}">在地图定位</button><a href="#${cityAnchor(country)}">首府与城市配图</a></div>${related?`<div class="country-card-links"><span>关联卡面</span>${related}</div>`:''}</div></details>`;
}).join('');
region.insertAdjacentHTML('beforeend',Object.entries(regions).map(([id,{name}])=>`<option value="${id}">${escape(name)}</option>`).join(''));
byId('costume-plate').innerHTML=`<a href="assets/atlas/${costumePlate.id}.jpg"><img src="assets/atlas/${costumePlate.id}.jpg" alt="${escape(costumePlate.alt)}" width="1536" height="1024" loading="lazy"></a><figcaption>${escape(costumePlate.caption)}</figcaption>`;
const cityFields=[['地形与气候','climate'],['人口构成','population'],['街道与公共空间','streets'],['建筑特色','architecture'],['物产、矿产与输入','economy'],['城市历史','history']];
cityEntries.innerHTML=countries.map(country=>{
 const city=cities.get(country.id);
 const [influence,reference]=urbanSources[city.source];
 const image=`assets/atlas/cities/${country.id}.jpg`;
 return `<details class="city country" id="${cityAnchor(country)}" style="--region:${regions[country.region].color}">
  <summary class="city-topline"><img src="${image}" width="70" height="48" alt="" loading="lazy"><span class="city-name"><strong>${escape(country.seat)}</strong><small>${escape(country.species)} · ${escape(country.name)}</small></span></summary>
  <div class="city-layout"><figure class="city-plate"><a href="${image}"><img src="${image}" width="420" height="420" loading="lazy" alt="${escape(country.seat+'的'+city.layout+'城景')}"></a>
  <figcaption>${escape(country.seat)} · ${escape(city.layout)}城景</figcaption></figure>
  <div class="city-detail"><dl>${cityFields.map(([label,value])=>`<dt>${label}</dt><dd>${escape(city[value])}</dd>`).join('')}<dt>对外交通</dt><dd>${escape(country.port)}</dd></dl>
  <p class="city-reference">建筑参考 <a href="${escape(reference)}">${escape(influence)}</a></p>
  <div class="country-actions"><a href="#${countryAnchor(country)}">返回王国档案</a><button type="button" class="btn" data-country-pin="${country.id}">在地图定位</button></div></div></div>
 </details>`;
}).join('');
byId('identity-list').innerHTML=uncertainIdentities.map(clue=>{
 const card=cardById.get(clue.card);
 return `<article><canvas id="clue-${clue.id}" width="72" height="78" aria-label="${escape(clue.label)}立绘" role="img"></canvas><div><strong>${escape(clue.label)}</strong><p>${escape(clue.where)}</p><p>${escape(clue.description)} <a href="#${cardAnchor(card)}">${escape(card.label)}</a></p></div></article>`;
}).join('');
for(const clue of uncertainIdentities)paintFigure(byId('clue-'+clue.id).getContext('2d'),clue.id,36,39,71);

for(const era of eras)eraControl.add(new Option(era.label,era.id));
eraControl.value=selected.era.id;
for(const campaign of campaigns)layer.add(new Option(campaign.title,campaign.id));
byId('campaign-nav').innerHTML=campaigns.map(campaign=>`<a href="#${eventAnchor(campaign)}">${escape(campaign.title)}</a>`).join('');
byId('campaign-list').innerHTML=campaigns.map(campaign=>{
 const art=illustrations[campaign.art];
 return `<article id="${eventAnchor(campaign)}" class="campaign">
 <p class="campaign-date">${escape(campaign.date)}</p><${campaignHeading}>${escape(campaign.title)}</${campaignHeading}>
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
eraControl.addEventListener('change',()=>{
 selected.era=eraById.get(eraControl.value);
 if(selected.country)chooseCountry(selected.country);
 else redraw();
});
sitesBox.addEventListener('change',()=>{selected.sites=sitesBox.checked;redraw();});
peopleControl.addEventListener('change',()=>{selected.peoples=peopleControl.checked;redraw();});
byId('download-map').addEventListener('click',event=>{
 event.preventDefault();
 const fallback=event.currentTarget.href;
 const edition=selected.era.id;
 const full=document.createElement('canvas');
 full.width=mapWidth*2;full.height=mapHeight*2;
 renderAtlas(full,mapOptions());
 full.toBlob(blob=>{
  if(!blob){location.href=fallback;return;}
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=`four-crowns-${edition}.png`;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 },'image/png');
});
byId('zoom-in').addEventListener('click',()=>zoomTo(selected.zoom*1.35));
byId('zoom-out').addEventListener('click',()=>zoomTo(selected.zoom/1.35));
byId('zoom-home').addEventListener('click',()=>{zoomTo(1);scrollBox.scrollTo(0,0);});
countrySearch.addEventListener('input',drawCountries);
region.addEventListener('change',drawCountries);
cardSearch.addEventListener('input',drawCards);
citySearch.addEventListener('input',drawCities);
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
drawCities();
openHash();
for(const campaign of campaigns){
 const canvas=byId('strategy-'+campaign.id);
 renderStrategy(canvas,campaign);
 document.querySelector('[data-strategy-download="'+campaign.id+'"]').href=canvas.toDataURL('image/png');
}
document.documentElement.dataset.atlasReady='true';
document.documentElement.dataset.offLand=countriesOffLand().join(',');
