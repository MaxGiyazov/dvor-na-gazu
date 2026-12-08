const canvas=document.querySelector('canvas'), T=THREE;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}
catch{
 document.querySelector('#desc').textContent='Для игры нужен браузер с включённым WebGL.';
 document.querySelector('#start').disabled=true;
 throw new Error('WebGL unavailable');
}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
const scene=new T.Scene(), camera=new T.PerspectiveCamera(57,1,.1,135);
scene.fog=new T.FogExp2(0xa8a092,.021);
const ambient=new T.HemisphereLight(0xf0e6ff,0x827060,2.1);
const sun=new T.DirectionalLight(0xffdcab,2.5);sun.position.set(-9,12,-8);scene.add(ambient,sun);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.8?66:53;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const loader=new T.TextureLoader();
function mat(color,file,rx=1,ry=1,metalness=0){
 const map=file?loader.load(''+file+'.jpg'):null;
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
const skinMaterial=mat(0xc28b68);
const ink=document.createElement('canvas');ink.width=ink.height=256;
const pen=ink.getContext('2d');pen.strokeStyle='#252f3b';pen.fillStyle='#252f3b';pen.lineWidth=8;pen.lineJoin='round';
function inkPath(points){pen.beginPath();points.forEach(([x,y],i)=>i?pen.lineTo(x,y):pen.moveTo(x,y))}
inkPath([[23,103],[128,22],[233,103],[128,184],[23,103]]);pen.stroke();
inkPath([[39,150],[128,214],[217,150]]);pen.stroke();
inkPath([[135,55],[91,115],[122,115],[110,162],[166,97],[134,97],[149,55]]);pen.fill();
pen.lineWidth=5;
for(const [x,y] of [[54,80],[201,81]]){pen.beginPath();pen.arc(x,y,10,0,Math.PI*2);pen.stroke()}
const inkTexture=new T.CanvasTexture(ink);inkTexture.colorSpace=T.SRGBColorSpace;
const inkSurface=new T.PlaneGeometry(1.55,1.42,12,12);
const inkPositions=inkSurface.attributes.position;
for(let i=0;i<inkPositions.count;i++){
 const x=inkPositions.getX(i),y=inkPositions.getY(i);
 inkPositions.setXYZ(i,-x,y,-Math.sqrt(1-x*x-y*y>0?1-x*x-y*y:0)-.014);
}
const tattoo=mesh(torso,inkSurface,new T.MeshBasicMaterial({map:inkTexture,transparent:true,depthWrite:false,side:T.DoubleSide}),0,0,0);
const back=ell(body,black,0,.34,-.015,.22,.30,.105);back.rotation.x=.46;
const straps=[-1,1].map(s=>segment(body,black,[s*.23,.13,.07],[s*.23,.58,.26],.035,.027));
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
const tank=mat(0xadb1b5,'steel'), soot=mat(0x685853,'brick'), leaf=mat(0x4d6650);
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
 if(type===0){
 box(group,facade,s*15,7.5,3,7,15,12);
 box(group,concrete,s*14,15.14,3,5,.28,9);
 }else if(type===1){
 for(const z of [-4.9,5.8]){
 box(group,brick,s*8,1.3,z,5.2,2.6,2.3);
 box(group,steel,s*5.32,1.12,z,.10,2.12,1.88);
 }
 box(group,brick,s*15,1.6,2,6,3.2,11);
 }else{
 mesh(group,cylinder,tank,s*13,4,1,2.9,8,2.9);
 ell(group,tank,s*13,8,1,2.9,.78,2.9);
 mesh(group,cylinder,soot,s*17,8,5,.75,16,.75);
 for(const y of [12.3,13.6,14.9])mesh(group,cylinder,cream,s*17,y,5,.76,.26,.76);
 }
 const postX=s*4.78;
 tube(group,chrome,[postX,0,-4],[postX,5,-4],.055);
 box(group,cream,postX-s*.44,4.97,-4,.95,.075,.19);
 if(type===0){
 tube(group,wood,[s*5.1,0,5],[s*5.1,2.8,5],.13);
 ell(group,leaf,s*5.1,3.3,5,1.15,1.46,.96);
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
const lower=sign('↓  НИЖЕ  ↓'), bounceSign=sign('↑  ЖЕТОНЫ  ↑'), roofSign=sign('↑  НА КРЫШУ'), vanSign=sign('ОБЪЕЗД');
const gold=mat(0xf0af49,null,1,1,.24), coinFace=sign('К');
const tokenFace=new T.PlaneGeometry(.39,.39);
const labelFace=new T.PlaneGeometry(1.8,.44);
const canMats=[0,1,2,3].map(i=>mat(0xffffff,'can'+i));
const cap=mat(0xc6cbd2,null,1,1,.28), opening=mat(0x353b43);
const ringGeo=new T.TorusGeometry(1,.10,6,28);
const breadGeo=new T.DodecahedronGeometry(1);
const crust=mat(0x925431,'bread'), snackMat=mat(0xf3bb83,'bread');
const canMark=[0xd4ed52,0x32e3ec,0xe796ff,0xffa657].map(color=>new T.MeshBasicMaterial({color}));
const objects=new Map();
function ramp(group,start,end,y1,y2){
 const length=Math.hypot(end-start,y2-y1);
 const slab=box(group,steel,0,(y1+y2)/2-.10,(start+end)/2,1.82,.20,length);
 slab.rotation.x=-Math.atan2(y2-y1,end-start);
 for(const x of [-.81,.81]){
 const stripe=box(group,cream,x,(y1+y2)/2+.009,(start+end)/2,.085,.018,length);
 stripe.rotation.x=slab.rotation.x;
 }
}
function prop(o){
 const group=new T.Group();scene.add(group);
 if(o.kind==='roof'){
 ramp(group,0,6,0,1.55);ramp(group,6,16,1.55,1.55);ramp(group,16,22,1.55,0);
 box(group,concrete,0,.68,11,1.70,1.36,10);
 mesh(group,labelFace,roofSign,0,.8,1.15).rotation.y=Math.PI;
 }else if(o.kind==='van'){
 box(group,steel,0,1.13,0,1.94,1.52,2.60);
 box(group,chrome,0,.39,0,1.98,.20,2.67);
 mesh(group,labelFace,vanSign,0,1.25,-1.31).rotation.y=Math.PI;
 for(const x of [-.74,.74])box(group,orange,x,.59,-1.315,.18,.17,.04);
 }else if(o.kind==='drums'){
 for(const x of [-.51,.51]){
 mesh(group,cylinder,orange,x,.44,0,.37,.88,.37);
 mesh(group,cylinder,cream,x,.47,0,.374,.14,.374);
 }
 }else if(o.kind==='springboard'){
 box(group,black,0,.14,0,1.96,.28,1.22);
 box(group,orange,0,.32,0,1.92,.15,1.26).rotation.x=-.12;
 for(const x of [-.6,0,.6])box(group,cream,x,.405,0,.22,.026,1.12).rotation.x=-.12;
 mesh(group,labelFace,bounceSign,0,.68,.63).rotation.y=Math.PI;
 }else if(o.kind==='token'){
 mesh(group,cylinder,gold,0,.46,0,.28,.095,.28).rotation.x=Math.PI/2;
 mesh(group,tokenFace,coinFace,0,.46,-.052).rotation.y=Math.PI;
 mesh(group,tokenFace,coinFace,0,.46,.052);
 }else if(o.kind==='crate'){
 box(group,wood,0,.92,0,1.65,1.84,1.18);
 for(const y of [.25,1.5])box(group,black,0,y,-.598,1.68,.085,.04);
 }else if(o.kind==='gate'){
 for(const s of [-1,1])box(group,chrome,s*1.03,.91,0,.11,1.82,.16);
 box(group,steel,0,2.05,0,2.2,.56,.25);
 mesh(group,new T.PlaneGeometry(1.9,.47),lower,0,2.05,-.135).rotation.y=Math.PI;
 }else if(o.kind==='bar'){
 box(group,orange,0,.32,0,1.96,.64,.51);
 for(const x of [-.62,0,.62])box(group,cream,x,.33,-.263,.25,.16,.025);
 }else if(o.kind==='snack'){
 for(const [x,y,z,angle] of [[-.21,1.04,.03,-.38],[.12,.89,-.06,.34],[.23,1.19,.05,.75]]){
 const chunk=new T.Group();group.add(chunk);chunk.position.set(x,y,z);chunk.rotation.set(.33,angle,angle);
 mesh(chunk,breadGeo,crust,0,0,0,.24,.126,.139);
 mesh(chunk,breadGeo,snackMat,0,.044,0,.208,.105,.119);
 }
 }else{
 mesh(group,cylinder,canMats[o.kind],0,1.14,0,.29,.78,.29);
 for(const y of [.746,1.535]){
 mesh(group,cylinder,cap,0,y,0,.273,.024,.273);
 const lip=mesh(group,ringGeo,cap,0,y+.009,0,.267,.267,.095);lip.rotation.x=-Math.PI/2;
 }
 mesh(group,cylinder,opening,0,1.552,-.096,.077,.004,.109);
 const tab=mesh(group,ringGeo,cap,0,1.559,.044,.077,.105,.034);tab.rotation.x=-Math.PI/2;
 mesh(group,cylinder,cap,0,1.56,.01,.031,.016,.031);
 mesh(group,cylinder,canMark[o.kind],0,.82,0,.291,.045,.291);
 }
 return group;
}
function zone(index){return ((Math.max(0,index)%21)/7)|0}
function render(g){
 const now=performance.now();
 const base=Math.floor((g.dist-9)/16),counts=[0,0,0];
 for(let i=base;i<base+8;i++){
 const t=zone(i),o=terrain[t][counts[t]++];o.visible=true;o.position.z=i*16-g.dist;
 }
 terrain.forEach((group,t)=>group.slice(counts[t]).forEach(o=>o.visible=false));
 const phase=(g.dist/112)%3,t=Math.floor(phase),blend=T.MathUtils.smoothstep(phase-t,.72,1);
 skyLayers.forEach((el,i)=>el.style.opacity=i===t?1-blend:i===(t+1)%3?blend:0);
 scene.fog.color.set([0xc2a991,0xbab294,0x9a8d9b][t]).lerp(new T.Color([0xc2a991,0xbab294,0x9a8d9b][(t+1)%3]),blend);
 sun.intensity=[2.45,2.9,1.3][t]*(1-blend)+[2.45,2.9,1.3][(t+1)%3]*blend;
 const live=new Set(g.items.filter(o=>!o.hit&&o.at-g.dist<110));
 for(const [o,m] of objects)if(!live.has(o)){scene.remove(m);m.traverse(part=>{if(part.isMesh&&![cube,sphere,cylinder,breadGeo,ringGeo,tokenFace,labelFace].includes(part.geometry))part.geometry.dispose()});objects.delete(o)}
 for(const o of live){
 if(!objects.has(o))objects.set(o,prop(o));
 const m=objects.get(o);m.position.set(-o.l*2.5,o.height||0,o.at-g.dist);
 if(o.kind==='snack'||o.kind==='token'||typeof o.kind==='number'){m.rotation.y=now*.0018;m.position.y=(o.height||0)+Math.sin(now*.004+o.at)*.11}
 }
 bike.position.set(-g.x,g.y,0);
 bike.rotation.z=T.MathUtils.lerp(bike.rotation.z,(g.lane*2.5-g.x)*.18,.20);
 bike.rotation.x=-g.vy*.018;
 if(g.mode==='menu')bike.rotation.y=-.36;else bike.rotation.y=T.MathUtils.lerp(bike.rotation.y,(g.x-g.lane*2.5)*.09,.2);
 for(const wheel of wheels)wheel.rotation.x=-g.dist/.445;
 body.rotation.x=g.duck>0?.68:.11;
 bike.updateMatrixWorld(true);
 for(const {s,grip,upper,lower} of limbs){
 const shoulder=new T.Vector3(s*.27,.51,.24).applyMatrix4(body.matrix);
 const elbow=[s*.4,1.29-(g.duck>0?.05:0),.13];
 place(upper,shoulder.toArray(),elbow);place(lower,elbow,grip);
 }
 const bare=g.skin==='pahan';
 tattoo.visible=bare;back.visible=!bare;straps.forEach(strap=>strap.visible=!bare);
 torso.material=bare?skinMaterial:cloth;
 for(const limb of limbs)limb.upper.material=limb.lower.material=bare?skinMaterial:cloth;
 const alt=g.skin==='night';cloth.color.set(alt?0x4f78aa:0xe67a3c);paint.color.set(alt?0x58b9cb:0xe24625);
 trousers.color.set(alt?0x333340:0x49697b);snackMat.color.set({smoke:0xf3bb83,dill:0xbeb681,pepper:0xe39674}[g.flavor]||0xffb044);
 shadow.position.x=-g.x;shadow.material.opacity=1-g.y*.26;
 const menu=g.mode==='menu',mobile=camera.aspect<.8;
 camera.position.set(menu&&!mobile?3.7:.95-g.x*.22,menu&&!mobile?2.5:3.8,menu&&!mobile?-3.8:-6.4);
 camera.lookAt(menu&&!mobile?1.62:-g.x*.14,mobile&&menu?2.35:1.24,menu?0:7);
 renderer.render(scene,camera);
}
