import {countries} from './kingdoms.mjs';
import {routeStyles} from './campaigns.mjs';

export const mapWidth = 1450;
export const mapHeight = 900;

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
 ['鲸声渡',1093,811,'port'],['长洲锚地',1250,868,'port']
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
 [[1221,102],[1232,132],[1239,155]],[[1344,282],[1375,303]]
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
const domains = new Map(countries.map(country=>{
 let shape=[[0,0],[mapWidth,0],[mapWidth,mapHeight],[0,mapHeight]];
 for(const rival of countries) if(rival!==country) shape=trimCell(shape,country,rival);
 return [country.id,shape.flatMap((point,i)=>texturedEdge(point,shape[(i+1)%shape.length],19,10))];
}));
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
function mountains(ctx) {
 ctx.save(); ctx.lineWidth=1.15;
 for(const range of ranges){
  for(let index=0;index<range.length;index++){
   const [x,y]=range[index], h=13+((index*11)%10);
   line(ctx,[[x-17,y+8],[x-10,y-1],[x-4,y-3],[x+1,y-h],[x+7,y-4],[x+18,y+8]]);
   ctx.strokeStyle='#5d4f3d';ctx.stroke();
   line(ctx,[[x+1,y-h],[x+1,y-5],[x+5,y-3],[x+3,y],[x+10,y+5]]);
   ctx.strokeStyle='#755c4b';ctx.stroke();
   if(y<210){line(ctx,[[x-6,y-1],[x+1,y-h],[x+6,y-3],[x+2,y-5]]);ctx.fillStyle='#e7d9bb';ctx.fill();}
  }
 }
 ctx.restore();
}
function terrain(ctx){
 const random=seededNumbers(186510);
 ctx.save();ctx.clip(land);
 for(let i=0;i<29000;i++){
  const x=random()*mapWidth,y=random()*mapHeight;
  ctx.fillStyle=i%4===0?'#1c29211b':'#fff4bd21';
  ctx.fillRect(x,y,i%12===0?2:1,1);
 }
 for(let i=0;i<1150;i++){
  const x=random()*mapWidth,y=random()*mapHeight;
  if(y<92 || (y>610&&x<410) || (y<360&&x>1010)) continue;
  const h=2.6+random()*4;
  line(ctx,[[x-h*.55,y+h*.65],[x,y-h],[x+h*.55,y+h*.65],[x,y+h*.24],[x,y+h*1.18]]);
  ctx.strokeStyle=y<360?'#44565552':'#3b5a4850';ctx.lineWidth=.85;ctx.stroke();
 }
 mountains(ctx);
 ctx.restore();
}
function hydrology(ctx) {
 for(const points of rivers){
   line(ctx,points);ctx.strokeStyle='#e6d8b2';ctx.lineWidth=4;ctx.stroke();
   ctx.strokeStyle='#57717b';ctx.lineWidth=2.1;ctx.stroke();
 }
}
function ocean(ctx){
 const color=ctx.createLinearGradient(0,0,mapWidth,mapHeight);
 color.addColorStop(0,'#223946');color.addColorStop(.55,'#254346');color.addColorStop(1,'#17313e');
 ctx.fillStyle=color;ctx.fillRect(0,0,mapWidth,mapHeight);
 ctx.save();ctx.lineWidth=.8;
 for(let y=24;y<mapHeight;y+=37){
  for(let x=11+((y*7)%39);x<mapWidth;x+=75){
   ctx.strokeStyle='rgba(153,183,170,.2)';
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+5,y-4,x+10,y);
   ctx.quadraticCurveTo(x+15,y-4,x+20,y);ctx.stroke();
  }
 }
 ctx.strokeStyle='#d4bd8e34';
 for(let x=50;x<mapWidth;x+=100){line(ctx,[[x,0],[x,mapHeight]]);ctx.stroke();}
 for(let y=50;y<mapHeight;y+=100){line(ctx,[[0,y],[mapWidth,y]]);ctx.stroke();}
 ctx.font='17px "Songti SC","SimSun",serif';ctx.textAlign='center';ctx.fillStyle='#bed1c1b5';
 for(const [name,x,y] of seas) ctx.fillText(name,x,y);
 ctx.restore();
}
function compass(ctx){
 ctx.save();ctx.translate(75,95);
 ctx.strokeStyle='#dbbf87';ctx.fillStyle='#dbbf87';ctx.lineWidth=1;
 ctx.beginPath();ctx.arc(0,0,25,0,Math.PI*2);ctx.stroke();
 for(let angle=0;angle<Math.PI*2-0.005;angle+=Math.PI/4){
  ctx.save();ctx.rotate(angle);
  line(ctx,[[0,-(angle% (Math.PI/2)<.01?36:25)],[-4,-3],[0,2],[4,-3]],true);
  ctx.stroke(); if(angle===0)ctx.fill();ctx.restore();
 }
 ctx.textAlign='center';ctx.font='15px "SimSun",serif';ctx.fillText('北',0,-47);
 ctx.restore();
}
const base = document.createElement('canvas');
base.width=mapWidth; base.height=mapHeight;
const baseCtx=base.getContext('2d');
const palette={west:'#c59b65',north:'#adc1bf',east:'#b88f7c',south:'#a6b092',free:'#b3a896'};
function paintBase(ctx){
 ocean(ctx);
 ctx.save();ctx.shadowColor='#0b151bcc';ctx.shadowBlur=20;ctx.fillStyle='#a99365';ctx.fill(land);ctx.restore();
 ctx.save();ctx.clip(land);
 for(const country of countries){
  line(ctx,domains.get(country.id),true);
  ctx.fillStyle=palette[country.region];ctx.fill();
  ctx.strokeStyle='#514c40';ctx.lineWidth=.85;ctx.stroke();
 }
 terrain(ctx);hydrology(ctx);
 ctx.restore();
 ctx.strokeStyle='#e6ce9b';ctx.lineWidth=2.15;ctx.stroke(land);
 ctx.strokeStyle='#dfcd9a';ctx.lineWidth=1;ctx.strokeRect(5,5,mapWidth-10,mapHeight-10);
 compass(ctx);
 ctx.fillStyle='#e7d4a8';ctx.font='13px "SimSun",serif';ctx.textAlign='left';
 const names=[['west','金狮诸国'],['north','北境'],['east','焰脊'],['south','熊与联盟'],['free','外围诸国']];
 names.forEach(([id,name],index)=>{
  const x=25+index*100;
  ctx.fillStyle=palette[id];ctx.fillRect(x,836,11,9);
  ctx.fillStyle='#e7d4a8';ctx.fillText(name,x+16,845);
 });
 ctx.fillText('四冠五十三年 · 国界与主要交通',25,866);
 ctx.fillText('蓝点 港埠　方点 关卡　红点 圣所',25,884);
}
paintBase(baseCtx);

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
function plates(ctx,{selected,sitesVisible=true,compact=false,campaign}={}){
 for(const country of countries){
  const isCurrent=selected===country.id;
  if(isCurrent){
   ctx.save();ctx.clip(land);line(ctx,domains.get(country.id),true);
   ctx.strokeStyle='#fff1a2';ctx.fillStyle='#ffe4ad6b';ctx.fill();ctx.lineWidth=3;ctx.stroke();ctx.restore();
  }
  if(compact && !campaign)return;
  const r=isCurrent?7:4.1;
  ctx.beginPath();ctx.arc(country.x,country.y,r,0,Math.PI*2);
  ctx.fillStyle=isCurrent?'#7d2f21':'#3f362c';ctx.strokeStyle=isCurrent?'#fff1a2':'#efe0af';ctx.lineWidth=isCurrent?2.6:1.6;ctx.fill();ctx.stroke();
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font=(isCurrent?'700 ':'600 ')+(compact?'12px':'14.5px')+' "Songti SC","Microsoft YaHei",serif';
  ctx.strokeStyle='#ebd9af';ctx.fillStyle='#2d2924';ctx.lineWidth=3.7;ctx.lineJoin='round';
  ctx.strokeText(country.short,country.x,country.y-12);
  ctx.fillText(country.short,country.x,country.y-12);
 }
 if(sitesVisible){
  ctx.font='11px "Microsoft YaHei",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
  for(const [name,x,y,kind] of sites) {
   if(compact && kind==='port') continue;
   ctx.beginPath();
   if(kind==='gate')ctx.rect(x-3,y-3,6,6);
   else ctx.arc(x,y,3.8,0,Math.PI*2);
   ctx.fillStyle=kind==='holy'?'#652d30':kind==='gate'?'#77522c':'#255872';
   ctx.strokeStyle='#f4deac';ctx.lineWidth=1.3;ctx.fill();ctx.stroke();
   ctx.strokeStyle='#dccc9e';ctx.fillStyle='#241d18';ctx.lineWidth=2.7;
   ctx.strokeText(name,x+6,y+8);ctx.fillText(name,x+6,y+8);
  }
 }
}
export function renderAtlas(canvas,options={}){
 const ctx=canvas.getContext('2d');
 ctx.save();ctx.setTransform(canvas.width/mapWidth,0,0,canvas.height/mapHeight,0,0);
 ctx.drawImage(base,0,0);
 if(options.campaign) options.campaign.routes.forEach(route=>drawRoute(ctx,route));
 plates(ctx,options);
 ctx.restore();
}
export function renderStrategy(canvas,campaign){
 const ctx=canvas.getContext('2d'), width=canvas.width, height=canvas.height;
 const points=campaign.routes.flatMap(route=>route[2]);
 const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0]));
 const minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
 const scale=Math.min(width/Math.max(365,maxX-minX+116),height/Math.max(270,maxY-minY+106));
 const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 ctx.save();ctx.fillStyle='#223d45';ctx.fillRect(0,0,width,height);
 ctx.translate(width/2,height/2);ctx.scale(scale,scale);ctx.translate(-cx,-cy);
 ctx.drawImage(base,0,0);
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
