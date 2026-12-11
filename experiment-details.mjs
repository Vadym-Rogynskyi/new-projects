import {labs} from './labs.mjs?v=500';
import {exhibits,solve,turn} from './models.mjs';

const section=document.getElementById('experiment-details');
if(section){
  const id=document.body.dataset.lab??document.body.dataset.exhibit;
  const lab=labs.find(row=>row[0]===id);
  const mechanism=exhibits.find(row=>row[0]===id);
  const get=id=>document.getElementById(id);
  const interval=lab?[lab[5],lab[6],lab[7],lab[8]]:[0,360,1,180];
  const [min,max,step,standard]=interval;
  const format=new Intl.NumberFormat('en',{maximumSignificantDigits:6});
  const samples=[];
  const currentInput=lab?get('variable'):get('phase');
  const parameter=get('parameter');
  get('experiment-input-label').textContent=lab?lab[4]:'Cycle angle (degrees)';
  get('experiment-output-label').textContent=lab?lab[9]:mechanism[7]+' ('+mechanism[8]+')';
  const quantize=x=>Number((min+Math.round((x-min)/step)*step).toFixed(9));
  function compute(x){return lab?lab[11](x).value:solve(id,x*turn/360,Number(parameter.value)).value;}
  function update(){
    const current=Number(currentInput.value);
    const valueAt=compute(current);
    const compare=[min,quantize(min+(max-min)*.25),standard,quantize(min+(max-min)*.75),max];
    const rows=[];
    for(const x of [...new Set(compare)].sort((a,b)=>a-b)){
      rows.push([format.format(x),format.format(compute(x)),format.format(compute(x)-valueAt)]);
    }
    get('experiment-samples').replaceChildren(...rows.map(row=>{
      const tr=document.createElement('tr');
      for(const value of row){const td=document.createElement('td');td.textContent=value;tr.append(td);}
      return tr;
    }));
    get('experiment-current').textContent=format.format(current)+' → '+format.format(valueAt);
    const resolved=Math.min(120,Math.round((max-min)/step));
    samples.length=0;
    for(let i=0;i<=resolved;i++)samples.push(compute(quantize(min+(max-min)*i/resolved)));
    get('experiment-range').textContent=format.format(Math.min(...samples))+' to '+format.format(Math.max(...samples));
    get('experiment-count').textContent=String(Math.min(resolved+1,Math.round((max-min)/step)+1));
  }
  section.addEventListener('toggle',()=>{if(section.open)update();});
  get('experiment-refresh').onclick=update;
  function changed(){if(section.open)update();}
  currentInput.addEventListener('change',changed);
  parameter?.addEventListener('change',changed);
  get('reset-lab')?.addEventListener('click',changed);
  get('reset')?.addEventListener('click',changed);
  section.querySelector('p').insertAdjacentText('beforeend',lab?' The displayed range comes from sampled input settings.':' The displayed range is sampled over one turn at the current geometry.');
}
