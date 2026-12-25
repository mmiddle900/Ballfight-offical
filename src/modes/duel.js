import { Character } from '../characters/character.js';
export function createDuel() {
  return [
    new Character({ id:'yoon-seokyeol', name:'윤석열', team:1, x:2.5, y:5, color:'#67e8c2', hp:100, speed:6, portrait:'./assets/yoon-seokyeol.webp' }),
    new Character({ id:'red', name:'레드', team:2, x:7.5, y:5, color:'#ff7b86', hp:100, speed:6 })
  ];
}