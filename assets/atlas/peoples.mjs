// The same plates are used for the distribution map and the city gazetteer.
const colors=`
lion,felid,#a7703c,#983f31,mane
cat,felid,#c37a42,#465b8a,stripes
lynx,felid,#ad8f69,#566771,tuft
snowleopard,felid,#c5c4ba,#788f9d,spots
tiger,felid,#c37d37,#a06931,stripes
puma,felid,#a57d55,#a16e52,plain
cheetah,felid,#d1a655,#665277,spots
caracal,felid,#aa7044,#7f4956,tuft
leopard,felid,#bb944c,#625156,rosettes
falcon,bird,#927b69,#6c7586,bar
wolf,canid,#393a40,#3f5060,plain
arctic,fox,#f3e9d8,#627e9a,plain
werewolf,canid,#34363d,#694b66,rugged
redfox,fox,#ad5537,#4b5e61,white
dog,canid,#b48858,#4e6974,flop
coyote,canid,#a38a62,#7c6741,plain
dhole,canid,#a65335,#7f5d42,round
fennec,fox,#d5b27e,#ad6f43,big
jackal,canid,#986d3f,#827064,point
wilddog,canid,#a3a083,#7b6659,patch
maned,canid,#aa593e,#6a526c,long
wdragon,dragon,#766e52,#666a4c,wings
wyvern,dragon,#9f8d78,#8c5a4c,wyvern
edragon,dragon,#788875,#427275,east
drake,dragon,#777468,#785740,wingless
feather,dragon,#ae845e,#825e73,feather
lindworm,dragon,#6c706b,#637153,serpent
seadragon,dragon,#457b7e,#546a92,sea
furred,dragon,#ad9c90,#766382,fleece
hydra,dragon,#7f9870,#5f7269,three
phoenix,bird,#f0e7d9,#455765,crest
brown,bear,#83563c,#873c33,plain
polar,bear,#f2e8d6,#426279,plain
otter,rodent,#92745c,#576d80,longtail
rabbit,rodent,#b9926d,#9b713f,longear
raccoon,rodent,#929189,#526f69,mask
hyena,canid,#a48961,#883f58,rugged
horse,hoof,#86634d,#8d7154,mane
deer,hoof,#a06548,#5d7653,antler
shark,fish,#657c86,#5d7183,shark
donkey,hoof,#979080,#42634e,donkey
cattle,hoof,#454445,#a76e46,horn
badger,rodent,#a09a8b,#6e6e6e,badge
boar,hoof,#6b5a51,#9b5f49,tusk
dove,bird,#f3e7d4,#7a8994,plain
seal,fish,#878984,#5c7570,seal
gull,bird,#dbd8cf,#5b747f,plain
raven,bird,#4c4a4e,#5a4d62,plain
ocelot,felid,#b18e60,#667352,rosettes
jaguar,felid,#b2874c,#576072,rosettes
serval,felid,#c3a762,#728370,tuft
bison,hoof,#715844,#8a705b,hump
hedgehog,rodent,#98785c,#967251,spines
elephant,hoof,#898e88,#a68458,trunk
goat,hoof,#a49e90,#757e83,horn
ferret,rodent,#b39272,#8b7251,longtail
croc,dragon,#70866c,#638e81,croc
capybara,rodent,#a17e5e,#7f8071,round
rat,rodent,#9e8e86,#6e667b,longtail
bat,bird,#797181,#775069,bwings
redpanda,rodent,#aa583f,#975040,mask
dolphin,fish,#799ba8,#65858d,dolphin
turtle,fish,#839279,#768d71,shell
sphinx,felid,#eee0cd,#695986,sphinx
mystery,dragon,#eee2d0,#6b637d,membrane
redKnight,dragon,#a25540,#855148,serpent
greenHierophant,dragon,#608363,#88704d,crest
droop,canid,#97674d,#7b7466,flop
longsnout,canid,#91634c,#8d514d,long`;
export const figures = new Map(colors.trim().split('\n').map(row=>{
 const [id,family,fur,coat,trait]=row.split(',');
 return [id,{family,fur,coat,trait}];
}));

export const uncertainIdentities = [
 {id:'mystery',label:'星星',point:[569,167],card:'spades_Q',where:'狼堡 · 北境祈礼处',description:'浅色覆毛与红膜翼。南方原乡及物种仍待确认。'},
 {id:'redKnight',label:'赤龙',point:[477,296],card:'diamonds_J',where:'霜河关 · 护粮驻路',description:'赤褐色龙族骑士效忠金狮；具体龙型与故乡未定。'},
 {id:'greenHierophant',label:'渊鳞',point:[1066,199],card:'clubs_K',where:'黑炉宫 · 圣堂',description:'有金橙头棘的绿龙，确切龙族支系未定。'},
 {id:'droop',label:'仲裁者',point:[1142,276],card:'clubs_J',where:'黑炉宫 · 仲裁席',description:'棕白长垂耳大陆犬科，族籍仍待确认。'},
 {id:'longsnout',label:'女皇',point:[660,546],card:'hearts_Q',where:'三水河段 · 联盟议政',description:'棕色长吻犬科，现任联盟庇护公法执掌者。'}
];

function paintPath(ctx,points,fill,stroke='#40302c',width=.68){
 ctx.beginPath();
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 if(fill)ctx.closePath();
 if(fill){ctx.fillStyle=fill;ctx.fill();}
 ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
}
function oval(ctx,x,y,rx,ry,fill,stroke='#40302c'){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
 ctx.strokeStyle=stroke;ctx.lineWidth=.65;ctx.stroke();
}
export function paintFigure(ctx,id,x,y,size){
 const figure=figures.get(id);
 if(!figure)return;
 const {family,fur,coat,trait}=figure, dark='#49332b', cream='#f0dec2';
 const long=trait==='long'||id==='maned';
 ctx.save();
 ctx.translate(x,y);ctx.scale(size/31,size/31);ctx.lineJoin='round';ctx.lineCap='round';
 oval(ctx,1,14,7,1.1,'#7e5e4e4f','#8d745457');
 if(family==='fish'||trait==='serpent'||trait==='sea'||trait==='east'){
  paintPath(ctx,[[1,2],[5,5],[7,9],[2,12],[-3,14],[-8,10],[-7,6],[-3,10],[0,7],[-1,4]],fur);
  if(/shark|dolphin|sea/.test(trait))paintPath(ctx,[[1,5],[7,4],[6,9]],coat);
 } else {
  paintPath(ctx,[[-4,6],[-2.4,6],[-2,11],[-1.1,14],[-5,14],[-4.5,11]],dark);
  paintPath(ctx,[[1,6],[3.6,7],[3.6,11],[5.3,14],[1.2,14],[1.2,11]],dark);
 }
 if(/felid|fox|canid|rodent/.test(family)&&!['bob','round'].includes(trait)){
  paintPath(ctx,[[2,3],[6,6],[8,7],[10,4],[9,9],[5,10],[3,8]],fur);
  if(trait==='mask'||trait==='white')paintPath(ctx,[[9,4],[9.3,6.1],[8.2,7]],cream);
 }
 if(family==='bird'||/wings|wyvern|feather|fleece|membrane|sphinx/.test(trait)){
  const wing=trait==='membrane'?'#a5554f':family==='bird'?fur:coat;
  paintPath(ctx,[[-3,-3],[-9,-8],[-12,-8],[-9,1],[-6,7],[-3,3]],wing);
  paintPath(ctx,[[2,-3],[9,-8],[12,-8],[8,2],[5,6],[3,2]],wing);
 }
 if(trait==='shell')oval(ctx,2,1,6,7,'#887854');
 if(trait==='hump')oval(ctx,1,-4,6,4,fur);
 paintPath(ctx,[[-3,-3],[-5,0],[-6,6],[-4,7],[-2,3],[-4,8],[3.8,8],[3.3,3],[5.1,6],[6.5,5],[5,0],[3.5,-3]],coat);
 paintPath(ctx,[[-3,3],[3,3]],null,'#e5b779',.62);
 const isCat=family==='felid', pointed=isCat||family==='fox'||family==='canid', rounded=family==='bear'||family==='rodent';
 if(pointed&&trait!=='flop'&&trait!=='round'){
  const ear=trait==='big'?6:trait==='long'?4.3:3.4;
  paintPath(ctx,[[-5,-6],[-5.5,-10-ear],[-1,-9],[3,-9],[5,-10-ear],[5.8,-6]],fur);
  if(trait==='tuft')paintPath(ctx,[[-5.4,-14],[-5.9,-16],[4.9,-14],[5.4,-16]],null,dark,.54);
 }
 if(rounded||trait==='round'||trait==='patch'){
  const height=trait==='longear'?6.5:2.3;
  oval(ctx,-4,-10,1.6,height,fur);oval(ctx,4,-10,1.6,height,fur);
 }
 if(trait==='flop'||trait==='donkey'){
  oval(ctx,-4.6,trait==='donkey'?-13:-7,1.7,4.5,fur);
  oval(ctx,4.8,trait==='donkey'?-13:-7,1.7,4.5,fur);
 }
 if(trait==='mane'&&family==='felid')oval(ctx,0,-6.5,6.1,5.9,'#81543a');
 if(trait==='spines')paintPath(ctx,[[-6,-3],[-8,-6],[-6,-8],[-7,-11],[-4,-11],[-3,-14],[-1,-12],[1,-14],[3,-12],[5,-12],[6,-5]],fur);
 if(trait==='antler'||trait==='horn'||trait==='hump'){
  paintPath(ctx,[[-3,-8],[-6,-11],[-6.5,-15]],null,trait==='antler'?'#7a5744':'#e1c4a5',.95);
  paintPath(ctx,[[3,-8],[6,-11],[7,-15]],null,trait==='antler'?'#7a5744':'#e1c4a5',.95);
  if(trait==='antler'){paintPath(ctx,[[-6,-11],[-8,-12]],null,dark,.63);paintPath(ctx,[[6,-11],[8,-13]],null,dark,.63);}
 }
 if(trait==='crest'||family==='dragon'&&trait!=='wingless'){
  paintPath(ctx,[[-4,-10],[-3,-13],[-1,-11],[0,-15],[2,-12],[4,-15],[4,-9]],id==='phoenix'?fur:'#a97745');
 }
 if(trait==='three'){
  oval(ctx,-5.5,-7.5,3.1,3.3,fur);
  oval(ctx,5.1,-7.3,3.1,3.3,fur);
  oval(ctx,-6.4,-8.1,.48,.43,dark);oval(ctx,5.8,-8.3,.48,.43,dark);
 }
 oval(ctx,0,-6.3,long?4.1:4.6,family==='bird'?4.4:4.7,fur);
 if(trait==='mask'||trait==='badge'){
  oval(ctx,-2,-7.1,1.8,1.1,trait==='badge'?cream:'#67534a');
  oval(ctx,2,-7.1,1.8,1.1,trait==='badge'?cream:'#67534a');
 }
 if(trait==='stripes')for(const d of [-1,1]){
  paintPath(ctx,[[d*3.5,-10],[d*2.4,-8.5]],null,dark,.75);
  paintPath(ctx,[[d*4.2,-6],[d*2.95,-5.8]],null,dark,.76);
 }
 if(trait==='spots'||trait==='rosettes'||trait==='patch')for(const [a,b] of [[-2.8,-9],[2.9,-9],[3,-5],[-3,-5]]){
  oval(ctx,a,b,.59,.49,dark,dark);
 }
 if(family==='bird'){
  paintPath(ctx,[[1.5,-6],[5.8,-5.7],[2,-4.3]],trait==='bwings'?fur:'#c49049');
 }else if(trait==='trunk'){
  paintPath(ctx,[[.5,-6],[3,-5],[2.5,.2],[1.2,1.3],[-.1,1],[.5,-3]],fur);
 }else{
  const snout=family==='dragon'||family==='fish'||trait==='long'?3.8:2.35;
  oval(ctx,1.4,-4.65,snout,1.45,family==='fish'||family==='dragon'?fur:'#c5a082');
  if(trait==='tusk')paintPath(ctx,[[3.8,-4],[5.6,-4.1],[5.9,-5.6]],cream);
 }
 oval(ctx,-1.6,-7.5,.41,.51,dark,dark);
 oval(ctx,1.9,-7.55,.41,.51,dark,dark);
 ctx.restore();
}
