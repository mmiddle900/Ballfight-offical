import { ARENA_SIZE, BALL_RADIUS, BASE_SPEED } from '../engine/constants.js?v=0.1.9';

export class Character {
  constructor({ id, name, team, x, y, color, hp = 100, radius = BALL_RADIUS, speed = BASE_SPEED, isBoss = false, portrait = null }) {
    Object.assign(this, { id, name, team, x, y, color, hp, maxHp: hp, radius, speed, isBoss, portrait });
    if (portrait && typeof Image !== 'undefined') {
      this.portraitImage = new Image();
      this.portraitImage.src = portrait;
    }
    const angle = Math.random() * Math.PI * 2;
    this.vx = Math.cos(angle) * speed; this.vy = Math.sin(angle) * speed; this.alive = true;
  }
  update(dt) {
    if (!this.alive) return;
    if (this.knockback) {
      const {x,y} = this.knockback, min=this.radius,max=ARENA_SIZE-this.radius;
      const tx=x>0?(max-this.x)/x:x<0?(min-this.x)/x:Infinity;
      const ty=y>0?(max-this.y)/y:y<0?(min-this.y)/y:Infinity;
      const distance=Math.max(0,Math.min(tx,ty));
      const travel=Math.min(distance,60*dt);
      this.x=Math.max(min,Math.min(max,this.x+x*travel));
      this.y=Math.max(min,Math.min(max,this.y+y*travel));
      if (distance<=60*dt+1e-8) {
        this.knockback=null;
        this.vx=(tx<=ty+1e-8?-x:x)*this.speed;
        this.vy=(ty<=tx+1e-8?-y:y)*this.speed;
      }
      return;
    }
    this.x += this.vx * dt; this.y += this.vy * dt;
    const min = this.radius, max = ARENA_SIZE - this.radius;
    // Mirror overshoot, preserving travel distance and speed at the walls.
    for (const [pos, vel] of [['x', 'vx'], ['y', 'vy']]) {
      while (this[pos] < min || this[pos] > max) {
        if (this[pos] < min) { this[pos] = 2 * min - this[pos]; this[vel] = Math.abs(this[vel]); }
        if (this[pos] > max) { this[pos] = 2 * max - this[pos]; this[vel] = -Math.abs(this[vel]); }
      }
      if (this[pos] === min && this[vel] < 0 || this[pos] === max && this[vel] > 0) this[vel] *= -1;
    }
  }
  heal(amount) { if (this.alive) this.hp=Math.min(this.maxHp,this.hp+amount); }
  push(dx,dy) { const d=Math.hypot(dx,dy); if(this.alive && d>1e-9) this.knockback={x:dx/d,y:dy/d}; }
  damage(amount) { this.hp = Math.max(0, this.hp - amount); if (this.hp <= 0) this.alive = false; }
}
