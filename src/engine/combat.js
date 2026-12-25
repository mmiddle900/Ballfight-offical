import { newTrain, advanceTrain } from './train.js?v=0.1.9';
import { ARENA_SIZE } from './constants.js?v=0.1.9';

const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const nearest=(characters,c,range=Infinity)=>characters.filter(t=>t.alive && t.team!==c.team && Math.hypot(t.x-c.x,t.y-c.y)<=range+1e-8).sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
export function segmentDistance(x,y,ax,ay,bx,by) {
  const dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy;
  const t=d?clamp(((x-ax)*dx+(y-ay)*dy)/d,0,1):0;
  return Math.hypot(x-ax-t*dx,y-ay-t*dy);
}
export class Combat {
  constructor(){this.trains=[];this.shots=[];this.effects=[];this.serial=0;}
  effect(kind,x,y,extra={}) {this.effects.push({kind,x,y,age:0,duration:.65,...extra});}
  damage(target,amount) {if(!target.alive)return;const old=target.hp;target.damage(amount);this.effect('damage',target.x,target.y,{text:'-'+(old-target.hp)});}
  train(c){this.trains.push(newTrain(c.team));}
  ageEffects(dt) {
    for(const e of this.effects){
      e.age+=dt;
      // Keep the chosen hand until the bottle would reach the side wall.
      if(e.kind==='heal' && e.side*(e.actor.x-ARENA_SIZE/2)>ARENA_SIZE/2-1.8)e.side*=-1;
    }
    this.effects=this.effects.filter(e=>e.age<e.duration);
  }
  update(characters,dt) {
    this.ageEffects(dt);
    const existingTrains=this.trains.slice();
    for(const c of characters){
      if(!c.alive)continue;
      if(c.id==='yoon-seokyeol'){
        c.punchTimer=Math.max(0,(c.punchTimer??8)-dt);
        c.healTimer=(c.healTimer??5)-dt;
        c.hits=c.hits??0;
        if(c.healTimer<=1e-8){
          c.healTimer+=5;
          const old=c.hp;
          c.heal(50);
          const side=c.x+c.vx*.55>ARENA_SIZE/2?-1:1;
          this.effect('heal',c.x,c.y,{actor:c,amount:c.hp-old,duration:1.45,side});
        }
        const target=c.punchTimer<=1e-8?nearest(characters,c,3):null;
        if(target){
          c.punchTimer=8;
          const dx=target.x-c.x,dy=target.y-c.y;
          this.effect('punch',c.x,c.y,{actor:c,tx:target.x,ty:target.y,duration:.36});
          this.damage(target,300);target.push(dx||dy?dx:1,dy);c.hits++;
          if(c.hits===3){c.hits=0;this.train(c);}
        }
      }
      if(c.isSupport){
        c.flash=Math.max(0,(c.flash??0)-dt);
        c.fireTimer=Math.max(0,(c.fireTimer??.5)-dt);
        const target=c.fireTimer<=1e-8?nearest(characters,c):null;
        if(target){
          c.fireTimer=.5;
          const a=Math.atan2(target.y-c.y,target.x-c.x);c.aim=a;c.flash=.105;
          this.shots.push({x:c.x,y:c.y,vx:Math.cos(a)*30,vy:Math.sin(a)*30,team:c.team,hit:new Set()});
        }
      }
    }
    // The third hit schedules the train at the end of this tick.
    for(const tr of existingTrains) advanceTrain(tr,dt,this,characters);
    this.trains=this.trains.filter(t=>t.phase!=='done');
    for(const p of this.shots){
      const ax=p.x,ay=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;
      const hits=characters.filter(c=>c.alive&&c.team!==p.team&&!p.hit.has(c.id)&&segmentDistance(c.x,c.y,ax,ay,p.x,p.y)<=c.radius+.055).sort((a,b)=>Math.hypot(a.x-ax,a.y-ay)-Math.hypot(b.x-ax,b.y-ay));
      for(const c of hits){
        p.hit.add(c.id);this.damage(c,5);
        if(!c.isSupport){p.dead=true;break;}
      }
    }
    this.shots=this.shots.filter(p=>!p.dead&&p.x>=0&&p.x<=ARENA_SIZE&&p.y>=0&&p.y<=ARENA_SIZE);
  }
}
