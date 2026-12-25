export class Character {
  constructor({ id, name, team, x, y, color, hp = 100, radius = 0.5, speed = 2.4, isBoss = false, portrait = null }) {
    Object.assign(this, { id, name, team, x, y, color, hp, maxHp: hp, radius, speed, isBoss, portrait });
    if (portrait) {
      this.portraitImage = new Image();
      this.portraitImage.src = portrait;
    }
    const angle = Math.random() * Math.PI * 2;
    this.vx = Math.cos(angle) * speed; this.vy = Math.sin(angle) * speed; this.alive = true;
  }
  update(dt) {
    if (!this.alive) return;
    this.x += this.vx * dt; this.y += this.vy * dt;
    const min = this.radius, max = 10 - this.radius;
    if (this.x < min) { this.x = min; this.vx = Math.abs(this.vx); }
    if (this.x > max) { this.x = max; this.vx = -Math.abs(this.vx); }
    if (this.y < min) { this.y = min; this.vy = Math.abs(this.vy); }
    if (this.y > max) { this.y = max; this.vy = -Math.abs(this.vy); }
  }
  damage(amount) { this.hp = Math.max(0, this.hp - amount); if (this.hp <= 0) this.alive = false; }
}