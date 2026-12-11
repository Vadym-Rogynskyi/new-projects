import {collections,labs} from './labs.mjs?v=400';
import {paintPreview} from './gallery-art.mjs?v=400';
import {exhibits,solve,turn} from './models.mjs';
import {render} from './scene.mjs';

const get=id=>document.getElementById(id);
const dialog=get('compare-dialog');
const play=get('compare-run');
const format=new Intl.NumberFormat('en',{maximumSignificantDigits:5});
const models=[
  ...labs.map(lab=>({id:lab[0],name:lab[1],topic:lab[2],input:lab[4],min:lab[5],max:lab[6],step:lab[7],initial:lab[8],metric:lab[9],lab})),
  ...exhibits.map(row=>({id:row[0],name:row[1],topic:'mechanics',input:'Cycle angle (degrees)',min:0,max:360,step:1,initial:0,metric:row[7],mechanism:row}))
];
const byId=new Map(models.map(model=>[model.id,model]));
const sides=['a','b'].map(key=>({
  select:get('compare-'+key),slider:get('compare-value-'+key),canvas:get('compare-canvas-'+key),
  label:get('compare-input-'+key),result:get('compare-result-'+key),link:get('compare-open-'+key)
}));
let frame=0;
const groups=new Map();
for(const model of models){
  if(!groups.has(model.topic)){
    const group=document.createElement('optgroup');
    group.label=collections[model.topic]?.[0]??'Mechanical motion';
    groups.set(model.topic,group);
  }
  groups.get(model.topic).append(new Option(model.name,model.id));
}
function drawSide(side){
  if(!dialog.open)return;
  const model=byId.get(side.select.value),k=Number(side.slider.value);
  side.label.textContent=model.input+' · '+format.format(k);
  let value,unit='';
  if(model.lab){
    value=model.lab[11](k).value;
    paintPreview(side.canvas,model.lab,k);
    side.link.href=model.id+'/?value='+encodeURIComponent(k);
  }else{
    const dpr=Math.min(devicePixelRatio,2);
    side.canvas.width=Math.round(side.canvas.clientWidth*dpr);
    side.canvas.height=Math.round(side.canvas.clientHeight*dpr);
    const state=solve(model.id,k*turn/360,model.mechanism[4]);
    render(side.canvas,state,model.mechanism[9],.22,.55);
    value=state.value;unit=' '+model.mechanism[8];side.link.href=model.id+'/';
  }
  side.result.textContent=model.metric+' · '+format.format(value)+unit;
}
function stop(){
  cancelAnimationFrame(frame);frame=0;play.textContent='Sweep both';
}
function update(side,id){
  const model=byId.get(id);
  side.select.value=id;
  side.slider.min=model.min;side.slider.max=model.max;
  side.slider.step=model.step;side.slider.value=model.initial;
  drawSide(side);
}
for(const side of sides){
  for(const group of groups.values())side.select.append(group.cloneNode(true));
  side.select.onchange=()=>{stop();update(side,side.select.value);};
  side.slider.oninput=()=>{stop();drawSide(side);};
  new ResizeObserver(()=>drawSide(side)).observe(side.canvas);
}
function openComparison(id){
  const first=byId.get(id),second=models.find(model=>model.topic===first.topic&&model.id!==id);
  update(sides[0],id);update(sides[1],second.id);
  dialog.showModal();
  sides.forEach(drawSide);
}
get('compare-projects').onclick=()=>openComparison('focus-bench-leaf-slide');
get('preview-compare').onclick=()=>{
  const preview=get('quick-preview'),id=new URL(get('preview-open').href).pathname.split('/').filter(Boolean).at(-1);
  if(!byId.has(id))return;
  preview.close();openComparison(id);
};
get('compare-close').onclick=()=>dialog.close();
dialog.addEventListener('close',stop);
play.onclick=()=>{
  if(frame){stop();return;}
  const start=performance.now();
  play.textContent='Pause sweep';
  function tick(now){
    const progress=Math.min(1,(now-start)/5500);
    for(const side of sides){
      const min=Number(side.slider.min),max=Number(side.slider.max);
      side.slider.value=min+progress*(max-min);
      drawSide(side);
    }
    if(progress===1){stop();return;}
    frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
};
