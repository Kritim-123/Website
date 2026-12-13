// An independent WebGPU overlay lets the interactive WebGL scene stay available on older GPUs.
export async function sky(canvas,options){
 let t=0,prev=0,visible=true,frame=0,device,pipe,bind,ctx,buf,backend='Canvas',a=0,b=0;
 const status=document.getElementById('gpu-status'),N=950;
 const star=Array.from({length:N},()=>[Math.random(),Math.random(),Math.random()]);
 let mx=-1,my=-1;
 function size(){
  const r=Math.min(devicePixelRatio,1.6);
  canvas.width=Math.max(1,Math.floor(canvas.clientWidth*r));canvas.height=Math.max(1,Math.floor(canvas.clientHeight*r));
  draw();wake()
 }
 function draw(){
  if(!visible||!options.stars||!ctx)return;
  const w=canvas.width,h=canvas.height;
  if(device){
   device.queue.writeBuffer(buf,0,new Float32Array([w,h,t,options.gravity?1:0,mx,my,a,b]));
   const cmd=device.createCommandEncoder(),pass=cmd.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:'clear',storeOp:'store'}]});
   pass.setPipeline(pipe);pass.setBindGroup(0,bind);pass.draw(6,N);pass.end();device.queue.submit([cmd.finish()]);
   return
  }
  ctx.clearRect(0,0,w,h);
  for(const [u,v,f] of star){
   let x=(u+.004*Math.sin(t*.31+f*25))%1,y=(v+1-t*.006*f%1)%1;
   if(options.gravity){const dx=mx-x,dy=my-y,len=dx*dx+dy*dy,k=.52*Math.exp(-len*50);x+=k*(dx-dy*.6);y+=k*(dy+dx*.6)}
   const r=(.4+1.65*f*f*f)*Math.min(1.55,w/1200+.44);
   ctx.globalAlpha=(.15+.54*f)*(.76+.24*Math.cos(t*1.4+u*325));ctx.fillStyle=f>.94?'#ffc48b':'#a1e4df';
   ctx.fillRect(w*x,h*y,r,r)
  }
  ctx.globalAlpha=1
 }
 function tick(now){
   frame=0;if(!options.stars||document.hidden||!visible)return;
   if(!options.paused)t+=Math.min(.07,(now-(prev||now))/1000);
   prev=now;draw();if(!options.paused)wake()
 }
 function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
 function report(){
  const sceneMode=document.body.classList.contains('no-hero')?'Static models':'Three.js scenes';
  status.textContent=(options.stars?backend+' star field':'Stars off')+' / '+sceneMode
 }
 function fallback(){
  if(device){device=null;const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement}
  ctx=canvas.getContext('2d');backend='Canvas';report();size()
 }
 try{
  const adapter=await navigator.gpu?.requestAdapter();if(!adapter)throw Error('No WebGPU adapter');
  device=await adapter.requestDevice();
  const shader=device.createShaderModule({code:`
   struct Params{screen:vec2f, clock:f32, warp:f32, mouse:vec2f, blank:vec2f};
   @group(0) @binding(0) var<uniform> u:Params;
   struct VSOut{@builtin(position) pos:vec4f,@location(0) uv:vec2f,@location(1) tone:vec2f};
   fn hash(n:f32)->f32{return fract(sin(n*55.398)*35754.721);}
   @vertex fn vert(@builtin(vertex_index) vertex:u32,@builtin(instance_index) id:u32)->VSOut {
    let i=f32(id+1u);
    let corner=array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(-1,1),vec2f(-1,1),vec2f(1,-1),vec2f(1,1))[vertex];
    let z=hash(i+.37);
    var p=vec2f(hash(i)+.004*sin(u.clock*.31+z*25.),fract(hash(i+.19)-u.clock*.006*z));
    let diff=u.mouse-p;
    p+=u.warp*.52*exp(-50.*dot(diff,diff))*(diff+vec2f(-diff.y,diff.x)*.6);
    var o:VSOut;
    o.pos=vec4f((p-.5)*vec2f(2,-2)+corner*(1.4+4.*z*z*z)/u.screen,0.,1.);
    o.uv=corner;o.tone=vec2f(z,.75+.25*cos(u.clock*1.4+i));return o;
   }
   @fragment fn frag(o:VSOut)->@location(0) vec4f{
    let rgb=select(vec3f(.52,.9,.88),vec3f(1.,.68,.36),o.tone.x>.94);
    let a=(.21+.65*o.tone.x)*o.tone.y*(1.-smoothstep(0.,1.,length(o.uv)));
    return vec4f(rgb*a,a);
   }`});
  const format=navigator.gpu.getPreferredCanvasFormat();
  pipe=await device.createRenderPipelineAsync({layout:'auto',vertex:{module:shader,entryPoint:'vert'},fragment:{module:shader,entryPoint:'frag',targets:[{format}]}});
  buf=device.createBuffer({size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
  bind=device.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:buf}}]});
  ctx=canvas.getContext('webgpu');ctx.configure({device,format,alphaMode:'premultiplied'});backend='WebGPU';report();size();
  device.lost.then(()=>{fallback();observe()});
 }catch{fallback()}
 function observe(){new ResizeObserver(size).observe(canvas);new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake()}).observe(canvas)}
 observe();
 const hero=document.getElementById('home');
 hero.addEventListener('pointermove',e=>{if(!options.gravity||options.paused)return;const r=canvas.getBoundingClientRect();mx=(e.clientX-r.left)/r.width;my=(e.clientY-r.top)/r.height});
 hero.addEventListener('pointerleave',()=>{mx=my=-1});
 document.addEventListener('visibilitychange',wake);
 window.addEventListener('fxchange',()=>{report();wake()});
}
