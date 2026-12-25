import { ARENA_SIZE } from './constants.js?v=0.1.9';
import { trainArt, track } from './train-art.js?v=0.1.11';
import { box, oval, path, sat, smooth, TAU } from './paint.js?v=0.1.9';
import { soldier, punch, drink } from './sprites.js?v=0.1.10';

const size=60*ARENA_SIZE;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function drawBall(ctx,c) {
  const x=c.x*60,y=c.y*60,r=c.radius*60;
  if(c.isSupport){
    soldier(ctx,x,y,c.aim??Math.atan2(c.vy,c.vx),c.flash,2*c.radius);
    return;
  }
  ctx.save();
  ctx.shadowColor=c.color;ctx.shadowBlur=c.isBoss?22:12;
  oval(ctx,x,y,r,r,c.color);
  ctx.shadowBlur=0;
  if(c.portraitImage?.complete && c.portraitImage.naturalWidth>0){
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();
    const img=c.portraitImage,scale=2*r/Math.min(img.naturalWidth,img.naturalHeight);
    const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
    ctx.drawImage(img,x-w/2,y-h/2,w,h);
  }
  oval(ctx,x,y,r-1,r-1,null,'#1e293bc9',2);
  if(c.isBoss){
    ctx.fillStyle='#263449';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('BOSS',x,y+4);
  }
  ctx.restore();
}
function health(ctx,c) {
  const x=c.x*60,y=c.y*60,r=c.radius*60;
  const w=c.isBoss?52:c.isSupport?26:34, barY=y-r<10?y+r+4:y-r-9;
  box(ctx,x-w/2-1,barY-1,w+2,6,3,'#263449');
  if(c.hp>0)box(ctx,x-w/2,barY,w*c.hp/c.maxHp,4,2,c.team===1?'#43e4b2':'#ff667c');
}
function number(ctx,x,y,text,color,opacity) {
  ctx.save();ctx.globalAlpha*=sat(opacity);ctx.textAlign='center';ctx.font='900 17px sans-serif';
  const px=clamp(x,26,size-26),py=clamp(y,19,size-5);
  ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.strokeText(text,px,py);ctx.fillStyle=color;ctx.fillText(text,px,py);
  ctx.restore();
}
export class Renderer {
  constructor(canvas) {
    this.canvas=canvas;
    canvas.width=canvas.height=size*2;
    this.ctx=canvas.getContext('2d');
  }
  draw(characters,combat=null) {
    const ctx=this.ctx,effects=combat?.effects??[];
    ctx.save();ctx.setTransform(2,0,0,2,0,0);ctx.lineJoin='round';ctx.lineCap='round';
    ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);
    for(let i=0;i<=ARENA_SIZE;i++){
      path(ctx,[i*60,0,i*60,size],null,'#1e293b24',1);
      path(ctx,[0,i*60,size,i*60],null,'#1e293b24',1);
    }
    for(const e of effects)if(e.kind==='track')track(ctx,1-smooth(e.age/e.duration));
    for(const tr of combat?.trains??[]){
      const owner=characters.find(c=>c.team===tr.team && c.id==='yoon-seokyeol');
      trainArt(ctx,tr,owner?.portraitImage);
    }
    for(const c of characters)if(c.alive)drawBall(ctx,c);
    for(const p of combat?.shots??[]){
      const x=p.x*60,y=p.y*60;
      path(ctx,[x-p.vx*.48,y-p.vy*.48,x,y],null,'#ffb61988',5);
      oval(ctx,x,y,4,4,'#ffd954','#a66415',1.4);
    }
    for(const c of characters)if(c.alive)health(ctx,c);
    for(const e of effects){
      if(e.kind==='heal')drink(ctx,e);
      if(e.kind==='punch')punch(ctx,e);
    }
    for(const e of effects){
      const t=e.age/e.duration;
      if(e.kind==='damage')number(ctx,e.x*60,e.y*60-20-t*37,e.text,'#b42318',1-smooth((t-.5)*2));
      if(e.kind==='heal'&&e.amount>0)
        number(ctx,e.actor.x*60,e.actor.y*60-48-t*18,'+'+e.amount,'#08785d',Math.sin(Math.PI*t));
    }
    ctx.restore();
  }
}
