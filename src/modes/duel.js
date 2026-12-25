import { Character } from '../characters/character.js?v=0.1.7';
export function createDuel() {
  return [
    new Character({ id:'yoon-seokyeol', name:'윤석열', team:1, x:2.5, y:5, color:'#67e8c2', hp:100, portrait:'./assets/yoon-seokyeol.webp?v=0.1.7' }),
    new Character({ id:'red', name:'레드', team:2, x:7.5, y:5, color:'#ff7b86', hp:2000 })
  ];
}