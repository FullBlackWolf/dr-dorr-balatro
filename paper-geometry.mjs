// A flexible, inextensible cross-section. Every strip starts at the previous edge.
export function paperGeometry(progress,width,count=18){
 const p=Math.max(0,Math.min(1,progress)),step=width/count,strips=[];
 let x=0,y=0,z=0;
 for(let i=0;i<count;i++){
  const u=(i+.5)/count,delay=.23*(1-u),local=Math.max(0,Math.min(1,(p-delay)/(1-delay)));
  const angle=-Math.PI*local-.38*Math.sin(Math.PI*p)*u*u;
  const shear=-.032*Math.sin(Math.PI*p)*1.7*Math.pow(u,.7);
  const cos=Math.cos(angle),sin=Math.sin(angle);
  const matrix=[cos,shear,-sin,0,0,1,0,0,sin,0,cos,0,x,y,z,1];
  strips.push({x,y,z,angle,matrix,shade:Math.min(.32,Math.abs(sin)*.24+Math.sin(Math.PI*p)*u*.04)});
  x+=step*cos;y+=step*shear;z-=step*sin;
 }
 return {strips,tip:{x,y,z}};
}
export function paperEase(t){return t*t*t*(t*(t*6-15)+10);}
