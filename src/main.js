import { Combat } from './engine/combat.js?v=0.1.10';
import { Renderer } from './engine/renderer.js?v=0.1.10';
import { resolveWallAndMovement } from './engine/physics.js?v=0.1.9';
import { resolveCharacterCollisions } from './engine/collision.js?v=0.1.9';
import { FIXED_STEP } from './engine/constants.js?v=0.1.9';
import { createDuel } from './modes/duel.js?v=0.1.9';
import { createTeam } from './modes/team.js?v=0.1.9';
import { createBoss } from './modes/boss.js?v=0.1.9';
import { bindMenu } from './ui/menu.js?v=0.1.9';
const canvas = document.querySelector('#arena');
const renderer = new Renderer(canvas);
const state = { mode:'duel', characters:[], combat:new Combat(), running:false, finished:false, last:0, elapsed:0, accumulator:0, raf:0 };
const descriptions = { duel:'캐릭터 두 명이 서로 대결합니다.', team:'여러 캐릭터가 두 팀으로 나뉘어 경기합니다.', boss:'두 명의 도전자가 강력한 보스와 맞섭니다.' };
const labels = { duel:'1대1 대전', team:'다수 대 다수', boss:'보스 모드' };
const $ = selector => document.querySelector(selector);
function makeCharacters() {
  if (state.mode === 'duel') return createDuel();
  if (state.mode === 'team') return createTeam(Number($('#team-count').value));
  return createBoss(Number($('#boss-hp').value));
}
function updateControls() {
  $('#team-count').disabled = state.running || state.mode !== 'team';
  $('#boss-hp').disabled = state.running || state.mode !== 'boss';
  $('#start-button').disabled = state.running;
  document.querySelector('.character-select').hidden = state.mode !== 'duel';
}
function setMode(mode) {
  stop(); state.mode = mode;
  document.querySelectorAll('[data-mode]').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
  });
  $('#mode-label').textContent = labels[mode]; $('#mode-description').textContent = descriptions[mode];
  reset();
}
function reset() {
  stop(); state.characters = makeCharacters(); state.combat=new Combat(); state.elapsed = 0; state.accumulator = 0; state.finished = false;
  for (const c of state.characters) {
    c.portraitImage?.addEventListener('load', () => { if (!state.running) renderer.draw(state.characters,state.combat); }, { once:true });
  }
  $('#status').textContent = '준비 완료'; updateHud(); renderer.draw(state.characters,state.combat);
}
function start() {
  if (state.running) return;
  if (state.finished || !state.characters.length) reset();
  state.running = true; state.last = performance.now(); $('#status').textContent = '전투 진행 중'; updateControls();
  state.raf = requestAnimationFrame(tick);
}
function stop() {
  state.running = false;
  if (state.raf) cancelAnimationFrame(state.raf);
  state.raf = 0; updateControls();
}
// Finish the final strike and damage text without advancing the match.
function settle(now) {
  if (!state.finished || state.running) return;
  const dt=Math.max(0,(now-state.last)/1000);
  state.last=now;
  state.combat.ageEffects(dt);
  for (const c of state.characters) if(c.flash)c.flash=Math.max(0,c.flash-dt);
  renderer.draw(state.characters,state.combat);
  if(state.combat.effects.length)state.raf=requestAnimationFrame(settle);
}
function tick(now) {
  if (!state.running) return;
  // Fixed 120 Hz simulation: move the same distance at 30, 60 or 120 FPS.
  state.accumulator += document.hidden ? 0 : Math.min(Math.max(0, (now - state.last) / 1000), 0.25);
  state.last = now;
  while (state.accumulator + 1e-9 >= FIXED_STEP) {
    state.accumulator -= FIXED_STEP;
    state.elapsed += FIXED_STEP;
    resolveWallAndMovement(state.characters, FIXED_STEP);
    resolveCharacterCollisions(state.characters,state.combat);
    state.combat.update(state.characters,FIXED_STEP);
    const livingTeams = new Set(state.characters.filter(c => c.alive).map(c => c.team));
    if (livingTeams.size <= 1) {
      stop(); state.finished = true;
      state.combat.trains=[];state.combat.shots=[];
      $('#status').textContent = livingTeams.size === 0 ? '무승부' : `팀 ${[...livingTeams][0]} 승리`;
      break;
    }
  }
  renderer.draw(state.characters,state.combat); updateHud();
  if (state.running) state.raf = requestAnimationFrame(tick);
  else if (state.finished) state.raf=requestAnimationFrame(settle);
}
document.addEventListener('visibilitychange', () => { state.last = performance.now(); state.accumulator = 0; });
function updateHud() {
  const alive = state.characters.filter(c => c.alive);
  if (state.running) {
    const train = state.combat.trains[0];
    const status = !train ? '전투 진행 중'
      : train.phase==='warning' ? '윤석열차 진입 예고'
      : train.phase==='stopped' ? '계엄군 하차 중 · ' + train.spawned + ' / 6'
      : train.phase==='incoming' ? '윤석열차 진입 중' : '윤석열차 출발';
    if ($('#status').textContent !== status) $('#status').textContent = status;
  }
  $('#alive-count').textContent = `${alive.length} / ${state.characters.length}`;
  const sec = Math.floor(state.elapsed + 1e-9);
  $('#elapsed').textContent = `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
  const roster = state.characters.map(c => `<div class="roster-row"><span class="roster-name"><i class="swatch" style="background:${c.color}"></i>${c.name}${c.id==='yoon-seokyeol'?' · '+(c.hits??0)+'/3':''}</span><span class="hp-track" title="${c.hp} / ${c.maxHp}"><i class="hp-fill" style="display:block;width:${Math.max(0,c.hp/c.maxHp*100)}%"></i></span></div>`).join('');
  if ($('#roster').innerHTML !== roster) $('#roster').innerHTML = roster;
}
bindMenu({ selectMode:setMode, start, reset, settingsChanged:mode => { if (!state.running && state.mode === mode) reset(); } });
setMode('duel');
