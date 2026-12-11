export function render(canvas,model,accent,yaw=.2,pitch=.52) {
  const ctx=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  const scale=Math.min(w/8.3,h/6.9);
  const project=([x,y],z=0)=>{
    const X=x*Math.cos(yaw)+z*Math.sin(yaw);
    const Z=z*Math.cos(yaw)-x*Math.sin(yaw);
    const Y=y*Math.cos(pitch)+Z*Math.sin(pitch);
    const depth=Z*Math.cos(pitch)-y*Math.sin(pitch);
    const zoom=13/(13-depth);
    return [w/2+X*scale*zoom,h/2-Y*scale*zoom];
  };
  ctx.clearRect(0,0,w,h);
  const colors=[accent,'#dcdfec','#8494ae'];
  function path(points,z,fill,stroke,width=1) {
    ctx.beginPath();
    points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...project(p,z)));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function bar({a,b,color},width,z=.17) {
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]) || 1;
    const x=(a[1]-b[1])/length*width,y=(b[0]-a[0])/length*width;
    const corners=[[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y]];
    solid(corners,z,colors[color]);
  }
  function solid(points,z,color,depth=.19) {
    for(let i=0;i<points.length;i++){
      const a=points[i], b=points[(i+1)%points.length];
      ctx.beginPath();
      ctx.moveTo(...project(a,z-depth));
      ctx.lineTo(...project(b,z-depth));
      ctx.lineTo(...project(b,z));
      ctx.lineTo(...project(a,z));
      ctx.closePath();
      ctx.fillStyle='#394152';
      ctx.fill();
    }
    path(points,z,color,'#ffffff55',Math.max(1,w/1000));
  }
  function wheel({p,r,color,t},z=.07) {
    const points=Array.from({length:48},(_,i)=>[p[0]+r*Math.cos(i*Math.PI/24),p[1]+r*Math.sin(i*Math.PI/24)]);
    solid(points,z,colors[color]);
    path([p,[p[0]+r*.84*Math.cos(t),p[1]+r*.84*Math.sin(t)]],z+.005,null,'#263144',Math.max(2,w/300));
  }
  for(let n=-8;n<=8;n++){
    const k=n/2;
    path([[k,-3.4],[k,3.4]],-.35,null,'#adc0e328');
    if(Math.abs(k)<=3.4)path([[-4,k],[4,k]],-.35,null,'#adc0e328');
  }
  for(const rail of model.rails??[])path([rail.a,rail.b],-.08,null,'#8198c1',Math.max(2,w/230));
  for(const ring of model.rings??[])path(ring,-.03,null,accent,Math.max(2,w/320));
  for(const plate of model.plates??[])solid(plate,.09,accent);
  for(const d of model.discs??[])wheel(d);
  for(const b of model.bars)bar(b,.065);
  for(const b of model.overlays??[])path([b.a,b.b],.2,null,'#263144',Math.max(2,w/180));
  for(const b of model.bars.filter(b=>Math.hypot(b.a[0]-b.b[0],b.a[1]-b.b[1])>.5)){
    for(const p of [b.a,b.b])wheel({p,r:.105,color:2,t:0},.29);
  }
}
