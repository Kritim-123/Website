
(()=>{
const root=document.getElementById('kb-jump'),q=s=>root.querySelector(s);
const panel=q('.rglab'),canvas=q('canvas'),ctx=canvas.getContext('2d'),cam=q('.cam');
const opts=[...root.querySelectorAll('[data-mode]')],motion=matchMedia('(prefers-reduced-motion: reduce)');
const pi=Math.PI, sin=Math.sin,cos=Math.cos,clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),ease=x=>x*x*(3-2*x);
let mode=0,shape=0,flight=0,yaw=.335,tilt=.566,overhead=false,raf,camraf,hand;
function persist(){}
function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const d=Math.min(3,window.devicePixelRatio||1.5);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
  const light=getComputedStyle(panel).backgroundColor.split('(')[1].split(',')[0]*1>150;
  const mint=light?'#087550':'#98ffd0',amber=light?'#b55314':'#ffad69',white=light?'#203938':'#cfe2e0',dim=light?'#526f6e':'#91aaa9';
  const tint=(a,v)=>a+Math.round(clamp(v)*255).toString(16).padStart(2,'0');
  const ca=cos(yaw),sa=sin(yaw),ce=cos(tilt),se=sin(tilt);
  const scale=Math.min(w/(3.83*ca+1.55*Math.abs(sa)+.19), (h-24)/(se*(3.6*Math.abs(sa)+1.72*ca)+.65*ce+.14));
  const center=.62,ox=w*.5,oy=(h-18)*.5+.21*scale*ce;
  function P([x,y,z]){x-=center;return [ox+scale*(x*ca-z*sa),oy+scale*((x*sa+z*ca)*se-y*ce)]}
  function line(points,stroke,width=1,fill=null,close=false,dash=[]){
    ctx.beginPath();points.map(P).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(close)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
  }
  function disk(x,y,z,r,c){const a=P([x,y,z]);ctx.beginPath();ctx.arc(...a,Math.max(.6,r*scale),0,2*pi);ctx.fillStyle=c;ctx.fill()}
  function ring(x,y,z,rx,rz){return Array.from({length:80},(_,i)=>[x+rx*cos(i*pi/40),y,z+rz*sin(i*pi/40)])}
  function label(p,txt,color,sz=12){const [x,y]=P(p);ctx.font='500 '+sz+'px Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(txt,clamp(x,ctx.measureText(txt).width/2+6,w-ctx.measureText(txt).width/2-6),clamp(y,10,h-24))}
  function block(x,y,z,l,b,t,colors){
    const X=x+l/2,A=x-l/2,Y=y+b/2,B=y-b/2,Z=z+t/2,C=z-t/2;
    const k=sa>0?X:A;
    line([[A,B,Z],[X,B,Z],[X,Y,Z],[A,Y,Z]],null,1,colors[0],true);
    line([[k,B,C],[k,Y,C],[k,Y,Z],[k,B,Z]],null,1,colors[1],true);
    line([[A,Y,C],[X,Y,C],[X,Y,Z],[A,Y,Z]],null,1,colors[2],true);
  }
  ctx.lineJoin='round';ctx.lineCap='round';
  const gl=ctx.createRadialGradient(w*.45,h*.46,0,w*.48,h*.47,w*.53);
  gl.addColorStop(0,tint(mint,.057));gl.addColorStop(1,tint(mint,0));ctx.fillStyle=gl;ctx.fillRect(0,0,w,h);
  for(let i=-14;i<=14;i++){
    const v=i*.2,color=tint(dim,i%5===0?.2:.1);
    line([[-3,0,v],[4,0,v]],color,.72);line([[v+.6,0,-3],[v+.6,0,3]],color,.72);
  }
  for(let i=-8;i<=8;i++)for(let j=-4;j<=4;j++)disk(.6+i*.4,0,j*.4,.007,tint(dim,.37));
  ctx.globalCompositeOperation='destination-in';
  const fade=ctx.createLinearGradient(0,0,0,h);
  fade.addColorStop(0,'transparent');fade.addColorStop(.23,'#000');fade.addColorStop(.69,'#000');fade.addColorStop(.96,'transparent');ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
  ctx.globalCompositeOperation='source-over';
  const zone=[[.18,.008,-.41],[1.38,.008,-.41],[1.38,.008,.41],[.18,.008,.41]];
  line(zone,tint(mint,.68),1,tint(mint,.09),true,[4,4]);
  for(let x=.24;x<1.38;x+=.07)line([[x-.05,.009,.4],[Math.min(x+.14,1.375),.009,.4-Math.min(.8,(1.425-x)*4.2)]],tint(mint,.17),.8);
  const outline=ring(1.8,.015,0,.6-.57*shape,.60).map(([x,y,z],i)=>{
    const a=i*pi/40,m=1/Math.max(Math.abs(cos(a)),Math.abs(sin(a)));
    return [1.8+(x-1.8)*(1+(m-1)*shape),y,z*(1+(m-1)*shape)]
  });
  const hot=shape>.65?mint:amber;
  ctx.shadowColor=hot;ctx.shadowBlur=light?0:8;
  line(outline,hot,1.5,tint(hot,.12),true,[5,4]);ctx.shadowBlur=0;
  for(const x of [0,1.8]){
    line(ring(x,.002,0,.09,.69),null,1,'#00161d2a',true);
    const c=light?['#536b6d','#33494e','#839997']:['#425d66','#20343b','#8ea9af'];
    block(x,.056,0,.039,.104,1.2,c);
    block(x,.114,0,.042,.016,1.2,['#bd733c','#89512a','#ffc38c']);
    for(let f of [-1,1]){
      block(x,.016,f*.592,.105,.032,.069,c);
      block(x,.07,f*.592,.058,.135,.05,c);
      block(x,.14,f*.592,.061,.008,.052,['#b77845','#ebae6b','#ffce9f']);
    }
  }
  const z=-.83;
  line([[0,0,z],[1.8,0,z]],tint(dim,.78),1);
  for(const x of [0,1.8]){line([[x,0,z-.05],[x,0,z+.05]],dim,1.15);disk(x,0,z,.012,white)}
  label([.9,.025,z-.17],'1.8 m',white,w<450?11:12);
  const getX=t=>-.60+1.28*t, rise=t=>4*t*(1-t);
  const arc=Array.from({length:65},(_,i)=>[getX(i/64),.025+.53*rise(i/64),0]);
  line(arc,tint(hot,.87),1.8,null,false,[3.5,5]);
  for(const t of [0,1]){line(ring(getX(t),.017,0,.083,.083),hot,1.2,null,true);disk(getX(t),.018,0,.025,hot)}
  const t=flight,lift=rise(t),x=getX(t),bodyY=.355+.38*lift,pitch=.16*sin(2*pi*t);
  for(let r=8;r>0;r--)line(ring(x,0,0,(.22+.026*r)*(1+.15*lift),.08+.013*r),null,1,tint('#001119',(.063-.042*lift)),true);
  const chassis=(u,v,z)=>[x+u*cos(pitch)-v*sin(pitch),bodyY+v*cos(pitch)+u*sin(pitch),z];
  const steel=['#608980','#35505a','#c5e0d9'],dark=['#1d3036','#101d24','#4e666b'];
  function slab(profile,z1,z2,skin,top,edge){
    const far=profile.map(([a,b])=>chassis(a,b,z1)),near=profile.map(([a,b])=>chassis(a,b,z2));
    line(far,null,1,edge,true);
    for(let j=0;j<near.length;j++){
      const k=(j+1)%near.length;
      const a=profile[j],b=profile[k];
      if((b[0]-a[0])*(ce*cos(pitch)-se*sa*sin(pitch))-(b[1]-a[1])*(se*sa*cos(pitch)+ce*sin(pitch))>0)
        line([far[j],far[k],near[k],near[j]],null,1,b[0]-a[0]>.03?top:edge,true);
    }
    line(near,'#12242b',.75,skin,true);
  }
  function joint(p,r){
    const [x,y,z]=p;
    const face=(dz,rr,col)=>line(Array.from({length:32},(_,i)=>[x+r*rr*cos(i*pi/16),y+r*rr*sin(i*pi/16),z+dz]),null,1,col,true);
    face(-.02,1,'#15282d');face(0,1,'#395356');face(.004,.83,'#a2bcb6');face(.008,.69,'#243c42');face(.012,.28,'#ffc086');
  }
  function limb(A,B,a,b,front,top,side){
    const dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
    const p=(pt,u,z)=>[pt[0]+u*nx,pt[1]+u*ny,pt[2]+z];
    const u=p(A,-a,.016),v=p(A,a,.016),r=p(B,b,.016),s=p(B,-b,.016);
    line([p(A,-a,-.018),p(A,a,-.018),p(B,b,-.018),p(B,-b,-.018)],null,1,side,true);
    line([u,p(A,-a,-.018),p(B,-b,-.018),s],null,1,side,true);
    line([v,p(A,a,-.018),p(B,b,-.018),r],null,1,top,true);
    line([u,v,r,s],'#12282d',.55,front,true);
  }
  function leg(i,j){
    const H=chassis(i*.201,-.025,j*.136),z=H[2];
    const F=[x+i*(.211-.059*lift)+.028*j-.065*lift, .027+.495*lift,z];
    const vx=F[0]-H[0],vy=F[1]-H[1],len=Math.hypot(vx,vy),off=Math.sqrt(Math.max(0,.207**2-len*len/4));
    const K=[H[0]+vx*.5+vy/len*off,H[1]+vy*.5-vx/len*off,z];
    disk(F[0],0,z,.032,tint('#001016',.4*(1-lift)));
    limb(K,F,.024,.013,'#243740','#739994','#14242c');
    disk(...F,.029,'#111d26');disk(F[0]-.005,F[1]+.006,z,.019,'#35494e');
    limb(H,K,.045,.031,j===1?'#98bcb0':'#52736d','#d8ebe4','#41615f');
    joint([K[0],K[1],z+.019],.033);joint([H[0],H[1],z+.022],.061);
  }
  for(let i of [-1,1])leg(i,-1);
  slab([[-.285,.01],[-.276,.064],[-.199,.091],[.177,.091],[.288,.058],[.32,.004],[.277,-.05],[-.24,-.055]],-.105,.105,'#88aaa0','#d6eae1','#547370');
  slab([[-.26,-.048],[.23,-.048],[.22,-.079],[-.219,-.079]],-.084,.084,'#29454d','#597b77','#0f252e');
  const deck=[[-.157,.095,-.068],[.11,.095,-.068],[.11,.095,.068],[-.157,.095,.068]].map(a=>chassis(...a));
  line(deck,null,1,'#72968b',true);
  for(let u=-.12;u<.09;u+=.025)line([chassis(u,.097,-.045),chassis(u,.097,.045)],'#456b63',1);
  for(let i=0;i<5;i++)line([chassis(-.057+.021*i,.024,.106),chassis(-.064+.021*i,-.006,.106)],'#314e51',1.5);
  const head=chassis(.29,-.051,0);
  block(...head,.076,.069,.132,dark);
  disk(...chassis(.32,.009,0),.03,'#132a33');disk(...chassis(.334,.01,0),.014,'#78d2bc');
  ctx.shadowColor='#afffe6';ctx.shadowBlur=7;
  for(const j of [-1,1])line([chassis(.306,.022,.04*j),chassis(.297,.027,.083*j)],'#baffed',2);
  ctx.shadowBlur=0;
  for(let i of [-1,1])leg(i,1);
}
function refresh(){
  opts.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
  q('.outcome').textContent=mode?'Jump allowed':'Jump blocked';
  q('.outcome').style.color=mode?'var(--mint)':'var(--copper)';
  q('.gap').textContent=mode?'Gap bound  +0.406 m':'Gap estimate  −0.166 m';
  q('.explain').textContent=mode?'Checking the actual shape of the second bar leaves room to land.':'The circle around the second bar overlaps the landing zone.';
  cam.textContent=overhead?'Angled view':'Top view';cam.setAttribute('aria-pressed',String(overhead));
}
function choose(next,animate=true){
  cancelAnimationFrame(raf);mode=next;refresh();
  const before=shape,beg=performance.now();
  if(!animate||motion.matches||document.body.classList.contains('motion-paused')){shape=flight=mode;draw();return}
  flight=0;
  function move(now){
    const ms=now-beg;
    shape=before+(mode-before)*ease(clamp(ms/480));
    flight=mode?clamp((ms-530)/980):0;draw();
    if(ms<(mode?1510:480))raf=requestAnimationFrame(move)
  }
  raf=requestAnimationFrame(move)
}
opts.forEach((b,i)=>b.onclick=()=>{choose(i);persist()});
cam.onclick=()=>{
  cancelAnimationFrame(camraf);overhead=!overhead;refresh();persist();
  const a=yaw,b=tilt,beg=performance.now();
  function orbit(now){
    const k=motion.matches?1:ease(clamp((now-beg)/500));
    yaw=a+((overhead?0:.335)-a)*k;tilt=b+((overhead?pi/2:.566)-b)*k;
    draw();if(k<1)camraf=requestAnimationFrame(orbit)
  }
  camraf=requestAnimationFrame(orbit)
};
canvas.onpointerdown=e=>{cancelAnimationFrame(camraf);hand=[e.clientX,e.clientY,yaw,tilt];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
  if(!hand)return;yaw=clamp(hand[2]+(e.clientX-hand[0])*.006,-.68,.68);tilt=clamp(hand[3]+(e.clientY-hand[1])*.006,.28,pi/2);
  if(overhead){overhead=false;refresh()}draw()
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{hand=null};
function restore(st){
  cancelAnimationFrame(camraf);overhead=st?.privateContent?.overhead===true;yaw=overhead?0:.335;tilt=overhead?pi/2:.566;
  choose(st?.modelContent?.landingCheck==='revised'?1:0,false)
}
restore();
new ResizeObserver(draw).observe(canvas);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);
})();
