// World coordinates are metres. The camera is pitched down toward the road.
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
let w,h,f,eyeX,faces=[],sky;
const pitch=.19, cp=Math.cos(pitch), sp=Math.sin(pitch);
function resize(){
 w=innerWidth;h=innerHeight;const scale=Math.min(devicePixelRatio,1.6);
 canvas.width=w*scale;canvas.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0);
 f=Math.min(h*.98,w*1.15);sky=ctx.createLinearGradient(0,0,0,h*.55);
 sky.addColorStop(0,'#86bac5');sky.addColorStop(.64,'#ffdab1');sky.addColorStop(1,'#d29e87');
}
addEventListener('resize',resize);resize();
function project([x,y,z]){
 const dz=z+6.5,dy=y-3.65,d=dz*cp-dy*sp;
 return [w*.5+(x-eyeX)*f/d,h*.50-(dy*cp+dz*sp)*f/d,d];
}
function face(v,color){
 const p=v.map(project);if(p.some(q=>q[2]<.3))return;
 faces.push({p,color,d:p.reduce((n,q)=>n+q[2],0)/p.length});
}
function box(x,y,z,a,b,c,color,side=color,top=color){
 const l=x-a/2,r=x+a/2,n=z-c/2,k=z+c/2,t=y+b;
 face([[l,y,n],[r,y,n],[r,t,n],[l,t,n]],color);
 if(eyeX<l)face([[l,y,n],[l,y,k],[l,t,k],[l,t,n]],side);
 if(eyeX>r)face([[r,y,k],[r,y,n],[r,t,n],[r,t,k]],side);
 if(t<3.65)face([[l,t,n],[r,t,n],[r,t,k],[l,t,k]],top);
}
function label(x,y,z,str,size,color){
 const p=project([x,y,z]);if(p[2]>1)faces.push({d:p[2]-.03,p,str,size:f*size/p[2],color});
}
function wheel(x,y,z,r){
 for(let j=0;j<12;j++){
 const a=j*Math.PI/6,b=a+Math.PI/6;
 const y1=y+r*Math.sin(a),z1=z+r*Math.cos(a),y2=y+r*Math.sin(b),z2=z+r*Math.cos(b);
 face([[x-.19,y1,z1],[x+.19,y1,z1],[x+.19,y2,z2],[x-.19,y2,z2]],j%2?'#263239':'#344046');
 }
 for(const s of [-1,1])for(const [rad,col] of [[r,'#253036'],[r*.62,'#c7ae85'],[r*.28,'#435357']]){
 face(Array.from({length:12},(_,j)=>[x+s*(.19+(1-rad/r)*.025),y+rad*Math.sin(j*Math.PI/6),z+rad*Math.cos(j*Math.PI/6)]),col);
 }
}
function bike(x,y,duck){
 wheel(x,y+.44,-.85,.44);wheel(x,y+.44,1,.44);
 box(x,y+.52,.03,.49,.42,1.66,'#8b422e','#e75834','#ff8b4d');
 box(x,y+.96,-.36,.54,.16,1.12,'#28313c','#45515a','#575556');
 box(x,y+.82,-.94,.59,.13,.58,'#db552e','#ca482f','#ff8b4d');
 box(x,y+.88,.94,.57,.12,.65,'#e96d37','#de6533','#ffab57');
 box(x,y+1.23,.68,.99,.09,.14,'#3c494a');
 for(const s of [-1,1]){
 box(x+s*.35,y+.55,-.02,.25,.64,.49,'#24565b','#367479','#468286');
 box(x+s*.36,y+.47,.02,.31,.19,.56,'#493c38','#715346','#aa825e');
 box(x+s*.34,y+1.25,.34,.22,duck?.2:.35,.75,'#c35d38','#e07c45','#fda25e');
 }
 const sy=duck?.54:1,z=duck?.24:0;
 box(x,y+1.03,z,.76,.73*sy,.48,'#e77b43','#a95438','#ffac67');
 box(x,y+1.12,z-.26,.52,.49*sy,.2,'#43716e','#345957','#75978a');
 box(x,y+1.21,z-.372,.38,.08,.03,'#e6c49a');
 if(g.mode==="menu")box(x+.49,y+1.52,.48,.09,.24,.1,"#83938e","#647571","#c6bf9b");
 const head=y+1.05+.73*sy;
 box(x,head,z+.08,.47,.37,.47,'#7b4b37','#b47e53','#c28e63');
 box(x,head+.19,z+.07,.55,.25,.54,'#21716e','#185555','#57918a');
 box(x,head+.18,z+.34,.52,.06,.19,'#164e50');
}
function obstacle(o,z){
 const x=o.l*2.5;
 if(o.kind==='crate'){
 box(x,0,z,1.66,1.97,1.3,'#906b50','#71513f','#bf9873');
 for(const y of [.16,.92,1.7])box(x,y,z-.67,1.7,.12,.07,'#d6ae85');
 label(x,1.35,z-.72,'ХЛАМ',.25,'#f2d1a3');
 }else if(o.kind==='gate'){
 for(const s of [-1,1])box(x+s*.98,0,z,.12,2,.22,'#555c51');
 box(x,1.8,z,2.13,.63,.35,'#437872','#365d59','#769a82');label(x,2.06,z-.2,'↓ НИЖЕ ↓',.28,'#fff2c9');
 }else if(o.kind==='bar'){
 box(x,0,z,1.9,.64,.52,'#cc603f','#914838','#f69a62');
 for(const s of [-1,0,1])box(x+s*.55,.26,z-.28,.28,.19,.04,'#ffdf9a');
 }else{
 let y=.82+.09*Math.sin(performance.now()/200+z);
 if(o.kind==='soda'){
 box(x,y,z,.52,.76,.45,'#419c91','#296f69','#d1e899');
 box(x,y+.21,z-.24,.51,.28,.03,'#d7ed83');label(x,y+.35,z-.28,'×2',.21,'#295951');
 }else{
 box(x,y,z,.45,.53,.28,'#ffc052','#c77d42','#ffe290');
 label(x,y+.27,z-.16,'Х',.27,'#914638');
 }
 }
}
function scenery(d){
 const base=Math.floor((d-4)/13);
 for(let i=base;i<base+11;i++){
 const z=i*13-d;
 for(const s of [-1,1]){
 const x=s*7.55,idx=Math.abs(i+(s+1)*2);
 box(x,0,z,3.35,2.5,7,['#a9644f','#698585','#bc956d'][idx%3],'#886e60','#d8ba96');
 box(x,2.5,z,3.65,.18,7.3,'#4f5b57','#576963','#86938a');
 box(x,.07,z-3.54,2.95,2.08,.12,'#586a69','#415654','#7b8a78');
 label(x,1.42,z-3.64,idx%3===0?'КОТ • ЗАВХОЗ':idx%3===1?'ГАРАЖ 07':'ДИВАН-ТАКСИ',.23,'#fbdba8');
 const ax=s*(13+idx%3),az=z+3,bh=7+(idx%4)*1.6;
 box(ax,0,az,6,bh,9,'#cba58c','#a78a7e','#dcb69c');
 for(let row=1;row<bh-1;row+=2)for(let c=-2;c<=2;c+=2)
 box(ax+c,row,az-4.53,.85,.97,.08,(row+c+idx)%3?'#678083':'#ffdd98');
 }
 if(i%3===0){box(-4.65,0,z,.13,5.7,.13,'#5a6661');box(-4.1,5.6,z,1.2,.12,.18,'#62706a');box(-3.52,5.45,z,.55,.16,.38,'#ffdda2')}
 if(i%4===1){ // The sofa taxi waits at the curb.
 box(4.75,.27,z,1.25,.45,2,'#ac715d','#915d55','#e59a71');box(5.26,.69,z,.25,.55,2,'#be7960');
 box(4.77,.71,z-.9,1.15,.33,.22,'#cb8867');label(4.75,1.45,z,'ТАКСИ',.22,'#463e37');
 }
 }
}
function render(g){
 eyeX=(g.mode==='menu'?-1.6:-.55)+g.x*.18;
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 const horizon=h*.5-f*sp/cp;
 ctx.fillStyle='#ffe4ac';ctx.beginPath();ctx.arc(w*.69,horizon-h*.085,h*.06,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#a39988';ctx.fillRect(0,horizon,w,h-horizon);
 // Flat road and lane markings precede opaque, depth-sorted geometry.
 function flat(v,col){const p=v.map(project);ctx.fillStyle=col;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
 flat([[-4.1,0,-5],[4.1,0,-5],[4.1,0,170],[-4.1,0,170]],'#686d69');
 for(let k=0;k<30;k++){
 const z=k*5-g.dist%5-2;
 for(const x of [-1.25,1.25])flat([[x,0,z],[x+.07,0,z],[x+.07,0,z+1.6],[x,0,z+1.6]],'#d9cbb0');
 }
 scenery(g.dist);g.items.forEach(o=>{const z=o.at-g.dist;if(!o.hit&&z>-3&&z<120)obstacle(o,z)});
 flat([[g.x-.56,.01,-1.2],[g.x+.49,.01,-1.15],[g.x+.66,.01,1.2],[g.x-.46,.01,1.2]],'#505951');
 bike(g.x,g.y,g.duck>0);
 faces.sort((a,b)=>b.d-a.d);
 for(const q of faces){ctx.fillStyle=q.color;if(q.str){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+q.size+'px monospace';ctx.fillText(q.str,q.p[0],q.p[1]);continue}
 ctx.beginPath();q.p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
 faces=[];
 if(g.mode==='menu'){const p=project([g.x+.59,1.7,.3]);ctx.fillStyle='#ecf1d7b0';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(p[0]+i*8,p[1]-i*6+Math.sin(performance.now()/400)*2,3+i,0,Math.PI*2);ctx.fill()}}
}
