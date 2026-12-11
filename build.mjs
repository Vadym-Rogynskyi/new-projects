import {mkdirSync,writeFileSync} from 'node:fs';
import {exhibits} from './models.mjs';

const structure=(title,desc,prefix,body,content)=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | New Projects</title><meta name="description" content="${desc}">
<meta property="og:title" content="${title} | New Projects"><meta property="og:description" content="${desc}">
<link rel="stylesheet" href="${prefix}style.css"></head>
<body ${body}><header><a class="brand" href="${prefix}index.html"><span aria-hidden="true">⚙</span>New Projects</a><a href="${prefix}index.html#exhibits">All exhibits</a></header>
<main>${content}</main><footer>Designed by Vadym Rogynskyi · Interactive kinematics collection</footer>
<script type="module" src="${prefix}app.mjs"></script></body></html>`;

const cards=exhibits.map(([id,title,desc,,,,,,,color])=>`<a class="card" style="--accent:${color}" href="${id}/"><canvas data-model="${id}" aria-hidden="true"></canvas><div><h3>${title}</h3><p>${desc}</p></div></a>`).join('\n');
const description='Ten interactive 3D exhibits about how machines transmit and transform motion.';
writeFileSync('index.html',structure('Mechanical Motion',description,'','',`<section class="home-hero"><div><h1>New Projects</h1><p>${description} Run each mechanism, change its geometry and read the output over one cycle.</p><a class="cta" href="#exhibits">Browse exhibits</a></div><canvas data-model="four-bar" aria-label="Perspective rendering of a four-bar linkage"></canvas></section><h2 class="gallery-title" id="exhibits">Explore the cabinet</h2><div class="gallery">${cards}</div>`));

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
<nav aria-label="Other mechanisms">${navigation}</nav>`;
  mkdirSync(id,{recursive:true});
  writeFileSync(id+'/index.html',structure(title,desc,'../',`data-exhibit="${id}" style="--accent:${color}"`,content));
}
