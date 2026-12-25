import { Character } from '../characters/character.js?v=0.1.4';
export function createTeam(count) {
  const result = [];
  for (let i=0;i<count;i++) {
    result.push(new Character({ id:`blue-${i}`, name:`블루 ${i+1}`, team:1, x:1.4, y:1.5+i*(7/(count-1)), color:'#67e8c2', hp:100 }));
    result.push(new Character({ id:`red-${i}`, name:`레드 ${i+1}`, team:2, x:8.6, y:1.5+i*(7/(count-1)), color:'#ff7b86', hp:100 }));
  }
  return result;
}