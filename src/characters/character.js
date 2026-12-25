import { ARENA_SIZE, BALL_RADIUS, BASE_SPEED } from '../engine/constants.js?v=0.1.6';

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
  damage(amount) { this.hp = Math.max(0, this.hp - amount); if (this.hp <= 0) this.alive = false; }
}
