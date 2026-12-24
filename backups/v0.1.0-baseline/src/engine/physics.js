export function resolveWallAndMovement(characters, dt) {
  for (const character of characters) character.update(dt);
}