import {box,oval,path,burst,fill,shade,smooth,sat,TAU} from './paint.js?v=0.1.9';

const ink='#192639', skin='#ffd5a0';
export function soldier(ctx,x,y,aim,flash=0,scale=1) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  const kick=sat(flash/.105), black='#070a10', edge='#414b5f';
  oval(ctx,1,3,29,29,'#0e172939');
  oval(ctx,0,0,29,29,shade(ctx,-29,29,'#374350','#10141e','#050911'),black,2);
  // Matte helmet, padded headset, face covering and a short blue visor reflection.
  box(ctx,-17,9,34,16,5,'#232a38',black,2);
  for(const f of [-1,1]){
    box(ctx,f*11-5,14,10,10,2,'#141923',black,1.4);
    box(ctx,f*11-4,16,8,2,1,edge);
    box(ctx,f*23-4,-8,8,18,3,'#313b4c',black,2);
    box(ctx,f*23-2,-5,4,10,2,'#0d121a');
  }
  oval(ctx,0,0,21,20,'#10151d',black,2);
  path(ctx,[-13,8,0,5,13,8,7,16,0,19,-7,16],'#242a36',black,1.6);
  for(let j=0;j<3;j++)box(ctx,-5+j,10+j*2.5,10-2*j,1.4,.7,'#080c11');
  box(ctx,-22,-6,44,15,6,black,'#556277',1.25);
  for(const f of [-1,1]){
    const u=f*10;
    box(ctx,u-8,-4,16,11,4,shade(ctx,-4,7,'#6de5fd','#1a6386','#0d263c'));
    path(ctx,[u-6,3,u-2,-3,u+2,-3,u-3,4],'#c7ffffd9');
    path(ctx,[u+1,5,u+5,0],null,'#4fb7d0',1.1);
  }
  ctx.beginPath();ctx.moveTo(-25,-7);ctx.bezierCurveTo(-24,-37,23,-37,25,-7);ctx.closePath();
  fill(ctx,shade(ctx,-29,-7,'#566071','#2a303c','#0e111a'),black,2);
  path(ctx,[-21,-15,-17,-21,-11,-24],null,'#758197',1.7);
  path(ctx,[20,-14,17,-19,11,-23,14,-17,13,-14],'#111822');
  box(ctx,-26,-12,52,6,2,'#0a0f17',black,1.6);
  box(ctx,-23,-11,46,1.6,.8,edge);
  box(ctx,-8,-24,16,13,3,'#131821',black,1.3);
  box(ctx,-5,-21,10,3,1,'#758195');
  box(ctx,-3,-17,6,3,1,edge);
  path(ctx,[22,5,18,13,10,15],null,black,2.6);
  box(ctx,7,13,8,4,2,'#57667a',black,1);
  ctx.rotate(aim);ctx.translate(-kick*4,0);
  box(ctx,16,-5,25,10,2,'#272d38',black,2);
  box(ctx,18,-3.8,17,2.8,1,'#758297');
  box(ctx,34,-6,8,12,2,'#171e2a',black,1.5);
  box(ctx,38,-4,2.5,8,1,'#ffb84b');
  oval(ctx,20,6,5.5,5,'#343d4c',black,1.8);
  if(kick){ctx.globalAlpha*=kick;burst(ctx,47,0,12,6,'#ffbd38','#e17f27');oval(ctx,47,0,5,4,'#fffadb');}
  ctx.restore();
}

export function punch(ctx,e) {
  const t=sat(e.age/e.duration), source=e.actor??e;
  const a=Math.atan2(e.ty-source.y,e.tx-source.x);
  const reach=Math.hypot(e.tx-source.x,e.ty-source.y)*60;
  const thrust=1-(1-sat(t/.21))**3, pull=smooth((t-.4)/.6);
  const extend=thrust*(1-pull), scale=(.38+.72*thrust+.13*Math.sin(Math.PI*sat(t/.42)))*(1-.52*pull);
  ctx.save();ctx.translate(source.x*60,source.y*60);ctx.rotate(a);
  ctx.globalAlpha*=1-smooth((t-.59)/.41);
  const fist=reach*extend-15*scale+9;
  // Tapered motion streaks, suit sleeve and contrasting cuff.
  for(let i=0;i<5;i++){
    const y=(i-2)*14*scale;
    path(ctx,[fist-14,y-2,Math.min(-5,fist-60)-13*(i%2),y*.64,fist-12,y+2],i%2?'#e66328':'#ffc546');
  }
  if(fist>20){
    path(ctx,[5,-8,fist-13,-20,fist-13,20,5,8],shade(ctx,-19,19,'#547295','#293a58','#162238'),ink,2);
    path(ctx,[10,-5,fist-18,-15,fist-18,-11],'#81b9d8');
  }
  ctx.save();ctx.translate(fist,0);
  if(Math.cos(a)<0)ctx.scale(1,-1);
  ctx.scale(scale*(1+.16*Math.sin(t*8)),scale);
  ctx.rotate(-.2+.24*thrust-.36*pull);
  const rim='#562f30';
  box(ctx,-44,-18,22,38,6,'#253752',ink,2);
  box(ctx,-38,-20,16,40,4,'#fff6e2',ink,2);
  oval(ctx,-31,10,2.5,2.5,'#eca745',rim,1);
  box(ctx,-27,-23,42,48,12,shade(ctx,-24,26,'#ffe6b6','#ffb47e','#ca644a'),rim,2.5);
  // Four distinct curled fingers and an overlapping thumb.
  for(let i=0;i<4;i++){
    const y=-27+i*13, x=[-8,-5,-6,-9][i], w=[30,32,31,27][i];
    box(ctx,x,y,w,16,7,shade(ctx,y,y+16,'#fff1c8','#ffbc80','#e68057'),rim,2.3);
    box(ctx,x+5,y+2.4,w-11,3,1.5,'#fff4d0');
    path(ctx,[x+9,y+11,x+12,y+11],null,'#c0694b',1.5);
  }
  ctx.save();ctx.translate(-12,10);ctx.rotate(-.92);
  box(ctx,-16,-9,39,18,9,shade(ctx,-9,9,'#ffecc1','#ffb774','#e37b50'),rim,2.3);
  box(ctx,9,-6,11,9,4,'#ffdec0','#d08261',1.2);
  path(ctx,[5,-4,4,1],null,'#be674c',1.6);ctx.restore();ctx.restore();
  const spark=sat((t-.1)/.6);
  if(spark>0&&spark<1){
    ctx.translate(reach,0);ctx.globalAlpha*=1-spark;
    for(let i=0;i<10;i++){
      ctx.rotate(TAU/10);
      const r=24+spark*31;
      path(ctx,[r,-3,r+12+(i%3)*7,0,r,3],i%2?'#ffbf1e':'#ef5b2c','#ad501d',.9);
    }
    burst(ctx,16,-8,26*(1-spark),7,'#fffbe0','#f9a32d');
  }
  ctx.restore();
}

// The open rim is the local origin. All sizes use the renderer's 60-unit tile.
function mintMilk(ctx,side,level,tilt) {
  const dark='#105861', cocoa='#623524';
  // Clear, rounded dairy bottle with a white wrap and a mint collar.
  ctx.beginPath();ctx.moveTo(-7,2);ctx.lineTo(-7,14);
  ctx.bezierCurveTo(-7,21,-15,22,-15,31);
  ctx.lineTo(-15,66);ctx.quadraticCurveTo(-15,73,-9,73);
  ctx.lineTo(9,73);ctx.quadraticCurveTo(15,73,15,66);
  ctx.lineTo(15,31);ctx.bezierCurveTo(15,22,7,21,7,14);
  ctx.lineTo(7,2);ctx.closePath();
  fill(ctx,'#e9fffc',dark,1.9);
  ctx.save();ctx.clip();
  // Counter-rotate the 민초 소주 surface so that it stays level as the hand lifts.
  ctx.save();ctx.translate(0,39);ctx.rotate(tilt);
  const span=34*Math.abs(Math.cos(tilt))+14*Math.abs(Math.sin(tilt));
  const top=span*(1-2*level);
  box(ctx,-60,top,120,100,0,shade(ctx,top,top+45,'#a8f3e2','#58d6c4','#35b6ae'));
  box(ctx,-60,top,120,2,0,'#faffee');
  ctx.restore();
  box(ctx,-15,30,30,32,0,'#fffcf0');
  for(const y of [30,59])box(ctx,-15,y,30,3,0,'#10aaa5');
  for(let x=-10;x<14;x+=8)oval(ctx,x,59,4,1.7,'#fffcf0');
  path(ctx,[9,20,12,72,16,72,16,20],'#04595726');
  path(ctx,[-10,23,-13,66,-10,69,-8,23],'#ffffff80');
  box(ctx,-5,5,2,12,1,'#fff');
  oval(ctx,0,70,12,1.5,'#125f6940');
  ctx.restore();

  // Keep the lettering readable in either hand.
  ctx.save();ctx.translate(0,46);ctx.rotate(Math.PI/2);ctx.scale(side,1);
  ctx.fillStyle=dark;ctx.font='900 10px sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('MILK',0,-4,24);
  ctx.save();ctx.translate(-4,7);ctx.rotate(-.3);
  box(ctx,-4,-3,9,6,1,cocoa);
  box(ctx,-3,-2,3,3,.6,'#b97751');box(ctx,1,-2,3,3,.6,'#b97751');
  ctx.restore();
  oval(ctx,4,6,2.2,3.6,'#04a678');oval(ctx,7,8,3.3,1.9,'#87cb55');
  ctx.restore();

  // Rolled lip and neck ring, with no straw or cap over the opening.
  box(ctx,-8,6,16,4,1.7,'#2fc9ba',dark,1);
  box(ctx,-8.4,0,16.8,4,1.9,'#a5f1e6',dark,1.5);
  oval(ctx,0,.3,6.6,1.15,'#16545c');
  path(ctx,[-5,2,-1,2],null,'#fff',1.2);

  // Sleeve, curled fingers and thumb move together with the bottle.
  ctx.save();ctx.translate(-13,50);ctx.rotate(.26);
  box(ctx,-11,-6,16,20,4,'#233e60',ink,1.6);
  box(ctx,-7,-6,7,20,2,'#fffdf1',ink,1.2);
  box(ctx,-3,-8,9,22,4,skin,'#884331',1.6);
  for(let j=0;j<3;j++)box(ctx,0,-4+j*5,9-j,5,2.4,skin,'#914933',1);
  box(ctx,0,-9,11,6,3,'#ffe1b3','#914933',1.1);
  ctx.restore();
}

export function milkPose(e) {
  const t=sat(e.age/e.duration), c=e.actor;
  const lift=smooth(t/.23)*(1-smooth((t-.75)/.25));
  const pour=smooth((t-.2)/.14)*(1-smooth((t-.67)/.1));
  const pulse=.5-.5*Math.cos(TAU*2*sat((t-.32)/.36));
  // The uploaded 850 x 1034 portrait is center-cropped to a 60 x 60 ball.
  const mouthX=c.x*60-1.8, mouthY=c.y*60-3.4;
  const room=e.side===1?600-mouthX:mouthX;
  const x=mouthX+e.side*Math.max(0,Math.min(31,room-82))*(1-lift);
  const y=mouthY+Math.min(12,570-mouthY)*(1-lift);
  const angle=.12+lift*.89+pour*(.59+.16*pulse);
  const low=smooth((y-492)/75), high=smooth((72-y)/46);
  const tilt=angle+(Math.PI/2-angle)*low-high*.26*pour;
  const level=.92-.3*smooth((t-.31)/.16)-.32*smooth((t-.51)/.16);
  return {x,y,tilt,level};
}

export function drink(ctx,e) {
  const c=e.actor;
  if(!c.alive)return;
  const t=sat(e.age/e.duration);
  const pose=milkPose(e);
  ctx.save();ctx.globalAlpha*=smooth(t/.11)*(1-smooth((t-.83)/.17));
  // Draw the bent sleeve behind the bottle and attach it to the cuff.
  const sin=Math.sin(pose.tilt), cos=Math.cos(pose.tilt);
  const wristX=pose.x+e.side*(54*sin-20*cos), wristY=pose.y+54*cos+20*sin;
  const shoulderX=c.x*60+e.side*15, shoulderY=c.y*60+16;
  const elbowX=(wristX+shoulderX)/2-e.side*5;
  const elbowY=Math.min(591,Math.max(wristY,shoulderY)+13);
  ctx.beginPath();ctx.moveTo(shoulderX,shoulderY);
  ctx.quadraticCurveTo(elbowX,elbowY,wristX,wristY);
  ctx.strokeStyle=ink;ctx.lineWidth=14;ctx.stroke();
  ctx.strokeStyle='#334f75';ctx.lineWidth=10;ctx.stroke();
  ctx.translate(pose.x,pose.y);ctx.scale(e.side,1);ctx.rotate(-pose.tilt);
  mintMilk(ctx,e.side,pose.level,pose.tilt);ctx.restore();
  ctx.save();ctx.translate(c.x*60,c.y*60);
  for(let i=0;i<5;i++){
    const p=sat((t-.18-i*.088)/.4);
    if(p<=0||p>=1)continue;
    const u=(i%2?1:-1)*(22+9*Math.sin(Math.PI*p)),v=7-53*p;
    ctx.globalAlpha=Math.sin(Math.PI*p);
    path(ctx,[u-4,v,u+4,v,u,v,u,v-4,u,v+4],null,'#048968',3.6);
  }
  ctx.restore();
}
