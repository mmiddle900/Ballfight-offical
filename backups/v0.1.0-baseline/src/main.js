import { Renderer } from './engine/renderer.js';
import { resolveWallAndMovement } from './engine/physics.js';
import { resolveCharacterCollisions } from './engine/collision.js';
import { createDuel } from './modes/duel.js';
import { createTeam } from './modes/team.js';
import { createBoss } from './modes/boss.js';
import { bindMenu } from './ui/menu.js';
const canvas = document.querySelector('#arena');
const renderer = new Renderer(canvas);
const state = { mode:'duel', characters:[], running:false, last:0, elapsed:0, raf:0 };
const descriptions = { duel:'캐릭터 두 명이 서로 대결합니다.', team:'여러 캐릭터가 두 팀으로 나뉘어 경기합니다.', boss:'두 명의 도전자가 강력한 보스와 맞섭니다.' };
const labels = { duel:'1대1 대전', team:'다수 대 다수', boss:'보스 모드' };
const $ = selector => document.querySelector(selector);
function makeCharacters() {
  if (state.mode === 'duel') return createDuel();
  if (state.mode === 'team') return createTeam(Number($('#team-count').value));
  return createBoss(Number($('#boss-hp').value));
}
function setMode(mode) {
  stop(); state.mode = mode;
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  $('#mode-label').textContent = labels[mode]; $('#mode-description').textContent = descriptions[mode];
  $('#team-count').disabled = mode !== 'team'; $('#boss-hp').disabled = mode !== 'boss'; reset();
}
function reset() {
  stop(); state.characters = makeCharacters(); state.elapsed = 0;
  $('#status').textContent = '준비 완료'; updateHud(); renderer.draw(state.characters);
}
function start() {
  if (state.running) return;
  if (!state.characters.length || state.characters.every(c => !c.alive)) reset();
  state.running = true; state.last = performance.now(); $('#status').textContent = '전투 진행 중';
  state.raf = requestAnimationFrame(tick);
}
function stop() { state.running = false; if (state.raf) cancelAnimationFrame(state.raf); }
function tick(now) {
  if (!state.running) return;
  const dt = Math.min((now - state.last) / 1000, 0.04); state.last = now; state.elapsed += dt;
  resolveWallAndMovement(state.characters, dt); resolveCharacterCollisions(state.characters);
  renderer.draw(state.characters); updateHud();
  const livingTeams = new Set(state.characters.filter(c => c.alive).map(c => c.team));
  if (livingTeams.size <= 1) { stop(); $('#status').textContent = livingTeams.size === 0 ? '무승부' : `팀 ${[...livingTeams][0]} 승리`; return; }
  state.raf = requestAnimationFrame(tick);
}
function updateHud() {
  const alive = state.characters.filter(c => c.alive);
  $('#alive-count').textContent = `${alive.length} / ${state.characters.length}`;
  const sec = Math.floor(state.elapsed);
  $('#elapsed').textContent = `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
  $('#roster').innerHTML = state.characters.map(c => `<div class="roster-row"><span class="roster-name"><i class="swatch" style="background:${c.color}"></i>${c.name}</span><span class="hp-track"><i class="hp-fill" style="display:block;width:${Math.max(0,c.hp/c.maxHp*100)}%"></i></span></div>`).join('');
}
bindMenu({ selectMode:setMode, start, reset });
$('#team-count').disabled = true; $('#boss-hp').disabled = true; reset();