import {all,num,usd} from './models.mjs';

const id=document.body.dataset.tool;
const get=id=>document.getElementById(id);
const savedKey='decision-atlas:saved';
const getSaved=()=>{try{return new Set(JSON.parse(localStorage.getItem(savedKey)||'[]'));}catch{return new Set();}};
const save=items=>{try{localStorage.setItem(savedKey,JSON.stringify([...items]));return true;}catch{return false;}};
const palette={finance:'#82e6bf',analytics:'#a1c4ff',ai:'#ffe296'};
const format=(x,unit='')=>typeof x==='string'?x:x==null?'—':unit==='$'?usd(x):num(x)+(unit==='%'?'%':unit?' '+unit:'');
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const text=(tag,value)=>Object.assign(document.createElement(tag),{textContent:value});
const defaults=m=>m.inputs.map(i=>i.value);

function renderChart(canvas,data,column,accent,{mini=false,selected=-1}={}){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const d=Math.min(devicePixelRatio,2),width=Math.round(w*d),height=Math.round(h*d),ctx=canvas.getContext('2d');
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
 ctx.setTransform(d,0,0,d,0,0);
 ctx.clearRect(0,0,w,h);
 const rows=data.rows;
 const points=rows.flatMap((row,i)=>finite(row[column])?[[i,row[column]]]:[]);
 if(!points.length){
  ctx.fillStyle='#9aadc1';ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillText('No numeric data',w/2,h/2);
  return;
 }
 const categorical=rows.some(row=>!finite(row[0]));
 const left=mini?3:Math.min(76,w*.24),right=w-(mini?3:19),top=mini?5:18,bottom=h-(mini?4:34);
 let lo=Math.min(...points.map(x=>x[1])),hi=Math.max(...points.map(x=>x[1]));
 if(categorical||lo<0){lo=Math.min(0,lo);hi=Math.max(0,hi);}
 if(lo===hi){lo-=1;hi+=1;}
 const xmin=categorical?0:Math.min(...rows.map(r=>r[0])),xmax=categorical?1:Math.max(...rows.map(r=>r[0]));
 const x=index=>categorical?left+(right-left)*(index+.5)/rows.length:left+(right-left)*(xmax===xmin?.5:(rows[index][0]-xmin)/(xmax-xmin));
 const y=value=>bottom-(value-lo)/(hi-lo)*(bottom-top);
 ctx.font='11px system-ui';
 for(let i=0;i<=4;i++){
  const value=lo+(hi-lo)*i/4, yy=y(value);
  ctx.strokeStyle=i===0?'#68829b':'#b5c9df28';ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke();
  if(!mini){ctx.fillStyle='#aac0d1';ctx.textAlign='right';ctx.fillText(num(value),left-6,yy+4);}
 }
 if(categorical){
  const bar=Math.max(1,Math.min(58,(right-left)*.7/rows.length));
  for(const [i,v] of points){ctx.fillStyle=i===selected?'#fff':accent;ctx.fillRect(x(i)-bar/2,Math.min(y(v),y(0)),bar,Math.max(1,Math.abs(y(0)-y(v))));}
 }else{
  ctx.strokeStyle=accent;ctx.lineWidth=mini?1.7:2.35;
  ctx.beginPath();let prev=-2;
  for(const [i,v] of points){if(i===prev+1)ctx.lineTo(x(i),y(v));else ctx.moveTo(x(i),y(v));prev=i;}
  ctx.stroke();
  if(points.length<=35){
   ctx.fillStyle=accent;
   for(const [i,v] of points){ctx.beginPath();ctx.arc(x(i),y(v),mini?1.7:2.4,0,Math.PI*2);ctx.fill();}
  }
 }
 if(mini)return;
 const formatTick=v=>String(finite(v)?num(v):v??'').slice(0,16);
 ctx.fillStyle='#aac0d1';ctx.textAlign='center';
 const ticks=Math.min(5,rows.length);
 for(let i=0;i<ticks;i++){const index=ticks===1?0:Math.round(i*(rows.length-1)/(ticks-1));const minX=left,maxX=right;ctx.fillText(formatTick(rows[index][0]),clamp(x(index),minX,maxX),bottom+17);}
 if(selected>=0&&finite(rows[selected]?.[column])){
  const xx=x(selected),yy=y(rows[selected][column]);
  ctx.strokeStyle='#eff9ff7c';ctx.beginPath();ctx.moveTo(xx,top);ctx.lineTo(xx,bottom);ctx.stroke();
  ctx.fillStyle='#fff4d3';ctx.beginPath();ctx.arc(xx,yy,4.5,0,Math.PI*2);ctx.fill();
 }
}

function startHome(){
 const cards=[...document.querySelectorAll('[data-card]')],catalog=new Map(all.map(m=>[m.id,m]));
 const query=new URLSearchParams(location.search);
 let filter=['finance','analytics','ai'].includes(query.get('category'))?query.get('category'):'all';
 const search=get('search'),savedOnly=get('saved-only');
 function refresh(){
  const wanted=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean),saved=getSaved();
  let count=0;
  for(const card of cards){
   const model=catalog.get(card.dataset.card),match=card.textContent.toLowerCase();
   card.hidden=(filter!=='all'&&filter!==model.category)||(savedOnly.checked&&!saved.has(model.id))||!wanted.every(word=>match.includes(word));
   card.classList.toggle('saved',saved.has(model.id));
   if(!card.hidden)count++;
  }
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
  document.querySelectorAll('[data-collection]').forEach(g=>g.hidden=!g.querySelector('.card:not([hidden])'));
  get('result-count').textContent=count+' of '+cards.length+' workspaces';
  get('empty').hidden=count>0;
 }
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;refresh();});
 search.oninput=refresh;savedOnly.onchange=refresh;
 addEventListener('pageshow',refresh);refresh();
 get('choose-tool').onclick=()=>{
  const list=cards.filter(c=>!c.hidden);
  (list.length?list:cards)[Math.floor(Math.random()*(list.length||cards.length))]?.click();
 };
 const byCanvas=new Map(cards.map(c=>[c.querySelector('canvas'),catalog.get(c.dataset.card)]));
 const sizes=new ResizeObserver(entries=>entries.forEach(({target})=>{
  const model=byCanvas.get(target),data=model.run(defaults(model));
  if(data.chart&&data.rows.some(row=>finite(row[1])))renderChart(target,data,1,palette[model.category],{mini:true});
  else{
   const tags=data.metrics.map(m=>m.value).filter(finite);
   const rows=tags.map((v,i)=>['Check '+i,v]);
   renderChart(target,{rows},1,palette[model.category],{mini:true});
  }
 }));
 const nearby=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting)sizes.observe(target);else sizes.unobserve(target);
 }),{rootMargin:'150px'});
 for(const canvas of byCanvas.keys())nearby.observe(canvas);
 const demo=catalog.get('capital-budget'),rate=get('demo-rate');
 function updateDemo(){
  const input=defaults(demo);input[2]=Number(rate.value);
  const data=demo.run(input);
  get('demo-rate-label').textContent=rate.value+'%';get('demo-value').textContent=usd(data.metrics[0].value);
  renderChart(get('demo-chart'),data,2,palette.finance);
 }
 rate.oninput=updateDemo;new ResizeObserver(updateDemo).observe(get('demo-chart'));updateDemo();
}

function startTool(model){
 const controls=model.inputs.map((field,i)=>({field,input:get('input-'+i),range:get('range-'+i)}));
 const numeric=controls.flatMap(({field},i)=>field.type==='text'?[]:[i]);
 const query=new URLSearchParams(location.search);
 const coerce=(value,field)=>clamp(Number((field.min+Math.round((value-field.min)/field.step)*field.step).toFixed(8)),field.min,field.max);
 let inputs=defaults(model),data,baseline=null,selected=0,raf=0;
 const canvas=get('chart'),selector=get('series'),slider=get('chart-point'),sensitivity=get('sensitivity-input');
 const status=get('tool-status');
 const saved=getSaved();
 function syncSave(){
  get('save').textContent=saved.has(id)?'Remove saved tool':'Save tool';
  get('save').setAttribute('aria-pressed',String(saved.has(id)));
 }
 get('save').onclick=()=>{if(saved.has(id))saved.delete(id);else saved.add(id);syncSave();status.textContent=save(saved)?'Saved list updated.':'Browser storage is unavailable.';};
 syncSave();
 function apply(values){
  inputs=values;
  controls.forEach(({field,input,range},i)=>{input.value=inputs[i];if(range)range.value=inputs[i];});
  render();
 }
 const renderRows=(target,rows)=>target.replaceChildren(...rows.map(row=>{
  const tr=document.createElement('tr');
  tr.append(...row.map(v=>text('td',format(v))));
  return tr;
 }));
 function updatePin(){
  get('baseline').hidden=!baseline;
  if(!baseline)return;
  renderRows(get('baseline-data'),data.metrics.map(m=>{
   const old=baseline.find(x=>x.label===m.label);
   return [m.label,format(old?.value,m.unit),format(m.value,m.unit),finite(old?.value)&&finite(m.value)?format(m.value-old.value,m.unit):'—'];
  }));
 }
 function updateSensitivity(){
  if(!sensitivity)return;
  const i=Number(sensitivity.value),f=model.inputs[i],primary=data.metrics.find(m=>finite(m.value))??data.metrics[0];
  const span=f.max-f.min;
  const points=[f.min,f.min+span*.25,inputs[i],f.min+span*.75,f.max].map(x=>coerce(x,f));
  renderRows(get('sensitivity-data'),[...new Set(points)].sort((a,b)=>a-b).map(x=>{
   const settings=[...inputs];settings[i]=x;
   const m=model.run(settings).metrics.find(m=>m.label===primary.label);
   const a=m?.value,b=primary.value;
   return [format(x,f.unit),format(a,primary.unit),finite(a)&&finite(b)?format(a-b,primary.unit):'—'];
  }));
 }
 function draw(){
  if(get('chart-block').hidden||!data)return;
  const col=Number(selector.value),row=data.rows[selected];
  get('point-value').textContent=row?format(row[0])+' · '+data.heads[col]+' '+format(row[col]):'';
  renderChart(canvas,data,col,palette[model.category],{selected});
 }
 function render(){
  data=model.run(inputs);
  get('metrics').replaceChildren(...data.metrics.map(m=>{
   const el=document.createElement('div');el.append(text('span',m.label),text('strong',format(m.value,m.unit)));return el;
  }));
  const head=document.createElement('tr');head.append(...data.heads.map(h=>{const el=text('th',h);el.scope='col';return el;}));get('table-head').replaceChildren(head);
  renderRows(get('table-body'),data.rows);
  get('row-count').textContent=data.rows.length+(data.rows.length===1?' row':' rows');
  get('result-note').textContent=data.caption;
  const columns=data.heads.flatMap((h,i)=>i&&data.rows.some(r=>finite(r[i]))?[[h,i]]:[]);
  get('chart-block').hidden=!data.chart||!columns.length;
  const previous=Number(selector.value);
  selector.replaceChildren(...columns.map(([name,i])=>new Option(name,i)));
  if(columns.some(([,i])=>i===previous))selector.value=previous;
  selected=Math.min(selected,Math.max(0,data.rows.length-1));
  slider.max=Math.max(0,data.rows.length-1);slider.value=selected;
  draw();updatePin();updateSensitivity();
 }
 function queue(){cancelAnimationFrame(raf);raf=requestAnimationFrame(render);}
 controls.forEach(({field,input,range},i)=>{
  if(!range){input.oninput=()=>{inputs[i]=input.value;queue();};return;}
  range.oninput=()=>{input.value=range.value;inputs[i]=Number(range.value);queue();};
  input.oninput=()=>{
   if(!finite(input.valueAsNumber)||input.valueAsNumber<field.min||input.valueAsNumber>field.max||input.validity.stepMismatch){
    get('input-notice').textContent=field.label+' must be between '+field.min+' and '+field.max+' in steps of '+field.step+'.';return;
   }
   get('input-notice').textContent='';
   inputs[i]=input.valueAsNumber;range.value=input.value;queue();
  };
  input.onchange=()=>{
   const value=finite(input.valueAsNumber)?coerce(input.valueAsNumber,field):inputs[i];
   input.value=value;range.value=value;inputs[i]=value;get('input-notice').textContent='';queue();
  };
 });
 for(const i of numeric){
  sensitivity?.append(new Option(model.inputs[i].label,i));
  const raw=query.get('p'+i);
  if(raw!==null&&raw.trim()&&finite(Number(raw)))inputs[i]=coerce(Number(raw),model.inputs[i]);
 }
 if(sensitivity)sensitivity.onchange=updateSensitivity;
 get('reset').onclick=()=>{get('input-notice').textContent='';status.textContent='Sample inputs restored.';apply(defaults(model));};
 get('pin').onclick=()=>{baseline=data.metrics.map(metric=>({...metric}));updatePin();status.textContent='Current results pinned for comparison.';};
 get('clear-pin').onclick=()=>{baseline=null;updatePin();};
 get('share').disabled=!numeric.length;
 if(!numeric.length)get('share').title='This workspace uses pasted text. It stays out of settings links.';
 get('share').onclick=async()=>{
  const url=new URL(location.href);url.search='';
  numeric.forEach(i=>url.searchParams.set('p'+i,inputs[i]));
  const field=get('share-field'),note=numeric.length<controls.length?' Pasted text stays local.':'';
  try{await navigator.clipboard.writeText(url.href);status.textContent='Settings link copied.'+note;}
  catch{field.hidden=false;field.value=url.href;field.focus();field.select();status.textContent='Copy the selected link.'+note;}
 };
 get('download').onclick=()=>{
  const csv=v=>{const s=v==null?'':String(v);const safe=typeof v==='string'&&/^[\u0000-\u0020]*[=+@-]/.test(s)?"'"+s:s;return '"'+safe.replaceAll('"','""')+'"';};
  const rows=[data.heads,...data.rows];
  const href=URL.createObjectURL(new Blob([rows.map(r=>r.map(csv).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=href;a.download=id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(href),1500);
  status.textContent='CSV prepared with '+data.rows.length+' output rows.';
 };
 selector.onchange=draw;slider.oninput=()=>{selected=Number(slider.value);draw();};
 new ResizeObserver(draw).observe(canvas);
 apply(inputs);
}
if(id)startTool(all.find(m=>m.id===id));else startHome();
