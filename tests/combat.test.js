import test from 'node:test';
import assert from 'node:assert/strict';
import { Combat } from '../src/engine/combat.js';
import { Character } from '../src/characters/character.js';
import { createDuel } from '../src/modes/duel.js';
const step=1/120, close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b);
test('punch cooldown, range, damage, knockback and train trigger',()=>{
 const cs=createDuel(),[y,r]=cs,c=new Combat();y.x=2;y.y=5;r.x=4;r.y=5;
 assert.equal(r.hp,2000);c.update(cs,7.9);assert.equal(r.hp,2000);
 c.update(cs,.1);assert.equal(r.hp,1700);assert.equal(y.hits,1);assert.ok(r.knockback);
 r.update(.05);close(r.x,7);r.update(.1);close(r.x,9.5);assert.equal(r.knockback,null);close(Math.hypot(r.vx,r.vy),8);
 r.x=4;c.update(cs,8);assert.equal(r.hp,1400);
 r.x=4;c.update(cs,8);assert.equal(y.hits,0);assert.ok(c.trains.length||cs.some(x=>x.isSupport));
});
test('five second heal caps at maximum',()=>{
 const cs=createDuel(),[y,r]=cs,c=new Combat();y.damage(70);r.x=9;r.y=9;c.update(cs,4.9);assert.equal(y.hp,30);c.update(cs,.1);assert.equal(y.hp,80);c.update(cs,5);assert.equal(y.hp,100);
});
test('train diagonal speed, one hit, six support units',()=>{
 const cs=createDuel(),[y,r]=cs,c=new Combat();r.x=5;r.y=5;c.train(y);
 c.update(cs,step);close(c.trains[0].s,-1.2+35*step);
 for(let i=0;i<70;i++)c.update(cs,step);
 assert.equal(cs.filter(x=>x.isSupport).length,6);assert.equal(r.hp,1750);assert.equal(c.trains.length,0);assert.ok(r.knockback);
 for(const a of cs.filter(x=>x.isSupport)){assert.equal(a.hp,100);close(Math.hypot(a.vx,a.vy),8);}
});
test('support fire interval and projectile crossing support before regular target',()=>{
 const c=new Combat(),s=new Character({id:'s',team:1,x:1,y:5}),a=new Character({id:'a',team:2,x:3,y:5}),b=new Character({id:'b',team:2,x:5,y:5});s.isSupport=a.isSupport=true;
 c.update([s,a,b],.49);assert.equal(c.shots.length,0);c.update([s,a,b],.01);assert.equal(c.shots.length,2);
 const d=new Combat();d.shots.push({x:1,y:5,vx:30,vy:0,team:1,hit:new Set()});a.isSupport=true;
 for(let i=0;i<20;i++)d.update([a,b],step);
 assert.equal(a.hp,95);assert.equal(b.hp,95);assert.equal(d.shots.length,0);
});
