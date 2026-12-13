import * as T from './vendor/three.module.min.js';
// Unitree Go2 visuals from go2_vision/go2.xml. See vendor/GO2-LICENSE.txt.
// The homepage and project viewer share the same decompressed arrays.
let source, pending;
export function loadGo2(){
 if(pending)return pending;
 if(!window.WebGL2RenderingContext||!window.DecompressionStream)return Promise.resolve(false);
 pending=import('./go2-data.js').then(async ({parts,bytes})=>{
  const compressed=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0));
  const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
  const raw=await new Response(stream).arrayBuffer();
  const input=new DataView(raw);
  let p=0;
  const decoded=parts.map(([name,count,indices])=>{
   const pos=new Float32Array(count*3),normal=new Int8Array(count*3),index=new Uint16Array(indices);
   for(let axis=0;axis<3;axis++)for(let i=axis;i<pos.length;i+=3){pos[i]=input.getInt16(p,true)/16384;p+=2}
   for(let axis=0;axis<3;axis++)for(let i=axis;i<normal.length;i+=3)normal[i]=input.getInt8(p++);
   let previous=0;
   for(let i=0;i<indices;i++){
    previous+=input.getInt16(p,true);p+=2;
    if(previous<0||previous>=count)throw new Error('Invalid Go2 index');
    index[i]=previous
   }
   return {name,pos,normal,index}
  });
  if(p!==raw.byteLength)throw new Error('Unexpected Go2 data length');
  source=decoded;return true
 }).catch(()=>false);
 return pending
}
export function go2Visual(){
 if(!source)return null;
 const g=new T.Group();g.name='Unitree Go2';g.userData.unitree=true;
 const paint={metal:[0x59646e,.65,.31],gray:[0x98a6af,.55,.39],black:[0x141b21,.19,.44],white:[0xe5f1fa,.24,.28]};
 for(const {name,pos,normal,index} of source){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(pos,3));
  geometry.setAttribute('normal',new T.BufferAttribute(normal,3,true));
  geometry.setIndex(new T.BufferAttribute(index,1));
  geometry.computeBoundingSphere();
  const [color,metalness,roughness]=paint[name];
  const part=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness,metalness}));
  part.name='Go2 / '+name;g.add(part)
 }
 return g
}
export function projectGo2(){
 const g=go2Visual();if(!g)return null;
 g.rotation.y=-.56;g.position.y=.17;g.scale.setScalar(1.33);
 return g
}
