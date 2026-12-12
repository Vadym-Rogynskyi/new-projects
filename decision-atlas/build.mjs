import {mkdirSync,writeFileSync} from 'node:fs';
import {all,groups,num,usd} from './models.mjs';
const e=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const shell=(title,description,folder,body,content)=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(description)}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}">
<link rel="stylesheet" href="${folder}atlas.css"></head><body ${body}>
<header class="mast"><a class="wordmark" href="${folder||'./'}"><span aria-hidden="true">◈</span> Decision Atlas</a><nav aria-label="Main"><a href="${folder||'./'}#directory">Tool directory</a><a href="${folder||'./'}#how">How to use</a></nav></header>
<main>${content}</main>
<footer><div>Decision Atlas <span>by Vadym Rogynskyi</span></div><p>Interactive models and evaluation tools for learning and scenario analysis.</p></footer>
<script type="module" src="${folder}atlas.mjs"></script></body></html>`;
const show=sample=>sample.unit==='$'?usd(sample.value):num(sample.value)+(sample.unit==='%'?'%':sample.unit?' '+sample.unit:'');
const directory=groups.map(group=>`<section class="collection" data-collection="${group.id}">
<div class="collection-title"><div><h2>${group.title}</h2><p>${e(group.description)}</p></div><span>${group.items.length} tools</span></div>
<div class="grid">${group.items.map(model=>{
 const sample=model.run(model.inputs.map(i=>i.value)).metrics[0];
 return `<a class="card" href="${model.id}/" data-card="${model.id}" data-topic="${e(model.topic)}"><div class="card-head"><span>${e(model.topic)}</span><span aria-hidden="true">↗</span></div><h3>${e(model.title)}</h3><p>${e(model.summary)}</p><div class="mini"><canvas aria-hidden="true"></canvas><div><strong>${e(show(sample))}</strong><small>${e(sample.label)}</small></div></div></a>`;
}).join('')}</div></section>`).join('');

writeFileSync('index.html',shell('Decision Atlas | 50 interactive workspaces','Explore 50 interactive finance, analytics, and AI tools. Build scenarios, audit assumptions, and export results.','','class="home"',`
<section class="hero"><div class="hero-content"><h1>Decision<br>Atlas<span>.</span></h1><p>Fifty interactive workspaces for working through a financial question, exploring data, or evaluating an AI workflow.</p><div class="actions"><a class="button primary" href="#directory">Explore the tools</a><button class="button" id="choose-tool">Pick a tool for me</button></div></div>
<div class="hero-demo" aria-label="Live cash-flow example">
<div class="demo-head"><div><span>Capital budget</span><h2>What changes when the hurdle rate moves?</h2></div><strong id="demo-value"></strong></div>
<canvas id="demo-chart" aria-hidden="true"></canvas><label for="demo-rate">Hurdle rate <output id="demo-rate-label">10%</output><input id="demo-rate" type="range" min="0" max="35" step=".5" value="10"></label><a href="capital-budget/">Open Capital Budget NPV ↗</a>
</div></section>
<section id="directory"><div class="directory-header"><h2>Tool directory</h2><output id="result-count" aria-live="polite">${all.length} workspaces</output></div>
<div class="filters"><label>Search tools<input id="search" type="search" placeholder="Try “cash flow” or “retrieval”"></label><div class="segments" aria-label="Filter by discipline"><button aria-pressed="true" data-filter="all">All</button>${groups.map(g=>`<button aria-pressed="false" data-filter="${g.id}">${g.title}</button>`).join('')}</div><label class="check"><input id="saved-only" type="checkbox"> Saved only</label></div>
<p id="empty" hidden>No matching tools. Try removing a filter or changing the search.</p>${directory}</section>
<section id="how" class="how"><h2>Run a scenario</h2><div><p><strong>Start with a sample.</strong> Each workspace opens with editable inputs and a worked example.</p><p><strong>Test what changes.</strong> Pin a baseline, sweep an input, or paste your own data in supported tools.</p><p><strong>Take the result with you.</strong> Download a CSV and copy a settings link. Saved tools stay in this browser.</p></div></section>`));

for(const model of all){
 const group=groups.find(g=>g.id===model.category),numeric=model.inputs.some(i=>i.type!=='text');
 const input=model.inputs.map((field,i)=>{
  if(field.type==='text')return `<label class="field text-field" for="input-${i}"><span>${e(field.label)}</span><textarea id="input-${i}" rows="4" maxlength="16000">${e(field.value)}</textarea></label>`;
  return `<div class="field"><label for="input-${i}">${e(field.label)}</label><div class="number-wrap"><input id="input-${i}" type="number" min="${field.min}" max="${field.max}" step="${field.step}" value="${field.value}" inputmode="decimal"><span>${e(field.unit)}</span></div><input aria-label="${e(field.label)} slider" id="range-${i}" type="range" min="${field.min}" max="${field.max}" step="${field.step}" value="${field.value}"></div>`;
 }).join('');
 const related=group.items.filter(m=>m.id!==model.id).sort((a,b)=>Number(b.topic===model.topic)-Number(a.topic===model.topic)).slice(0,4);
 const content=`<section class="tool-intro"><nav aria-label="Breadcrumb"><a href="../#directory">Directory</a><span> / </span><a href="../?category=${group.id}#directory">${group.title}</a></nav><div><div><h1>${e(model.title)}</h1><p>${e(model.summary)}</p></div><button class="button" id="save" aria-pressed="false">Save tool</button></div></section>
<div class="workspace"><aside class="inputs"><div class="section-line"><h2>Inputs</h2><button id="reset" class="quiet">Reset sample</button></div>${input}
<p class="input-notice" id="input-notice" role="status"></p></aside>
<section class="results"><div class="section-line"><h2>Results</h2><span class="live"><span></span> Recalculates as you edit</span></div>
<div id="metrics" class="metrics"></div><div class="chart-block" id="chart-block"><div class="section-line"><h3>Explore the output</h3><label>Series <select id="series"></select></label></div>
<canvas id="chart" aria-hidden="true"></canvas><label class="scrub" for="chart-point">Inspect a row <output id="point-value"></output><input id="chart-point" type="range" min="0" max="1" value="0"></label></div>
<p id="result-note" class="result-note"></p><div class="actions exports"><button class="button" id="pin">Pin baseline</button><button class="button" id="download">Download CSV</button><button class="button" id="share">Copy settings link</button></div><input hidden readonly aria-label="Settings link" id="share-field">
<p id="tool-status" role="status"></p><section id="baseline" hidden><div class="section-line"><h3>Baseline comparison</h3><button class="quiet" id="clear-pin">Clear baseline</button></div><div class="table-scroll"><table><thead><tr><th scope="col">Output</th><th scope="col">Pinned</th><th scope="col">Current</th><th scope="col">Change</th></tr></thead><tbody id="baseline-data"></tbody></table></div></section></section></div>
<section class="detail-grid"><div class="detail"><h2>Calculation and assumptions</h2><div class="formula">${e(model.method)}</div><p>${e(model.assumption)}</p><p><strong>Try this</strong> ${e(model.question)}</p></div>
${numeric?`<div class="detail sensitivity"><h2>Input sensitivity</h2><p>Change one input across its range while holding the rest fixed. The table tracks the primary numeric result.</p><label>Input to sweep <select id="sensitivity-input"></select></label><div class="table-scroll"><table><thead><tr><th scope="col">Setting</th><th scope="col">Primary result</th><th scope="col">Change</th></tr></thead><tbody id="sensitivity-data"></tbody></table></div></div>`:''}</section>
<section class="data"><div class="section-line"><h2>Output data</h2><span id="row-count"></span></div><div class="table-scroll output-scroll"><table><thead id="table-head"></thead><tbody id="table-body"></tbody></table></div></section>
<section class="related"><h2>Related workspaces</h2><nav aria-label="Related workspaces">${related.map(m=>`<a href="../${m.id}/">${e(m.title)} <span aria-hidden="true">↗</span></a>`).join('')}</nav></section>`;
 mkdirSync(model.id,{recursive:true});
 writeFileSync(model.id+'/index.html',shell(model.title+' | Decision Atlas',model.summary,'../',`class="tool-page" data-category="${group.id}" data-tool="${model.id}"`,content));
}
