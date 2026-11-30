// Relative terrain follows the established range lines and climate of the gazetteer.
export const geographicLabels = [
 ['雪隙山脉',335,151,-7],['北境针林',652,161,3],['东缘竹岭',831,219,-31],
 ['西境铜岭',234,299,-12],['铜麦冲积原',340,419,-6],['三水河谷',630,531,11],
 ['南部雨影原',314,670,0],['三水南山',729,453,9],['焰脊北火脊',1236,74,-19],
 ['灰谷熔岩台',1219,336,-5],['深鳞礁链',1293,625,5]
];

export const overlandRoutes = [
 [[117,355],[194,334],[239,281],[277,237],[327,221],[370,194],[401,191],[465,162],[508,138]],
 [[194,334],[231,371],[275,392],[324,376],[374,362],[419,374],[492,400],[533,387],[576,367]],
 [[374,362],[426,324],[486,302],[544,282],[538,254],[533,238],[508,138],[507,65]],
 [[544,282],[584,253],[636,227],[688,209],[730,191],[771,155],[801,121]],
 [[533,238],[548,179],[581,143],[621,104],[579,80],[510,76],[459,83],[406,78]],
 [[117,355],[127,415],[164,454],[206,479],[248,507],[281,537],[322,577],[372,598],[457,601]],
 [[275,392],[328,420],[387,463],[434,487],[474,506],[545,507],[616,464],[654,438],[711,387]],
 [[387,463],[390,507],[385,562],[367,605],[340,638],[310,674],[270,724]],
 [[616,464],[662,473],[686,491],[730,507],[756,527],[810,534],[824,551]],
 [[545,507],[525,552],[521,586],[539,623],[566,656],[599,675],[640,688],[687,704]],
 [[457,601],[422,645],[420,699],[478,717],[530,730],[556,696],[566,656],[601,623],[643,583]],
 [[643,583],[675,592],[704,604],[738,624],[778,649],[818,634],[872,614]],
 [[1104,232],[1132,242],[1170,268],[1194,315],[1221,261],[1223,190],[1234,143],[1238,111]],
 [[1323,257],[1348,271],[1389,329]]
];

export const seaLanes = [
 [[117,355],[54,406],[35,515],[51,675],[197,786],[447,817],[713,775],[882,723]],
 [[507,65],[586,31],[839,49],[950,260],[923,347],[979,443],[972,516],[824,551]],
 [[882,723],[936,699],[991,787],[1093,811],[1250,868]],
 [[824,551],[966,586],[1082,560],[1134,533],[1178,565],[1277,601]],
 [[1054,271],[990,304],[923,347],[1031,365],[1132,440],[1134,533]],
 [[1258,191],[1310,171],[1361,255],[1428,354],[1401,416],[1379,454],[1351,531],[1277,601]]
];

const forestGroves = [
 [484,130,88,62,83,'pine'],[639,184,105,53,123,'pine'],[744,244,49,33,72,'pine'],
 [778,150,66,34,51,'pine'],[829,264,47,68,91,'pine'],[430,249,40,54,57,'oak'],
 [722,405,68,41,83,'oak'],[627,478,71,44,94,'oak'],[535,461,39,53,65,'oak'],
 [149,610,53,87,97,'oak'],[153,522,61,49,58,'oak'],[283,545,51,39,67,'oak'],
 [714,666,75,32,59,'reed'],[819,627,64,27,68,'reed'],[1160,494,34,25,38,'oak'],
 [1322,248,37,25,46,'pine'],[1365,429,31,33,42,'oak']
];

function shape(context, points, fill, stroke, width=1) {
 context.beginPath();
 points.forEach(([x,y],i)=>i?context.lineTo(x,y):context.moveTo(x,y));
 if(fill){context.closePath();context.fillStyle=fill;context.fill();}
 if(stroke){context.strokeStyle=stroke;context.lineWidth=width;context.stroke();}
}

export function smoothLine(context, points){
 context.beginPath();
 context.moveTo(...points[0]);
 for(let i=1;i<points.length-1;i++){
  const p=points[i], n=points[i+1];
  context.quadraticCurveTo(...p,(p[0]+n[0])/2,(p[1]+n[1])/2);
 }
 context.lineTo(...points.at(-1));
}

function generator(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}

function hash(x,y){
 const a=Math.imul(x+173,374761393)+Math.imul(y+251,668265263);
 const b=Math.imul(a^(a>>>13),1274126177);
 return ((b^(b>>>16))>>>0)/4294967295;
}

function noise(x,y){
 const u=Math.floor(x),v=Math.floor(y);
 const fx=x-u,fy=y-v, sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
 const a=hash(u,v),b=hash(u+1,v),c=hash(u,v+1),d=hash(u+1,v+1);
 return (a+(b-a)*sx)*(1-sy)+(c+(d-c)*sx)*sy;
}

function ridges(ranges){
 return ranges.flatMap((range,index)=>range.slice(1).map((point,i)=>{
  const [ax,ay]=range[i],[x,y]=point, dx=x-ax,dy=y-ay;
  return {ax,ay,dx,dy,reach:dx*dx+dy*dy, strength:index<2?1.1:.72, radius:index<2?43:31};
 }));
}

export function createTerrainRelief(width,height,ranges) {
 const relief=document.createElement('canvas');
 const sample=2;
 relief.width=Math.ceil(width/sample);relief.height=Math.ceil(height/sample);
 const ctx=relief.getContext('2d');
 const w=relief.width,h=relief.height;
 const field=new Float32Array(w*h);
 const segments=ridges(ranges);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const px=x*sample,py=y*sample;
  let high=0;
  for(const r of segments){
   if(Math.abs(px-r.ax)>130||Math.abs(py-r.ay)>100)continue;
   const t=Math.max(0,Math.min(1,((px-r.ax)*r.dx+(py-r.ay)*r.dy)/r.reach));
   const dx=px-r.ax-t*r.dx,dy=py-r.ay-t*r.dy;
   high=Math.max(high,Math.max(0,1-Math.hypot(dx,dy)/r.radius)**1.5*r.strength);
  }
  field[y*w+x]=.06+high*(.77+noise(px/15,py/15)*.45)+noise(px/44,py/45)*.17+noise(px/9,py/10)*.025;
 }
 const pixels=ctx.createImageData(w,h);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*w+x,z=field[i];
  const slope=(field[i+1]-field[i-1])*.68+(field[i+w]-field[i-w])*.85;
  const exposure=Math.max(-1,Math.min(1,slope*10));
  const light=exposure>0;
  const ink=(z>.43? .17:.07)+Math.abs(exposure)*.4;
  const c=light?[251,232,195]:[82,58,46];
  pixels.data.set([...c, Math.round(255*ink*(light ? .68 : 1))],i*4);
 }
 ctx.putImageData(pixels,0,0);
 return relief;
}

function peak(ctx,x,y,h,w,snow,index){
 const turn=hash(Math.round(x),Math.round(y)), t=(turn-.5)*w*.31;
 const lit='#c7ad82b8', dark='#655245a6', highlight='#e8d6afa6';
 const ridge=[
  [-w,6],[-w*.84,3],[-w*.76,-h*.13],[-w*.65,-h*.07],[-w*.51,-h*.31],
  [-w*.43,-h*.28],[-w*.3,-h*.56],[-w*.2,-h*.49],[-w*.13,-h*.72],
  [t,-h],[t+w*.11,-h*.72],[t+w*.23,-h*.62],[w*.34,-h*.66],
  [w*.45,-h*.40],[w*.53,-h*.34],[w*.59,-h*.38],[w*.71,-h*.17],[w,4],[w*.69,7],
  [w*.31,5],[-w*.14,8],[-w*.49,6]
 ];
 ctx.save();ctx.translate(x,y);
 shape(ctx,ridge,lit,'#554334bd',.76);
 shape(ctx,[[t,-h],[t+w*.11,-h*.72],[t+w*.23,-h*.62],[w*.34,-h*.66],[w*.45,-h*.40],
  [w*.53,-h*.34],[w*.59,-h*.38],[w*.71,-h*.17],[w,4],[w*.69,7],[w*.31,5],[w*.13,4],
  [w*.26,-h*.09],[w*.06,-h*.21],[w*.16,-h*.34],[t+w*.04,-h*.51]],dark);
 shape(ctx,[[t,-h],[t+w*.04,-h*.51],[w*.16,-h*.34],[w*.06,-h*.21],[w*.26,-h*.09],[w*.18,3]],null,'#594728',.67);
 shape(ctx,[[t,-h],[-w*.13,-h*.72],[-w*.2,-h*.49],[-w*.32,-h*.3],[-w*.49,-h*.14]],null,'#f3dfb3bf',.69);
 if(snow){
  shape(ctx,[[t,-h],[-w*.13,-h*.72],[-w*.2,-h*.49],[-w*.06,-h*.59],
   [w*.01,-h*.48],[t+w*.08,-h*.57],[w*.21,-h*.52],[w*.34,-h*.66],[t+w*.23,-h*.62],[t+w*.11,-h*.72]],'#f3ead8e8','#8c785257',.47);
 }else{
  shape(ctx,[[t,-h],[-w*.13,-h*.72],[-w*.24,-h*.46],[-w*.07,-h*.58],[t+w*.04,-h*.64]],highlight);
 }
 for(let n=1;n<8;n++){
  const q=n/9,step=(hash(index+n,Math.round(x))-.5)*.11;
  const v=-h*(.64-q*.60);
  shape(ctx,[[w*(.13+q*.45+step),v],[w*(.25+q*.46+step),v+h*(.12+(n%2)*.04)]],null,'#624e38a0',.55);
  if(n%2===0)shape(ctx,[[-w*(.55+q*.20),v+h*.17],[-w*(.37+q*.25),v+h*.09]],null,'#9b795776',.45);
 }
 shape(ctx,[[-w*.9,8],[-w*.66,9],[-w*.5,10]],null,'#774e3887',.5);
 shape(ctx,[[w*.33,8],[w*.65,8.6],[w*.82,7.9]],null,'#774e3887',.55);
 ctx.restore();
}

export function paintRidges(ctx,ranges){
 ranges.forEach((range,region)=>{
  const points=range.flatMap(([x,y],i)=>[[x+9,y-10,i,true],[x-4,y+6,i,false]]).sort((a,b)=>a[1]-b[1]);
  for(const [x,y,i,back] of points){
   const mass=(i*13+region*3)%12;
   peak(ctx,x,y,(back?15:19)+mass,(back?9:14)+mass*.28,region<2||region===6,i);
  }
 });
}

function tree(ctx,x,y,h,type){
 ctx.save();ctx.translate(x,y);
 const w=h*.55;
 if(type==='pine'){
  const color=y<290?'#607466bc':'#516348b8';
  shape(ctx,[[0,-h],[w*.48,-h*.54],[w*.24,-h*.53],[w*.7,-h*.15],[w*.42,-h*.16],[w*.85,0],[-w*.79,0],[-w*.47,-h*.18],[-w*.67,-h*.17],[-w*.25,-h*.55],[-w*.44,-h*.54]],color,'#3e4d39ac',.48);
  shape(ctx,[[.1,-h*.58],[.05,h*.29]],null,'#554632be',.57);
 }else if(type==='reed'){
  shape(ctx,[[-w*.5,0],[-w*.68,-h*.51],[0,0],[.1,-h*.7],[.22,0],[w*.52,-h*.49]],null,'#5c65419d',.5);
  shape(ctx,[[-w,-.3],[w,.2]],null,'#77867c91',.48);
 }else{
  shape(ctx,[[0,1.7],[0,-h*.24]],null,'#58422d',.63);
  ctx.beginPath();ctx.ellipse(-w*.23,-h*.37,w*.59,h*.28,-.26,0,Math.PI*2);
  ctx.ellipse(w*.23,-h*.27,w*.57,h*.24,.31,0,Math.PI*2);
  ctx.ellipse(.1,-h*.52,w*.46,h*.32,0,0,Math.PI*2);
  ctx.fillStyle='#748258c2';ctx.fill();ctx.strokeStyle='#445338a0';ctx.lineWidth=.45;ctx.stroke();
 }
 ctx.restore();
}

export function paintClimates(ctx){
 const random=generator(854392);
 const trees=[];
 for(const [cx,cy,rx,ry,count,type] of forestGroves){
  for(let i=0;i<count;i++){
   const angle=random()*Math.PI*2, r=Math.sqrt(random());
   const x=cx+Math.cos(angle)*r*rx,y=cy+Math.sin(angle)*r*ry;
   if(noise(x/21,y/22)<.28)continue;
   trees.push([x,y,3.8+random()*4.9,type]);
  }
 }
 trees.sort((a,b)=>a[1]-b[1]).forEach(point=>tree(ctx,...point));
 const dunes=[[212,618,61,62],[257,696,59,44],[367,579,62,44]];
 for(const [cx,cy,rx,ry] of dunes)for(let i=0;i<32;i++){
  const x=cx+(random()-.5)*rx*2,y=cy+(random()-.5)*ry*2;
  const width=5+random()*12,depth=1+random()*3;
  ctx.beginPath();ctx.moveTo(x-width,y);ctx.quadraticCurveTo(x-width*.4,y-depth*1.7,x,y-2);
  ctx.quadraticCurveTo(x+width*.56,y-depth*.16,x+width,y-1);
  ctx.strokeStyle='#8b603965';ctx.lineWidth=.61;ctx.stroke();
  shape(ctx,[[x-1,y+1],[x+width*.45,y+1.5]],null,'#a66d4063',.39);
 }
 for(const [cx,cy] of [[382,357],[414,397],[693,603],[725,584],[695,399],[174,450]]){
  for(let i=0;i<12;i++){
   const x=cx+(random()-.5)*52,y=cy+(random()-.5)*38;
   ctx.save();ctx.translate(x,y);ctx.rotate(-.25+random()*.4);
   for(let row=0;row<3;row++)shape(ctx,[[0,row*1.2],[3.2+random()*4,row*1.2]],null,'#8365346c',.42);
   ctx.restore();
  }
 }
 for(const [x,y] of [[1115,181],[1308,405],[1210,315]]){
  shape(ctx,[[x-11,y+4],[x-4,y-1],[x-2,y-10],[x+5,y-10],[x+8,y-3],[x+15,y+5]],'#88644fbd','#4c362e',.74);
  shape(ctx,[[x-2,y-10],[x+1,y-7],[x+5,y-10]],null,'#bc7f50',1.4);
  ctx.beginPath();ctx.moveTo(x+1,y-13);ctx.bezierCurveTo(x-4,y-19,x+7,y-20,x+5,y-25);
  ctx.strokeStyle='#593c397d';ctx.lineWidth=1;ctx.stroke();
 }
}

export function paintRoutes(ctx, land){
 ctx.save();
 ctx.clip(land);
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const coords of overlandRoutes){
  smoothLine(ctx,coords);ctx.strokeStyle='#eee3c885';ctx.lineWidth=1.9;ctx.stroke();
  ctx.strokeStyle='#694a32ba';ctx.lineWidth=.82;ctx.setLineDash([2.9,3.6]);ctx.stroke();ctx.setLineDash([]);
 }
 ctx.restore();
 ctx.save();
 const ocean=new Path2D();
 ocean.rect(0,0,ctx.canvas.width,ctx.canvas.height);
 ocean.addPath(land);
 ctx.clip(ocean,'evenodd');
 ctx.setLineDash([5.2,5.8]);ctx.strokeStyle='#486c70b0';ctx.lineWidth=.92;
 for(const coords of seaLanes){smoothLine(ctx,coords);ctx.stroke();}
 ctx.restore();
}
