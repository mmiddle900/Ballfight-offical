import { SUPPORT_RADIUS } from './constants.js?v=0.1.9';
import { CARS, ARRIVE, PITCH, HALF, WAIT, ROUTE, carOffset, doorSide,
         onRoute, exitPosition, boardingStep } from './train.js?v=0.1.9';
import { oval,box,path,shade,smooth,burst } from './paint.js?v=0.1.9';
import { soldier } from './sprites.js?v=0.1.10';

const ink='#10263d', navy='#193f64', cream='#fffbec', trim='#f65431';
const halfCar=PITCH*30-2.4;

export function track(ctx,alpha,warning=0) {
  ctx.save();ctx.globalAlpha*=alpha;
  const origin=onRoute(0);
  ctx.translate(origin.x*60,origin.y*60);ctx.rotate(heading);
  const length=ROUTE*60;
  box(ctx,-30,-23,length+60,46,0,'#c0cbcd75');
  for(let x=-20;x<length+24;x+=15)box(ctx,x,-25,6,50,1.6,'#8b9ba6','#697d92',.8);
  for(const y of [-16,16]){
    box(ctx,-30,y-2,length+60,5,0,'#53657b');
    box(ctx,-30,y-1.8,length+60,2,0,'#cedfe4');
  }
  if(warning){
    const blink=.5+.35*Math.sin(warning*10);
    ctx.globalAlpha*=blink;
    for(let x=warning*100%50;x<length;x+=50){
      path(ctx,[x,-10,x+9,0,x,10],null,'#ec5314',5);
      path(ctx,[x+12,-10,x+21,0,x+12,10],null,'#ff9d29',4);
    }
  }
  ctx.restore();
}

function door(ctx,side,amount) {
  ctx.save();ctx.scale(1,side);
  box(ctx,-13,10,26,20,2,ink);
  if(amount>0){
    box(ctx,-10,14,20,15,1,'#ffcc75');
    for(let i=0;i<3;i++)box(ctx,-10,24+i*3,20,2,0,'#674837');
  }
  for(const f of [-1,1]){
    const x=f>0?amount*11:-12-amount*11;
    box(ctx,x,10,12,19,1,cream,ink,1);
    box(ctx,x+1.6,12,8.8,9,1.5,'#265379');
    path(ctx,[x+3,17,x+5,13,x+8,13,x+4,20],'#8bd3e0');
    box(ctx,x,24,12,3,0,trim);
  }
  oval(ctx,0,8,2.3,1.7,amount>0?'#ffe14e':'#4fe1af',ink,.8);
  ctx.restore();
}

const heading=Math.PI*.75, lampOffset=19;
const doorOffset=i=>i===0?-21:i===CARS-1?12:0;

// Flat ends and clipped steel corners. Positive local X points toward the exit.
function shell(ctx) {
  const h=halfCar;
  path(ctx,[-h,-26, -h+3,-29, h-3,-29, h,-26, h,26, h-3,29,
            -h+3,29, -h,26],shade(ctx,-29,29,'#84a1ba','#eff7ff',cream,'#aec1d1'),ink,2);
  for(const f of [-1,1]){
    box(ctx,-h+1,19*f-6,2*h-2,12,0,navy);
    box(ctx,-h+1,26*f-1.6,2*h-2,3.2,0,trim);
    box(ctx,-h+2,12*f-1,2*h-4,2,0,'#a2c3d9');
  }
  box(ctx,-h+2,-11.5,2*h-4,23,1,shade(ctx,-12,12,'#244e73','#3b739d','#1c4267'),ink,1.2);
}

function windows(ctx,offsets) {
  for(const x of offsets)for(const f of [-1,1]){
    const y=19*f;
    box(ctx,x-4.4,y-4.6,8.8,9.2,.6,shade(ctx,y-5,y+5,'#acf3f7','#50a7c7'),ink,1);
    path(ctx,[x-3,y+2,x,y-3,x+3,y-3,x-1,y+3],'#dbf8f8');
  }
}

function vent(ctx,x) {
  box(ctx,x-9,-8,18,16,1,'#91a9ba',ink,1);
  for(let i=-6;i<=6;i+=3)box(ctx,x+i-.75,-5.8,1.5,11.6,0,'#284d67');
}

function frontWindow(ctx,portrait) {
  // Keep the photo upright inside the leading car's octagonal frame.
  ctx.save();ctx.translate(8,0);
  const rim=[-24,-11,-11,-24,11,-24,24,-11,24,11,11,24,-11,24,-24,11];
  path(ctx,rim,shade(ctx,-24,24,'#effaff','#6c92ae','#f8fcff'),ink,2.2);
  ctx.save();ctx.scale(.895,.895);
  path(ctx,rim,'#173757',ink,1.7);ctx.clip();
  if(portrait?.complete && portrait.naturalWidth && portrait.naturalHeight){
    ctx.rotate(-heading);
    // Center the face in the original 850 x 1034 portrait without stretching.
    const w=portrait.naturalWidth,h=portrait.naturalHeight;
    const crop=Math.min(w,h)*.72;
    const left=(w-crop)/2,top=(h-crop)*.055;
    ctx.drawImage(portrait,left,top,crop,crop,-26,-26,52,52);
  }else{
    path(ctx,[-18,-17,2,-17,-11,17,-18,17],'#5189ab');
    path(ctx,[0,-24,0,24],null,'#b4d0df',2);
  }
  ctx.restore();ctx.restore();
}

function cab(ctx,leading,portrait) {
  ctx.save();
  if(!leading)ctx.scale(-1,1);
  // Full-width bumper, headlamps at the front and red markers at the rear.
  box(ctx,32,-24,7,48,1,ink);
  box(ctx,34,-11,3,22,0,'#718c9f');
  for(const f of [-1,1]){
    box(ctx,26,lampOffset*f-6,12,12,1,ink);
    box(ctx,28,lampOffset*f-4,8,8,1,leading?'#ffbb32':'#ed423c');
    box(ctx,30,lampOffset*f-3,5,6,.5,leading?'#fffde8':'#ff9992');
    path(ctx,[16,26*f,24,26*f,28,22*f],null,trim,2.3);
  }
  if(leading){
    vent(ctx,-24);
    frontWindow(ctx,portrait);
  }else{
    path(ctx,[4,-22,24,-22,28,-17,28,17,24,22,4,22],shade(ctx,-23,23,'#5085a9',navy,'#0e273f'),ink,2);
    for(const f of [-1,1]){
      box(ctx,7,10*f-8,17,16,1.5,'#4595b8',ink,1.3);
      path(ctx,[8,10*f-6,18,10*f-6,8,10*f+5],'#b0e7f4');
    }
    vent(ctx,-24);
  }
  ctx.restore();
}

function carriage(ctx,index,open,portrait) {
  shell(ctx);
  if(index===0 || index===CARS-1) {
    cab(ctx,index===0,portrait);
  }else{
    windows(ctx,[-28,-17,17,28]);
    vent(ctx,-23);vent(ctx,23);
    box(ctx,-10,-6.8,20,13.6,1,'#f4f7ef',ink,1);
    path(ctx,[-7,-3,0,-3,-3,0,7,0,1,4,3,1,-7,1],'#e75228');
  }
  ctx.save();ctx.translate(doorOffset(index),0);
  if(index===0 || index===CARS-1)ctx.scale(.65,1);
  door(ctx,doorSide(index),open);ctx.restore();
}

export function trainArt(ctx,tr,portrait=null) {
  if(tr.phase==='warning'){
    track(ctx,smooth(tr.age/.2),tr.age/WAIT);
    return;
  }
  track(ctx,1);
  const center=onRoute(tr.s);
  const stopped=tr.phase==='stopped';
  const time=tr.age-ARRIVE;
  ctx.save();ctx.translate(center.x*60,center.y*60);ctx.rotate(heading);
  const end=HALF*60;
  if(!stopped){
    for(const y of [-lampOffset,lampOffset]){
      const g=ctx.createLinearGradient(end-6,0,end+100,0);
      g.addColorStop(0,'#ffdd69dd');g.addColorStop(1,'#ffe38500');
      path(ctx,[end-6,y-3,end+100,y-24,end+100,y+24,end-6,y+3],g);
    }
    for(const f of [-1,1])for(let i=0;i<3;i++){
      const x=-end+12+i*19;
      path(ctx,[x-94, f*(31+i*4),x+30,f*(31+i*4)],null,'#457ea576',2);
    }
  }
  box(ctx,-end+4,-27,end-6+end,59,3,'#10263d35');
  for(let i=1;i<CARS;i++){
    const x=end-i*PITCH*60;
    box(ctx,x-6,-19,12,38,1,ink);
    for(let j=-3;j<4;j+=3)box(ctx,x+j,-18,1.2,36,.5,'#55718a');
  }
  for(let i=0;i<CARS;i++){
    ctx.save();ctx.translate(carOffset(i)*60,0);
    carriage(ctx,i,stopped?boardingStep(time,i).door:0,portrait);
    ctx.restore();
  }
  ctx.restore();
  if(!stopped)return;
  for(let i=0;i<CARS;i++){
    const p=boardingStep(time,i).progress;
    if(p<=0||p>=1)continue;
    const u=smooth(p),pos=exitPosition(i,u);
    // Leave the offset cab door, then join the original spawn point.
    const offset=doorOffset(i)*(1-u)*Math.SQRT1_2;
    const x=pos.x*60-offset,y=pos.y*60+offset;
    const jump=Math.sin(p*Math.PI);
    oval(ctx,x,y+10,34*SUPPORT_RADIUS,14*SUPPORT_RADIUS,'#20304033');
    soldier(ctx,x,y-jump*9,doorSide(i)===1?-Math.PI*.75:Math.PI*.25,0,2*SUPPORT_RADIUS*(.3+.7*u+.12*jump));
    if(p>.72)burst(ctx,x+18,y+19,5*jump,4,'#ffcc55');
  }
}
