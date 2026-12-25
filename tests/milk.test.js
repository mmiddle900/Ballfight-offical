import test from 'node:test';
import assert from 'node:assert/strict';
import { Combat } from '../src/engine/combat.js';
import { milkPose } from '../src/engine/sprites.js';
import { createDuel } from '../src/modes/duel.js';

test('milk rim stays at the mouth through two tilts while the player is moving',()=>{
  const [actor]=createDuel();
  const combat=new Combat();
  actor.vx=8;actor.vy=0;actor.damage(70);
  combat.update([actor],5);
  const effect=combat.effects.find(e=>e.kind==='heal');
  assert.equal(actor.hp,80);
  const angles=[];
  for(let i=1;i<=145;i++){
    actor.update(.01);
    combat.ageEffects(.01);
    const t=effect.age/effect.duration;
    const {x,y,tilt}=milkPose(effect);
    if(t>=.23 && t<=.75){
      assert.ok(Math.abs(x-(actor.x*60-1.8))<1e-6);
      assert.ok(Math.abs(y-(actor.y*60-3.4))<1e-6);
      angles.push(tilt);
    }
  }
  assert.ok(Math.max(...angles)-Math.min(...angles)>.15);
  combat.ageEffects(.01);
  assert.equal(combat.effects.length,0);
});

test('milk bottle and grip fit inside the arena on both sides and at corners',()=>{
  const [actor]=createDuel(), combat=new Combat();
  combat.update([actor],5);
  const e=combat.effects[0];
  for(const side of [-1,1])for(const x of [.5,1.8,5,8.2,9.5]){
    for(const y of [.5,1,5,8.5,9,9.5])for(let i=0;i<50;i++){
      actor.x=x;actor.y=y;e.side=side;e.age=e.duration*i/50;
      combat.ageEffects(0);
      const pose=milkPose(e);
      const cos=Math.cos(pose.tilt),sin=Math.sin(pose.tilt);
      for(const [u,v] of [[-15,73],[15,73],[-15,26],[15,26],[-25,62],[-25,44]]){
        const px=pose.x+e.side*(cos*u+sin*v), py=pose.y+cos*v-sin*u;
        assert.ok(px>=0&&px<=600&&py>=0&&py<=600, [px,py,x,y,i].join(','));
      }
    }
  }
});
