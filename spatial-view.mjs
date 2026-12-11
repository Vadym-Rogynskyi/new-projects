const defaults={yaw:-.41,pitch:.42,zoom:1,time:.18};
const cameras=new WeakMap();
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));

export function renderSpatial(canvas,model,input,accent,thumb){
  const state=cameras.get(canvas)??defaults;
  const {yaw,pitch,zoom,time}=state;
  const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;
  const size=Math.min(w,h)*(thumb?.19:.21)*zoom;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const project=([x,y,z])=>{
    const horizontal=x*cy+z*sy, depth=-x*sy+z*cy;
    const vertical=y*cp-depth*sp,d=y*sp+depth*cp;
    const perspective=5.9/Math.max(1.15,5.9-d);
    return [w/2+horizontal*size*perspective,h/2-vertical*size*perspective,d];
  };
  const stroke=(points,color,scale=1)=>{
    ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle=color;ctx.lineWidth=scale;ctx.stroke();
  };
  for(let i=-4;i<=4;i++){
    const n=i/2;
    stroke([project([n,-1.26,-2]),project([n,-1.26,2])],'#8babca36');
    stroke([project([-2,-1.26,n]),project([2,-1.26,n])],'#8babca36');
  }
  const scene=model.geometry(input,time);
  const ordered=scene.lines.map(line=>{
    const points=line.map(project);
    return {points,depth:points.reduce((s,p)=>s+p[2],0)/points.length};
  }).sort((a,b)=>a.depth-b.depth);
  for(const {points,depth} of ordered){
    ctx.globalAlpha=clamp(.46+depth*.14,.18,.93);
    stroke(points,accent,thumb?.8:1.13);
  }
  ctx.globalAlpha=1;
  for(const line of scene.highlight??[])stroke(line.map(project),'#fff0be',thumb?1.1:1.8);
  for(const point of scene.points??[]){
    const [x,y]=project(point);
    ctx.beginPath();ctx.arc(x,y,thumb?2.3:3.8,0,Math.PI*2);
    ctx.fillStyle='#f9e4a8';ctx.fill();
  }
}

export function attachSpatialControls(canvas,repaint){
  const state={...defaults};
  cameras.set(canvas,state);
  const get=id=>document.getElementById(id);
  const time=get('spatial-time'),clock=get('spatial-clock'),play=get('spatial-play'),zoom=get('spatial-zoom');
  let frame=0,drag;
  const update=()=>{
    time.value=Math.round(state.time*100);
    clock.textContent=time.value+'%';
    repaint();
  };
  function stop(){
    cancelAnimationFrame(frame);frame=0;play.textContent='Play timeline';
  }
  play.onclick=()=>{
    if(frame){stop();return;}
    const start=performance.now(),from=state.time;
    play.textContent='Pause timeline';
    function tick(now){
      state.time=(from+(now-start)/8000)%1;
      update();frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  };
  time.oninput=()=>{stop();state.time=Number(time.value)/100;update();};
  zoom.oninput=()=>{state.zoom=Number(zoom.value);repaint();};
  get('spatial-turn-left').onclick=()=>{state.yaw-=.28;repaint();};
  get('spatial-turn-right').onclick=()=>{state.yaw+=.28;repaint();};
  get('spatial-top').onclick=()=>{state.pitch=1.48;repaint();};
  get('spatial-reset').onclick=()=>{stop();Object.assign(state,defaults);zoom.value=1;update();};
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{
    if(!drag)return;
    state.yaw+=(e.clientX-drag[0])*.01;
    state.pitch=clamp(state.pitch+(e.clientY-drag[1])*.01,-1.5,1.5);
    drag=[e.clientX,e.clientY];repaint();
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  update();
}
