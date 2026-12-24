export function resolveCharacterCollisions(characters) {
  const active = characters.filter(c => c.alive);
  for (let i = 0; i < active.length; i++) for (let j = i + 1; j < active.length; j++) {
    const a = active[i], b = active[j], dx = b.x - a.x, dy = b.y - a.y;
    const distance = Math.hypot(dx, dy), minDistance = a.radius + b.radius;
    if (!distance || distance >= minDistance) continue;
    const nx = dx / distance, ny = dy / distance, overlap = minDistance - distance;
    a.x -= nx * overlap / 2; a.y -= ny * overlap / 2; b.x += nx * overlap / 2; b.y += ny * overlap / 2;
    const relative = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (relative > 0) { a.vx -= relative * nx; a.vy -= relative * ny; b.vx += relative * nx; b.vy += relative * ny; }
  }
}