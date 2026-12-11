const {PI,sin,cos,sqrt,exp,abs,log,round}=Math;
const tau=2*PI;
const lin=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const path=(n,f)=>lin(n,f);
const surface=f=>[
  ...lin(17,u=>path(37,v=>f(u,v))),
  ...lin(17,v=>path(37,u=>f(u,v)))
];
export const spatialTopics={
  spaceforms:['Spatial geometry','#bcb0ff','Rotatable parametric geometry'],
  wavevolume:['Wave volumes','#a4f1df','Animated 3D surfaces'],
  flowvolume:['Flow trajectories','#ffbb8c','Time-dependent 3D paths'],
  orbitalvolume:['Orbital laboratories','#a9d7ff','Rotatable orbital geometry'],
  fourspace:['Four-dimensional geometry','#f4b3e6','Projected 4D coordinates']
};

const families=[
 ['torsion-surface','spaceforms','Twist angle (degrees)',0,360,5,155,'Length of central section (units)',
  'A ruled ribbon twists about its centerline. The input sets total twist. The timeline sweeps a highlighted cross-section along the length. The width is the fixed scenario parameter.',
  'Half-width', [['Fine Ribbon',.23],['Paper Twist',.33],['Silk Turn',.43],['Steel Tape',.53],['Gallery Ribbon',.63],['Canopy Sheet',.73],['Atrium Ribbon',.83],['Broad Helicoid',.93],['Pavilion Ribbon',1.03],['Wide Helicoid',1.15]],
  k=>2*k,(w,k,t)=>{
    const point=(u,v)=>{const angle=(u-.5)*k*PI/180,r=(v*2-1)*w;return [r*cos(angle),r*sin(angle),(u-.5)*3.1];};
    return {lines:surface(point),highlight:[path(25,v=>point(t,v))]};
  }],
 ['twisted-torus','spaceforms','Turns around tube',1,8,1,3,'Path windings per loop',
  'A helix winds on the surface of a torus with a major radius of 1.24 units. The timeline moves a marker along the path. The wireframe shows the fixed supporting torus.',
  'Tube radius', [['Slim Toroid',.14],['Coiled Ring',.18],['Orbit Jewelry',.22],['Braided Ring',.26],['Balanced Donut',.3],['Tubular Ring',.34],['Atrium Toroid',.38],['Deep Torus',.42],['Heavy Ring',.46],['Full Toroid',.5]],
  (_,k)=>k,(r,k,t)=>{
    const p=(u,v)=>[(1.24+r*cos(v*tau))*cos(u*tau),r*sin(v*tau),(1.24+r*cos(v*tau))*sin(u*tau)];
    return {lines:surface(p),highlight:[path(241,u=>p(u,k*u))],points:[p(t,k*t)]};
  }],
 ['wavefront-surface','wavevolume','Wavelength (units)',.4,2,.05,.8,'Radial distance in six cycles (units)',
  'A circular height wave advances across a square field. The timeline spans six normalized cycles. The fixed parameter is peak height at the center of the undamped model.',
  'Peak height', [['Glass Ripple',.09],['Basin Ring',.14],['Pool Wave',.19],['Wall Reflection Study',.24],['Circular Pulse',.29],['Water Table',.34],['Lake Rings',.39],['Radial Front',.44],['Deep Surface Wave',.49],['High Circular Wave',.54]],
  (_,k)=>6*k,(a,k,t)=>{
    const p=(u,v)=>{const x=(u-.5)*3,y=(v-.5)*3,r=Math.hypot(x,y);return [x,a*cos(tau*(r/k-6*t)),y];};
    return {lines:surface(p),highlight:[path(81,u=>p(u,.5))]};
  }],
 ['drum-volume','wavevolume','Radial node count inside edge',0,4,1,1,'Peak displacement envelope',
  'This is a synthetic circular standing-wave surface with fixed edges. It uses a shifted cosine radial mode and a harmonic time envelope. Radial shape illustrates nodes without estimating real drum frequencies.',
  'Displacement scale', [['Paper Membrane',.12],['Thin Film',.18],['Hand Drum Shape',.24],['Tambour Study',.3],['Synthetic Head',.36],['Frame Drum Shape',.42],['Timpani Surface Study',.48],['Bass Membrane',.54],['Deep Membrane',.6],['Large Circular Surface',.66]],
  a=>a,(a,k,t)=>{
    const p=(u,v)=>[1.5*u*cos(v*tau),a*cos((k+.5)*PI*u)*cos(tau*t),1.5*u*sin(v*tau)];
    return {lines:surface(p),highlight:[path(91,v=>p(.5,v))]};
  }],
 ['vortex-conveyor','flowvolume','Turns over path',.5,5,.1,2.2,'Azimuth swept (degrees)',
  'Particles follow prescribed cylindrical helices with equal axial advance. The time control moves tracers along their streamlines. This is a geometric flow illustration.',
  'Core radius', [['Fine Vortex',.25],['Thread Vortex',.34],['Spindle Flow',.43],['Twist Duct',.52],['Vortex Column',.61],['Broad Swirl',.7],['Jet Spiral',.79],['Annular Swirl',.88],['Outer Tracer Bank',.97],['Wide Flow Ring',1.06]],
  (_,k)=>360*k,(r,k,t)=>{
    const p=(u,i)=>{const a=tau*(k*u+i/8),radius=r+(.18*(i%3));return [radius*cos(a),3*u-1.5,radius*sin(a)];};
    return {lines:lin(8,(_,i)=>path(121,u=>p(u,i))),points:lin(8,(_,i)=>p(t,i))};
  }],
 ['ballistic-volume','flowvolume','Launch angle (degrees)',15,75,1,42,'Level-ground range (m)',
  'Six paths have the same speed and elevation angle with different azimuths. The scene uses constant gravity of 9.81 m/s², level ground and no air resistance. The visible trajectory is uniformly rescaled to fit.',
  'Launch speed (m/s)', [['Foam Ball Arc',4],['Practice Arc',5],['Short Throw',6],['Lob Arc',7],['Practice Lob',8],['Training Toss',9],['Field Toss',10],['High Lob',11],['Court Lob',12],['Long Field Arc',14]],
  (v,k)=>v*v*sin(2*k*PI/180)/9.81,(v,k,t)=>{
    const e=k*PI/180,g=9.81,end=2*v*sin(e)/g,scale=2.5*g/(v*v);
    const p=(u,i)=>{const time=u*end,a=(i-2.5)*.29,horizontal=v*cos(e)*time*scale;return [horizontal*cos(a)-1,(v*sin(e)*time-g*time*time/2)*scale-.55,horizontal*sin(a)];};
    return {lines:lin(6,(_,i)=>path(97,u=>p(u,i))),points:lin(6,(_,i)=>p(t,i))};
  }],
 ['inclined-orbit','orbitalvolume','Eccentricity',0,.85,.01,.47,'Apoapsis / periapsis',
  'The ellipse has unit semi-major axis and the focus is fixed at the origin. Inclination tilts the plane. The marker is moved by eccentric anomaly, so timeline steps do not represent equal physical travel time.',
  'Inclination (degrees)', [['Equatorial Sweep',0],['Shallow Inclination',12],['Tilted Survey',23],['Intermediate Inclination',34],['Diagonal Orbit',45],['Steep Survey',56],['High Inclination',67],['Near Polar Sweep',78],['Polar Sweep',90],['Retrograde Plane',112]],
  (_,e)=>(1+e)/(1-e),(inc,e,t)=>{
    const a=inc*PI/180;
    const p=u=>{const z=sqrt(1-e*e)*sin(u*tau);return [cos(u*tau)-e,z*sin(a),z*cos(a)];};
    return {lines:[path(161,p),path(121,u=>[1.16*cos(tau*u),0,1.16*sin(tau*u)])],points:[[0,0,0],p(t)]};
  }],
 ['orbit-resonance','orbitalvolume','Outer orbital radius',1.1,2.2,.05,1.5,'Outer / inner period',
  'Two circular test-particle orbits share the same central mass. The inner radius is one and period scales with radius to the power 3/2. A bridge line shows the relative positions at the selected time.',
  'Plane separation (degrees)', [['Coplanar Pair',0],['Low Plane Separation',5],['Reference Pair',11],['Twin Survey',18],['Inclined Twin',25],['Crossing Pair',32],['Split Survey',41],['Steep Pair',51],['Wide Plane Pair',63],['Nearly Orthogonal Pair',83]],
  (_,r)=>r**1.5,(i,r,t)=>{
    const a=i*PI/180,p=u=>[cos(u*tau),0,sin(u*tau)],q=u=>[r*cos(u*tau),r*sin(u*tau)*sin(a),r*sin(u*tau)*cos(a)];
    const p1=p(3*t),q1=q(3*t/r**1.5);
    return {lines:[path(161,p),path(161,q)],highlight:[[p1,q1]],points:[p1,q1]};
  }],
 ['hypercube-rotation','fourspace','Second plane rotation (degrees)',0,180,2,36,'Projected edge count',
  'A tesseract has sixteen vertices and thirty-two edges. The view rotates it in the x–w plane over time and applies a second y–w rotation from the slider. Four-dimensional perspective projection then produces rotatable XYZ coordinates.',
  '4D camera distance', [['Close Tesseract',2.2],['Deep Tesseract',2.4],['Gallery Hypercube',2.6],['Angular Tesseract',2.8],['Projected Cubes',3],['Spatial Hypercube',3.3],['Wide Tesseract',3.6],['Soft Perspective Tesseract',4],['Distant Hypercube',4.5],['Long Lens Tesseract',5.2]],
  ()=>32,(d,k,t)=>{
    const a=t*tau,b=k*PI/180;
    const vertices=Array.from({length:16},(_,i)=>{
      const [x,y,z,w]=[1,2,4,8].map(bit=>i&bit?1:-1);
      const x1=x*cos(a)-w*sin(a),w1=x*sin(a)+w*cos(a),y1=y*cos(b)-w1*sin(b),w2=y*sin(b)+w1*cos(b);
      const m=(d-1)/(d-w2);
      return [x1*m,y1*m,z*m];
    });
    const lines=[];
    for(let i=0;i<16;i++)for(const bit of [1,2,4,8])if(!(i&bit))lines.push([vertices[i],vertices[i|bit]]);
    return {lines,points:vertices};
  }],
 ['clifford-projection','fourspace','First circle radius',.2,.95,.01,.71,'Second circle radius',
  'Points (r cos u, r sin u, s cos v, s sin v) satisfy r² + s² = 1 and lie on a product of circles in four dimensions. They rotate in x–w over the timeline and are then projected to three dimensions.',
  '4D camera distance', [['Near Clifford Torus',1.55],['Curved Projection',1.7],['Clifford Window Study',1.85],['Layered Torus',2],['Winding Surface',2.2],['Balanced Clifford Torus',2.4],['Wide Clifford Field',2.7],['Deep Clifford Field',3.1],['Far Clifford Surface',3.7],['Distant Clifford Torus',4.5]],
  (_,r)=>sqrt(1-r*r),(d,r,t)=>{
    const s=sqrt(1-r*r),a=t*tau;
    const p=(u,v)=>{
      const x=r*cos(u*tau),y=r*sin(u*tau),z=s*cos(v*tau),w=s*sin(v*tau);
      const xx=x*cos(a)-w*sin(a),ww=x*sin(a)+w*cos(a),m=d/(d-ww)*1.05;
      return [xx*m,y*m,z*m];
    };
    return {lines:surface(p),highlight:[path(101,u=>p(u,.23))]};
  }]
];

const slug=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const entries=families.flatMap(([family,topic,input,min,max,step,initial,metric,notes,label,examples,value,build])=>
  examples.map(([name,constant])=>({
    id:family+'-'+slug(name),name,topic,input,min,max,step,initial,metric,
    description:label+' · '+constant,notes:notes+' '+label+' is '+constant+'.',
    value:k=>value(constant,k),geometry:(k,t)=>build(constant,k,t)
  })));
export const spatialById=new Map(entries.map(model=>[model.id,model]));
export const spatialLabs=entries.map(m=>[
 m.id,m.name,m.topic,m.description,m.input,m.min,m.max,m.step,m.initial,m.metric,m.notes,k=>({
   value:m.value(k), spatial:m, input:k
 })
]);
