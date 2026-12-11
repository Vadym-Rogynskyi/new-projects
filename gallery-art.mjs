import {scenarioArtwork} from './scenarios.mjs?v=gallery';
import {collections} from './labs.mjs?v=300';
import {draw} from './lab-view.mjs?v=gallery';

const palette=['#ffd071','#a9ecab','#82ddb8','#8edeff','#9cb8ff','#bbacff','#f4a7e6','#ffa291','#ffbb87','#f0de9a'];
const clamp=x=>Math.max(0,Math.min(1,x));
const clean=n=>new Intl.NumberFormat('en',{maximumSignificantDigits:4}).format(n);

export function paintPreview(canvas,lab,value){
  const art=scenarioArtwork.get(lab[0]), result=lab[11](value);
  if(!art){draw(canvas,result,lab[2],false);return;}
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  }
  const ctx=canvas.getContext('2d'), accent=palette[art.i], k=art.constant;
  const size=Math.min(w/240,h/130);
  ctx.setTransform(d,0,0,d,0,0);
  const bg=ctx.createLinearGradient(0,h,w,0);
  bg.addColorStop(0,'#101b2b');bg.addColorStop(1,collections[lab[2]][1]+'38');
  ctx.clearRect(0,0,w,h);ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  ctx.translate((w-240*size)/2,(h-130*size)/2);ctx.scale(size,size);
  const muted='#8a9db9', faint=accent+'43';
  const line=(pts,tone=accent,width=2)=>{
    ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle=tone;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
  };
  const rect=(x,y,w,h,tone=accent)=>{ctx.fillStyle=tone;ctx.fillRect(x,y,w,h);};
  const ring=(x,y,r,tone=accent,fill=false)=>{
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(fill){ctx.fillStyle=tone;ctx.fill();}else{ctx.strokeStyle=tone;ctx.lineWidth=2;ctx.stroke();}
  };
  const label=(s,x,y,tone=muted)=>{ctx.fillStyle=tone;ctx.font='600 10px system-ui';ctx.fillText(s,x,y);};
  const count=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const norm=clamp((value-lab[5])/(lab[6]-lab[5]));
  for(let x=19;x<240;x+=16)for(let y=11;y<112;y+=16)ring(x,y,.7,'#a9bbcd42',true);

  switch(art.family){
    case 'battery-duration': {
      const modules=art.i+2, step=136/modules;
      line([[44,36],[194,36],[194,85],[44,85],[44,36]]);
      rect(194,51,8,19,faint);
      count(modules,i=>rect(51+i*step,44,step-3,33,i/modules>norm?accent:faint));
      label(k+' Wh capacity',44,101);break;
    }
    case 'power-loss': {
      line([[27,70],[45,70],...count(18,i=>[45+8*i,70+(i%2?-16:16)]),[213,70]],accent,3);
      count(art.i+3,i=>ring(54+i*12,32-norm*9,(i%3)+1,accent,true));
      label(k+' Ω resistance',45,104);break;
    }
    case 'room-echo': {
      const wall=97+art.i*11;
      rect(wall,20,8,78,accent);
      ring(37,61,9,accent,true);
      line([[52,60],[wall-2,45],[52,72]],accent,2);
      count(4,i=>line([[wall+8,30+i*19],[wall+31,25+i*19]],faint));
      label(k+' m to wall',34,104);break;
    }
    case 'plucked-scale':
      line([[31,65],[208,65]],muted,1);
      line(count(121,i=>[31+i*177/120,65-26*Math.sin(i*value*Math.PI/120)]),accent,3);
      ring(31,65,4,accent,true);ring(208,65,4,accent,true);
      label(k+' Hz fundamental',31,104);break;
    case 'braking-distance': {
      const x=40+norm*87;
      line([[22,86],[216,86]],muted,2);
      line([[x,72],[x+12,54],[x+49,54],[x+64,71],[x+64,78],[x,78],[x,72]],accent,3);
      ring(x+14,79,6,accent,true);ring(x+50,79,6,accent,true);
      label(k+' m/s² deceleration',24,105);break;
    }
    case 'belt-throughput': {
      line([[23,66],[213,66],[213,82],[23,82],[23,66]],accent,2);
      count(Math.max(3,10-art.i),i=>{const gap=168/Math.max(3,10-art.i),x=28+i*gap;rect(x,52-i%2*5,gap*.63,14+i%2*5,accent);});
      label(k+' m item spacing',25,103);break;
    }
    case 'parallel-resilience':
      count(k,i=>{
        const angle=i*2*Math.PI/k,x=120+74*Math.cos(angle),y=60+37*Math.sin(angle);
        line([[120,60],[x,y]],faint,1);ring(x,y,5,accent,i/k<value);
      });
      ring(120,60,10,accent,true);label(k+' independent units',26,111);break;
    case 'inspection-coverage':
      count(24,i=>{
        const x=38+i%8*22,y=24+Math.floor(i/8)*23;
        rect(x,y,15,15,i<k?accent:faint);
        if(i<k&&i/k<value/100)line([[x+2,y+8],[x+6,y+12],[x+13,y+3]],'#172435',2);
      });
      label(k+' defective items',38,106);break;
    case 'stock-coverage':
    case 'order-lot': {
      const columns=art.family==='stock-coverage'?7:5, items=6+art.i;
      count(items,i=>{
        const x=34+i%columns*(172/columns),y=82-Math.floor(i/columns)*19;
        rect(x,y,172/columns-4,15,i/items<norm?faint:accent);
      });
      label(k+(art.family==='stock-coverage'?' units in stock':' units to dispatch'),34,107);break;
    }
    case 'retention-cohort':
    case 'conversion-run': {
      const funnel=art.family==='conversion-run';
      const widths=funnel?[166,Math.max(5,166*value/100)]:count(8,i=>166*(value/100)**i);
      widths.forEach((width,i)=>{
        const y=funnel?36+i*38:20+i*10;
        rect(120-width/2,y,width,funnel?16:6,i===0?accent:accent+'a0');
      });
      label(k+(funnel?' visits':' starting users'),36,111);break;
    }
    case 'cutout-area': {
      const width=k*43;
      rect(120-width/2,25,width,70,accent);
      ring(120,60,value*17.5,'#172536',true);
      label(k+' unit panel width',36,110);break;
    }
    case 'sector-window': {
      const r=15+k*17,end=value*Math.PI/180;
      ring(120,59,r,faint);
      ctx.beginPath();ctx.moveTo(120,59);ctx.arc(120,59,r,0,end);ctx.closePath();
      ctx.fillStyle=accent;ctx.fill();
      label(k+' unit radius',40,109);break;
    }
    case 'temperature-profile':
      line([[25,92],[53,74],[78,80],[136,29],[164,54],[181,43],[216,92]],accent,3);
      line([[33,89-norm*55],[206,89-norm*55]],faint,2);
      label(k+' °C at ground level',28,110);break;
    case 'wind-power-density':
      count(5,i=>line([[28,26+i*13],[88+i*12,26+i*13],[174,21+i*14],[188+norm*20,21+i*14]],i%2?faint:accent,2));
      label(k+' kg/m³ air density',28,105);break;
    case 'flow-savings':
      count(7,i=>{
        const x=39+i*25,y=50+(i%2)*15;
        ctx.beginPath();ctx.moveTo(x,y-15);ctx.quadraticCurveTo(x-16,y+10,x,y+11);ctx.quadraticCurveTo(x+16,y+10,x,y-15);
        ctx.fillStyle=i/7<norm?accent:faint;ctx.fill();
      });
      label(k+' min flow duration',37,106);break;
    case 'idle-energy':
      rect(53,32,134,51,faint);
      line([[53,84],[53,32],[187,32],[187,84],[53,84],[41,93],[199,93],[187,84]],accent,2);
      ring(120,57,7+norm*6,accent);
      label(k+' W standby draw',42,109);break;
    case 'video-storage':
      count(7,i=>{
        const x=24+i*29;rect(x,33,26,49,faint);
        rect(x+3,37,5,3,accent);rect(x+3,75,5,3,accent);
        rect(x+4,46,18,23,i/7<norm?accent:faint);
      });
      label(k+' min footage',25,105);break;
    case 'wave-mask': {
      ctx.save();ctx.beginPath();ctx.rect(37,20,166,75);ctx.clip();
      ctx.translate(120,56);ctx.rotate(k*Math.PI/180);
      count(25,i=>rect((i-12)*10, -127, 3+norm*5,254, i%2?accent:faint));ctx.restore();
      label(k+'° pattern axis',37,111);break;
    }
  }
  const resultLabel=clean(result.value);
  ctx.font='700 11px system-ui';
  const width=ctx.measureText(resultLabel).width+14;
  rect(232-width,111,width,15,'#111d2e');label(resultLabel,239-width,122,accent);
}
