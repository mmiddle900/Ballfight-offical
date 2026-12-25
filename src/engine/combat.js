import { Character } from '../characters/character.js?v=0.1.7';
import { ARENA_SIZE } from './constants.js?v=0.1.7';

const SQ=Math.SQRT1_2, LENGTH=ARENA_SIZE*Math.SQRT2;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const nearest=(characters,c,range=Infinity)=>characters.filter(t=>t.alive && t.team!==c.team && Math.hypot(t.x-c.x,t.y-c.y)<=range+1e-8).sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
const point=s=>({x:ARENA_SIZE-s*SQ,y:s*SQ});
export function segmentDistance(x,y,ax,ay,bx,by) {
  const dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy;
  const t=d?clamp(((x-ax)*dx+(y-ay)*dy)/d,0,1):0;
  return Math.hypot(x-ax-t*dx,y-ay-t*dy);
}
export class Combat {
  constructor(){this.trains=[];this.shots=[];this.effects=[];this.serial=0;}
  effect(kind,x,y,extra={}) {this.effects.push({kind,x,y,age:0,duration:kind==='punch'?.32:.65,...extra});}
  damage(target,amount) {if(!target.alive)return;const old=target.hp;target.damage(amount);this.effect('damage',target.x,target.y,{text:'-'+(old-target.hp)});}
  train(c){this.trains.push({team:c.team,s:-1.2,spawned:0,hit:new Set()});this.effect('label',c.x,c.y,{text:'윤석열차'});}
  update(characters,dt) {
    for(const e of this.effects)e.age+=dt;
    this.effects=this.effects.filter(e=>e.age<e.duration);
    for(const c of characters.slice()){
      if(!c.alive)continue;
      if(c.id==='yoon-seokyeol'){
        c.punchTimer=Math.max(0,(c.punchTimer??8)-dt);
        c.healTimer=(c.healTimer??5)-dt;
        c.hits=c.hits??0;
        if(c.healTimer<=1e-8){c.healTimer+=5;const old=c.hp;c.heal(50);this.effect('heal',c.x,c.y,{text:'+'+(c.hp-old)});}
        const target=c.punchTimer<=1e-8?nearest(characters,c,3):null;
        if(target){
          c.punchTimer=8;
          const dx=target.x-c.x,dy=target.y-c.y;
          this.effect('punch',c.x,c.y,{tx:target.x,ty:target.y});
          this.damage(target,300);target.push(dx||dy?dx:1,dy);c.hits++;
          if(c.hits===3){c.hits=0;this.train(c);}
        }
      }
      if(c.isSupport){
        c.fireTimer=Math.max(0,(c.fireTimer??.5)-dt);
        const target=c.fireTimer<=1e-8?nearest(characters,c):null;
        if(target){
          c.fireTimer=.5;
          const a=Math.atan2(target.y-c.y,target.x-c.x);c.aim=a;
          this.shots.push({x:c.x,y:c.y,vx:Math.cos(a)*30,vy:Math.sin(a)*30,team:c.team,hit:new Set()});
        }
      }
    }
    for(const tr of this.trains){
      const prev=tr.s;tr.s+=35*dt;
      // Six one-tile intervals measured along the diagonal, starting after entry.
      while(tr.spawned<6 && tr.s>=2+tr.spawned){
        const p=point(2+tr.spawned);
        const c=new Character({id:'support-'+(++this.serial),name:'계엄군 '+(tr.spawned+1),team:tr.team,x:clamp(p.x,.5,9.5),y:clamp(p.y,.5,9.5),color:'#75856d',hp:100});
        c.isSupport=true;c.fireTimer=.5;characters.push(c);tr.spawned++;
      }
      const a=point(prev-1.2),b=point(tr.s+1.2);
      for(const c of characters){
        if(!c.alive||c.team===tr.team||tr.hit.has(c.id))continue;
        if(segmentDistance(c.x,c.y,a.x,a.y,b.x,b.y)<=c.radius+.5){
          tr.hit.add(c.id);this.damage(c,250);
          const side=c.x+c.y>=ARENA_SIZE?1:-1;c.push(side,side);
        }
      }
    }
    this.trains=this.trains.filter(t=>t.s<LENGTH+1.2);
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
