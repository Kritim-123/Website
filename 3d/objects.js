import * as T from "./vendor/three.module.min.js";
import {RoundedBoxGeometry} from "./vendor/RoundedBoxGeometry.js";
import {MeshSurfaceSampler} from "./vendor/MeshSurfaceSampler.js";
import {robotics} from "./scene.js?v=go2-stait-1";
import {go2Visual} from './go2.js';
export const TAU=Math.PI*2;
const {sin,cos}=Math;
const v=(...a)=>new T.Vector3(...a);
export function mesh(p,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);p.add(m);m.position.set(x,y,z);return m;
}
export function mat(color,metalness=.47,roughness=.31){return new T.MeshStandardMaterial({color,metalness,roughness})}
const lit=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,toneMapped:false,depthWrite:opacity===1});
const box=(p,d,xyz,s,r=.02)=>mesh(p,new RoundedBoxGeometry(...d,2,r),s,...xyz);
const cyl=(p,r,h,xyz,m)=>mesh(p,new T.CylinderGeometry(r,r,h,36),m,...xyz);
export function line(p,points,color,opacity=.5){
 const path=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false}));
 p.add(path);return path
}
function circle(p,r,y,col,alpha,start=0,span=TAU){
 return line(p,Array.from({length:165},(_,i)=>v(cos(start+i*span/164)*r,y,sin(start+i*span/164)*r)),col,alpha);
}
let glowMap;
function glow(p,xyz,r,color,opacity=.6){
 if(!glowMap){
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);
  for(const [t,a] of [[0,1],[.14,.72],[.32,.24],[.65,.06],[1,0]])gr.addColorStop(t,'rgba(255,255,255,'+a+')');
  g.fillStyle=gr;g.fillRect(0,0,128,128);glowMap=new T.CanvasTexture(c)
 }
 const m=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
 m.scale.set(r,r,1);m.position.set(...xyz);p.add(m);return m
}
function rig(){
 const model=robotics();
 model.remove(...model.children.slice(-2));model.position.set(0,.19,0);model.rotation.set(0,0,0);model.scale.setScalar(1);
 const shell=mat(0xb5cacd,.59,.28),silver=mat(0xa3b4bd,.76,.24),rubber=mat(0x111d24,.04,.65),armor=mat(0x22323d,.54,.32),copper=mat(0xe28741,.56,.26);
 const light=lit(0xaaffea),slit=mat(0x071216,.1,.4);
 for(const obj of model.children){
  const id=obj.material.color.getHex();
  obj.material=({[0x8fb8a6]:shell,[0x294038]:armor,[0x5a8070]:silver,[0x17241f]:rubber,[0x377c6d]:slit,[0xb8f0d4]:light,[0xedac77]:copper})[id]||obj.material
 }
 box(model,[1.34,.045,.52],[-.13,.54,0],armor,.02);
 for(let k=0;k<16;k++)box(model,[.038,.016,.38],[-.69+k*.071,.57,0],k%4===0?silver:slit,.006);
 for(const s of [-1,1]){
  box(model,[1.13,.077,.033],[-.045,.384,s*.407],armor,.014);
  box(model,[.49,.02,.014],[.216,.393,s*.43],light,.005);
  box(model,[.4,.14,.06],[.345,.217,s*.39],armor);
  for(let a=0;a<4;a++)box(model,[.032,.07,.015],[.25+a*.059,.216,s*.426],a===0?copper:slit,.004).rotation.z=-.24;
  for(const x of [-.88,.84]){
   const rz=(u,y,z,r,d,mt)=>{const t=cyl(model,r,d,[u,y,s*z],mt);t.rotation.x=Math.PI/2;return t};
   rz(x,.18,.688,.143,.04,slit);
   rz(x,.18,.712,.117,.026,armor);
   rz(x,.18,.73,.07,.02,silver);
   rz(x,.18,.75,.045,.026,copper);
   mesh(model,new T.TorusGeometry(.16,.012,7,42),copper,x,.18,s*.68);
   for(let i=0;i<6;i++)rz(x+.094*cos(TAU*i/6),.18+.094*sin(TAU*i/6),.73,.011,.016,silver);
   rz(x-.3,-.36,.64,.098,.03,slit);
   rz(x-.3,-.36,.659,.063,.025,silver);
   rz(x-.3,-.36,.68,.03,.02,armor);
   box(model,[.052,.335,.022],[x-.15,-.105,s*.655],armor,.009).rotation.z=-.51;
   box(model,[.013,.22,.024],[x-.14,-.109,s*.667],s<0?slit:copper,.004).rotation.z=-.51;
   const seg=box(model,[.032,.41,.015],[x-.13,-.675,s*.605],silver,.005);seg.rotation.z=.47;
   rz(x,.282,.553,.24,.08,armor);
   rz(x,.282,.60,.195,.04,shell);
   box(model,[.16,.032,.14],[x+.026,-1.098,s*.53],rubber,.015)
  }
  box(model,[.065,.043,.146],[1.24,.275,s*.21],light,.015);
  glow(model,[1.30,.28,s*.21],.43,0x40ffea,.63);
  box(model,[.18,.035,.04],[1.077,.336,s*.395],slit);
  box(model,[.13,.017,.02],[1.09,.34,s*.417],light);
 }
 for(const [x,r,d,m] of [[1.305,.112,.064,slit],[1.344,.082,.019,silver],[1.36,.071,.023,armor],[1.379,.05,.014,lit(0x55e8f7)]])cyl(model,r,d,[x,.252,0],m).rotation.z=Math.PI/2;
 glow(model,[1.405,.25,0],.24,0x44ebff,.56);
 cyl(model,.15,.024,[1.074,.013,0],copper);
 for(let i=0;i<3;i++)box(model,[.25,.025,.03],[-1.045,.19+i*.075,.36],armor,.007);
 return model
}
function sample(model,n){
 model.updateMatrixWorld(true);
 const shapes=[];let total=0;
 model.traverse(o=>{
  if(!o.isMesh||o.geometry.attributes.position.count<3)return;
  const sampler=new MeshSurfaceSampler(o).build(),d=sampler.distribution;
  total+=d[d.length-1];
  shapes.push({sampler,last:total,m:o.matrixWorld.clone()})
 });
 const pos=new Float32Array(n*3),v3=v();
 for(let i=0;i<n;i++){const u=Math.random()*total,entry=shapes.find(m=>u<=m.last);entry.sampler.sample(v3);v3.applyMatrix4(entry.m).toArray(pos,i*3)}
 return pos
}
function textPoints(n){
 const canvas=document.createElement('canvas');canvas.width=700;canvas.height=320;
 const c=canvas.getContext('2d',{willReadFrequently:true});c.font='bold 156px Arial';c.fillStyle='white';c.textAlign='center';
 c.fillText('KRITIM',350,142);c.fillText('BASTOLA',350,287);
 const pixels=c.getImageData(0,0,700,320).data,a=[];
 for(let i=3;i<pixels.length;i+=4)if(pixels[i]>100)a.push((i-3)/4);
 const pts=new Float32Array(n*3);
 for(let i=0;i<n;i++){const j=a[Math.floor(Math.random()*a.length)];pts.set([((j%700)-350)*.005,(155-Math.floor(j/700))*.005,(Math.random()-.5)*.08],i*3)}
 return pts
}
function hologram(body,n){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(sample(body,n),3));
 g.setAttribute('word',new T.BufferAttribute(textPoints(n),3));
 const uniforms={uTime:{value:0},uMorph:{value:1},uAlpha:{value:1},uSize:{value:1}};
 const fx=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
 attribute vec3 word;
 uniform float uTime,uMorph,uSize;
 varying float power,tone;
 float hash(vec2 v){return fract(sin(dot(v, vec2(25.58,37.3)))*13757.357);}
 void main(){
 float h=hash(position.xy+word.yz);
 float f=smoothstep(0.,1.,clamp((uMorph-.23*h)*1.30,0.,1.));
 float wave=sin(f*3.14159265);
 vec3 a=mix(word,position,f);
 float angle=(h*14.+a.z+uTime*.31);
 a+=wave*vec3(cos(angle)*.66,sin(angle)*.73,(h-.5)*2.);
 vec4 mv=modelViewMatrix*vec4(a,1.);
 float band=exp(-28.*abs(position.y-.85*sin(uTime*1.6)));
 tone=h;power=min(1.,.34+.57*h+band*.94);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=uSize*(1.05+power*.9+band*1.2)*5./-mv.z;
 }`,
 fragmentShader:`
 varying float power,tone;uniform float uAlpha;
 void main(){
 float k=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
 vec3 col=mix(vec3(.08,.59,.73),vec3(.50,1.,.79),power);
 if(tone>.974)col=vec3(1.,.55,.21);
 gl_FragColor=vec4(col,k*power*uAlpha);
 }`});
 const cloud=new T.Points(g,fx);cloud.frustumCulled=false;return cloud
}
function neurons(){
 const group=new T.Group(),a=[],b=[],paths=[],colors=[0x69f8d3,0xffb370,0x69dff8];
 const nodes=(x,y,z,n,l,i)=>Array.from({length:n},(_,j)=>{
  const f=j*2.4,r=Math.sqrt((j+.5)/n)*l,loc=v(x+.2*sin(2*f),y+cos(f)*r,z+sin(f)*r);
  const size=.013+.017*(j%7)/7;
  mesh(group,new T.SphereGeometry(size,7,5),lit(colors[i]),...loc.toArray());
  if(j%4===0)glow(group,loc.toArray(),.15,colors[i],.65);
  return loc
 });
 const enc=nodes(-1.3,0,0,28,.68,0),select=nodes(1.28,0,0,8,.32,1);
 for(let j=0;j<3;j++){
  const core=nodes(0,(j-1)*.78,0,40,.41,j);
  for(let i=0;i<95;i++){
   const first=i<60,t=first?enc[(i*19+j)%28]:core[i%40],u=first?core[i%40]:select[i%8];
   a.push(...t.toArray(),...u.toArray());
   const c=new T.Color(colors[j]);b.push(c.r,c.g,c.b,c.r,c.g,c.b);
   if(i%4===0)paths.push({t,u,j});
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(b,3));
 group.add(new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.25,blending:T.AdditiveBlending})));
 const spikes=paths.map(({j,t})=>glow(group,t.toArray(),.1,colors[j],1));
 group.userData.tick=time=>spikes.forEach((dot,i)=>dot.position.lerpVectors(paths[i].t,paths[i].u,(time*.7+i*.217)%1));
 return group
}
function floor(root){
 const g=new T.Group();root.add(g);g.position.y=-1;
 const thin=0x7cded0;
 for(const [r,a] of [[1.42,.18],[1.65,.36],[1.7,.15],[1.88,.19],[2.18,.09]])circle(g,r,0,thin,a);
 for(const [start,span,col] of [[.18,.69,thin],[1.84,.51,0xffb75d],[3.2,1.41,thin],[5.3,.73,thin]])circle(g,1.68,.003,col,.9,start,span);
 const ticks=[];
 for(let i=0;i<180;i++){
  const a=TAU*i/180,r=i%15===0?1.82:i%5===0?1.78:1.74;
  ticks.push(1.71*cos(a),0,1.71*sin(a),r*cos(a),0,r*sin(a));
 }
 const plate=new T.BufferGeometry();plate.setAttribute('position',new T.Float32BufferAttribute(ticks,3));g.add(new T.LineSegments(plate,new T.LineBasicMaterial({color:thin,opacity:.42,transparent:true})));
 const grd=new T.PlaneGeometry(7,7),fl=new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 u;void main(){vec2 a=(u-.5)*23.;vec2 q=abs(fract(a-.5)-.5)/fwidth(a);float k=1.-min(min(q.x,q.y),1.);float fall=1.-smoothstep(.04,.47,length(u-.5));gl_FragColor=vec4(.25,.68,.64,(.24*k+.08)*fall);}'});
 mesh(g,grd,fl,0,-.028,0).rotation.x=-Math.PI/2;return g
}
export function heroScene(scene){
 const pivot=new T.Group(),body=go2Visual()??rig(),dust=hologram(body,innerWidth<650?12000:26000),brain=neurons(),base=floor(scene);
 scene.add(pivot);pivot.add(body,dust,brain);
 const halo=new T.Group();scene.add(halo);halo.position.set(0,.06,-.98);halo.rotation.set(1.37,-.12,.24);
 circle(halo,1.64,0,0x76eed2,.24,-.76,4.65);circle(halo,1.68,0,0x76eed2,.16,-.95,5.25);circle(halo,1.85,0,0xacfee0,.13,-.25,4.12);
 for(let i=0;i<7;i++){const a=-.58+i*.68;glow(halo,[1.64*cos(a),0,1.64*sin(a)],.11,i%3===0?0xffac5a:0x7afde2,.85)}
 const uniforms=dust.material.uniforms;
 const path=new T.Group();scene.add(path);
 const guide=Array.from({length:240},(_,i)=>{const a=TAU*i/240;return v(2.05*cos(a),.56*sin(a),1.34*sin(a))});
 path.rotation.z=.29;
 line(path,guide,0x84e7db,.2);
 const glint=glow(path,[0,0,0],.23,0xffbd79,.94);
 const ghost=new T.Group();pivot.add(ghost);
 if(body.userData.unitree){
  const lattice=new T.MeshBasicMaterial({color:0x70eac8,wireframe:true,transparent:true,opacity:.047,depthWrite:false});
  body.children.forEach(part=>ghost.add(new T.Mesh(part.geometry,lattice)));
 }else{
 const wire=new T.LineBasicMaterial({color:0xaafde1,transparent:true,opacity:.2,depthWrite:false});
 body.updateWorldMatrix(true,true);
 body.traverse(o=>{if(o.isMesh&&o.geometry.attributes.position.count>90){
  const ls=new T.LineSegments(new T.EdgesGeometry(o.geometry,38),wire);
  ls.applyMatrix4(o.matrixWorld);ghost.add(ls)
 }});
 }
 const state={morph:1,swirl:0};
 return {pivot,state,tick(t,view,yaw,pitch,zoom,ratio,orbit){
   let brainMode=view==='brain',scan=view==='scan',intro=state.morph<.9999;
   pivot.rotation.set(pitch, yaw*(intro?state.morph:1)+.055*sin(t*.6),0);
   pivot.scale.setScalar(1+zoom*.14);
   body.visible=!intro&&!scan&&!brainMode;
   ghost.visible=scan&&!intro;dust.visible=scan||intro;brain.visible=brainMode&&!intro;
   if(brain.visible){brain.userData.tick(t);brain.rotation.y=.5*sin(t*.6)}
   if(dust.visible){uniforms.uTime.value=t;uniforms.uMorph.value=state.morph;uniforms.uSize.value=ratio*(intro?1.55:1.05);uniforms.uAlpha.value=scan?.94:.79}
   base.rotation.y=t*.055;halo.rotation.y=.09*sin(t*.37);halo.visible=orbit;path.visible=orbit;
   const k=t*.57+.3;glint.position.set(2.05*cos(k),.56*sin(k),1.34*sin(k))
 }}
}
