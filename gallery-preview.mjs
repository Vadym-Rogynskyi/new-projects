import {paintPreview} from './gallery-art.mjs?v=500';
import {labs,collections} from './labs.mjs?v=500';
import {draw} from './lab-view.mjs?v=500';
import {exhibits,solve,turn} from './models.mjs';
import {render} from './scene.mjs';

const labsById=new Map(labs.map(lab=>[lab[0],lab]));
const get=id=>document.getElementById(id);
const dialog=get('quick-preview'), canvas=get('preview-model'), slider=get('preview-value');
const play=get('preview-play'), open=get('preview-open'), chart=get('preview-chart');
const format=new Intl.NumberFormat('en',{maximumSignificantDigits:5});
let lab,mechanism,frame=0;

const mode=get('thumbnail-mode'), visible=new Set();
function paintCard(target){
  const model=labsById.get(target.dataset.art);
  if(mode.value==='charts')draw(target,model[11](model[8]),model[2],true);
  else paintPreview(target,model,model[8]);
}
const resizeCards=new ResizeObserver(entries=>entries.forEach(({target})=>paintCard(target)));
mode.onchange=()=>visible.forEach(paintCard);
const enter=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(isIntersecting){visible.add(target);resizeCards.observe(target);paintCard(target);}
    else{visible.delete(target);resizeCards.unobserve(target);}
  }
},{rootMargin:'190px'});
document.querySelectorAll('canvas[data-art]').forEach(tile=>enter.observe(tile));

function paint(){
  if(!dialog.open)return;
  const setting=Number(slider.value);
  get('preview-setting').textContent=format.format(setting)+(mechanism?'°':'');
  if(lab){
    const model=lab[11](setting);
    get('preview-result').textContent=format.format(model.value);
    if(chart.checked)draw(canvas,model,lab[2]);
    else paintPreview(canvas,lab,setting);
    const target=new URL(open.href);
    target.searchParams.set('value',setting);
    open.href=target.href;
  }else{
    const dpr=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    const model=solve(mechanism[0],setting*turn/360,mechanism[4]);
    render(canvas,model,mechanism[9],.22,.55);
    get('preview-result').textContent=format.format(model.value)+' '+mechanism[8];
  }
}
function stop(){
  cancelAnimationFrame(frame);
  frame=0;
  play.textContent='Auto sweep';
}
document.querySelector('#exhibits').addEventListener('click',event=>{
  const button=event.target.closest('button[data-preview]');
  if(!button)return;
  const slug=button.dataset.preview;
  lab=labsById.get(slug);
  mechanism=exhibits.find(row=>row[0]===slug);
  get('preview-title').textContent=(lab??mechanism)[1];
  get('preview-description').textContent=(lab??mechanism)[lab?3:2];
  get('preview-label').textContent=lab?lab[4]:'Cycle angle';
  get('preview-metric').textContent=lab?lab[9]:mechanism[7];
  get('preview-chart-option').hidden=!lab||Boolean(lab[11](lab[8]).spatial);
  open.href=button.parentElement.querySelector('.card').href;
  chart.checked=false;
  slider.min=lab?lab[5]:0;slider.max=lab?lab[6]:360;slider.step=lab?lab[7]:1;
  slider.value=lab?lab[8]:0;
  dialog.style.setProperty('--accent',lab?collections[lab[2]][1]:mechanism[9]);
  dialog.showModal();paint();
});
get('preview-close').onclick=()=>dialog.close();
dialog.addEventListener('close',stop);
slider.oninput=()=>{stop();paint();};
chart.onchange=paint;
get('preview-reset').onclick=()=>{stop();slider.value=lab?lab[8]:0;paint();};
play.onclick=()=>{
  if(frame){stop();return;}
  const min=Number(slider.min),max=Number(slider.max),current=Number(slider.value);
  const from=current>=max?min:current,start=performance.now();
  play.textContent='Pause sweep';
  function tick(now){
    slider.value=from+(max-from)*Math.min(1,(now-start)/5200);
    paint();
    if(now-start>=5200){stop();return;}
    frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
};
new ResizeObserver(paint).observe(canvas);
