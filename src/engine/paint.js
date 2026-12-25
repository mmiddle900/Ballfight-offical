// All illustration coordinates use a 60-unit tile, independent of screen density.
export const TAU = Math.PI*2;
export const sat = n => Math.min(1, Math.max(0,n));
export const smooth = x => sat(x)**2 * (3-2*sat(x));
export function fill(ctx, color, edge, width=1.5) {
  if (color) {ctx.fillStyle=color;ctx.fill();}
  if (edge) {ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke();}
}
export function box(ctx,x,y,w,h,r,color,edge,width) {
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);fill(ctx,color,edge,width);
}
export function oval(ctx,x,y,rx,ry,color,edge,width) {
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);fill(ctx,color,edge,width);
}
export function path(ctx,coords,color,edge,width) {
  ctx.beginPath();ctx.moveTo(coords[0],coords[1]);
  for(let i=2;i<coords.length;i+=2) ctx.lineTo(coords[i],coords[i+1]);
  if(color)ctx.closePath();
  fill(ctx,color,edge,width);
}
export function shade(ctx,y1,y2,...colors) {
  const g=ctx.createLinearGradient(0,y1,0,y2);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
  return g;
}
export function burst(ctx, x,y,r,points, color,edge,inner=.52) {
  const xy=[];
  for(let i=0;i<points*2;i++){
    const a=i*Math.PI/points-Math.PI/2,d=i%2?r*inner:r;
    xy.push(x+d*Math.cos(a),y+d*Math.sin(a));
  }
  path(ctx,xy,color,edge,1.2);
}
