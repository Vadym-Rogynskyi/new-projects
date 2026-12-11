import {renderSpatial,attachSpatialControls} from './spatial-view.mjs';
import {collections,labs} from './labs.mjs?v=500';

const labById=new Map(labs.map(lab=>[lab[0],lab]));
const colors=['#97eef2','#e9a1b9','#e4d99a'];
export function draw(canvas,model,category,thumb=false){
  const ctx=canvas.getContext('2d');
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio,2);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
  }
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.font='11px system-ui';
  const accent=collections[category][1];
  const pad=thumb?8:38;
  const area={x:pad,y:pad,w:w-2*pad,h:h-2*pad};
  function stroke(points,color,width=2){
    ctx.beginPath();
    points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  function label(value,x,y,align='center'){
    if(thumb)return;
    ctx.fillStyle='#eef1f7';
    ctx.textAlign=align;
    ctx.fillText(value,x,y);
  }
  function dot(x,y,r,color){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  }
  if(model.spatial){
    renderSpatial(canvas,model.spatial,model.input,accent,thumb);
  }else if(model.field){
    const width=Math.min(area.w,area.h), x0=(w-width)/2,y0=(h-width)/2;
    const n=thumb?24:60,tile=width/n;
    const shade=v=>model.signed
      ? v<0?'hsl(213 80% '+(18+Math.min(1,-2*v)*61)+'%)':'hsl(19 88% '+(18+Math.min(1,2*v)*61)+'%)'
      : 'hsl('+(246-220*v)+' 80% '+(18+60*v)+'%)';
    for(let row=0;row<n;row++){
      for(let col=0;col<n;col++){
        ctx.fillStyle=shade(model.field(4*(col+.5)/n-2,2-4*(row+.5)/n));
        ctx.fillRect(x0+col*tile,y0+row*tile,tile+.5,tile+.5);
      }
    }
    if(!thumb){
      for(let i=0;i<96;i++){
        ctx.fillStyle=shade(model.signed?i/95-.5:i/95);
        ctx.fillRect(x0+i*width/96,y0+width+8,width/96+1,6);
      }
      label(model.signed?'−0.5':'0',x0,y0+width+28,'left');
      label(model.signed?'+0.5':'1',x0+width,y0+width+28,'right');
    }
  }else if(model.edges){
    const positions=[[.1,.5],[.5,.12],[.5,.88],[.9,.5]].map(([x,y])=>[area.x+x*area.w,area.y+y*area.h]);
    model.edges.forEach(([from,to,weight],i)=>{
      const a=positions[from],b=positions[to], active=model.highlight.includes(i);
      stroke([a,b],active?accent:'#6b8197',active?6:2);
      if(!thumb){
        const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
        dot(x,y,16,'#14283a');
        label(Number(weight.toFixed(2)),x,y+4);
      }
    });
    positions.forEach(([x,y],i)=>{
      dot(x,y,thumb?5:15,i===0||i===3?accent:'#63879c');
      if(!thumb){
        ctx.fillStyle='#091823';ctx.textAlign='center';ctx.fillText(['A','B','C','D'][i],x,y+4);
      }
    });
  }else if(model.swatches){
    const count=model.swatches.length, width=area.w/count;
    model.swatches.forEach(([hue,s,l],i)=>{
      const x=area.x+i*width, top=area.y+(i%2)*area.h*.08;
      ctx.fillStyle='hsl('+hue+' '+s+'% '+l+'%)';
      ctx.fillRect(x,top,width-2,area.h*.83);
      label(Math.round(hue)+'° / '+Math.round(s)+'% / '+Math.round(l)+'%',x+width/2,area.y+area.h+2);
    });
  }else if(model.bars){
    const max= Math.max(...model.bars)*1.09 || 1, slot=area.w/model.bars.length;
    model.bars.forEach((value,i)=>{
      const bh=area.h*value/max, x=area.x+i*slot+slot*.13, y=area.y+area.h-bh;
      const g=ctx.createLinearGradient(x,y,x,area.y+area.h);
      g.addColorStop(0,accent);g.addColorStop(1,'#334860');
      ctx.fillStyle=g;
      ctx.fillRect(x,y,slot*.74,bh);
      if(i%Math.max(1,Math.ceil(36/slot))===0)label(model.labels[i],x+slot*.37,area.y+area.h+17);
    });
    stroke([[area.x,area.y+area.h],[area.x+area.w,area.y+area.h]],'#6d8196',1);
    label(Number(max.toPrecision(3)),area.x,area.y-9,'left');
    label('0',area.x-8,area.y+area.h+4,'right');
  }else{
    const points=[...model.series.flat(),...(model.dots??[])];
    const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
    let xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(0,...ys),ymax=Math.max(0,...ys);
    if(xmax===xmin)xmax=xmin+1;
    if(ymax===ymin)ymax=ymin+1;
    if(['geometry','sky','design'].includes(category) && model.series.length !== 0 && (model.series[0][0][0]<0 || category==='geometry')){
      const unit=Math.min(area.w/(xmax-xmin),area.h/(ymax-ymin));
      const xExtra=(area.w/unit-xmax+xmin)/2,yExtra=(area.h/unit-ymax+ymin)/2;
      xmin-=xExtra;xmax+=xExtra;ymin-=yExtra;ymax+=yExtra;
    }
    const map=([x,y])=>[area.x+area.w*(x-xmin)/(xmax-xmin),area.y+area.h*(ymax-y)/(ymax-ymin)];
    for(let i=0;i<=4;i++){
      const x=area.x+i*area.w/4,y=area.y+i*area.h/4;
      stroke([[x,area.y],[x,area.y+area.h]],'#98a9bc2b',1);
      stroke([[area.x,y],[area.x+area.w,y]],'#98a9bc2b',1);
    }
    if(model.steps){
      const width=area.w/model.steps.length;
      model.steps.forEach(point=>{
        const [x,y]=map(point);ctx.fillStyle=accent+'66';ctx.fillRect(x,y,width-1,area.y+area.h-y);
      });
    }
    model.series.forEach((series,i)=>stroke(series.map(map),i===0?accent:colors[i%colors.length],i===0?2.6:1.4));
    for(const point of model.dots??[]){const [x,y]=map(point);dot(x,y,thumb?2:4,'#ffe9ae');}
    label(Number(ymax.toPrecision(3)),area.x,area.y-10,'left');
    label(Number(ymin.toPrecision(3)),area.x-8,area.y+area.h+4,'right');
    label(Number(xmin.toPrecision(3)),area.x,area.y+area.h+20);
    label(Number(xmax.toPrecision(3)),area.x+area.w,area.y+area.h+20);
  }
}

const get=id=>document.getElementById(id);
const show=value=>new Intl.NumberFormat('en',{maximumSignificantDigits:5}).format(value);
const lab=labById.get(document.body.dataset.lab);
if(lab){
  const [id,title,category,description,setting,min,max,step,initial,metric,notes,solve]=lab;
  const input=get('variable'), canvas=get('visual'), run=get('sweep');
  const settingValue=get('variable-value'), readout=get('lab-result');
  const raw=new URLSearchParams(location.search).get('value');
  const requested=raw===null?initial:Number(raw);
  let value=Number.isFinite(requested)?Math.min(max,Math.max(min,requested)):initial;
  let active=false,frame=0,start=0,direction=1;
  const update=next=>{
    input.value=next;
    value=Number(input.value);
    const model=solve(value);
    settingValue.textContent=show(value);
    readout.textContent=show(model.value);
    canvas.setAttribute('aria-label',title+'. '+metric+': '+show(model.value)+'.');
    draw(canvas,model,category);
  };
  const stop=()=>{
    active=false;
    cancelAnimationFrame(frame);
    run.textContent='Run sweep';
  };
  input.oninput=()=>{stop();update(Number(input.value));};
  get('reset-lab').onclick=()=>{stop();update(initial);};
  document.querySelectorAll('[data-value]').forEach(button=>button.onclick=()=>{
    stop();update(Number(button.dataset.value));
  });
  run.onclick=()=>{
    if(active){stop();return;}
    active=true;run.textContent='Pause sweep';
    const from=value;
    direction=from>=max?-1:1;
    start=performance.now();
    function sweep(now){
      if(!active)return;
      const next=Math.min(max,Math.max(min,from+direction*(now-start)/6500*(max-min)));
      update(next);
      if(next===min&&direction<0||next===max&&direction>0){stop();return;}
      frame=requestAnimationFrame(sweep);
    }
    frame=requestAnimationFrame(sweep);
  };
  get('share-setting').onclick=async()=>{
    const url=new URL(location.href);
    url.searchParams.set('value',value);
    const field=get('share-url');
    field.value=url.href;
    field.hidden=false;
    try{
      await navigator.clipboard.writeText(url.href);
      get('lab-status').textContent='Link copied.';
    }catch{
      field.focus();field.select();
      get('lab-status').textContent='Copy the selected link.';
    }
  };
  new ResizeObserver(()=>update(value)).observe(canvas);
  if(get('spatial-time'))attachSpatialControls(canvas,()=>update(value));
  else update(value);
}else{
  const previews=document.querySelectorAll('canvas[data-lab-preview]');
  const visited=new WeakSet();
  const sizeObserver=new ResizeObserver(entries=>entries.forEach(({target})=>{
    const lab=labById.get(target.dataset.labPreview);
    draw(target,lab[11](lab[8]),lab[2],true);
  }));
  const viewportObserver=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting||visited.has(target))continue;
      visited.add(target);
      sizeObserver.observe(target);
      viewportObserver.unobserve(target);
    }
  },{rootMargin:'350px'});
  previews.forEach(canvas=>viewportObserver.observe(canvas));
  const filter=get('project-search');
  if(filter){
    const groups=[...document.querySelectorAll('[data-collection]')];
    const category=get('project-category');
    const saved=get('saved-only');
    const total=groups.reduce((count,group)=>count+group.querySelectorAll('.card').length,0);
    function apply(){
      const words=filter.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let count=0;
      for(const group of groups){
        let shown=0;
        for(const card of group.querySelectorAll('.card')){
          card.hidden=(saved.checked&&card.dataset.saved!=='true')||(category.value!=='all'&&group.dataset.collection!==category.value)
            ||!words.every(word=>card.textContent.toLowerCase().includes(word));
          const tile=card.closest('.gallery-tile');
          if(tile)tile.hidden=card.hidden;
          if(!card.hidden)shown++;
        }
        group.hidden=shown===0;
        count+=shown;
      }
      get('search-count').textContent=count+' of '+total+' projects';
      get('no-projects').hidden=count>0;
    }
    filter.oninput=apply;category.onchange=apply;saved.onchange=apply;
    addEventListener('pageshow',apply);apply();
  }
}
