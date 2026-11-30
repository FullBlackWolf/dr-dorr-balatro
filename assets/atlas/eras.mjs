const coalition = 'deer badger boar otter horse rabbit donkey cattle raccoon';
const imperial = 'brown deer badger boar otter rabbit raccoon horse rat donkey';
const mainland = 'lion cat lynx snowleopard tiger puma cheetah caracal leopard wolf arctic werewolf redfox dog coyote dhole brown deer badger boar otter rabbit horse cattle donkey raccoon';
const eastern = 'wdragon wyvern edragon drake feather lindworm seadragon furred hydra phoenix';

export const eras = [
  {id:'oaths',label:'元年前一百二十年 · 四庭养嗣', title:'旧冠下的四庭',
    description:'旧王将各庭子嗣送往彼此宫廷。北境、西境、三水诸庭向共主立誓，海岬仍按海约往来；古龙余廷保管自己的海历和祭法。',
    changes:['北方几道后来征税的界在此时仍是通往共主之地的盟誓区。','塔斯驻守海岬，允许外来者申诉的旧白鸽律适用于渡口。'],
    groups:[['old','共主誓区','#bd9a5e',mainland],['dragon-old','古龙余廷','#ae7584',eastern],['cape','海岬旧国','#789798','polar dove']]},
  {id:'empire',label:'约元前六十年 · 熊帝盛时', title:'总仓、海口和海峡',
    description:'这是图志对帝盛时段的拟定年位。三水共同仓改为世袭熊王直管，仓使沿内河征粮，水师由河口出海。塔斯是另有白鸽律的海陆盟友，焰冠家在外海保持抗衡。',
    changes:['赤角桥、汊舟港、麦灯及多处城仓受总仓征调。','海岬以间接盟权协防航线，熊室并未吞并塔斯。'],
    groups:[['imperial','熊帝总仓直轄','#ae795b',imperial],['cape','塔斯海陆盟','#719596','polar dove'],['dragon-old','古龙余廷','#ae7584',eastern]],
    outlines:[[[594,464],[657,578],[740,625],[895,722],[1040,696],[1160,625],[1247,581]]]},
  {id:'roses-era',label:'元年前五十一年 · 蔷薇战争开始', title:'诸王分仓',
    description:'多王之乱使仓使从几处争位的棕熊王庭收令。鹿、獾、野猪和水獭各收回部分地盘。三水各势力在本地交战，阵营随后多次改变。',
    changes:['三水北桥、地下仓与河船首次以不同印分征。','金狮、寒狼、焰冠没有参加蔷薇战争，仍按各自政治行事。'],
    groups:[['bearhold','熊堡仓王','#a86f51','brown rat'],['northbank','桥国与山仓','#889c80','deer badger'],['southbank','河港与南隘','#89a1a1','otter boar rabbit'],['marches','往来受限的边城','#b3a479','horse raccoon donkey cattle']]},
  {id:'four',label:'四冠元年 · 共主折冠', title:'四庭分治',
    description:'旧共主去世，四庭不再共奉一冠。西、北、焰脊形成自己的王庭势力。南方的蔷薇战争继续，熊堡所持的四冠席位也无法令南方各城服从。',
    changes:['共主的地理色带退成金狮、寒狼与焰脊不同势力。','熊堡执旧仓王印，赤鹿、獾与水獭依然自守不同河段。'],
    groups:[['bearhold','熊堡及残存仓路','#ac8060','brown rat raccoon'],['rose-cities','蔷薇战争诸城','#879c80',coalition.replace('raccoon','')]]},
  {id:'dragons-era',label:'四冠三十七年 · 三龙争冠', title:'岛上三种继承权',
    description:'焰脊宣布三套嗣位依据。炉翼守祖火，星潮拥旧历，盐翅举军功旗。地脊和盘关的交通权先成为三方争夺对象，白烬藏阁维持封存。',
    changes:['西岛炉翼与林德虫盘关共守火山通道。','星潮与海龙互通港讯。北岛盐翅从风口要塞招集盟军，灰谷粮道多次成为争地。'],
    groups:[['ash','祖火旗','#b67959','wdragon lindworm'],['tide','归潮旗','#789f9b','edragon seadragon hydra'],['cliff','军功旗','#9d809f','wyvern furred feather'],['contested','诸家争地','#c29e6f','drake'],['archive','白烬藏阁','#c8b8a2','phoenix']]},
  {id:'frost',label:'四冠四十八年 · 霜河易手', title:'北境城门与冬粮',
    description:'金狮以粮队进入霜河。赤狐发现藏兵，月亮迟疑，艾岚为饥民开城，城门和最近的征粮地受金狮兵控制。北境主城狼堡仍在寒狼手中。',
    changes:['金狮收取霜河桥边通行与债粮，影响范围沿关桥附近，而非整片北境。','浅水支河承担撤离，部分村庄从陆车供粮改往下游。'],
    groups:[],occupied:[[[509,259],[538,249],[570,279],[574,297],[547,311],[516,292]]]},
  {id:'fall',label:'四冠四十九年 · 熊堡陷落', title:'封桥、断运与最后渡船',
    description:'围城诸国切断总仓的用水、兵路和征粮，熊堡失去河口控制。塔斯王庭与白熊骑士在渡口权限上冲突，围城疏散仍得以继续。',
    changes:['熊室旧管地收缩为堡垒及附近河坡。部分城仓由攻城诸国接管，尚未订城下之盟。','三水至海岬一线转为撤离路，海上白鸽印仍是塔斯王庭争夺的通行权。'],
    groups:[['last-bear','熊堡残辖','#b0745c','brown'],['siege','围城诸国','#a99662','deer badger boar otter'],['independent','战后自守诸城','#b6b19a','horse rabbit raccoon donkey cattle rat'],['cape','塔斯渡口','#789798','polar']],
    outlines:[[[711,387],[616,464],[545,507]],[[686,491],[616,464],[643,583],[897,724]]]},
  {id:'modern',label:'四冠五十三年 · 四冠大议会', title:'城下之盟以后的诸国',
    description:'五十年，棕熊折断祖冠，交还库钥与兵权。诸国按自愿配额共济，并共同推举黑公牛主持盟约。五十三年四冠聚议，共主仍未立。',
    changes:['各国边界与种族家园按五十三年的图志记录。','诸支语言、信仰和军权仍有地方归属；港口居民和流动商队有跨境分布。'],
    groups:[]}
];

export const eraById = new Map(eras.map(era=>[era.id,era]));
const campaignEras={granary:'empire',gold:'four',grain:'frost',dragon:'dragons-era',roses:'roses-era',bearhold:'fall',letters:'modern',council:'modern'};
export function eraForCampaign(id){return eraById.get(campaignEras[id]??'modern');}
export function groupFor(era,country){
 for(const [key,label,color,ids] of era.groups){
  if(ids.split(' ').includes(country.id))return {key,label,color};
 }
 return null;
}
