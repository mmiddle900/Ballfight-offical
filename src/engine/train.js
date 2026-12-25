import { ARENA_SIZE, SUPPORT_RADIUS, SUPPORT_SPEED } from './constants.js?v=0.1.9';
import { Character } from '../characters/character.js?v=0.1.9';

// Distances run along the diagonal, starting at the upper right corner.
export const CARS = 6, PITCH = 1.32, HALF = CARS * PITCH / 2;
export const ROUTE = ARENA_SIZE * Math.SQRT2, SPEED = 35;
export const WAIT = 1, STOP = 3, SLOT = STOP / CARS;
export const ARRIVE = WAIT + (ROUTE / 2 + HALF) / SPEED;
export const LEAVE = ARRIVE + STOP, END = LEAVE + ARRIVE - WAIT;
const EPS = 1e-9;
const unit = Math.SQRT1_2;
export const carOffset = i => HALF - (i + .5) * PITCH;
export const doorSide = i => i % 2 ? -1 : 1;
export const onRoute = (s, lateral=0) => ({
  x: ARENA_SIZE - (s + lateral) * unit, y: (s - lateral) * unit
});

export function boardingStep(stoppedFor, i) {
  const t = (stoppedFor - i * SLOT) / SLOT;
  return {
    door: Math.max(0, Math.min(1, t * 5, (1 - t) * 5)),
    progress: Math.max(0, Math.min(1, (t - .16) / .64))
  };
}

export function exitPosition(i, progress) {
  return onRoute(ROUTE / 2 + carOffset(i), doorSide(i) * (.36 + .92 * progress));
}

export function newTrain(team) {
  return {team, age:0, phase:'warning', s:-HALF, spawned:0, hit:new Set()};
}

// A stopped train never inflicts contact damage, including on frames straddling a phase change.
export function advanceTrain(tr, dt, combat, characters) {
  const from = tr.age, to = tr.age = from + dt;
  if (to < WAIT - EPS) return;
  const move = (start, end, initial) => {
    const a = Math.max(from, start), b = Math.min(to, end);
    if (b <= a) return;
    const rear = initial + (a - start) * SPEED - HALF;
    tr.s = initial + (b - start) * SPEED;
    const front = tr.s + HALF;
    for (const c of characters) {
      if (!c.alive || c.team === tr.team || tr.hit.has(c.id)) continue;
      const along = (ARENA_SIZE - c.x + c.y) * unit;
      const across = (ARENA_SIZE - c.x - c.y) * unit;
      const dx = Math.max(0, rear - along, along - front);
      const dy = Math.max(0, Math.abs(across) - .5);
      if (Math.hypot(dx,dy) > c.radius) continue;
      tr.hit.add(c.id);
      combat.damage(c,250);
      const side = across > 0 ? -1 : 1;
      c.push(side,side);
    }
  };
  tr.phase = 'incoming';
  move(WAIT, ARRIVE, -HALF);
  if (to < ARRIVE - EPS) return;
  tr.phase = 'stopped';
  tr.s = ROUTE / 2;
  while (tr.spawned < CARS && to + EPS >= ARRIVE + (tr.spawned + .8) * SLOT) {
    const i = tr.spawned++, pos = exitPosition(i,1);
    const c = new Character({ id:'support-' + (++combat.serial), name:'계엄군 ' + (i+1),
      team:tr.team, ...pos, color:'#323b4b', hp:100, radius:SUPPORT_RADIUS, speed:SUPPORT_SPEED });
    c.isSupport = true;
    c.fireTimer = .5;
    c.vx = c.vy = -doorSide(i) * unit * c.speed;
    characters.push(c);
  }
  if (to < LEAVE - EPS) return;
  tr.phase = 'outgoing';
  move(LEAVE, END, ROUTE / 2);
  if (to >= END - EPS) {
    tr.phase = 'done';
    combat.effect('track',0,0,{duration:.28});
  }
}
