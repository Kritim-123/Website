import * as T from './vendor/three.module.min.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
export const rest=[.392,.187,-.022,-.247,-.48];
const TAU=Math.PI*2, PI=Math.PI;
const mat=(color,metalness=.47,roughness=.31)=>new T.MeshStandardMaterial({color,metalness,roughness});
function mesh(parent,g,m,x=0,y=0,z=0){
 const object=new T.Mesh(g,m);
 object.position.set(x,y,z);
 parent.add(object);
 return object
}
function materials(){
 const metallic=mat(0x9bb7bd,.72,.26),graphite=mat(0x21323b,.65),copper=mat(0xe1975e,.65),pcb=mat(0x115b4d,.33),carbon=mat(0x111f29,.15);
 return {metallic,graphite,copper,pcb,carbon}
}
function slab(parent,w,h,d,r,s,x=0,y=0,z=0){
 return mesh(parent,new RoundedBoxGeometry(w,h,d,3,r),s,x,y,z)
}
function dial(){
 const c=document.createElement('canvas');c.width=c.height=512;
 const ctx=c.getContext('2d');ctx.fillStyle='#050e17';ctx.fillRect(0,0,512,512);
 ctx.translate(256,256);ctx.textAlign='center';
 for(let i=0;i<60;i++){
  ctx.rotate(TAU/60);ctx.fillStyle=i%5?'#427168':'#93e9c9';ctx.fillRect(-2,-224,i%5?3:5,i%5?10:19)
 }
 for(let i=0;i<3;i++){
  ctx.beginPath();ctx.strokeStyle=['#a5ffe0','#ffb57c','#6bb8ee'][i];ctx.arc(0,0,185-16*i,-PI*.5,PI*[1.14,.88,.46][i]);ctx.lineWidth=10;ctx.lineCap='round';ctx.stroke()
 }
 ctx.fillStyle='#d0ffed';ctx.font='bold 92px Arial';ctx.fillText('10:09',0,30);
 ctx.fillStyle='#ffb17e';ctx.font='28px monospace';ctx.fillText('S T A I T',0,-62);ctx.fillStyle='#9eccc5';ctx.fillText('SAT  12',0,88);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map,toneMapped:false})
}
export function parts(pivot){
 const {metallic,graphite,copper,pcb,carbon}=materials();
 const layers=Array.from({length:5},()=>{const g=new T.Group();pivot.add(g);return g});
 const [cover,rim,board,cell,back]=layers;
 layers.forEach((part,i)=>part.name=['Display','Housing','Circuit board','Battery','Back cover'][i]);
 slab(cover,1.61,.079,1.78,.039,carbon);
 mesh(cover,new T.PlaneGeometry(1.48,1.48),dial(),0,.043,0).rotation.x=-PI/2;
 for(const i of [-1,1]){
  slab(rim,.143,.29,1.94,.06,metallic,.86*i);
  slab(rim,1.71,.29,.144,.06,metallic,0,0,.91*i);
  slab(rim,1.02,.105,.14,.042,graphite,0,0,1.02*i);
  slab(rim,1.27,.08,.061,.03,metallic,0,0,1.105*i);
  for(const j of [-1,1])slab(rim,.145,.21,.23,.035,graphite,.61*j,-.015,1.043*i);
 }
 const wheel=mesh(rim,new T.CylinderGeometry(.122,.122,.115,32),copper,.955,.012,-.34);wheel.rotation.z=PI/2;
 slab(rim,.07,.15,.36,.03,graphite,.94,0,.25);
 slab(board,1.49,.067,1.65,.03,pcb);
 slab(board,.64,.088,.68,.032,graphite,-.155,.08,-.14);
 slab(board,.45,.012,.49,.006,metallic,-.155,.13,-.14);
 for(let j=0;j<13;j++)for(const i of [-1,1]){
  slab(board,.035,.024,.078,.005,copper,j*.057-.36,.049,i*.68);
  slab(board,.075,.023,.031,.005,copper,i*.64,.051,j*.078-.47)
 }
 for(let ix=0;ix<3;ix++)for(let iy=0;iy<5;iy++)slab(board,.072,.064,.103,.01,(ix+iy)%3?carbon:metallic,.29+ix*.105,.066,iy*.163-.46);
 for(let i=0;i<4;i++)slab(board,.18,.048,.14,.01,carbon,-.46+i*.236,.075,.435);
 slab(cell,1.23,.165,1.36,.065,metallic);slab(cell,1.16,.015,.185,.007,copper,0,.082,.528);
 slab(cell,.5,.006,.44,.003,graphite,0,.086,-.031);
 slab(back,1.78,.17,1.9,.08,graphite);slab(back,1.58,.075,1.66,.036,carbon,0,.092);
 for(let s of [-1,1])for(let j of [-1,1])mesh(back,new T.CylinderGeometry(.048,.048,.05,14),copper,s*.785,.088,j*.817);
 return layers
}

// Assembled concept in Projects. Workshop separates the same five layers.
export function stait(){
 const g=new T.Group(),body=new T.Group();
 g.add(body);
 const layers=parts(body);
 layers.forEach((l,i)=>l.position.y=rest[i]);
 const casing=mat(0x344852,.53,.35), band=mat(0x1a3235,.05,.69),trim=mat(0x729595,.38,.32),holes=mat(0x091014,.1,.75);
 slab(body,1.83,.49,1.945,.11,casing,0,-.192);
 slab(body,1.72,.075,1.86,.032,trim,0,.347);
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   const a=(i+.5)*.119;
   const strip=slab(body,1.04,.135,.225,.033,band,0,.16-1.65*(1-Math.cos(a)),s*(1.096+1.65*Math.sin(a)));
   strip.rotation.x=s*a;
   if(s===1&&i>1)slab(strip,.18,.015,.063,.007,holes,0,.069,0);
  }
 }
 body.rotation.set(1.03,0,-.23,'XYZ');
 g.scale.setScalar(.85);g.position.y=.08;
 return g
}
