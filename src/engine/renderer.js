import { ARENA_SIZE } from './constants.js?v=0.1.7';
export class Renderer {
  constructor(canvas) { this.canvas = canvas; this.ctx = canvas.getContext('2d'); }
  draw(characters,combat=null) {
    const ctx = this.ctx, size = this.canvas.width, cell = size / ARENA_SIZE;
    ctx.clearRect(0, 0, size, size); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(30,41,59,.14)'; ctx.lineWidth = 1;
    for (let i = 0; i <= ARENA_SIZE; i++) {
      ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(size, i * cell); ctx.stroke();
    }
    for(const tr of combat?.trains??[]){
      ctx.save();ctx.translate((10-tr.s*Math.SQRT1_2)*cell,tr.s*Math.SQRT1_2*cell);ctx.rotate(Math.PI*3/4);
      // Cartoon three-car train, oriented along the diagonal.
      for(let k=0;k<3;k++){
        const x=(.8-k*.8)*cell;
        ctx.fillStyle='#253b55';ctx.fillRect(x-.37*cell,-.48*cell,.74*cell,.96*cell);
        ctx.fillStyle='#69c8b5';ctx.fillRect(x-.28*cell,-.33*cell,.21*cell,.66*cell);
        ctx.fillRect(x+.06*cell,-.33*cell,.21*cell,.66*cell);
        ctx.fillStyle='#17212f';ctx.fillRect(x-.4*cell,-.5*cell,.11*cell,cell);
      }
      ctx.fillStyle='#f6dc78';ctx.fillRect(1.08*cell,-.32*cell,.12*cell,.22*cell);ctx.fillRect(1.08*cell,.1*cell,.12*cell,.22*cell);
      ctx.restore();
    }
    for(const p of combat?.shots??[]){
      ctx.fillStyle='#d09827';ctx.beginPath();ctx.arc(p.x*cell,p.y*cell,.065*cell,0,Math.PI*2);ctx.fill();
    }
    for (const c of characters) {
      if (!c.alive) continue;
      const x = c.x * cell, y = c.y * cell, r = c.radius * cell;
      ctx.save();
      ctx.shadowColor = c.color; ctx.shadowBlur = c.isBoss ? 22 : 12;
      if (c.portraitImage?.complete && c.portraitImage.naturalWidth > 0) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
        const img = c.portraitImage, scale = Math.max((2*r)/img.naturalWidth, (2*r)/img.naturalHeight);
        const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
        ctx.drawImage(img, x-w/2, y-h/2, w, h);
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(30,41,59,.8)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, y, r-1, 0, Math.PI*2); ctx.stroke();
      } else {
        ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(30,41,59,.7)'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
      if(c.isSupport){ctx.save();ctx.translate(x,y);ctx.rotate(c.aim??Math.atan2(c.vy,c.vx));ctx.fillStyle='#263449';ctx.fillRect(.22*cell,-.07*cell,.4*cell,.14*cell);ctx.restore();ctx.fillStyle='#263449';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('지원',x,y+4);}
      if (c.isBoss) { ctx.fillStyle = '#263449'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BOSS', x, y + 4); }
      const barW = c.isBoss ? 52 : 28, barY = y - r - 9 < 0 ? y + r + 5 : y - r - 9;
      ctx.fillStyle = '#263449'; ctx.fillRect(Math.max(0, Math.min(size-barW, x-barW/2)), barY, barW, 4);
      ctx.fillStyle = c.team === 1 ? '#67e8c2' : '#ff7b86'; ctx.fillRect(Math.max(0, Math.min(size-barW, x-barW/2)), barY, barW * (c.hp / c.maxHp), 4);
    }
    for(const e of combat?.effects??[]){
      const t=e.age/e.duration,x=e.x*cell,y=e.y*cell;ctx.save();ctx.globalAlpha=Math.max(0,1-t);
      if(e.kind==='punch'){
        const p=Math.min(1,t*4),tx=e.tx*cell,ty=e.ty*cell;
        ctx.translate(x+(tx-x)*p,y+(ty-y)*p);ctx.rotate(Math.atan2(ty-y,tx-x));
        ctx.fillStyle='#efb693';ctx.strokeStyle='#7a4e37';ctx.lineWidth=2;
        ctx.beginPath();ctx.roundRect(-.46*cell,-.32*cell,.9*cell,.64*cell,.22*cell);ctx.fill();ctx.stroke();
        ctx.beginPath();ctx.roundRect(-.1*cell,.14*cell,.35*cell,.22*cell,.1*cell);ctx.fill();ctx.stroke();
      }else if(e.kind==='heal'){
        ctx.fillStyle='#13a889';ctx.beginPath();ctx.arc(x,y-.65*cell,.24*cell,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#fff';ctx.fillRect(x-.14*cell,y-.7*cell,.28*cell,.1*cell);ctx.fillRect(x-.05*cell,y-.79*cell,.1*cell,.28*cell);
        ctx.fillStyle='#08785d';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.fillText(e.text,x,y-(.9+t*.6)*cell);
      }else{
        ctx.fillStyle=e.kind==='damage'?'#b42318':'#253b55';ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText(e.text,x,y-(.55+t*.7)*cell);
      }
      ctx.restore();
    }
  }
}