import { ARENA_SIZE } from './constants.js?v=0.1.9';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function moveInside(c, dx, dy) {
  c.x = clamp(c.x + dx, c.radius, ARENA_SIZE - c.radius);
  c.y = clamp(c.y + dy, c.radius, ARENA_SIZE - c.radius);
}

function keepSpeed(c, nx, ny) {
  const magnitude = Math.hypot(c.vx, c.vy);
  if (magnitude > 1e-9) {
    c.vx *= c.speed / magnitude;
    c.vy *= c.speed / magnitude;
  } else {
    c.vx = nx * c.speed;
    c.vy = ny * c.speed;
  }
}

export function resolveCharacterCollisions(characters, combat) {
  const active = characters.filter(c => c.alive);
  // The solver can see the same pair in multiple passes and multiple ticks.
  const contacts = new Map();
  for (const c of active) if (c.isSupport) contacts.set(c, new Set());
  // Multiple passes resolve contact chains, including balls pressed against walls.
  for (let pass = 0; pass < 8; pass++) {
    let corrected = false;
    for (let i = 0; i < active.length; i++) for (let j = i + 1; j < active.length; j++) {
      const a = active[i], b = active[j], dx = b.x - a.x, dy = b.y - a.y;
      const distance = Math.hypot(dx, dy), minDistance = a.radius + b.radius;
      if (distance > minDistance + 1e-9) continue;
      if (a.team !== b.team) {
        if (a.isSupport) contacts.get(a).add(b);
        if (b.isSupport) contacts.get(b).add(a);
      }
      const rvx = a.vx - b.vx, rvy = a.vy - b.vy, relativeSpeed = Math.hypot(rvx, rvy);
      const nx = distance > 1e-9 ? dx / distance : relativeSpeed > 1e-9 ? rvx / relativeSpeed : 1;
      const ny = distance > 1e-9 ? dy / distance : relativeSpeed > 1e-9 ? rvy / relativeSpeed : 0;
      const overlap = minDistance - distance;
      if (overlap > 1e-8) {
        corrected = true;
        moveInside(a, -nx * overlap / 2, -ny * overlap / 2);
        moveInside(b, nx * overlap / 2, ny * overlap / 2);
        // If one ball is blocked by a wall, transfer the remaining correction.
        const gap = Math.max(0, minDistance - ((b.x - a.x) * nx + (b.y - a.y) * ny));
        moveInside(a, -nx * gap, -ny * gap);
        const rest = Math.max(0, minDistance - Math.hypot(b.x - a.x, b.y - a.y));
        moveInside(b, nx * rest, ny * rest);
      }
      const relative = rvx * nx + rvy * ny;
      if (relative > 1e-9 && !a.knockback && !b.knockback) {
        a.vx -= relative * nx; a.vy -= relative * ny;
        b.vx += relative * nx; b.vy += relative * ny;
        keepSpeed(a, -nx, -ny); keepSpeed(b, nx, ny);
      }
    }
    if (!corrected) break;
  }
  // Apply damage once when a guard makes new contact with an opponent.
  // Separation rearms that specific pair without imposing a global cooldown.
  for (const [guard, enemies] of contacts) {
    for (const enemy of enemies) {
      if (!guard.alive || guard.touchingEnemies?.has(enemy)) continue;
      if (combat) combat.damage(guard, 50);
      else guard.damage(50);
    }
    guard.touchingEnemies = enemies;
  }
}
