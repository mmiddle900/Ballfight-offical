import {box,oval,path,burst,fill,shade,smooth,sat,TAU} from './paint.js?v=0.1.8';

const ink='#192639', skin='#ffd5a0';
export function soldier(ctx,x,y,aim,flash=0,scale=1) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  const kick=sat(flash/.105);
  oval(ctx,1,4,29,28,'#20334a28');
  // The small helmet stays upright while the toy blaster turns.
  oval(ctx,0,0,29,29,shade(ctx,-28,28,'#aab868','#4d6e50','#2f493f'),ink,2);
  box(ctx,-17,13,34,12,5,'#324d38',ink,2);
  for(const f of [-1,1]){
    box(ctx,f*10-6,15,12,9,2,'#859a60',ink,1.6);
    box(ctx,f*10-5,16,10,3,1,'#acbb7b');
  }
  oval(ctx,0,1,22,18,'#364936',ink,2);
  box(ctx,-19,-4,38,19,8,'#f5bd80',ink,1.8);
  box(ctx,-21,-5,42,16,6,ink);
  for(const f of [-1,1]){
    const u=f*10;
    box(ctx,u-8,-2.7,16,11,4,shade(ctx,-2,8,'#77e0e4','#22728a','#153c56'));
    path(ctx,[u-6,4,u-2,-1,u+2,-1,u-3,5],'#e8ffffa8');
    box(ctx,f*23-3,-6,6,13,2,'#82935e',ink,1.5);
  }
  path(ctx,[-3,13,3,13],null,ink,1.7);
  ctx.beginPath();ctx.moveTo(-25,-7);ctx.bezierCurveTo(-24,-36,23,-38,25,-7);ctx.closePath();
  fill(ctx,shade(ctx,-29,-7,'#c0c688','#82985d','#577550'),ink,2.3);
  path(ctx,[-21,-14,-16,-22,-9,-24,-12,-19,-9,-15],'#586c48');
  path(ctx,[6,-25,16,-20,19,-13,14,-14,10,-19,5,-19],'#536b4c');
  box(ctx,-27,-11,54,7,3,'#526a44',ink,1.8);
  box(ctx,-23,-10,46,2,1,'#b9cc83');
  burst(ctx,0,-17,6.5,5,'#ffdb76','#344834');
  ctx.rotate(aim);ctx.translate(-kick*4,0);
  box(ctx,16,-5,25,10,2,'#364761',ink,2);
  box(ctx,18,-3.8,17,2.8,1,'#8496a7');
  box(ctx,34,-6,8,12,2,'#f6ac43',ink,1.5);
  oval(ctx,20,6,5.5,5,skin,ink,1.8);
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

function mintCup(ctx,level) {
  const dark='#154638', choco='#613427';
  // Bent straw ends at the local origin, the pivot for each sip.
  path(ctx,[0,0,13,-3,31,11,32,30],null,dark,6);
  path(ctx,[0,0,13,-3,31,11,32,30],null,'#a1ffe6',3.2);
  ctx.translate(32,15);
  ctx.beginPath();ctx.moveTo(-17,0);ctx.lineTo(-13,32);ctx.quadraticCurveTo(-12,38,0,38);
  ctx.quadraticCurveTo(12,38,13,32);ctx.lineTo(17,0);ctx.closePath();
  fill(ctx,'#effffbd9',dark,2);
  ctx.save();ctx.clip();
  const top=3+(1-level)*22;
  box(ctx,-17,top,34,40,0,shade(ctx,top,38,'#b8ffe8','#54ddb2','#1ca784'));
  for(let i=0;i<13;i++){
    const x=-11+(i*7)%23,y=top+3+(i*11)%30;
    box(ctx,x-1.7,y,3.8,3.4,1,choco);
  }
  path(ctx,[-16,1,-12,32,-9,33,-12,2],'#ffffffaa');
  ctx.restore();
  oval(ctx,0,20,9,9,choco,'#fff4cd',1.4);
  path(ctx,[-5,20,5,20,0,20,0,15,0,25],null,'#aeffe2',3);
  oval(ctx,0,-1,16,8,'#f1fff0',dark,1.5);
  for(const [x,y] of [[-10,-5],[0,-9],[9,-5]])oval(ctx,x,y,7,5,'#c8ffea');
  for(const x of [-10,-2,8])box(ctx,x,-7+Math.sin(x)*3,4,4,1,choco);
  box(ctx,-19,-2,38,6,3,'#7de2c2',dark,1.8);
  oval(ctx,11,-13,4,7,'#42ab67',dark,1.2);
  oval(ctx,16,-9,6,3,'#88ce70',dark,1.2);
  box(ctx,10,11,9,17,4,skin,'#864839',1.4);
  path(ctx,[11,17,17,17,11,17,11,22,17,22],null,'#be7458',1.2);
}

export function drink(ctx,e) {
  const c=e.actor;
  if(!c.alive)return;
  const t=sat(e.age/e.duration);
  const lift=smooth(t/.23)*(1-smooth((t-.73)/.27));
  const sip=(1-Math.cos(sat((t-.24)/.48)*Math.PI*4))*.5;
  const side=c.x<1.5?1:c.x>8.5?-1:e.side;
  const x=c.x*60,y=c.y*60;
  // Keep the cup in frame near a wall without moving the character.
  const tilt=.12-lift*(.35+.22*sip)-smooth((y-525)/46)*1.27;
  ctx.save();ctx.globalAlpha*=smooth(t/.11)*(1-smooth((t-.83)/.17));
  ctx.translate(x-3,y-4);ctx.scale(side,1);
  ctx.translate((1-lift)*24,(1-lift)*13+sip);
  ctx.rotate(tilt);
  ctx.scale(1.12,1.12);
  mintCup(ctx,1-smooth((t-.25)/.48));ctx.restore();
  ctx.save();ctx.translate(x,y);
  for(let i=0;i<5;i++){
    const p=sat((t-.18-i*.088)/.4);
    if(p<=0||p>=1)continue;
    const u=(i%2?1:-1)*(22+9*Math.sin(Math.PI*p)),v=7-53*p;
    ctx.globalAlpha=Math.sin(Math.PI*p);
    path(ctx,[u-4,v,u+4,v,u,v,u,v-4,u,v+4],null,'#048968',3.6);
  }
  ctx.restore();
}
