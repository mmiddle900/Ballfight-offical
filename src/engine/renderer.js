import { ARENA_SIZE } from './constants.js?v=0.1.4';
export class Renderer {
  constructor(canvas) { this.canvas = canvas; this.ctx = canvas.getContext('2d'); }
  draw(characters) {
    const ctx = this.ctx, size = this.canvas.width, cell = size / ARENA_SIZE;
    ctx.clearRect(0, 0, size, size); ctx.fillStyle = '#0b1423'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(137,161,190,.16)'; ctx.lineWidth = 1;
    for (let i = 0; i <= ARENA_SIZE; i++) {
      ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(size, i * cell); ctx.stroke();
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
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, y, r-1, 0, Math.PI*2); ctx.stroke();
      } else {
        ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
      if (c.isBoss) { ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BOSS', x, y + 4); }
      const barW = c.isBoss ? 52 : 28, barY = y - r - 9 < 0 ? y + r + 5 : y - r - 9;
      ctx.fillStyle = '#263449'; ctx.fillRect(Math.max(0, Math.min(size-barW, x-barW/2)), barY, barW, 4);
      ctx.fillStyle = c.team === 1 ? '#67e8c2' : '#ff7b86'; ctx.fillRect(Math.max(0, Math.min(size-barW, x-barW/2)), barY, barW * (c.hp / c.maxHp), 4);
    }
  }
}