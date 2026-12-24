import { Character } from '../characters/character.js';
export function createBoss(hp) {
  return [
    new Character({ id:'hero-a', name:'도전자 A', team:1, x:2, y:4, color:'#67e8c2', hp:100 }),
    new Character({ id:'hero-b', name:'도전자 B', team:1, x:2, y:6, color:'#67e8c2', hp:100 }),
    new Character({ id:'boss', name:'보스', team:2, x:7, y:5, color:'#ffbd5c', hp, radius:0.8, speed:1.2, isBoss:true })
  ];
}