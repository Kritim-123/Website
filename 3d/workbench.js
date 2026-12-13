import * as T from './vendor/three.module.min.js';
import {mesh,line,TAU} from './objects.js';
import land from './land.js';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const {sin,cos,PI}=Math;
import {parts,rest} from './watch-model.js';
let rapier;
async function engine(){
 if(!rapier)rapier=import('https://esm.sh/@dimforge/rapier3d-compat@0.17.3?bundle').then(async m=>{const R=m.default??m;await R.init();return R}).catch(()=>null);
 return rapier
}
function mountWatch(stage,options){
 let run=0,world,bodies=null,physicsTime=0,acc=0,settling=false,sim=null,amount=.68,target=.68;
 const note=$('#physics'),slider=$('#layers'),assemble=$('#separate'),fall=$('#drop');
 const half=[.045,.154,.112,.091,.153];
 const holder=new T.Group(),stack=parts(holder);
 function stop(){
  run++;world?.free();world=null;sim=null;bodies=null;physicsTime=0;acc=0;settling=false;
  stack.forEach(l=>{l.quaternion.identity();l.position.set(0,0,0)});
  fall.disabled=options.paused;note.textContent='Concept model · Illustrative physics'
 }
 function arrange(){
  stack.forEach((l,i)=>{l.position.y=rest[i]+(2-i)*amount*.63;l.rotation.y=(i-2)*amount*.085})
 }
 function controls(){
  slider.value=String(Math.round(target*100));$('#layer-val').textContent=slider.value+'%';
  assemble.textContent=target>.08?'Assemble':'Explode'
 }
 function change(v){
  stop();target=v;if(options.paused||document.activeElement===slider)amount=target;
  controls();arrange();live.wake()
 }
 arrange();
 const live=stage($('#watch'),[7.55,3.35,.86,0],[-.53,.16],(scene)=>{
  scene.add(holder);
  const path=Array.from({length:141},(_,i)=>new T.Vector3(1.42*cos(TAU*i/140),-1.83,1.42*sin(TAU*i/140)));
  line(scene,path,0x77efd1,.41);
  const plane=mesh(scene,new T.CircleGeometry(1.42,90),new T.MeshBasicMaterial({color:0x1f4b48,transparent:true,opacity:.22}),0,-1.84,0);plane.rotation.x=-PI/2;
  return{change(){fall.disabled=options.paused;if(options.paused||!options.watch){stop();amount=target;arrange()}},
   update(t,yaw,pitch,dt){
    holder.rotation.set(pitch,yaw+sin(t*.45)*.13,0);
    if(sim){
     physicsTime+=dt;acc+=dt;
     const step=1/60;
     while(acc>=step){
      acc-=step;
      if(world){world.step();bodies.forEach((b,i)=>{stack[i].position.copy(b.translation());stack[i].quaternion.copy(b.rotation())})}
      else{
       for(let i=4;i>=0;i--){
        const l=stack[i],lower=i===4?-1.81:stack[i+1].position.y+half[i+1];
        sim[i]-=9.81*step;l.position.y+=sim[i]*step;
        if(l.position.y<lower+half[i]){l.position.y=lower+half[i];sim[i]=Math.abs(sim[i])*.24}
       }
      }
     }
     if(physicsTime>2.5&&!settling){settling=true;fall.disabled=false;note.textContent=world?'Rapier · Illustrative drop complete':'Illustrative drop complete · Local physics';sim=null;world?.free();world=null}
    }else if(!settling){
     amount+=(target-amount)*(1-Math.exp(-dt*6.8));arrange()
    }
   }}
 });
 slider.oninput=()=>change(Number(slider.value)/100);assemble.onclick=()=>change(target>.08?0:1);
 fall.disabled=options.paused;
 fall.onclick=async()=>{
  if(options.paused)return;stop();const n=run;fall.disabled=true;target=amount=1;controls();arrange();
  note.textContent='Preparing part drop…';
  const R=await Promise.race([engine(),new Promise(resolve=>setTimeout(()=>resolve(null),1700))]);
  if(n!==run||options.paused)return;
  try{
   if(R){
    world=new R.World({x:0,y:-9.81,z:0});
    world.createCollider(R.ColliderDesc.cuboid(3,.04,3).setTranslation(0,-1.85,0));
    bodies=stack.map((s,i)=>{
     const b=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,s.position.y,0).setLinearDamping(.1).lockRotations());
     world.createCollider(R.ColliderDesc.cuboid(.71,half[i],.72).setRestitution(.21),b);return b
    })
   }
  }catch{world?.free();world=null}
  note.textContent=world?'Rapier · Illustrative drop':'Local physics · Illustrative drop';sim=stack.map(()=>0);live.wake()
 };
 $('#glb').onclick=async()=>{
  const button=$('#glb');button.disabled=true;
  try{
   const {GLTFExporter}=await import('./vendor/GLTFExporter.js');
   const scene=new T.Scene(),model=holder.clone(true);
   model.name='Stait Watch concept';model.rotation.set(0,0,0);
   model.children.forEach((layer,i)=>{layer.position.set(0,rest[i]+(2-i)*amount*.63,0);layer.rotation.set(0,(i-2)*amount*.085,0)});
   scene.add(model);
   const binary=await new GLTFExporter().parseAsync(scene,{binary:true});
   const url=URL.createObjectURL(new Blob([binary],{type:'model/gltf-binary'}));
   const download=document.createElement('a');download.href=url;download.download='Stait-Watch-Concept.glb';download.click();setTimeout(()=>URL.revokeObjectURL(url),8000);
   note.textContent='GLB exported for Blender · Concept dimensions'
  }catch(err){note.textContent='The browser could not export this model.';console.warn(err.message)}
  finally{button.disabled=false}
 };
 controls()
}
function earthMap(){
 const c=document.createElement('canvas');c.width=2048;c.height=1024;const ctx=c.getContext('2d');
 ctx.fillStyle='#081e29';ctx.fillRect(0,0,2048,1024);
 ctx.strokeStyle='#7ad6b4';ctx.lineWidth=1.05;ctx.fillStyle='#348676';
 for(const ring of land){
  ctx.beginPath();ring.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo']((x+180)*2048/360,(90-y)*1024/180));ctx.closePath();ctx.fill();ctx.stroke()
 }
 ctx.strokeStyle='#b5e5fb32';ctx.lineWidth=1;
 for(let x=0;x<2048;x+=2048/36){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,1024);ctx.stroke()}
 for(let y=0;y<1024;y+=1024/18){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(2048,y);ctx.stroke()}
 ctx.fillStyle='#d2fff636';for(let y=2;y<1024;y+=7)for(let x=2;x<2048;x+=7)ctx.fillRect(x,y,1.8,1.8);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
function onGlobe(lat,lon){lat*=PI/180;lon*=PI/180;return new T.Vector3(cos(lat)*cos(lon),sin(lat),-cos(lat)*sin(lon))}
function mountGlobe(stage,options){
 const pivot=new T.Group(),planet=new T.Group();pivot.add(planet);
 const src=onGlobe(28.4,84.1),end=onGlobe(35.085,-106.65),mid=src.clone().add(end).normalize();
 const directions={nepal:src,route:mid,unm:end},orientation=new T.Quaternion();
 const arc=t=>src.clone().lerp(end,t).normalize().multiplyScalar(1.38+.44*sin(PI*t));
 const map=earthMap();
 mesh(planet,new T.SphereGeometry(1.36,96,64),new T.MeshStandardMaterial({map,roughness:.75,metalness:.12}));
 const route=new T.CatmullRomCurve3(Array.from({length:90},(_,i)=>arc(i/89)));
 mesh(planet,new T.TubeGeometry(route,128,.009,8,false),new T.MeshBasicMaterial({color:0xffb779}));
 for(let p of [src,end]){
  const pos=p.clone().multiplyScalar(1.38);
  mesh(planet,new T.SphereGeometry(.032,16,10),new T.MeshBasicMaterial({color:0xffc598}),...pos.toArray());
  mesh(planet,new T.RingGeometry(.054,.065,40),new T.MeshBasicMaterial({color:0xfac98c,side:T.DoubleSide}),...pos.toArray()).lookAt(p.clone().multiplyScalar(3));
 }
 const pulse=mesh(planet,new T.SphereGeometry(.029,24,12),new T.MeshBasicMaterial({color:0xfff8e2}));
 const cam=new T.Vector3(0,0,1);
 const up=new T.Vector3(0,1,0),right=new T.Vector3(1,0,0);
 function choose(stop){
  const forward=directions[stop],x=up.clone().cross(forward).normalize(),y=forward.clone().cross(x).normalize();
  orientation.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,forward)).invert();
  if(stop==='route'){
   const delta=end.clone().sub(src).applyQuaternion(orientation);orientation.premultiply(new T.Quaternion().setFromAxisAngle(cam,-Math.atan2(delta.y,delta.x)+.25));
   orientation.premultiply(new T.Quaternion().setFromAxisAngle(right,-.50))
  }
  all('[data-stop]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stop===stop)))
 }
 choose('route');planet.quaternion.copy(orientation);
 const live=stage($('#earth'),[5.85,0,1,0],[0,0],scene=>{
  scene.add(pivot);return {update(t,yaw,pitch,dt){
   pivot.rotation.set(pitch,yaw,0);
   if(options.paused)planet.quaternion.copy(orientation);else planet.quaternion.slerp(orientation,1-Math.exp(-4*dt));
   pulse.position.copy(arc(t*.17%1))
  }}
 });
 all('[data-stop]').forEach(b=>b.onclick=()=>{choose(b.dataset.stop);live.reset()})
}
export function install(stage,options){
 for(const [id,mount] of [['watch',mountWatch],['earth',mountGlobe]]){
  const el=$('#'+id);
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;observer.disconnect();
   try{mount(stage,options)}catch(e){
    console.warn(e.message);el.classList.add('unavailable');el.textContent='Static view · WebGL unavailable';
    if(id==='watch')all('.watch-buttons,.layer-range,.part-list,#physics').forEach(n=>n.hidden=true);
    else $('.route').hidden=true
   }
  },{rootMargin:'360px'});observer.observe(el)
 }
}
