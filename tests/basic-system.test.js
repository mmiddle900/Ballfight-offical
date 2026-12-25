import test from 'node:test';
import assert from 'node:assert/strict';
import { Character } from '../src/characters/character.js';
import { createDuel } from '../src/modes/duel.js';
import { createTeam } from '../src/modes/team.js';
import { createBoss } from '../src/modes/boss.js';
import { resolveCharacterCollisions } from '../src/engine/collision.js';
import { resolveWallAndMovement } from '../src/engine/physics.js';
import { FIXED_STEP, ARENA_SIZE } from '../src/engine/constants.js';

const close = (a,b,tolerance=1e-7) => assert.ok(Math.abs(a-b)<tolerance, `${a} != ${b}`);
const ball = (x,y,vx,vy) => Object.assign(new Character({x,y,team:1}),{vx,vy});
const check = chars => {
  for (const c of chars) {
    close(c.radius,.75); close(Math.hypot(c.vx,c.vy),8);
    assert.ok(c.x>=.75 && c.x<=ARENA_SIZE-.75 && c.y>=.75 && c.y<=ARENA_SIZE-.75);
  }
};
test('all modes: circle size, speed, teams and non-overlapping placement',()=>{
  for(const [chars,n] of [[createDuel(),2],[createBoss(3000),3],...Array.from({length:5},(_,i)=>[createTeam(i+2),(i+2)*2])]){
    assert.equal(chars.length,n); assert.equal(new Set(chars.map(c=>c.team)).size,2);check(chars);
    for (let i=0;i<n;i++) for(let j=i+1;j<n;j++) assert.ok(Math.hypot(chars[i].x-chars[j].x,chars[i].y-chars[j].y)>=1.5);
  }
  assert.equal(createBoss(3000)[2].hp,3000); assert.match(createDuel()[0].portrait,/yoon-seokyeol/);
});
test('random heading',()=>{
  assert.ok(new Set(Array.from({length:20},()=>createDuel()[0].vx)).size>1);
});
test('eight tiles per second',()=>{
  const c=ball(1,5,8,0);
  for(let i=0;i<120;i++) c.update(FIXED_STEP);
  close(c.x,9);close(c.y,5);
});
test('wall reflection retains overshoot and speed, including corners',()=>{
  const c=ball(9.1,5,8,0); c.update(.1);close(c.x,8.6);close(c.vx,-8);
  const d=ball(9.1,9.1,8/Math.sqrt(2),8/Math.sqrt(2));d.update(.1);
  assert.ok(d.vx<0&&d.vy<0);check([c,d]);
});
test('head-on, glancing, coincident and wall contacts',()=>{
  const a=ball(4.6,5,8,0),b=ball(5.4,5,-8,0);
  resolveCharacterCollisions([a,b]);close(a.vx,-8);close(b.vx,8);close(b.x-a.x,1.5);
  for(const pair of [[ball(4.6,5,8,0),ball(5.3,5.2,0,8)],[ball(5,5,8,0),ball(5,5,8,0)],[ball(.75,5,-8,0),ball(1,5,-8,0)]]){
    resolveCharacterCollisions(pair);check(pair);assert.ok(Math.hypot(pair[0].x-pair[1].x,pair[0].y-pair[1].y)>=1.49999);
  }
});
test('maximum-size team and boss remain in bounds with constant speed for 60 simulated seconds',()=>{
  for(const chars of [createTeam(6),createBoss(1000),createDuel()]){
    for(let i=0;i<7200;i++){resolveWallAndMovement(chars,FIXED_STEP);resolveCharacterCollisions(chars);check(chars);}
  }
});
test('damage and alive state preserved',()=>{
  const c=createDuel()[0];c.damage(50);assert.equal(c.hp,50);assert.equal(c.alive,true);c.damage(50);assert.equal(c.alive,false);
});
