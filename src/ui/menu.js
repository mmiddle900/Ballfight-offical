export function bindMenu(callbacks) {
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => callbacks.selectMode(button.dataset.mode)));
  document.querySelector('#start-button').addEventListener('click', callbacks.start);
  document.querySelector('#reset-button').addEventListener('click', callbacks.reset);
  const team = document.querySelector('#team-count'), boss = document.querySelector('#boss-hp');
  team.addEventListener('input', () => { document.querySelector('#team-count-value').textContent = team.value; callbacks.settingsChanged('team'); });
  boss.addEventListener('input', () => { document.querySelector('#boss-hp-value').textContent = boss.value; callbacks.settingsChanged('boss'); });
}