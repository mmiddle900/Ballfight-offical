import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCharacterCollisions } from '../src/engine/collision.js';
import { Combat } from '../src/engine/combat.js';
import { Character } from '../src/characters/character.js';
import { createDuel } from '../src/modes/duel.js';
import { ARRIVE, LEAVE, END, HALF, ROUTE, exitPosition } from '../src/engine/train.js';
const step=1/120, close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b);
test('punch cooldown, range, damage, knockback and train trigger',()=>{
 const cs=createDuel(),[y,r]=cs,c=new Combat();y.x=2;y.y=5;r.x=4;r.y=5;
 assert.equal(r.hp,2000);c.update(cs,7.9);assert.equal(r.hp,2000);
 c.update(cs,.1);assert.equal(r.hp,1700);assert.equal(y.hits,1);assert.ok(r.knockback);
 r.update(.05);close(r.x,7);r.update(.1);close(r.x,9.5);assert.equal(r.knockback,null);close(Math.hypot(r.vx,r.vy),8);
 r.x=4;c.update(cs,8);assert.equal(r.hp,1400);
 r.x=4;c.update(cs,8);assert.equal(y.hits,0);assert.equal(c.trains.length,1);assert.equal(c.trains[0].phase,'warning');close(c.trains[0].age,0);
});
test('five second heal caps at maximum',()=>{
 const cs=createDuel(),[y,r]=cs,c=new Combat();y.damage(70);r.x=9;r.y=9;c.update(cs,4.9);assert.equal(y.hp,30);c.update(cs,.1);assert.equal(y.hp,80);c.update(cs,5);assert.equal(y.hp,100);
});
test('one second of warning, then 35 tiles/s and one moving hit',()=>{
 const cs=createDuel(),[y,r]=cs,c=new Combat();r.x=8;r.y=2;c.train(y);
 const tr=c.trains[0];
 for(let i=0;i<119;i++)c.update(cs,step);
 assert.equal(tr.phase,'warning');close(tr.s,-HALF);assert.equal(r.hp,2000);
 c.update(cs,step);close(tr.s,-HALF);assert.equal(tr.phase,'incoming');
 c.update(cs,step);close(tr.s,-HALF+35*step);
 c.update(cs,ARRIVE-1-step);
 assert.equal(tr.phase,'stopped');close(tr.s,ROUTE/2);assert.equal(r.hp,1750);
 assert.ok(r.knockback);assert.equal(tr.spawned,0);
});
test('stationary for three seconds, one unit per door, then exit on the same diagonal',()=>{
 const cs=createDuel(),[y,r]=cs,c=new Combat();c.train(y);
 r.x=9;r.y=9;y.punchTimer=99;
 c.update(cs,ARRIVE);const tr=c.trains[0];
 r.x=5;r.y=5;
 for(let i=0;i<6;i++){
   c.update(cs,.39);assert.equal(tr.spawned,i);
   c.update(cs,.01);assert.equal(tr.spawned,i+1);
   const guard=cs.at(-1),pos=exitPosition(i,1);
   close(guard.x,pos.x);close(guard.y,pos.y);
   assert.ok(guard.isSupport);assert.equal(guard.hp,100);
   close(guard.radius,.375);close(guard.speed,7.65);
   close(Math.hypot(guard.vx,guard.vy),7.65);
   guard.fireTimer=50;
   if(i<5)c.update(cs,.1);
 }
 c.update(cs,.099);assert.equal(tr.phase,'stopped');close(tr.s,ROUTE/2);
 assert.equal(r.hp,2000);assert.equal(cs.length,8);
 c.update(cs,.001);close(tr.age,LEAVE);assert.equal(tr.phase,'outgoing');
 c.update(cs,step);close(tr.s,ROUTE/2+35*step);assert.equal(r.hp,1750);
 c.update(cs,END-LEAVE);assert.equal(c.trains.length,0);
 assert.equal(r.hp,1750);assert.equal(cs.length,8);
});
test('no second train hit on departure, no friendly fire',()=>{
 const cs=createDuel(),[y,r]=cs,c=new Combat();
 y.x=4;y.y=6;r.x=6;r.y=4;c.train(y);
 c.update(cs,END+.01);
 assert.equal(r.hp,1750);assert.equal(y.hp,100);assert.equal(c.trains.length,0);
});
test('drink follows the caster even when health is full and expires cleanly',()=>{
 const cs=createDuel(),[y]=cs,c=new Combat();c.update(cs,5);
 const fx=c.effects.find(e=>e.kind==='heal');
 assert.equal(fx.actor,y);assert.equal(fx.amount,0);
 c.ageEffects(fx.duration);assert.equal(c.effects.length,0);
});
test('support fire interval and projectile crossing support before regular target',()=>{
 const c=new Combat(),s=new Character({id:'s',team:1,x:1,y:5}),a=new Character({id:'a',team:2,x:3,y:5}),b=new Character({id:'b',team:2,x:5,y:5});s.isSupport=a.isSupport=true;
 c.update([s,a,b],.49);assert.equal(c.shots.length,0);c.update([s,a,b],.01);assert.equal(c.shots.length,2);
 const d=new Combat();d.shots.push({x:1,y:5,vx:30,vy:0,team:1,hit:new Set()});a.isSupport=true;
 for(let i=0;i<20;i++)d.update([a,b],step);
 assert.equal(a.hp,95);assert.equal(b.hp,95);assert.equal(d.shots.length,0);
});

function deployedGuard() {
  const cs=createDuel(),combat=new Combat();
  combat.train(cs[0]);
  combat.update(cs,ARRIVE+.4);
  const guard=cs.find(c=>c.isSupport);
  Object.assign(guard,{x:4,y:5,vx:7.65,vy:0});
  return guard;
}

test('guard takes 50 once per enemy contact, including recontact after separation',()=>{
  const guard=deployedGuard(), enemy=createDuel()[1], combat=new Combat();
  Object.assign(enemy,{x:4.9,y:5,vx:-8,vy:0});
  const pair=[guard,enemy];
  resolveCharacterCollisions(pair,combat);
  assert.equal(guard.hp,100); // 0.9 > 0.375 + 0.5
  enemy.x=4.85;
  resolveCharacterCollisions(pair,combat);
  close(enemy.x-guard.x,.875);
  close(guard.vx,-7.65); close(enemy.vx,8);
  assert.equal(guard.hp,50);
  for(let i=0;i<100;i++)resolveCharacterCollisions(pair,combat);
  assert.equal(guard.hp,50);assert.equal(enemy.hp,2000);
  assert.deepEqual(combat.effects.map(e=>e.text),['-50']);
  enemy.x=7;resolveCharacterCollisions(pair,combat);
  guard.vx=7.65;enemy.x=guard.x+.87;enemy.vx=-8;
  resolveCharacterCollisions([enemy,guard],combat);
  assert.equal(guard.hp,0);assert.equal(guard.alive,false);
  assert.equal(enemy.hp,2000);assert.deepEqual(combat.effects.map(e=>e.text),['-50','-50']);
});

test('wall, teammate and inactive enemy contacts do not hurt guards',()=>{
  const guard=deployedGuard(),[friend,opponent]=createDuel(),combat=new Combat();
  guard.x=9.23;
  guard.update(.1);close(guard.vx,-7.65);
  Object.assign(friend,{x:guard.x-.81,y:guard.y,vx:8,vy:0});
  Object.assign(opponent,{x:guard.x,y:guard.y,alive:false});
  resolveCharacterCollisions([guard,friend,opponent],combat);
  assert.equal(guard.hp,100);assert.equal(friend.hp,100);
  assert.equal(combat.effects.length,0);close(Math.hypot(guard.vx,guard.vy),7.65);
});

test('repeated solver passes at a wall count a single impact',()=>{
  const guard=deployedGuard(), enemy=createDuel()[1],combat=new Combat();
  guard.x=guard.radius;
  Object.assign(enemy,{x:guard.x+.5,y:5,vx:-8,vy:0});
  resolveCharacterCollisions([guard,enemy],combat);
  close(guard.x,.375);close(enemy.x,1.25);
  assert.equal(guard.hp,50);assert.equal(combat.effects.length,1);
});
