import {galleryArtwork} from './gallery-collection.mjs';
import {scenarioArtwork} from './scenarios.mjs?v=gallery';
import {collections} from './labs.mjs?v=500';
import {draw} from './lab-view.mjs?v=500';

const palette=['#ffd071','#a9ecab','#82ddb8','#8edeff','#9cb8ff','#bbacff','#f4a7e6','#ffa291','#ffbb87','#f0de9a'];
const clamp=x=>Math.max(0,Math.min(1,x));
const clean=n=>new Intl.NumberFormat('en',{maximumSignificantDigits:4}).format(n);

export function paintPreview(canvas,lab,value){
  const art=galleryArtwork.get(lab[0])??scenarioArtwork.get(lab[0]), result=lab[11](value);
  if(!art){draw(canvas,result,lab[2],canvas.id!=='preview-model'&&!canvas.id.startsWith('compare-canvas-'));return;}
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
  const motif=art.i%4;
  if(motif===0){
    for(let x=19;x<240;x+=16)for(let y=11;y<112;y+=16)ring(x,y,.7,'#a9bbcd42',true);
  }else if(motif===1){
    [28,46,64,82].forEach(r=>ring(120,60,r,'#839db526'));
  }else if(motif===2){
    for(let i=-3;i<12;i++)line([[i*22,0],[i*22+87,130]],'#83a9c12b',1);
  }else{
    rect(17,17,206,88,'#09111f55');
    line([[20,101],[20,20],[44,20]],faint);
    line([[196,101],[220,101],[220,78]],faint);
  }

  switch(art.family){
    case 'focus-bench': {
      const lens=113,screen=142+norm*56,object=43-art.i*2;
      rect(lens-2,21,4,73,accent);
      rect(screen,29,5,65,muted);
      line([[20,62],[220,62]],faint,1);
      line([[object,40],[lens,40],[screen,82]],accent);
      line([[object,40],[lens,62],[screen,82]],'#f5c78c',1.25);
      line([[object,63],[object,40],[object-4,46]],accent,3);
      label(k+' cm object distance',23,109);break;
    }
    case 'aperture-area': {
      const size=66+art.i*2;
      rect(120-size/2,60-size/2,size,size,faint);
      ring(120,60,2+value*32/k,accent,true);
      [0,1,2,3].forEach(i=>ring(120+(i%2?1:-1)*(size/2-5),60+(i>1?1:-1)*(size/2-5),2,accent,true));
      label(k+' mm mask width',26,112);break;
    }
    case 'tension-strip': {
      const half=6+Math.sqrt(k)*2;
      rect(56,60-half,128,half*2,accent);
      rect(41,35,16,50,faint);rect(183,35,16,50,faint);
      line([[45,60],[22-norm*7,60],[29,54]],accent,2);
      line([[196,60],[218+norm*7,60],[211,54]],accent,2);
      label(k+' mm² section',28,111);break;
    }
    case 'elastic-extension':
      line([[38,60],[55,60],...count(20,i=>[55+i*(5+norm*2.3),60+(i%2?-18:18)]),[194+norm*8,60]],accent,3);
      rect(25,30,10,60,faint);
      label(k+' N/mm stiffness',29,107);break;
    case 'courtyard-plan': {
      const width=89+3*k,opening=10+value*4;
      rect(120-width/2,29,width,62,faint);
      rect(120-opening/2,43,opening,34,'#111d2e');
      line([[120-width/2,29],[120+width/2,29],[120+width/2,91],[120-width/2,91],[120-width/2,29]],accent);
      label(k+' m building width',34,109);break;
    }
    case 'row-capacity': {
      const rows=Math.min(16,result.value);
      count(rows,i=>count(5,j=>rect(32+i*(172/rows),34+j*11,172/rows*.65,7,accent)));
      label(k+' m usable depth',32,105);break;
    }
    case 'parallel-desks': {
      const step=177/k;
      count(k,i=>{const x=31+i*step;rect(x,43,step*.74,34,faint);rect(x,72-norm*23,step*.74,5,accent);ring(x+step*.35,33,3,accent,true);});
      label(k+' active desks',26,105);break;
    }
    case 'shift-overlap': {
      rect(31,37,k*11,14,accent);
      rect(31+value*11,63,66,14,'#93d6ef');
      rect(31+value*11,55,result.value*11,4,'#ffffff');
      label(k+' h first shift',30,104);break;
    }
    case 'mean-precision': {
      const spread=5+norm*75;
      count(15,i=>{const phase=(i*2.3999+art.i)*2;ring(120+Math.sin(phase)*spread,58+Math.cos(phase)*29,2.5,accent,true);});
      line([[120,23],[120,93]],faint);
      label('σ = '+k,30,106);break;
    }
    case 'offset-gauge': {
      const pointer=31+value*1.75;
      line([[31,73],[207,73]],accent,2);
      count(11,i=>line([[31+i*17.5,68],[31+i*17.5,78]],faint));
      line([[pointer,37],[pointer,65]],accent,3);
      line([[pointer-k*1.75,47],[pointer-k*1.75,65]],'#a1d9ff',2);
      label(k+' zero offset',30,106);break;
    }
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
