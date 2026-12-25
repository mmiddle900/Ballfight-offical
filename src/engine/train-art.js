import { SUPPORT_RADIUS } from './constants.js?v=0.1.9';
import { CARS, ARRIVE, PITCH, HALF, WAIT, ROUTE, carOffset, doorSide,
         onRoute, exitPosition, boardingStep } from './train.js?v=0.1.9';
import { oval,box,path,shade,fill,smooth,sat,burst } from './paint.js?v=0.1.9';
import { soldier } from './sprites.js?v=0.1.10';

const ink='#10263d', navy='#193f64', cream='#fffbec', trim='#f65431';
const halfCar=PITCH*30-2.4;

export function track(ctx,alpha,warning=0) {
  ctx.save();ctx.globalAlpha*=alpha;
  const origin=onRoute(0);
  ctx.translate(origin.x*60,origin.y*60);ctx.rotate(Math.PI*.75);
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

function cab(ctx) {
  // Tapered windshield, nose stripe and two forward lights.
  ctx.beginPath();ctx.moveTo(5,-27);ctx.bezierCurveTo(37,-27,40,-15,40,0);
  ctx.bezierCurveTo(40,15,37,27,5,27);ctx.closePath();
  fill(ctx,shade(ctx,-27,27,'#abbfce',cream,'#e0edf2','#7292ac'),ink,1.8);
  ctx.beginPath();ctx.moveTo(7,-21);ctx.quadraticCurveTo(34,-19,29,0);
  ctx.quadraticCurveTo(34,19,7,21);ctx.quadraticCurveTo(14,0,7,-21);
  fill(ctx,shade(ctx,-20,20,'#3b80a8','#163757','#0c2239'),ink,1.8);
  path(ctx,[13,-16,23,-13,13,-3],'#8cd6e2');
  path(ctx,[13,0,30,0],null,'#a4bdca',1.5);
  for(const f of [-1,1]){
    path(ctx,[4,25*f,22,23*f,33,16*f],null,trim,3);
    oval(ctx,33,11*f,3.5,5,'#ffbf42',ink,1);
    oval(ctx,34,11*f,2.5,3.5,'#fffde9');
  }
  box(ctx,32,-5,6,10,2,navy);
}

function carriage(ctx,index,open) {
  const cabEnd=index===0 || index===CARS-1;
  const l=-halfCar, width=cabEnd?halfCar+6:2*halfCar;
  ctx.save();
  if(index===CARS-1)ctx.scale(-1,1);
  box(ctx,l,-29,width,58,6,shade(ctx,-29,29,'#8fa9c3','#e6f3fd',cream,'#a3bacd'),ink,2.2);
  for(const f of [-1,1]){
    box(ctx,l+2,19*f-6,width-4,12,2,navy);
    box(ctx,l+2,26*f-1.6,width-4,3.2,1,trim);
    for(const offset of cabEnd?[-28,-17]:[-28,-17,17,28]){
      box(ctx,offset-4.1,19*f-4.6,8.2,9.2,1.5,'#8fd8e1',ink,1);
      path(ctx,[offset-3,19*f+2,offset,19*f-3,offset+3,19*f-3,offset-1,19*f+3],'#dbf8f8');
    }
  }
  box(ctx,l+2,-13,width-4,26,3,shade(ctx,-13,13,'#244e73','#3b739d','#1c4267'),ink,1.2);
  for(const x of cabEnd?[-23]:[-23,23]){
    box(ctx,x-9,-9,18,18,3,'#839db2',ink,1);
    for(let i=-6;i<8;i+=3)box(ctx,x+i,-6,1.5,12,.7,'#284d67');
  }
  if(cabEnd)cab(ctx);
  else {
    box(ctx,-10,-6.8,20,13.6,3,'#f4f7ef',ink,1);
    path(ctx,[-7,-3,0,-3,-3,0,7,0,1,4,3,1,-7,1],'#e75228');
  }
  const side=doorSide(index);
  ctx.save();if(cabEnd)ctx.translate(-8,0);door(ctx,side,open);ctx.restore();
  ctx.restore();
}

export function trainArt(ctx,tr) {
  if(tr.phase==='warning'){
    track(ctx,smooth(tr.age/.2),tr.age/WAIT);
    return;
  }
  track(ctx,1);
  const center=onRoute(tr.s);
  const stopped=tr.phase==='stopped';
  const time=tr.age-ARRIVE;
  ctx.save();ctx.translate(center.x*60,center.y*60);ctx.rotate(.75*Math.PI);
  const end=HALF*60;
  if(!stopped){
    for(const y of [-11,11]){
      const g=ctx.createLinearGradient(end-6,0,end+100,0);
      g.addColorStop(0,'#ffdd69dd');g.addColorStop(1,'#ffe38500');
      path(ctx,[end-6,y-3,end+100,y-24,end+100,y+24,end-6,y+3],g);
    }
    for(const f of [-1,1])for(let i=0;i<3;i++){
      const x=-end+12+i*19;
      path(ctx,[x-94, f*(31+i*4),x+30,f*(31+i*4)],null,'#457ea576',2);
    }
  }
  box(ctx,-end+4,-27,end-6+end,59,19,'#10263d35');
  for(let i=1;i<CARS;i++){
    const x=end-i*PITCH*60;
    box(ctx,x-6,-19,12,38,1,ink);
    for(let j=-3;j<4;j+=3)box(ctx,x+j,-18,1.2,36,.5,'#55718a');
  }
  for(let i=0;i<CARS;i++){
    ctx.save();ctx.translate(carOffset(i)*60,0);
    carriage(ctx,i,stopped?boardingStep(time,i).door:0);
    ctx.restore();
  }
  ctx.restore();
  if(!stopped)return;
  for(let i=0;i<CARS;i++){
    const p=boardingStep(time,i).progress;
    if(p<=0||p>=1)continue;
    const u=smooth(p),pos=exitPosition(i,u),x=pos.x*60,y=pos.y*60;
    const jump=Math.sin(p*Math.PI);
    oval(ctx,x,y+10,34*SUPPORT_RADIUS,14*SUPPORT_RADIUS,'#20304033');
    soldier(ctx,x,y-jump*9,doorSide(i)===1?-Math.PI*.75:Math.PI*.25,0,2*SUPPORT_RADIUS*(.3+.7*u+.12*jump));
    if(p>.72)burst(ctx,x+18,y+19,5*jump,4,'#ffcc55');
  }
}
