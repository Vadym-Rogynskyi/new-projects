import {exhibits, solve, turn} from './models.mjs';
import {render} from './scene.mjs';

const canvas=document.querySelector('#machine');
const exhibit=exhibits.find(row=>row[0]===document.body.dataset.exhibit);
const fit=canvas=>{
  const rect=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio,2);
  canvas.width=Math.round(rect.width*dpr);
  canvas.height=Math.round(rect.height*dpr);
};
if(!exhibit){
  const previews=[...document.querySelectorAll('canvas[data-model]')];
  const observer=new ResizeObserver(entries=>entries.forEach(({target})=>{
    const model=exhibits.find(row=>row[0]===target.dataset.model);
    fit(target);
    render(target,solve(model[0],2.65,model[4]),model[9],.23,.49);
  }));
  previews.forEach(preview=>observer.observe(preview));
}else{
  const [id,,,,initial,,,,unit,accent]=exhibit;
  const get=id=>document.getElementById(id);
  const phase=get('phase'), parameter=get('parameter'), graph=get('curve'), toggle=get('toggle'), speed=get('speed');
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t=.8,k=initial,yaw=.22,pitch=.55,last=null,drag=null,samples=[],low=0,high=1;
  function sample(){
    samples=Array.from({length:241},(_,i)=>solve(id,turn*i/240,k).value);
    low=Math.min(...samples);
    high=Math.max(...samples);
    get('bounds').textContent=low.toFixed(2)+' to '+high.toFixed(2)+' '+unit;
  }
  function chart(value){
    const ctx=graph.getContext('2d'), w=graph.width,h=graph.height, pad=12* Math.min(devicePixelRatio,2);
    const X=angle=>pad+angle/turn*(w-2*pad), Y=v=>h-pad-(v-low)/(high-low||1)*(h-2*pad);
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<=4;i++){
      ctx.beginPath();
      ctx.moveTo(X(turn*i/4),pad);
      ctx.lineTo(X(turn*i/4),h-pad);
      ctx.strokeStyle='#ffffff25';
      ctx.stroke();
    }
    ctx.beginPath();
    samples.forEach((v,i)=>ctx[i?'lineTo':'moveTo'](X(turn*i/240),Y(v)));
    ctx.strokeStyle=accent;
    ctx.lineWidth=2*Math.min(devicePixelRatio,2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(X(t),Y(value),4*Math.min(devicePixelRatio,2),0,turn);
    ctx.fillStyle='#fff';
    ctx.fill();
  }
  function paint(){
    const model=solve(id,t,k);
    render(canvas,model,accent,yaw,pitch);
    chart(model.value);
    phase.value=t/turn*360;
    get('degrees').textContent=Math.round(t/turn*360)+'°';
    get('reading').textContent=model.value.toFixed(2)+' '+unit;
    get('setting').textContent=k.toFixed(2)+' u';
    get('rate').textContent=speed.value+'×';
  }
  function updateButton(){toggle.textContent=playing?'Pause':'Play';}
  toggle.onclick=()=>{playing=!playing;last=null;updateButton();};
  phase.oninput=()=>{playing=false; t=Number(phase.value)*turn/360;updateButton();paint();};
  parameter.oninput=()=>{k=Number(parameter.value);sample();paint();};
  speed.oninput=paint;
  get('reset').onclick=()=>{
    t=0;k=initial;yaw=.22;pitch=.55;parameter.value=k;speed.value=1;
    playing=false;updateButton();sample();paint();
  };
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{
    if(!drag)return;
    yaw=Math.max(-.85,Math.min(.85,yaw+(e.clientX-drag[0])*.009));
    pitch=Math.max(-.2,Math.min(.95,pitch+(e.clientY-drag[1])*.009));
    drag=[e.clientX,e.clientY];
    paint();
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  get('view').onclick=()=>{yaw=0;pitch=pitch===0?.55:0;paint();};
  const observer=new ResizeObserver(()=>{fit(canvas);fit(graph);paint();});
  observer.observe(canvas);
  observer.observe(graph);
  sample();updateButton();
  requestAnimationFrame(function frame(now){
    if(playing && canvas.width && graph.width){
      t=(t+Math.min(.05,(now-(last??now))/1000)*Number(speed.value)*1.3)%turn;
      paint();
    }
    last=now;
    requestAnimationFrame(frame);
  });
}
