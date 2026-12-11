import {labs} from './labs.mjs?v=500';
import {exhibits,solve,turn} from './models.mjs';

const storageKey='new-projects-favorites';
function favorites(){
  try{return new Set(JSON.parse(localStorage.getItem(storageKey)??'[]'));}
  catch{return new Set();}
}
function persist(items){
  try{localStorage.setItem(storageKey,JSON.stringify([...items]));return true;}
  catch{return false;}
}
const get=id=>document.getElementById(id);
const id=document.body.dataset.lab??document.body.dataset.exhibit;
const favorite=favorites();
const favoriteButton=get('save-project');
if(favoriteButton){
  const lab=labs.find(row=>row[0]===id);
  const mechanism=exhibits.find(row=>row[0]===id);
  const current=()=>{
    if(lab){
      const value=Number(get('variable').value);
      return {value,result:lab[11](value).value};
    }
    const value=Number(get('parameter').value),angle=Number(get('phase').value);
    return {value,angle,result:solve(id,turn*angle/360,value).value};
  };
  const status=get('project-tool-status');
  const sync=()=>{
    favoriteButton.textContent=favorite.has(id)?'Remove from saved':'Save project';
    favoriteButton.setAttribute('aria-pressed',favorite.has(id));
  };
  favoriteButton.onclick=()=>{
    if(favorite.has(id))favorite.delete(id);else favorite.add(id);
    status.textContent=persist(favorite)?(favorite.has(id)?'Saved to this browser.':'Removed from this browser’s saved projects.'):'Browser storage is unavailable.';
    sync();
  };
  const format=value=>new Intl.NumberFormat('en',{maximumSignificantDigits:6}).format(value);
  let pinned;
  get('capture-baseline').onclick=()=>{
    pinned=current();
    get('baseline-value').textContent=format(pinned.result);
    get('baseline-diff').textContent='0';
    get('baseline-details').hidden=false;
  };
  const refresh=()=>{
    if(pinned)get('baseline-diff').textContent=format(current().result-pinned.result);
  };
  document.addEventListener('input',refresh);
  document.addEventListener('click',()=>requestAnimationFrame(refresh));
  new MutationObserver(refresh).observe(get(lab?'lab-result':'reading'),{childList:true,characterData:true,subtree:true});
  get('export-sweep').onclick=()=>{
    const now=current();
    let rows;
    if(lab){
      const [, , , , ,min,max,step]=lab;
      rows=['setting,result',...Array.from({length:Math.round((max-min)/step)+1},(_,i)=>{
        const x=Number((min+i*step).toFixed(10));
        return x+','+lab[11](x).value;
      })];
    }else{
      rows=['cycle_degrees,setting,result',...Array.from({length:361},(_,angle)=>
        angle+','+now.value+','+solve(id,angle*turn/360,now.value).value)];
    }
    const url=URL.createObjectURL(new Blob([rows.join('\n')+'\n'],{type:'text/csv'}));
    const link=document.createElement('a');
    link.href=url;link.download=id+'.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    status.textContent='CSV export prepared.';
  };
  sync();
}else{
  const cards=[...document.querySelectorAll('.card')];
  function markSaved(){
    const saved=favorites();
    for(const card of cards){
      const slug=card.getAttribute('href').replace(/\/$/,'');
      card.dataset.saved=String(saved.has(slug));
    }
  }
  markSaved();
  addEventListener('pageshow',markSaved);
  get('random-project').onclick=()=>{
    const visible=cards.filter(card=>!card.hidden&&!card.closest('[data-collection]').hidden);
    if(visible.length)location.assign(visible[Math.floor(Math.random()*visible.length)].href);
  };
}
