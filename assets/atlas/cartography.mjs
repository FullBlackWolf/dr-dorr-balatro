import {countries} from './kingdoms.mjs';
import {routeStyles} from './campaigns.mjs';
import {eraById, eraForCampaign, groupFor} from './eras.mjs';
import {courtProfiles} from './court-portraits.mjs';
import {createTerrainRelief, geographicLabels, paintClimates, paintRidges, paintRoutes, smoothLine} from './atlas-relief.mjs';
import {figureFrames} from './map-figures.mjs';

// Localize drawing and measurement together, without changing map coordinates or data.
const localizedContexts=new WeakMap();
function localizedContext(context){
 if(!context)return context;if(localizedContexts.has(context))return localizedContexts.get(context);
 const proxy=new Proxy(context,{get(target,key){const value=Reflect.get(target,key,target);if(typeof value!=='function')return value;if(['fillText','strokeText','measureText'].includes(key))return (text,...args)=>value.call(target,globalThis.DorrI18n?.t(text)??text,...args);return value.bind(target);},set(target,key,value){return Reflect.set(target,key,value,target);}});localizedContexts.set(context,proxy);return proxy;
}
export const mapWidth = 1450;
export const mapHeight = 900;
const courtMiniatures=new Map();
let speciesAlbum;

async function loadMiniature(directory,name,id,target) {
 const image=new Image();
 image.src=new URL('./'+directory+'/'+name,import.meta.url);
 try { await image.decode(); target.set(id,image); } catch {}
}

export async function loadAtlasMiniatures() {
 const album=new Image();
 album.src=new URL('./map-figures.png',import.meta.url);
 await Promise.all([
  ...courtProfiles.map(({id})=>loadMiniature('portraits',id+'-mark.jpg',id,courtMiniatures)),
  album.decode().then(()=>{speciesAlbum=album;},()=>{})
 ]);
 return speciesAlbum?Object.keys(figureFrames).length:0;
}

const shores = [
 'M89 213 L118 186 172 166 232 147 273 128 298 108 342 63 392 35 471 65 519 47 583 60 621 52 653 75 715 64 750 97 807 82 851 153 833 192 885 227 867 264 893 304 867 351 923 383 876 418 892 456 954 503 947 544 900 558 911 607 883 645 824 660 794 691 737 687 705 746 648 773 590 752 537 782 474 767 420 747 381 770 307 754 245 759 195 720 135 683 104 639 116 599 79 574 111 531 76 482 122 442 116 411 82 385 118 351 98 302 111 266 Z',
 'M883 701 L903 674 930 692 943 730 915 752 881 751 855 730 Z',
 'M957 738 L986 728 1011 745 1025 775 993 795 950 785 943 764 Z',
 'M901 324 L929 318 945 334 930 352 916 351 896 339 Z',
 'M937 244 L956 221 978 239 973 260 948 273 930 257 Z',
 'M1035 181 L1075 150 1120 163 1147 143 1165 194 1160 232 1180 263 1161 298 1109 304 1091 286 1057 277 1038 251 1008 236 Z',
 'M1180 108 L1203 87 1221 45 1258 66 1278 102 1265 137 1286 157 1287 211 1270 238 1281 264 1252 294 1249 331 1218 355 1190 347 1172 316 1160 287 1176 249 1180 226 1169 208 1185 178 1163 154 Z',
 'M1289 251 L1323 208 1353 224 1375 265 1393 284 1419 314 1427 352 1401 365 1375 357 1358 336 1329 332 1301 317 1276 292 Z',
 'M1090 357 L1129 335 1164 351 1171 389 1149 411 1107 433 1080 399 Z',
 'M1315 402 L1344 382 1383 407 1400 436 1374 470 1332 479 1300 452 Z',
 'M1084 480 L1116 463 1150 484 1166 515 1131 540 1089 526 1072 507 Z',
 'M1212 555 L1239 534 1257 551 1290 565 1310 591 1282 613 1249 626 1217 610 1198 581 Z',
 'M1076 792 L1100 777 1124 777 1146 798 1142 820 1103 826 1077 815 Z',
 'M1191 844 L1207 822 1245 827 1272 852 1254 876 1218 885 1189 872 Z'
 ,'M34 641 L53 633 75 642 88 664 73 681 53 686 30 671 Z'
];
function texturedEdge(a,b,spacing,strength){
 const x1=Math.round(a[0]*64)/64,y1=Math.round(a[1]*64)/64;
 const x2=Math.round(b[0]*64)/64,y2=Math.round(b[1]*64)/64;
 const forward=x1<x2||x1===x2&&y1<y2;
 const dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy);
 const count=Math.max(1,Math.round(length/spacing));
 if(count===1)return [a];
 const random=seededNumbers(Math.round((x1+x2)*127+(y1+y2)*541));
 const offsets=Array.from({length:count-1},()=> (random()-.5)*strength);
 if(!forward)offsets.reverse();
 return [a,...offsets.map((offset,i)=>{
  const t=(i+1)/count, side=(forward?1:-1)*offset/length;
  return [x1+t*dx-dy*side,y1+t*dy+dx*side];
 })];
}
function softenCorners(points){
 const coast=new Path2D();
 const between=([x,y],[tx,ty])=>[x+(tx-x)*.31,y+(ty-y)*.31];
 coast.moveTo(...between(points[0],points.at(-1)));
 for(let i=0;i<points.length;i++){
  const here=points[i],next=points[(i+1)%points.length];
  coast.quadraticCurveTo(...here,...between(here,next));
  coast.lineTo(...between(next,here));
 }
 coast.closePath();
 return coast;
}
const land = new Path2D();
for(const shore of shores) {
 const points=[...shore.matchAll(/(\d+) (\d+)/g)].map(([,x,y])=>[Number(x),Number(y)]);
 land.addPath(softenCorners(points.flatMap((point,i)=>texturedEdge(point,points[(i+1)%points.length],13,14))));
}

export const sites = [
 ['霜河关',544,282,'gate'],['白阶关',370,205,'gate'],['心树',482,105,'holy'],
 ['金钟港',117,355,'port'],['双秤外港',106,402,'port'],['铜麦河港',401,385,'port'],
 ['白湾港',507,65,'port'],['雪隙烽线',397,163,'gate'],['三水城河港',625,492,'port'],
 ['精盐浅槽',776,673,'gate'],['芦梢河港',655,592,'port'],['红角河港',702,412,'port'],
 ['无旗港',824,551,'port'],['海岬渡口',882,723,'port'],['青礁深港',991,787,'port'],
 ['信塔港',950,260,'port'],['黑礁外泊',923,347,'port'],['黑炉深港',1054,271,'port'],
 ['盐崖曲港',1258,191,'port'],['星潮港',1361,255,'port'],['羽潮外港',1379,454,'port'],
 ['月门港',1134,533,'port'],['深鳞港',1277,601,'port'],['旧圣堂废墟',562,400,'holy'],
 ['鲸声渡',1093,811,'port'],['长洲锚地',1250,868,'port'],['石翼小泊',51,675,'port']
];
const seas = [['北白海',204,109],['西湾',62,721],['雾鸥海峡',991,421],['沉钟海',1154,688],['南渡洋',674,829],['旧帝外海',1345,109]];
const rivers = [
 [[454,162],[476,207],[505,229],[544,282],[571,300],[630,309],[702,316],[776,329],[852,349],[879,351]],
 [[375,276],[373,324],[401,385],[437,409],[478,454],[537,481],[604,517],[643,583],[697,606],[740,627],[824,641],[883,645]],
 [[722,318],[714,367],[702,412],[694,448],[656,465],[625,492],[604,517]],
 [[467,587],[514,570],[559,556],[604,517]],
 [[623,710],[637,660],[690,642],[740,627]],
 [[1171,262],[1211,281],[1246,283]], [[1335,262],[1362,286],[1392,316]]
];
const ranges = [
 [[289,177],[333,164],[384,159],[416,167],[460,173]],
 [[504,94],[567,110],[622,134],[671,125],[714,102],[771,111]],
 [[761,291],[782,269],[817,232],[838,207]],
 [[476,447],[488,479],[513,523],[562,547]],
 [[640,431],[686,448],[731,464],[769,449]],
 [[1075,185],[1115,197],[1138,211]],
 [[1221,102],[1232,132],[1239,155]],[[1344,282],[1375,303]],
 [[168,226],[206,243],[253,273],[271,290]],
 [[257,436],[290,461],[326,485],[349,493]],
 [[809,343],[842,365],[867,391]]
];

function trimCell(cell, center, rival) {
 const nx=rival.x-center.x, ny=rival.y-center.y;
 const cutoff=(rival.x**2+rival.y**2-center.x**2-center.y**2)/2;
 const distance=([x,y])=>x*nx+y*ny-cutoff;
 const output=[];
 for(let i=0;i<cell.length;i++){
   const start=cell[i], end=cell[(i+1)%cell.length];
   const left=distance(start), right=distance(end);
   if(left<=0) output.push(start);
   if((left<=0)!==(right<=0)){
     const fraction=left/(left-right);
     output.push([start[0]+fraction*(end[0]-start[0]),start[1]+fraction*(end[1]-start[1])]);
   }
 }
 return output;
}
const rawDomains = new Map(countries.map(country=>{
 let shape=[[0,0],[mapWidth,0],[mapWidth,mapHeight],[0,mapHeight]];
 for(const rival of countries) if(rival!==country) shape=trimCell(shape,country,rival);
 return [country.id,shape];
}));
const domains=new Map([...rawDomains].map(([id,shape])=>[id,shape.flatMap((point,i)=>texturedEdge(point,shape[(i+1)%shape.length],19,10))]));
const borders=new Map();
for(const [id,shape] of rawDomains){
 for(let i=0;i<shape.length;i++){
  const a=shape[i],b=shape[(i+1)%shape.length];
  const key=[a,b].map(point=>point.map(n=>n.toFixed(4)).join(',')).sort().join('|');
  if(!borders.has(key))borders.set(key,{points:[...texturedEdge(a,b,19,10),b],owners:[]});
  borders.get(key).owners.push(id);
 }
}
const domainPaths = new Map([...domains].map(([id, points])=>{
 const path=new Path2D();
 points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
 path.closePath();
 return [id,path];
}));

function line(ctx,points,close=false){
 ctx.beginPath();
 points.forEach(([x,y],index)=>index?ctx.lineTo(x,y):ctx.moveTo(x,y));
 if(close) ctx.closePath();
}
function seededNumbers(seed){
 let state=seed;
 return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296;};
}
const relief = createTerrainRelief(mapWidth,mapHeight,ranges);
const naturalLinework = document.createElement('canvas');
naturalLinework.width=mapWidth*2;naturalLinework.height=mapHeight*2;
function paintNaturalLinework(ctx){
 ctx.scale(2,2);ctx.save();ctx.clip(land);
 const random=seededNumbers(186510);
 for(let i=0;i<23000;i++){
  const x=random()*mapWidth,y=random()*mapHeight;
  ctx.fillStyle=i%4===0?'#53392827':'#fff4ca32';
  ctx.fillRect(x,y,i%15===0?1.6:.75,.8);
 }
 paintClimates(ctx);
 paintRidges(ctx,ranges);
 hydrology(ctx);
 ctx.restore();
}
function hydrology(ctx) {
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 rivers.forEach((points,i)=>{
  const main=i<2;
  smoothLine(ctx,points);ctx.strokeStyle=main?'#e5ddb5':'#dbd4b289';ctx.lineWidth=main?5.1:2.6;ctx.stroke();
  ctx.strokeStyle=main?'#426a71':'#52797d';ctx.lineWidth=main?2.55:1.32;ctx.stroke();
  if(main){ctx.strokeStyle='#99bdba80';ctx.lineWidth=.76;ctx.stroke();}
 });
 ctx.restore();
}
paintNaturalLinework(localizedContext(naturalLinework.getContext('2d')));
function ocean(ctx){
 const color=ctx.createLinearGradient(0,0,mapWidth,mapHeight);
 color.addColorStop(0,'#92aba5');color.addColorStop(.40,'#b0c0a9');color.addColorStop(.7,'#a8b8a0');color.addColorStop(1,'#829e99');
 ctx.fillStyle=color;ctx.fillRect(0,0,mapWidth,mapHeight);
 const edge=ctx.createRadialGradient(mapWidth*.48,mapHeight*.5,290,mapWidth*.5,mapHeight*.49,830);
 edge.addColorStop(0,'#edd6a900');edge.addColorStop(.8,'#d7b98748');edge.addColorStop(1,'#80604499');
 ctx.fillStyle=edge;ctx.fillRect(0,0,mapWidth,mapHeight);
 ctx.save();ctx.lineWidth=.8;
 const grit=seededNumbers(918273);
 for(let i=0;i<18700;i++){
  ctx.fillStyle=i%4===0?'#5e674d26':'#f4e4b833';
  ctx.fillRect(grit()*mapWidth,grit()*mapHeight,1+grit()*3,1+grit());
 }
 for(let y=23;y<mapHeight;y+=29){
  for(let x=11+((y*7)%39);x<mapWidth;x+=52){
   const waveX=x+(grit()-.5)*15,waveY=y+(grit()-.5)*12,length=7+grit()*21;
   ctx.strokeStyle=grit()<.65?'#324f504f':'#e7e7c694';
   ctx.beginPath();ctx.moveTo(waveX,waveY);ctx.quadraticCurveTo(waveX+length*.27,waveY-3,waveX+length*.61,waveY);
   ctx.quadraticCurveTo(waveX+length*.8,waveY+1.5,waveX+length,waveY-.6);ctx.stroke();
  }
 }
 ctx.strokeStyle='#55493b25';
 for(let x=50;x<mapWidth;x+=100){line(ctx,[[x,0],[x,mapHeight]]);ctx.stroke();}
 for(let y=50;y<mapHeight;y+=100){line(ctx,[[0,y],[mapWidth,y]]);ctx.stroke();}
 for(const [width,tint] of [[29,'#e4dbaf53'],[18,'#d2d1a9b8'],[10,'#c5c59cbf'],[4,'#f1e3b9']]){
  ctx.lineWidth=width;ctx.strokeStyle=tint;ctx.stroke(land);
 }
 ctx.lineWidth=1;ctx.setLineDash([2.5,4]);ctx.strokeStyle='#53726971';ctx.stroke(land);
 ctx.restore();
}
function compass(ctx){
 ctx.save();ctx.translate(83,100);
 ctx.fillStyle='#e9d3a686';ctx.beginPath();ctx.arc(0,0,41,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#5e3e2c';ctx.fillStyle='#5e3e2c';ctx.lineWidth=.9;
 for(const radius of [27,34,38]){ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();}
 for(let i=0;i<24;i++){
  const angle=i*Math.PI/12;
  line(ctx,[[Math.sin(angle)*34,Math.cos(angle)*34],[Math.sin(angle)*37,Math.cos(angle)*37]]);ctx.stroke();
 }
 for(let angle=0;angle<Math.PI*2-0.005;angle+=Math.PI/4){
  ctx.save();ctx.rotate(angle);
  const length=angle%(Math.PI/2)<.01?48:29;
  line(ctx,[[0,-length],[-5,-2],[0,3]],true);ctx.fillStyle=angle===0?'#764337':'#365458';ctx.fill();ctx.stroke();
  line(ctx,[[0,-length],[5,-2],[0,3]],true);ctx.fillStyle='#e6cca0';ctx.fill();ctx.stroke();ctx.restore();
 }
 ctx.textAlign='center';ctx.font='700 13px "SimSun",serif';ctx.fillStyle='#51352a';ctx.textBaseline='middle';
 for(const [text,x,y] of [['北',0,-60],['南',0,57],['东',60,0],['西',-60,0]])ctx.fillText(text,x,y);
 ctx.restore();
}
function mapLabels(ctx,era,physical){
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 for(const [name,x,y] of seas){
  ctx.font='600 17px "Songti SC","SimSun",serif';ctx.lineWidth=3;
  ctx.strokeStyle='#b9c2a8';ctx.fillStyle='#344e4d';
  ctx.strokeText(name,x,y);ctx.fillText(name,x,y);
 }
 for(const [name,x,y,angle] of geographicLabels){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle*Math.PI/180);
  ctx.font='600 11px "Songti SC","SimSun",serif';ctx.lineWidth=2.15;
  ctx.strokeStyle='#dfc9a1';ctx.fillStyle='#694d3e';
  ctx.strokeText(name,0,0);ctx.fillText(name,0,0);ctx.restore();
 }
 const cx=1215,cy=739,w=222,h=61;
 line(ctx,[[cx-w/2,cy-h/2+8],[cx-w/2+12,cy-h/2],[cx+w/2-12,cy-h/2],[cx+w/2,cy-h/2+8],[cx+w/2,cy+h/2-8],[cx+w/2-12,cy+h/2],[cx-w/2+12,cy+h/2],[cx-w/2,cy+h/2-8]],true);
 ctx.fillStyle='#e9d4aa';ctx.fill();ctx.strokeStyle='#74543c';ctx.lineWidth=1.5;ctx.stroke();
 ctx.strokeStyle='#a57f56';ctx.lineWidth=.64;ctx.strokeRect(cx-w/2+9,cy-h/2+5,w-18,h-10);
 ctx.fillStyle='#534030';ctx.font='700 23px "Songti SC","SimSun",serif';ctx.fillText('四 冠 诸 国',cx,cy-8);
 ctx.font='12px "Microsoft YaHei",sans-serif';ctx.fillText(physical?'山川地形图':era.label,cx,cy+15);
 ctx.restore();
}
const base = document.createElement('canvas');
const baseScale=1.5;
base.width=mapWidth*baseScale; base.height=mapHeight*baseScale;
const baseCtx=localizedContext(base.getContext('2d'));
export const modernPalette={west:'#c69257',north:'#9eb6b5',east:'#bc8b78',south:'#a6ac7e',free:'#c2b295'};
const modern=eraById.get('modern');
const baseCache=new Map([['modern',base]]);
function paintBase(ctx,era,physical=false){
 ctx.setTransform(baseScale,0,0,baseScale,0,0);
 ocean(ctx);
 ctx.save();ctx.shadowColor='#47393170';ctx.shadowBlur=8;ctx.shadowOffsetY=2;ctx.fillStyle='#a79362';ctx.fill(land);ctx.restore();
 ctx.save();ctx.clip(land);
 const owners=new Map();
 if(physical){ctx.fillStyle='#cfbf8f';ctx.fill(land);}
 else for(const country of countries){
  line(ctx,domains.get(country.id),true);
  const group=groupFor(era,country);
  owners.set(country.id,group?.key??country.id);
  ctx.fillStyle=group?.color??modernPalette[country.region];ctx.fill();
  ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.8;ctx.stroke();
 }
 ctx.drawImage(relief,0,0,mapWidth,mapHeight);
 if(!physical)for(const {points,owners:members} of borders.values()){
  if(members.length!==2||owners.get(members[0])===owners.get(members[1]))continue;
  line(ctx,points);ctx.strokeStyle='#694d38bc';ctx.lineWidth=era.groups.length?1.35:1.05;
  ctx.setLineDash([4,1.35]);ctx.stroke();ctx.setLineDash([]);
 }
 ctx.drawImage(naturalLinework,0,0,mapWidth,mapHeight);
 if(!physical)for(const occupied of era.occupied??[]){
  line(ctx,occupied,true);ctx.fillStyle='#b66a46ba';ctx.fill();
  ctx.save();ctx.clip();
  for(let x=455;x<620;x+=8){
   line(ctx,[[x,250],[x-65,324]]);ctx.strokeStyle='#633721a0';ctx.lineWidth=1;ctx.stroke();
  }
  ctx.restore();
  line(ctx,occupied,true);ctx.lineWidth=1.6;ctx.strokeStyle='#75402a';ctx.stroke();
 }
 ctx.restore();
 ctx.strokeStyle='#4b5041';ctx.lineWidth=1.55;ctx.stroke(land);
 if(!physical)for(const points of era.outlines??[]){
  ctx.save();ctx.setLineDash([9,5]);line(ctx,points);ctx.strokeStyle='#7b4730';ctx.lineWidth=2;ctx.stroke();ctx.restore();
 }
 ctx.strokeStyle='#644a34';ctx.lineWidth=2.1;ctx.strokeRect(4,4,mapWidth-8,mapHeight-8);
 ctx.strokeStyle='#d8bd88';ctx.lineWidth=1.3;ctx.strokeRect(7.3,7.3,mapWidth-14.6,mapHeight-14.6);
 ctx.strokeStyle='#705335';ctx.lineWidth=.7;ctx.strokeRect(11,11,mapWidth-22,mapHeight-22);
 compass(ctx);
 mapLabels(ctx,era,physical);
 ctx.fillStyle='#51352a';ctx.font='13px "SimSun",serif';ctx.textAlign='left';
 const names=physical?[['山脊与高原','#9f8a6b'],['林地与湿地','#7f965f'],['河道与浅海','#739b99']]:era.groups.length
  ? era.groups.map(([,label,color])=>[label,color])
  : [['west','金狮诸国'],['north','北境'],['east','焰脊'],['south','熊与联盟'],['free','外围诸国']].map(([id,name])=>[name,modernPalette[id]]);
 const keyWidth=Math.max(315,names.reduce((width,[name])=>width+ctx.measureText(name).width+27,12));
 ctx.fillStyle='#ead5abdf';ctx.fillRect(23,820,keyWidth,65);ctx.strokeStyle='#8c6748';ctx.lineWidth=.9;ctx.strokeRect(23,820,keyWidth,65);
 ctx.fillStyle='#51352a';
 let x=34;
 for(const [name,color] of names){
  ctx.fillStyle=color;ctx.fillRect(x,830,11,9);
  ctx.fillStyle='#51352a';ctx.fillText(name,x+16,839);
  x+=ctx.measureText(name).width+27;
 }
 ctx.fillText('城旗 国都　蓝锚 港埠　方塔 关卡　赤纹 圣所',34,858);
 ctx.fillText('棕色虚线 商道　蓝灰虚线 航路',34,876);
 ctx.resetTransform();
}
paintBase(baseCtx,modern);
function mapFor(era,physical){
 const key=physical?'relief':era.id;
 if(!baseCache.has(key)){
  const drawing=document.createElement('canvas');
  drawing.width=base.width;drawing.height=base.height;
  paintBase(localizedContext(drawing.getContext('2d')),era,physical);
  if(baseCache.size>=5)baseCache.delete([...baseCache.keys()].find(id=>id!=='modern'));
  baseCache.set(key,drawing);
 }
 return baseCache.get(key);
}

function drawRoute(ctx,[,type,points],mini=false) {
 const style=routeStyles[type];
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 line(ctx,points);ctx.strokeStyle='#292120dd';ctx.lineWidth=mini?6:8;ctx.stroke();
 ctx.setLineDash(style.dash);ctx.strokeStyle=style.color;ctx.lineWidth=mini?3.3:4;ctx.stroke();
 ctx.setLineDash([]);
 const last=points.at(-1), before=points.at(-2);
 const dx=last[0]-before[0],dy=last[1]-before[1];
 ctx.translate(before[0]+dx*.63,before[1]+dy*.63);ctx.rotate(Math.atan2(dy,dx));
 line(ctx,[[3,0],[-9,-5],[-6,0],[-9,5]],true);ctx.fillStyle=style.color;ctx.fill();
 ctx.restore();
}
function citySymbol(ctx,x,y,chosen=false,compact=false){
 if(compact) {
  ctx.beginPath();ctx.arc(x,y,2.8,0,Math.PI*2);ctx.fillStyle='#302c24';ctx.fill();
  ctx.strokeStyle='#ecdcaa';ctx.lineWidth=1;ctx.stroke();
  return;
 }
 ctx.save();ctx.translate(x,y);
 if(chosen){
  ctx.fillStyle='#e9b77292';ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();
 }
 line(ctx,[[-5,4],[-5,-1],[-3,-1],[-3,-4],[-1,-4],[-1,-1],[1,-1],[1,-3],[3,-3],[3,-1],[5,-1],[5,4]],true);
 ctx.fillStyle=chosen?'#a65438':'#715540';ctx.fill();
 ctx.strokeStyle='#f1ddac';ctx.lineWidth=.85;ctx.stroke();
 line(ctx,[[0,-4],[0,-8],[5,-7],[0,-6]],true);
 ctx.fillStyle='#a6603d';ctx.fill();
 ctx.restore();
}
function siteSymbol(ctx,x,y,kind){
 ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
 if(kind==='port'){
  const parts=[[[-4,0],[-3,2],[0,4],[3,2],[4,0]],[[0,-2.5],[0,3.2]],[[-2.2,-.5],[2.2,-.5]]];
  for(const stroke of parts){
   line(ctx,stroke);ctx.strokeStyle='#e9dfb7';ctx.lineWidth=2.5;ctx.stroke();
   ctx.strokeStyle='#365a63';ctx.lineWidth=1.2;ctx.stroke();
  }
  ctx.beginPath();ctx.arc(0,-3.9,1.1,0,Math.PI*2);ctx.stroke();
 }else if(kind==='gate'){
  line(ctx,[[-4,4],[-4,-4],[-1.7,-4],[-1.7,-2],[1.6,-2],[1.6,-4],[4,-4],[4,4]],true);
  ctx.fillStyle='#87634a';ctx.fill();ctx.strokeStyle='#f3dfb4';ctx.lineWidth=1;ctx.stroke();
  line(ctx,[[0,3],[0,.6]]);ctx.strokeStyle='#e6caa2';ctx.stroke();
 }else{
  line(ctx,[[0,-5],[4.3,0],[0,5],[-4.3,0]],true);
  ctx.fillStyle='#98504a';ctx.fill();ctx.strokeStyle='#f0d7a8';ctx.lineWidth=1;ctx.stroke();
 }
 ctx.restore();
}
function drawCountryMiniature(ctx,country,selected){
 const sprite=figureFrames[country.id];
 if(!speciesAlbum||!sprite)return null;
 const [sx,sy,sw,sh]=sprite;
 const maxHeight=selected?53:43, maxWidth=selected?53:41;
 const scale=Math.min(maxHeight/sh,maxWidth/sw);
 const width=sw*scale,height=sh*scale;
 const x=country.x-17-width/2,y=country.y+13-height;
 ctx.save();
 ctx.shadowColor='#452a276e';ctx.shadowBlur=1.5;ctx.shadowOffsetY=.6;
 ctx.drawImage(speciesAlbum,sx,sy,sw,sh,x,y,width,height);ctx.restore();
 return {x,y,w:width,h:height};
}
export function renderSpeciesDetail(canvas,id){
 if(!speciesAlbum||!figureFrames[id])return;
 const [sx,sy,w,h]=figureFrames[id];
 const scale=Math.min((canvas.width-10)/w,(canvas.height-6)/h);
 const ctx=localizedContext(canvas.getContext('2d'));
 ctx.drawImage(speciesAlbum,sx,sy,w,h,(canvas.width-w*scale)/2,canvas.height-h*scale-3,w*scale,h*scale);
}
function placeLabel(ctx,text,x,y,occupied,fontSize,kind){
 ctx.font=(kind==='port'?'500 ':'700 ')+fontSize+'px "Songti SC","Microsoft YaHei",serif';
 ctx.textAlign='center';ctx.textBaseline='middle';
 const width=ctx.measureText(text).width+4,height=fontSize+3;
 const center=kind==='port'?[[x+width/2+8,y+8],[x-width/2-7,y+8],[x+width/2+7,y-6],[x,y+15],[x,y-14]]:
  [[x+width/2+8,y-8],[x,y-15],[x+width/2+8,y+7],[x-width/2-7,y-10],[x,y+16],[x,y-24]];
 let best=null,minimum=Infinity;
 for(const [cx,cy] of center){
  const box={x:cx-width/2,y:cy-height/2,w:width,h:height};
  const overlap=occupied.reduce((total,other)=>{
   const w=Math.min(box.x+box.w,other.x+other.w)-Math.max(box.x,other.x);
   const h=Math.min(box.y+box.h,other.y+other.h)-Math.max(box.y,other.y);
   return total+(w>0&&h>0?w*h:0);
  },0);
  const edge=box.x<14||box.y<14||box.x+width>mapWidth-14||box.y+height>mapHeight-15;
  const score=overlap+(edge?1000:0);
  if(score<minimum){minimum=score;best={box,cx,cy};}
  if(score===0)break;
 }
 occupied.push(best.box);
 ctx.strokeStyle=kind==='port'?'#ecdab5':'#f1dfb8';ctx.fillStyle=kind==='port'?'#4a3b2c':'#322820';
 ctx.lineWidth=kind==='port'?2.4:3.55;ctx.lineJoin='round';
 ctx.strokeText(text,best.cx,best.cy);ctx.fillText(text,best.cx,best.cy);
}
function plates(ctx,{selected,sitesVisible=true,compact=false,portraitsVisible=false,era=modern}={}){
 const occupied=[];
 if(selected){
  const domain=domains.get(selected);
  ctx.save();ctx.clip(land);line(ctx,domain,true);
  ctx.strokeStyle='#fff2c0';ctx.fillStyle='#ffe9ad69';ctx.fill();ctx.lineWidth=2.65;ctx.stroke();ctx.restore();
 }
 if(portraitsVisible&&!compact){
  for(const country of countries){
   const bounds=drawCountryMiniature(ctx,country,country.id===selected);
   if(bounds)occupied.push(bounds);
  }
 }
 for(const country of countries){
  citySymbol(ctx,country.x,country.y,country.id===selected,compact);
 }
 if(sitesVisible)for(const [,x,y,kind] of sites){
  if(compact&&kind==='port')continue;
  siteSymbol(ctx,x,y,kind);occupied.push({x:x-4,y:y-4,w:8,h:8});
 }
 const showCourt=portraitsVisible&&!compact&&era.id==='modern';
 if(showCourt)for(const {point:[x,y]} of courtProfiles)occupied.push({x:x-10,y:y-10,w:20,h:20});
 for(const country of countries)placeLabel(ctx,country.short,country.x,country.y,occupied,compact?10:14.1,'country');
 if(sitesVisible)for(const [name,x,y,kind] of sites){
  if(compact&&kind==='port')continue;
  placeLabel(ctx,name,x,y,occupied,compact?8.9:10.75,'port');
 }
 if(showCourt){
  for(const profile of courtProfiles){
   const [x,y]=profile.point;
   const portrait=courtMiniatures.get(profile.id);
   ctx.save();
   ctx.beginPath();ctx.arc(x,y,10.2,0,Math.PI*2);ctx.clip();
   ctx.fillStyle='#8a6243';ctx.fillRect(x-11,y-11,22,22);
   if(portrait)ctx.drawImage(portrait,x-11,y-11,22,22);
   ctx.restore();
   ctx.beginPath();ctx.arc(x,y,10.2,0,Math.PI*2);ctx.strokeStyle='#a66b38';ctx.lineWidth=1.5;ctx.stroke();
   placeLabel(ctx,profile.label,x,y,occupied,10.9,'port');
  }
 }
}
export function renderAtlas(canvas,options={}){
 const ctx=localizedContext(canvas.getContext('2d'));
 const era=options.era??modern;
 ctx.save();ctx.setTransform(canvas.width/mapWidth,0,0,canvas.height/mapHeight,0,0);
 ctx.drawImage(mapFor(era,options.physical),0,0,mapWidth,mapHeight);
 if(options.routesVisible ?? true)paintRoutes(ctx,land);
 if(options.campaign) options.campaign.routes.forEach(route=>drawRoute(ctx,route));
 plates(ctx,options);
 ctx.restore();
}
export function renderStrategy(canvas,campaign){
 const ctx=localizedContext(canvas.getContext('2d')), width=canvas.width, height=canvas.height;
 const points=campaign.routes.flatMap(route=>route[2]);
 const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0]));
 const minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
 const scale=Math.min(width/Math.max(365,maxX-minX+116),height/Math.max(270,maxY-minY+106));
 const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 ctx.save();ctx.fillStyle='#e5cfa3';ctx.fillRect(0,0,width,height);
 ctx.translate(width/2,height/2);ctx.scale(scale,scale);ctx.translate(-cx,-cy);
 ctx.drawImage(mapFor(eraForCampaign(campaign.id)),0,0,mapWidth,mapHeight);
 campaign.routes.forEach(route=>drawRoute(ctx,route,true));
 plates(ctx,{campaign,compact:true});
 ctx.restore();
 ctx.strokeStyle='#cca976';ctx.lineWidth=1.5;ctx.strokeRect(5,5,width-10,height-10);
}
export function findCountry(x,y){
 const marker=countries.reduce((nearest,entry)=>{
  const distance=(x-entry.x)**2+(y-entry.y)**2;
  return distance<nearest.distance?{entry,distance}:nearest;
 },{entry:null,distance:Infinity});
 if(marker.distance<21**2) return marker.entry;
 if(!baseCtx.isPointInPath(land,x,y)) return null;
 return countries.find(country=>baseCtx.isPointInPath(domainPaths.get(country.id),x,y))??marker.entry;
}
export function countriesOffLand(){
 return countries.filter(entry=>!baseCtx.isPointInPath(land,entry.x,entry.y)).map(entry=>entry.id);
}
