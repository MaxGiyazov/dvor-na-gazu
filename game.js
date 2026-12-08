if(renderer){
const el=id=>document.getElementById(id);
let best=0;try{best=Number(localStorage.getItem('dvor-v2-best'))||0}catch{}
const g={mode:'menu',dist:0,x:0,y:0,duck:0,items:[]};
const dayParam=new URL(location.href).searchParams.get('day');
const day=/^\d{4}-\d{2}-\d{2}$/.test(dayParam)&&!isNaN(Date.parse(dayParam))&&new Date(dayParam).toISOString().startsWith(dayParam)?dayParam:new Date().toISOString().slice(0,10);
el('challenge').textContent='ЗАЕЗД ДНЯ / '+day;
let seed;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const effects=[['×2 РАЗРЯД',7],['◎ ОРБИТА',8],['◇ КУПОЛ',12],['↑ ПРУЖИНА',9]];
const titles=['ДВОР','ГАРАЖИ','ПРОМЗОНА'];
const beat=el('beat');beat.volume=.32;
for(const id of ['flavor','skin','music']){
 const field=el(id);let saved;try{saved=localStorage.getItem('dvor-v2-'+id)}catch{}
 if(id==='music')field.checked=saved!=='false';
 else if([...field.options].some(o=>o.value===saved))field.value=saved;
 function apply(){g[id]=id==='music'?field.checked:field.value}
 apply();field.onchange=()=>{apply();try{localStorage.setItem('dvor-v2-'+id,g[id])}catch{}
 if(id==='music')g.music?beat.play().catch(()=>{}):beat.pause()};
}
const walls=['bar','crate','gate','drums','van'];
const roofHeight=1.55, roofLength=22;
function roofSurface(o,distance,x){
 if(o.kind!=='roof'||Math.abs(o.l*2.5-x)>.88)return 0;
 const offset=distance-o.at;
 return roofHeight*Math.max(0,Math.min(1,offset/6,(roofLength-offset)/6));
}
function item(kind,l,at){g.items.push({kind,l,at,hit:false})}
function route(){
 while(g.next<g.dist+120){
 const safe=Math.floor(random()*3)-1;
 for(const l of [-1,0,1])if(l!==safe)item(walls[Math.floor(random()*3)],l,g.next);
 for(const gap of [0,4,8])item(g.row%4===2&&gap===4?Math.floor(g.row/4)%effects.length:'snack',safe,g.next+gap);
 g.row++;g.next+=24+Math.floor(random()*6);
 }
}
function reset(mode){
 seed=Number(day.replaceAll("-",""));el("share").hidden=true;el("copy").hidden=true;
 Object.assign(g,{mode,dist:0,x:0,lane:0,y:0,vy:0,duck:0,buff:0,effect:null,bonus:0,score:0,next:145,row:0,tokens:0,reward:0,floor:0,onRoof:false,items:[]});
 item('snack',0,7);item(0,0,13);item('snack',0,19);
 item('bar',0,29);item('crate',-1,29);item('snack',1,29);
 item(1,1,36);item(2,-1,58);item('gate',1,49);item('crate',0,49);item('snack',-1,49);item(3,0,64);item('snack',0,67);
 const rampLane=seed%3-1;
 item('springboard',rampLane,80);
 for(const [offset,height] of [[4,3.8],[7,4.55],[10,3.2]])g.items.push({kind:'token',l:rampLane,at:80+offset,height,hit:false});
 item('roof',1,106);item('drums',-1,106);item('van',-1,129);
 for(const offset of [8,11,14])g.items.push({kind:'snack',l:1,at:106+offset,height:roofHeight,hit:false});
 route();
 if(mode==='run'&&g.music)beat.play().catch(()=>{});
 el('hud').hidden=mode!=='run';el('menu').hidden=mode==='run';hud();
}
function hud(){
 el('meters').textContent=Math.floor(g.dist)+' м';el('points').textContent=g.score+' очк.';
 el('stance').textContent=g.onRoof?'НА КРЫШЕ':g.y>.05?'ПРЫЖОК':g.duck>0?'ПРИГНУЛСЯ':'';
 el('zone').textContent=titles[Math.floor(g.dist/112)%3]+' · '+el('flavor').selectedOptions[0].text;
 el('tokens').textContent=g.reward>0?'Свои в гаражах! +150 очков':g.tokens+'/3 жетона кооператива';
 el('boost').hidden=g.buff<=0;
 if(g.buff>0){
 const [title,duration]=effects[g.effect], progress=el('boost').querySelector('progress');
 el('timer').textContent=title+' • '+Math.ceil(g.buff)+' с';progress.max=duration;progress.value=g.buff;
 }
}
function crash(kind){
 el('share').hidden=false;el('share').textContent='Поделиться результатом';
 g.mode='over';best=Math.max(best,g.score);
 try{localStorage.setItem('dvor-v2-best',best)}catch{}
 el('menu').hidden=false;el('hud').hidden=true;document.querySelector('h1').innerHTML='ПРИЕХАЛИ<em>!</em>';
 document.querySelector('.tag').textContent='ЗАЕЗД ОКОНЧЕН • '+Math.floor(g.dist)+' М';
 el('desc').textContent={bar:'Барьер! Перепрыгни или смени полосу.',gate:'Низкие ворота! Пригнись или сверни.',crate:'Ящик! Уходи на соседнюю полосу.',drums:'Бочки! Перепрыгни или сверни.',van:'Фургон! Уходи на соседнюю полосу.'}[kind];
 el('start').textContent='ЕЩЁ ЗАЕЗД　↻';el('record').textContent=g.score+' ОЧКОВ　 /　 РЕКОРД '+best;
}
function step(dt){
 g.dist+=dt*Math.min(25,10+g.dist*.012);g.buff=Math.max(0,g.buff-dt);g.reward=Math.max(0,g.reward-dt);g.duck=Math.max(0,g.duck-dt);
 const nextX=g.x+(g.lane*2.5-g.x)*(1-Math.exp(-18*dt));
 const previousFloor=g.floor;
 const nextFloor=Math.max(0,...g.items.map(o=>roofSurface(o,g.dist,nextX)));
 // A rider below the deck stays outside its side wall.
 if(nextFloor>g.y+.14&&nextFloor>previousFloor+.14)g.lane=nextX>g.x?Math.floor(g.x/2.5):Math.ceil(g.x/2.5);
 else g.x=nextX;
 const wasOnSurface=g.vy===0&&Math.abs(g.y-previousFloor)<.001;
 g.floor=Math.max(0,...g.items.map(o=>roofSurface(o,g.dist,g.x)));
 g.vy-=24*dt;
 const nextY=g.y+g.vy*dt;
 const following=wasOnSurface&&Math.abs(g.floor-previousFloor)<.14;
 const landing=g.vy<=0&&g.y>=g.floor&&nextY<=g.floor;
 if(following||landing||nextY<=0){g.y=following||landing?g.floor:0;g.vy=0}
 else g.y=nextY;
 g.onRoof=g.floor>.05&&g.y===g.floor;
 for(const o of g.items){
 const magnet=o.kind==='snack'&&g.buff>0&&g.effect===1;
 if(o.kind==='roof'||o.hit||Math.abs(o.at-g.dist)>(magnet?3:o.kind==='van'?1.3:.6)||(!magnet&&Math.abs(o.l*2.5-g.x)>.94))continue;
 if(o.kind==='springboard'){
 if(g.y>.25)continue;
 g.vy=15;g.duck=0;o.hit=true;
 }else if(o.kind==='token'){
 if(Math.abs(g.y-o.height)>.85)continue;
 o.hit=true;
 if(++g.tokens===3){g.reward=4;g.bonus+=150}
 }else if(typeof o.kind==='number'){g.effect=o.kind;g.buff=effects[o.kind][1];o.hit=true}
 else if(o.kind==='snack'){if(o.height&&g.y<o.height-.35)continue;g.bonus+=g.buff>0&&g.effect===0?50:25;o.hit=true}
 else if(o.kind==='crate'||o.kind==='van'||(o.kind==='drums'&&g.y<.85)||(o.kind==='bar'&&g.y<.62)||(o.kind==='gate'&&(g.y>.01||g.duck<=0))){if(g.buff>0&&g.effect===2){g.buff=0;o.hit=true}else{crash(o.kind);return}}
 }
 g.score=Math.floor(g.dist)+g.bonus;g.items=g.items.filter(o=>o.at+(o.kind==='roof'?roofLength:0)>g.dist-4);route();hud();
}
function act(dir){
 if(g.mode!=='run')return;
 if(dir==='left'||dir==='right')g.lane=Math.max(-1,Math.min(1,g.lane+(dir==='left'?-1:1)));
 else if(dir==='up'&&g.vy===0&&g.y===g.floor){g.duck=0;g.vy=g.buff>0&&g.effect===3?13.5:9}
 else if(dir==='down'){g.duck=.88;if(g.y>0)g.vy=-13}
}
el('share').onclick=async()=>{
 const url=new URL(location.href);url.searchParams.set('day',day);
 const message='Двор на газу 3 • '+day+' • '+g.score+' очков • '+Math.floor(g.dist)+' м'+(url.protocol.startsWith('http')?'\n'+url.href:'');
 try{await navigator.clipboard.writeText(message);el('share').textContent='Скопировано ✓'}
 catch{const field=el('copy');field.hidden=false;field.value=message;field.focus();field.select();if(document.execCommand('copy')){field.hidden=true;el('share').textContent='Скопировано ✓'}}
};
el('start').onclick=()=>reset('run');
const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',Space:'up',ArrowDown:'down',KeyS:'down'};
onkeydown=e=>{if(e.target.matches('select,input')||e.target===el('share')||e.target===el('copy'))return;if(keys[e.code]||e.code==='Enter'){e.preventDefault();if(e.repeat)return;if(g.mode!=='run'&&['Space','Enter'].includes(e.code))reset('run');else act(keys[e.code])}};
let swipe=null;
canvas.onpointerdown=e=>{swipe=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
function moved(e){if(!swipe||swipe[0]!==e.pointerId)return;let dx=e.clientX-swipe[1],dy=e.clientY-swipe[2];
 if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;act(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');swipe=null}
canvas.onpointermove=moved;canvas.onpointerup=e=>{moved(e);swipe=null};canvas.onpointercancel=()=>swipe=null;
el('record').textContent='ЛИЧНЫЙ РЕКОРД　'+best;reset('menu');
let last=performance.now();function frame(now){
 const dt=Math.min(.20,(now-last)/1000);last=now;
 if(g.mode==='run'){const steps=Math.ceil(dt/.016);for(let i=0;i<steps&&g.mode==='run';i++)step(dt/steps)}
 render(g);requestAnimationFrame(frame)
}requestAnimationFrame(frame);

}
