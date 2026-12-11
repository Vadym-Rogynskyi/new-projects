import {mkdirSync,writeFileSync} from 'node:fs';
import {exhibits} from './models.mjs';
import {spatialById} from './spatial-models.mjs';
import {collections,labs,references} from './labs.mjs';

const structure=(title,desc,prefix,body,content,scripts=['app.mjs'])=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | New Projects</title><meta name="description" content="${desc}">
<meta property="og:title" content="${title} | New Projects"><meta property="og:description" content="${desc}">
<link rel="stylesheet" href="${prefix}style.css?v=500"></head>
<body ${body}><header><a class="brand" href="${prefix}index.html"><span aria-hidden="true">◈</span>New Projects</a><a href="${prefix}index.html#exhibits">All exhibits</a></header>
<main>${content}</main><footer>Designed by Vadym Rogynskyi · Interactive studies in science, design and business</footer>
${scripts.map(script=>`<script type="module" src="${prefix}${script}"></script>`).join('')}</body></html>`;

const experimentDetails=`<details id="experiment-details"><summary>Experiment data and checkpoints</summary>
<div class="experiment-body"><p>Compare the current setting with checkpoints along the model’s input range.</p>
<div class="experiment-stats"><span>Input → output <output id="experiment-current"></output></span><span>Sampled output range <output id="experiment-range"></output></span><span>Settings sampled <output id="experiment-count"></output></span><button class="secondary" id="experiment-refresh">Refresh from controls</button></div>
<table><thead><tr><th id="experiment-input-label" scope="col">Input</th><th id="experiment-output-label" scope="col">Output</th><th scope="col">Change vs current</th></tr></thead><tbody id="experiment-samples"></tbody></table></div></details>`;
const spatialControls=`<div class="spatial-controls"><div class="tool-actions"><button id="spatial-play">Play timeline</button><button class="secondary" id="spatial-reset">Reset scene</button></div>
<label class="control" for="spatial-time">Timeline <output id="spatial-clock">18%</output><input id="spatial-time" type="range" min="0" max="100" value="18"></label>
<label class="control" for="spatial-zoom">Zoom<input id="spatial-zoom" type="range" min=".65" max="1.8" step=".05" value="1"></label>
<div class="tool-actions"><button class="secondary" id="spatial-turn-left">Rotate left</button><button class="secondary" id="spatial-turn-right">Rotate right</button><button class="secondary" id="spatial-top">Top view</button></div></div>`;
const projectTools=`<section class="project-tools" aria-labelledby="project-tools-title">
<h2 id="project-tools-title">Save and compare</h2><div class="tool-actions">
<button class="secondary" id="save-project" aria-pressed="false">Save project</button>
<button class="secondary" id="capture-baseline">Pin current result</button>
<button class="secondary" id="export-sweep">Download sweep CSV</button>
</div><p id="baseline-details" hidden>Pinned output <output id="baseline-value"></output> · Change from pinned output <output id="baseline-diff"></output></p>
<p id="project-tool-status" role="status"></p></section>`;
const card=(id,title,desc,attr,color)=>`<div class="gallery-tile"><a class="card" style="--accent:${color}" href="${id}/"><canvas ${attr}="${id}" aria-hidden="true"></canvas><div><h3>${title}</h3><p>${desc}</p></div></a><button class="secondary quick-preview" type="button" data-preview="${id}" aria-label="Preview ${title}">Quick preview</button></div>`;
const section=(id,title,color,format,cards)=>`<section class="collection" data-collection="${id}" style="--accent:${color}">
<div class="collection-title"><h2>${title}</h2><span>${format}</span></div><div class="gallery">${cards}</div></section>`;
const allCollections={...collections,mechanics:['Mechanical motion','#f5b66b','3D mechanisms']};
const gallery=Object.entries(allCollections).map(([id,[title,color,format]])=>section(id,title,color,format,
 id==='mechanics'
   ? exhibits.map(([slug,name,desc,,,,,,,tone])=>card(slug,name,desc,'data-model',tone)).join('\n')
   : labs.filter(row=>row[2]===id).map(([slug,name,,desc])=>card(slug,name,desc,'data-art',color)).join('\n')
 )).join('\n');
const options=Object.entries(allCollections).map(([id,[title]])=>`<option value="${id}">${title}</option>`).join('');
const count=exhibits.length+labs.length;
const description=`Explore ${count} interactive projects across science, design and business.`;
writeFileSync('index.html',structure('Project Gallery',description,'','class="catalogue"',`<section class="home-hero"><div><h1>New Projects</h1><p>${description} Run a quick experiment or compare two projects side by side.</p><a class="cta" href="#exhibits">Explore ${count} projects</a></div>
<div class="hero-installation" aria-hidden="true"><canvas class="hero-primary" data-model="four-bar"></canvas><canvas class="hero-field" data-lab-preview="two-source-field"></canvas><canvas class="hero-hues" data-lab-preview="hue-steps"></canvas></div></section>
<section id="exhibits"><div class="filters"><label>Find a project<input id="project-search" type="search" placeholder="Search projects"></label><label>Topic<select id="project-category"><option value="all">All topics</option>${options}</select></label><output id="search-count" role="status">${count} of ${count} projects</output><label class="saved-filter"><input id="saved-only" type="checkbox"> Saved only</label><button id="random-project" class="secondary">Surprise me</button></div>
<div class="gallery-actions"><label for="thumbnail-mode">Gallery view</label><select id="thumbnail-mode"><option value="illustrations">Illustrations</option><option value="charts">Model charts</option></select><button id="compare-projects" class="secondary">Compare projects</button></div>
<p id="no-projects" hidden>No projects match. Try a different search or topic.</p>${gallery}</section>
<dialog id="quick-preview" aria-labelledby="preview-title">
<div class="preview-head"><div><h2 id="preview-title"></h2><p id="preview-description"></p></div><button class="secondary" id="preview-close" autofocus>Close</button></div>
<canvas id="preview-model" aria-hidden="true"></canvas>
<div class="preview-controls"><label class="control" for="preview-value"><span id="preview-label"></span><output id="preview-setting"></output><input id="preview-value" type="range"></label><div class="preview-readout"><span id="preview-metric"></span><output id="preview-result"></output></div></div>
<div class="tool-actions"><button id="preview-play">Auto sweep</button><button class="secondary" id="preview-reset">Reset</button><label id="preview-chart-option"><input id="preview-chart" type="checkbox"> Show chart</label><button class="secondary" id="preview-compare">Compare this project</button><a class="cta" id="preview-open" href="#exhibits">Open full project</a></div></dialog>
<dialog id="compare-dialog" aria-labelledby="compare-title">
<div class="preview-head"><div><h2 id="compare-title">Compare projects</h2><p>Adjust each input or sweep both across their own ranges.</p></div><button class="secondary" id="compare-close" autofocus>Close</button></div>
<div class="compare-grid">${['a','b'].map(key=>`<section class="compare-side"><label for="compare-${key}">Project ${key.toUpperCase()}</label><select id="compare-${key}"></select><canvas id="compare-canvas-${key}" aria-hidden="true"></canvas>
<label class="control" for="compare-value-${key}"><span id="compare-input-${key}"></span><input id="compare-value-${key}" type="range"></label><output id="compare-result-${key}"></output><a id="compare-open-${key}">Open project</a></section>`).join('')}</div>
<button id="compare-run">Sweep both</button></dialog>`,['project-tools.mjs?v=500','app.mjs','lab-view.mjs?v=500','gallery-preview.mjs?v=500','compare-gallery.mjs?v=500']));

for(const [id,title,desc,control,initial,min,max,metric,unit,color,notes] of exhibits){
  const navigation=exhibits.map(([slug,name])=>`<a href="../${slug}/" ${slug===id?'aria-current="page"':''}>${name}</a>`).join('');
  const source=['trammel','tusi','scotch-yoke','quick-return','belt'].includes(id)
    ? '<a href="https://mechanicalnotebook.com/mechanisms.html">Mechanical Notebook reference</a>'
    : '<a href="https://www.cs.cmu.edu/~rapidproto/mechanisms/">Carnegie Mellon University reference</a>';
  const content=`<section class="intro"><h1>${title}</h1><p>${desc}</p></section>
<section class="station" aria-label="Interactive mechanism">
<div class="viewport"><canvas id="machine" aria-label="${title} in 3D. Drag to rotate, or use the View button for a straight-on angle."></canvas><button class="secondary" id="view">Toggle front view</button></div>
<div class="panel">
<div class="controls"><button id="toggle">Play</button><button id="reset" class="secondary">Reset</button></div>
<label class="control" for="phase">Cycle angle <output id="degrees">0°</output><input id="phase" type="range" min="0" max="360" step="1" value="0"></label>
<label class="control" for="parameter">${control} <output id="setting">${initial} u</output><input id="parameter" type="range" min="${min}" max="${max}" step=".01" value="${initial}"></label>
<label class="control" for="speed">Playback speed <output id="rate">1×</output><input id="speed" type="range" min=".25" max="3" step=".25" value="1"></label>
<div class="measure">${metric}<output id="reading" aria-live="off">0 ${unit}</output></div>
<div><canvas id="curve" aria-label="${metric} over one cycle"></canvas><div class="axis"><span>0°</span><span>180°</span><span>360°</span></div></div>
<div class="limits">Cycle range <output id="bounds"></output></div>
</div></section>
<section class="notes"><div><h2>How it works</h2><p>${notes}</p></div><div><p>Idealized geometry. The symbol u denotes a model length unit.</p><p>${source}</p></div></section>
${experimentDetails}${projectTools}<nav aria-label="Other mechanisms">${navigation}</nav>`;
  mkdirSync(id,{recursive:true});
  writeFileSync(id+'/index.html',structure(title,desc,'../',`data-exhibit="${id}" style="--accent:${color}"`,content,['app.mjs','project-tools.mjs?v=500','experiment-details.mjs?v=500']));
}

for(const [id,title,category,description,setting,min,max,step,initial,metric,notes] of labs){
  const [group,color,format]=collections[category];
  const navigation=labs.filter(lab=>lab[2]===category).map(([slug,name])=>`<a href="../${slug}/" ${slug===id?'aria-current="page"':''}>${name}</a>`).join('');
  const source=references[id];
  const spatial=spatialById.has(id);
  const content=`<div class="lab-heading"><a href="../#exhibits">${group}</a>
<section class="intro"><h1>${title}</h1><p>${description}</p></section></div>
<section class="lab-workbench" aria-label="${format}">
<div class="lab-visual"><canvas id="visual" role="img" aria-label="${title} visualization"></canvas></div>
<div class="panel lab-panel">
${spatial?spatialControls:''}
<label class="control" for="variable">${setting}<output id="variable-value">${initial}</output><input id="variable" type="range" min="${min}" max="${max}" step="${step}" value="${initial}"></label>
<div class="preset" aria-label="Preset settings"><button class="secondary" data-value="${min}">Low</button><button class="secondary" data-value="${initial}">Default</button><button class="secondary" data-value="${max}">High</button></div>
<div class="measure">${metric}<output id="lab-result" aria-live="off"></output></div>
<div class="controls"><button id="sweep">Run sweep</button><button id="reset-lab" class="secondary">Reset</button></div>
<button id="share-setting" class="secondary">Share this setting</button><input id="share-url" type="url" aria-label="Shareable setting link" readonly hidden><div id="lab-status" role="status"></div>
</div></section>
<section class="notes"><div><h2>How it works</h2><p>${notes}</p></div><div><p>${category==='business'?'Illustrative scenario with invented inputs.':'Interactive model using the assumptions shown here.'}</p>${source?`<p><a href="${source[1]}">${source[0]}</a></p>`:''}</div></section>
${experimentDetails}${projectTools}<nav aria-label="Explore related projects">${navigation}</nav>`;
  mkdirSync(id,{recursive:true});
  writeFileSync(id+'/index.html',structure(title,description,'../',`class="lab-page${spatial?' spatial-page':''}" data-lab="${id}" data-topic="${category}" style="--accent:${color}"`,content,['lab-view.mjs?v=500','project-tools.mjs?v=500','experiment-details.mjs?v=500']));
}
