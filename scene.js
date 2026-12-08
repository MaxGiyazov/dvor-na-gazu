const canvas=document.querySelector('canvas'), T=THREE;
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
const scene=new T.Scene(), camera=new T.PerspectiveCamera(57,1,.1,135);
scene.fog=new T.FogExp2(0xa8a092,.021);
const ambient=new T.HemisphereLight(0xf0e6ff,0x827060,2.1);
const sun=new T.DirectionalLight(0xffdcab,2.5);sun.position.set(-9,12,-8);scene.add(ambient,sun);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.8?66:53;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const loader=new T.TextureLoader();
function mat(color,file,rx=1,ry=1,metalness=0){
 const map=file?loader.load(file+'.jpg'):null;
 if(map){map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(rx,ry);map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())}
 return new T.MeshStandardMaterial({color,map,roughness:metalness?.37:.87,metalness});
}
const black=mat(0x23262a), boot=mat(0x352e2c,'fabric'), chrome=mat(0x9fadb4,null,1,1,.68), visor=mat(0x293b46,null,1,1,.52);
const cloth=mat(0xd56939,'fabric'), trousers=mat(0x365866,'fabric'), paint=mat(0xd74622,null,1,1,.24);
const road=mat(0xe4e4e4,'asphalt',2,4), brick=mat(0xe8ccbc,'brick',2,1), concrete=mat(0xded6cb,'concrete',2,1), steel=mat(0xd2e1da,'steel'), facade=mat(0xd9c7b9,'facade'), wood=mat(0xd0bcaa,'wood'), cream=mat(0xf7deb3), orange=mat(0xe94522);
const sphere=new T.SphereGeometry(1,24,16), cube=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(1,1,1,20);
function mesh(parent,geo,m,x,y,z,sx=1,sy=1,sz=1){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;
}
const box=(p,m,x,y,z,a,b,c)=>mesh(p,cube,m,x,y,z,a,b,c);
const ell=(p,m,x,y,z,a,b,c)=>mesh(p,sphere,m,x,y,z,a,b,c);
function tube(p,m,a,b,r,s=r){
 const from=new T.Vector3(...a),to=new T.Vector3(...b),axis=to.clone().sub(from),mid=from.addScaledVector(axis,.5);
 const o=mesh(p,cylinder,m,mid.x,mid.y,mid.z,r,axis.length(),s);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());return o;
}
const bike=new T.Group();scene.add(bike);
const wheels=[];
for(const z of [-.94,.98]){
 const group=new T.Group();group.position.set(0,.445,z);bike.add(group);wheels.push(group);
 const tyre=mesh(group,new T.TorusGeometry(.355,.09,12,40),black,0,0,0);tyre.rotation.y=Math.PI/2;
 const rim=mesh(group,new T.TorusGeometry(.295,.024,8,36),chrome,0,0,0);rim.rotation.y=Math.PI/2;
 for(let i=0;i<16;i++){const a=i*Math.PI/8;tube(group,chrome,[i%2?.068:-.068,0,0],[0,Math.cos(a)*.29,Math.sin(a)*.29],.006)}
 tube(group,chrome,[-.15,0,0],[.15,0,0],.086);
 for(let i=0;i<24;i++){
 const a=i*Math.PI/12,o=box(group,black,i%2?.038:-.038,Math.cos(a)*.432,Math.sin(a)*.432,.15,.037,.062);o.rotation.x=a;
 }
}
ell(bike,paint,0,.83,.23,.265,.28,.61);ell(bike,black,0,1,-.37,.235,.085,.62);
ell(bike,paint,0,.956,.92,.228,.069,.43);ell(bike,paint,0,.935,-.88,.25,.07,.49);
ell(bike,chrome,0,.60,.1,.23,.24,.29);ell(bike,chrome,.23,.67,-.46,.068,.09,.48);
for(let i=0;i<6;i++)box(bike,black,.015,.59+i*.043,.16,.38,.019,.39);
for(const s of [-1,1]){
 tube(bike,paint,[s*.17,.5,-.84],[s*.17,1.15,.48],.045);
 tube(bike,chrome,[s*.16,.44,.98],[s*.16,1.35,.55],.046);
 tube(bike,black,[s*.27,.58,-.24],[s*.47,.58,-.24],.042);
}
tube(bike,black,[-.53,1.39,.60],[.53,1.39,.60],.034);
const body=new T.Group();bike.add(body);body.position.set(0,1.04,-.3);
const limbs=[];
function segment(p,m,a,b,r,t=r){
 const q=ell(p,m,0,0,0,r,1,t);place(q,a,b);return q;
}
function place(o,a,b){
 const axis=new T.Vector3(...b).sub(new T.Vector3(...a));
 o.position.set(...a).addScaledVector(axis,.5);o.scale.y=axis.length()*.62;
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
}
ell(body,trousers,0,.075,0,.3,.153,.22);
const torso=ell(body,cloth,0,.34,.18,.345,.40,.208);torso.rotation.x=.46;
const back=ell(body,black,0,.34,-.015,.22,.30,.105);back.rotation.x=.46;
for(const s of [-1,1])segment(body,black,[s*.23,.13,.07],[s*.23,.58,.26],.035,.027);
const helmet=new T.Group();helmet.position.set(0,.76,.41);body.add(helmet);
ell(helmet,paint,0,0,0,.238,.252,.266);ell(helmet,visor,0,-.018,.167,.214,.102,.119);
ell(helmet,paint,0,-.129,.155,.194,.098,.164);ell(helmet,black,0,.096,.2,.223,.04,.155);
for(const s of [-1,1]){
 const knee=[s*.36,.89,.31],peg=[s*.34,.62,-.22],grip=[s*.49,1.39,.60];
 segment(bike,trousers,[s*.23,1.12,-.28],knee,.139);
 ell(bike,trousers,...knee,.128,.13,.128);segment(bike,trousers,knee,peg,.103);
 ell(bike,boot,s*.34,.62,-.13,.108,.102,.22);ell(bike,black,...grip,.092,.068,.081);
 limbs.push({s,grip,upper:ell(bike,cloth,0,0,0,.102,1,.10),lower:ell(bike,cloth,0,0,0,.079,1,.077)});
}
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;
const c=shadowCanvas.getContext('2d'), gradient=c.createRadialGradient(32,32,3,32,32,31);
gradient.addColorStop(0,'#090912a0');gradient.addColorStop(1,'#09091200');c.fillStyle=gradient;c.fillRect(0,0,64,64);
const shadow=new T.Mesh(new T.PlaneGeometry(2,3.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));
shadow.rotation.x=-Math.PI/2;shadow.position.y=.013;scene.add(shadow);
const terrain=[];
function section(type){
 const group=new T.Group();scene.add(group);
 box(group,road,0,-.13,0,8.5,.24,16.02);
 for(const s of [-1,1]){
 box(group,concrete,s*7.8,-.10,0,7,.28,16.02);
 box(group,concrete,s*4.34,.06,0,.25,.21,16.02);
 for(let j=-6;j<=6;j+=4)box(group,cream,s*1.25,.004,j,.055,.01,1.65);
 const height=[3.6,2.75,5.9][type];
 box(group,type===2?concrete:brick,s*8,height/2,1,5.4,height,11);
 box(group,concrete,s*8,height+.1,1,5.65,.2,11.3);
 box(group,steel,s*5.28,1.14,1,.09,2.14,3.8);
 box(group,type===1?brick:facade,s*15,type===1?3:7,3,7,type===1?6:14,12);
 const postX=s*4.78;
 tube(group,chrome,[postX,0,-4],[postX,5,-4],.055);
 box(group,cream,postX-s*.44,4.97,-4,.95,.075,.19);
 if(type===0){
 tube(group,wood,[s*5.1,0,5],[s*5.1,2.8,5],.13);
 ell(group,mat(0x4d6650),s*5.1,3.3,5,1.15,1.46,.96);
 }
 }
 return group;
}
for(let t=0;t<3;t++)terrain.push(Array.from({length:8},()=>section(t)));
const skyLayers=[];
for(let i=0;i<3;i++){
 const el=document.createElement('div');el.className='sky';el.style.backgroundImage='url(sky'+i+'.jpg)';document.body.prepend(el);skyLayers.push(el);
}
function sign(str){
 const im=document.createElement('canvas');im.width=256;im.height=64;const c=im.getContext('2d');
 c.fillStyle='#223439';c.fillRect(0,0,256,64);c.fillStyle='#ffebc0';c.font='bold 33px sans-serif';c.textAlign='center';c.fillText(str,128,44);
 const map=new T.CanvasTexture(im);map.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map,side:T.DoubleSide});
}
const lower=sign('↓  НИЖЕ  ↓');
const canMats=[0,1,2].map(i=>mat(0xffffff,'can'+i));const snackMat=mat(0xffbb42);
const objects=new Map();
function prop(o){
 const group=new T.Group();scene.add(group);
 if(o.kind==='crate'){
 box(group,wood,0,.92,0,1.65,1.84,1.18);
 for(const y of [.25,1.5])box(group,black,0,y,-.598,1.68,.085,.04);
 }else if(o.kind==='gate'){
 for(const s of [-1,1])box(group,chrome,s*1.03,.91,0,.11,1.82,.16);
 box(group,steel,0,2.05,0,2.2,.56,.25);
 mesh(group,new T.PlaneGeometry(1.9,.47),lower,0,2.05,-.135);
 }else if(o.kind==='bar'){
 box(group,orange,0,.32,0,1.96,.64,.51);
 for(const x of [-.62,0,.62])box(group,cream,x,.33,-.263,.25,.16,.025);
 }else if(o.kind==='snack'){
 const pack=ell(group,snackMat,0,.96,0,.24,.29,.135);pack.rotation.z=.2;
 box(group,cream,0,.95,-.12,.27,.11,.038);
 }else{
 mesh(group,cylinder,canMats[o.kind],0,1.05,0,.27,.68,.27);
 for(const y of [.72,1.39])mesh(group,cylinder,chrome,0,y,0,.24,.027,.24);
 }
 return group;
}
function zone(index){return ((Math.max(0,index)%21)/7)|0}
let drawTime=0;
function render(g){
 const now=performance.now(), dt=Math.min(.05,(now-drawTime)/1000);drawTime=now;
 const base=Math.floor((g.dist-9)/16),counts=[0,0,0];
 for(let i=base;i<base+8;i++){
 const t=zone(i),o=terrain[t][counts[t]++];o.visible=true;o.position.z=i*16-g.dist;
 }
 terrain.forEach((group,t)=>group.slice(counts[t]).forEach(o=>o.visible=false));
 const phase=(g.dist/112)%3,t=Math.floor(phase),blend=T.MathUtils.smoothstep(phase-t,.72,1);
 skyLayers.forEach((el,i)=>el.style.opacity=i===t?1-blend:i===(t+1)%3?blend:0);
 scene.fog.color.set([0xc2a991,0xbab294,0x9a8d9b][t]).lerp(new T.Color([0xc2a991,0xbab294,0x9a8d9b][(t+1)%3]),blend);
 sun.intensity=2.45-(t===2?1:0)*(1-blend)-((t+1)%3===2?1:0)*blend;
 const live=new Set(g.items.filter(o=>!o.hit&&o.at-g.dist<110));
 for(const [o,m] of objects)if(!live.has(o)){scene.remove(m);m.traverse(part=>{if(part.isMesh&&![cube,sphere,cylinder].includes(part.geometry))part.geometry.dispose()});objects.delete(o)}
 for(const o of live){
 if(!objects.has(o))objects.set(o,prop(o));
 const m=objects.get(o);m.position.set(-o.l*2.5,0,o.at-g.dist);
 if(!['crate','gate','bar'].includes(o.kind)){m.rotation.y=now*.0018;m.position.y=Math.sin(now*.004+o.at)*.11}
 }
 bike.position.set(-g.x,g.y,0);
 bike.rotation.z=T.MathUtils.lerp(bike.rotation.z,(g.lane*2.5-g.x)*.18,.20);
 bike.rotation.x=-g.vy*.018;
 if(g.mode==='menu')bike.rotation.y=-.36;else bike.rotation.y=T.MathUtils.lerp(bike.rotation.y,(g.x-g.lane*2.5)*.09,.2);
 for(const wheel of wheels)if(g.mode==='run')wheel.rotation.x+=dt*Math.min(25,10+g.dist*.012)/.445;
 body.rotation.x=g.duck>0?.68:.11;
 bike.updateMatrixWorld(true);
 for(const {s,grip,upper,lower} of limbs){
 const shoulder=new T.Vector3(s*.27,.51,.24).applyMatrix4(body.matrix);
 const elbow=[s*.4,1.29-(g.duck>0?.05:0),.13];
 place(upper,shoulder.toArray(),elbow);place(lower,elbow,grip);
 }
 const alt=g.skin==='night';cloth.color.set(alt?0x4f78aa:0xe67a3c);paint.color.set(alt?0x58b9cb:0xe24625);
 trousers.color.set(alt?0x333340:0x49697b);snackMat.color.set({smoke:0xffb044,dill:0x8ed86b,pepper:0xf67576}[g.flavor]||0xffb044);
 shadow.position.x=-g.x;shadow.material.opacity=1-g.y*.26;
 const menu=g.mode==='menu',mobile=camera.aspect<.8;
 camera.position.set(menu&&!mobile?3.7:.95-g.x*.22,menu&&!mobile?2.5:3.8,menu&&!mobile?-3.8:-6.4);
 camera.lookAt(menu&&!mobile?1.62:-g.x*.14,mobile&&menu?2.35:1.24,menu?0:7);
 renderer.render(scene,camera);
}
