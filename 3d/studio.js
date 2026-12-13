import * as T from './vendor/three.module.min.js';
import {Lenis} from './vendor/lenis/lenis.js';
import {heroScene} from './objects.js';
import {sky} from './sky.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const keys={intro:'Name to robot particles',scan:'X-ray scan',neural:'Spiking network',orbit:'Orbital light trails',stars:'Star field',gravity:'Cursor gravity',scroll:'Scroll choreography',smooth:'Smooth scrolling',jump:'Go2 jump experiment',watch:'Exploded watch',globe:'Globe journey'};
const options={paused:false};
const id='raged-motion-study-v1';
let prefs={};try{prefs=JSON.parse(localStorage.getItem(id)||'{}')}catch{}
for(const [key,label] of Object.entries(keys)){
 const l=document.createElement('label'),input=document.createElement('input');
 input.type='checkbox';input.setAttribute('role','switch');input.checked=options[key]=prefs?.[key]!==false;input.name=key;
 input.onchange=()=>{options[key]=input.checked;if(key==='stars'&&options.stars)options.gravity=true;apply();if(key==='intro'&&options.intro)hero?.replay()};
 l.append(label,input);$('#switches').append(l)
}
let lenis,hero,tweens=[],lastMode=null;
// Account for native scrolling and layout changes when switching projects.
document.addEventListener('click', event => {
 if (event.target.closest('a[href^="#"]')) lenis?.resize();
});
const gs=globalThis.gsap,st=globalThis.ScrollTrigger;
if(gs&&st)gs.registerPlugin(st);
function choreograph(){
 const mode=options.scroll&&!options.paused;
 if(mode!==lastMode&&gs&&st){
  lastMode=mode;for(const tween of tweens){tween.scrollTrigger?.kill();tween.revert()}tweens=[];
  if(mode){
   for(const card of $$('.section-heading,.feature-text,.publication,.trajectory,.observatory-grid')){
    tweens.push(gs.fromTo(card,{y:32,opacity:.51},{y:0,opacity:1,ease:'none',scrollTrigger:{trigger:card,start:'top 100%',end:'top 72%',scrub:.36}}))
   }
   tweens.push(gs.to($('.hero-copy'),{y:-52,opacity:.36,ease:'none',scrollTrigger:{trigger:$('#home'),start:'top 0%',end:'bottom 22%',scrub:.33}}))
  }
 }
 if(options.smooth&&!options.paused&&!lenis){
  lenis=new Lenis({lerp:.115,autoRaf:true,anchors:{offset:-78},prevent:node=>node.matches?.('dialog,[data-lenis-prevent],.mission-tabs')});
  if(st)lenis.on('scroll',st.update)
 }else if((options.paused||!options.smooth)&&lenis){lenis.destroy();lenis=null}
}
function apply(){
 const save={};
 if(!options.stars)options.gravity=false;for(const k of Object.keys(keys)){
  document.body.classList.toggle('hide-'+k,!options[k]);$('#switches [name='+k+']').checked=options[k];save[k]=options[k]
 }
 try{localStorage.setItem(id,JSON.stringify(save))}catch{}
 $('#fx-report').textContent='';
 $('#switches [name=gravity]').disabled=!options.stars;
 $('.scroll-prompt').textContent=options.jump?'Try the jump experiment':'Explore the research';
 const m=document.createElement('span');m.className='mouse';m.setAttribute('aria-hidden','true');$('.scroll-prompt').prepend(m);

 if(!options.scan&&$('[data-view=scan]').getAttribute('aria-pressed')==='true'||!options.neural&&$('[data-view=brain]').getAttribute('aria-pressed')==='true')hero?.select('body');
 choreograph();window.dispatchEvent(new Event('fxchange'));requestAnimationFrame(()=>{st?.refresh();window.dispatchEvent(new Event('resize'))})
}
function panel(open){
 $('#effects').hidden=!open;$('#fx-open').setAttribute('aria-expanded',String(open));
 if(open){$('#effects').scrollTop=0;$('.nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');$('#close-fx').focus({preventScroll:true})}
}
$('#fx-open').onclick=()=>panel($('#effects').hidden);
$('#close-fx').onclick=()=>{panel(false);$('#fx-open').focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#effects').hidden)$('#close-fx').click()});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#effects,#fx-open')&&!$('#effects').hidden)panel(false)});
for(const [selector,on] of [['#all-fx',true],['#still-fx',false]])$(selector).onclick=()=>{for(const k in keys)options[k]=on;apply();if(on)hero?.replay()};
$('#copy-fx').onclick=async()=>{
 const names=on=>Object.entries(keys).filter(([k])=>options[k]===on).map(([,v])=>v).join(', ')||'none';
 const msg='Keep '+names(true)+'. Remove '+names(false)+'.';
 $('#fx-report').textContent=msg;
 try{await navigator.clipboard.writeText(msg);$('#fx-report').textContent='Selection copied.'}catch{}
 $('#fx-report').scrollIntoView({block:'nearest',behavior:'instant'})
};
sky($('#space'),options).catch(()=>{$('#gpu-status').textContent='Star field unavailable'});
let init=false;
export const studio={pause(p){options.paused=p;if(!init){init=true;apply()}else{choreograph();window.dispatchEvent(new Event('fxchange'))}}};
export function stage(el,depth,origin,builder){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 const ratio=Math.min(devicePixelRatio,1.65);renderer.setPixelRatio(ratio);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.domElement.setAttribute('aria-hidden','true');el.appendChild(renderer.domElement);el.tabIndex=0;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,90);
 scene.add(new T.HemisphereLight(0xd1ebff,0x334954,1.75));
 function lamp(c,k,x,y,z){const l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l)}
 lamp(0xf1f7ff,4.1,2,5,4);lamp(0x98ffea,5,-2,3,-3);lamp(0xffb579,2.5,-4,0,1);
 const model=builder(scene,camera,renderer);
 let visible=false,frame=0,prev=0,t=0,yaw=origin[0],pitch=origin[1],pointer=null;
 function draw(ts){
  frame=0;
  if(!visible||document.hidden||!el.clientWidth)return;
  const delta=Math.min(.05,(ts-(prev||ts))*.001);prev=ts;
  if(!options.paused)t+=delta;
  model.update(t,yaw,pitch,delta,ratio);
  renderer.render(scene,camera);
  if(!options.paused)wake()
 }
 function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
 function resize(){
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;
  camera.position.set(0,depth[1],depth[0]).multiplyScalar(Math.max(1,depth[2]/camera.aspect));
  camera.lookAt(0,depth[3]||0,0);camera.updateProjectionMatrix();wake()
 }
 function reset(){yaw=origin[0];pitch=origin[1];model.reset?.();wake()}
 new ResizeObserver(resize).observe(el);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;prev=0;if(visible)wake()}).observe(el);
 document.addEventListener('visibilitychange',wake);
 window.addEventListener('fxchange',()=>{model.change?.();wake()});
 el.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){pointer=[e.clientX,e.clientY,yaw,pitch];el.setPointerCapture(e.pointerId);el.classList.add('dragging')}});
 el.addEventListener('pointermove',e=>{if(!pointer)return;yaw=pointer[2]+.009*(e.clientX-pointer[0]);pitch=T.MathUtils.clamp(pointer[3]+.007*(e.clientY-pointer[1]),-1.4,1.4);wake()});
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{pointer=null;el.classList.remove('dragging')};
 el.onkeydown=e=>{if(!['Home','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
 e.preventDefault();if(e.key==='Home')reset();else if(e.key==='ArrowLeft')yaw-=.15;else if(e.key==='ArrowRight')yaw+=.15;else pitch=T.MathUtils.clamp(pitch+(e.key==='ArrowUp'?-.12:.12),-1.4,1.4);wake()};
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();el.classList.remove('webgl-ready')});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{el.classList.add('webgl-ready');wake()});
 el.classList.add('webgl-ready');resize();return {...model,reset,wake,setPaused:wake,dispose(){visible=false;cancelAnimationFrame(frame);renderer.dispose()}}
}
export function launch(el){
 hero=stage(el,[5.37,1.51,1.12,-.115],[el.dataset.unitree?-.94:-.60,.035],(scene)=>{
  const art=heroScene(scene);let current='body',tl;
  function select(name){
    current=name;tl?.kill();art.state.morph=1;
    $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));
    $('#object-label').textContent=({body:el.dataset.unitree?'Unitree Go2 · MuJoCo':'Go2 · concept model',scan:el.dataset.unitree?'Go2 · mesh scan':'Surface scan · concept',brain:'SNN · illustrative spikes'})[name];hero?.wake()
  }
  function replay(){
   select('body');hero?.reset();
   if(!options.intro||options.paused||!gs)return;
   tl=gs.timeline();tl.set(art.state,{morph:0}).to(art.state,{morph:1,duration:1.48,delay:.53,ease:'power2.inOut'});
  }
  $$('[data-view]').forEach(b=>b.onclick=()=>select(b.dataset.view));$('#replay').onclick=()=>{if(options.paused)$('#motion-toggle').click();replay()};
  return {select,replay,change(){if(options.paused||!options.intro){tl?.kill();art.state.morph=1}},
   update(t,yaw,pitch,dt,ratio){
    const z=options.scroll&&!options.paused?Math.min(1,Math.max(0,scrollY/innerHeight)):0;
    art.tick(t,current,yaw+z*.87,pitch,z,ratio,options.orbit)
   }}
 });
 if(!location.hash&&scrollY<40)hero.replay();
 $('.scroll-prompt').addEventListener('click',()=>{ $('#tab-robotics').click();$('#tab-safe-control').click() });
 return hero
}
import('./workbench.js').then(m=>m.install(stage,options)).catch(err=>console.error(err));
