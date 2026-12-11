const {PI,sin,cos,sqrt,exp,log,min,max,ceil}=Math;
const sample=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const curve=(value,series,dots=[])=>({value,series,dots});
const bars=(value,data,labels)=>({value,bars:data,labels});
const field=(value,fn)=>({value,field:fn});

export const galleryCollections={
  opticsbench:['Optical benches','#9fe7ff','Ray diagrams'],
  materialsbench:['Material experiments','#f4bf9d','Stress and strain'],
  layouts:['Spatial planning','#bcf5d4','Floor plan diagrams'],
  services:['Service operations','#edde99','Capacity comparisons'],
  observation:['Observation & measurement','#dcc5ff','Uncertainty and calibration']
};

const families=[
 ['focus-bench','opticsbench','Focal length (cm)',5,30,1,14,'Screen distance (cm)',
  'The thin-lens equation uses positive object and image distances in this converging-lens setup. The object is always outside the focal length. The ray sketch shows a screen ray, an axis and a lens.',
  'Object distance (cm)',[
   ['Leaf Slide',35],['Stamp Projection',40],['Blueprint Lens',45],['Museum Label',50],['Fabric Sample',55],
   ['Portrait Slide',60],['Desk Projection',70],['Classroom Screen',80],['Stage Projection',100],['Long Hall Projection',125]
  ],(f,d)=>{const v=f*d/(d-f),u=v/d;return curve(v,[[[-1,.65],[0,.65],[u,-.65*u]],[[-1,.65],[0,0],[u,-.65*u]],[[0,-.85],[0,.85]],[[-1,0],[1.1,0]]],[[u,-.65*u]]);}],
 ['aperture-area','opticsbench','Opening diameter (mm)',1,14,.25,6,'Open area (mm²)',
  'The pattern shows a circular opening inside a square mask. Area is π times radius squared. The border marks the available mask width.',
  'Mask width (mm)',[
   ['Pocket Pinhole',15],['Slide Gate',16],['Micro Projector',18],['Macro Insert',20],['Inspection Port',22],
   ['Loupe Stop',24],['Lab Iris',26],['Camera Plate',30],['Theater Stop',34],['Wide Beam Mask',40]
  ],(k,w)=>field(PI*k*k/4,(x,y)=>x*x+y*y<(2*k/w)**2?.92:max(Math.abs(x),Math.abs(y))<1.96?.27:.1)],
 ['tension-strip','materialsbench','Load (N)',10,450,5,150,'Normal stress (MPa)',
  'Uniform axial stress is force divided by cross-sectional area. The ideal bar shows the stress as a color indicator. It does not model yielding or material failure.',
  'Cross-section (mm²)',[
   ['Thin Test Wire',1.5],['Fiber Bundle',2.5],['Metal Ribbon',4],['Narrow Strip',6],['Small Rod',8],
   ['Tie Bar',12],['Flat Coupon',16],['Wide Coupon',22],['Heavy Rod',32],['Full Section',48]
  ],(k,a)=>field(k/a,(x,y)=>Math.abs(x)<1.7&&Math.abs(y)<.07+Math.sqrt(a)/8?.25+.66*k/450:.07)],
 ['elastic-extension','materialsbench','Force (N)',5,160,1,50,'Extension (mm)',
  'The specimen is an ideal linear spring. Extension equals force divided by stiffness. The line compares load and extension across the input range.',
  'Stiffness (N/mm)',[
   ['Soft Coil',2],['Light Return Spring',3.5],['Instrument Spring',6],['Hinge Spring',9],['Seat Spring Model',13],
   ['Bench Coil',18],['Suspension Sample',24],['Clamp Spring',32],['Punch Return',45],['Die Spring Model',64]
  ],(k,s)=>curve(k/s,[[[0,0],[160,160/s]]],[[k,k/s]])],
 ['courtyard-plan','layouts','Courtyard width (m)',2,12,.25,6,'Indoor area (m²)',
  'A 16-meter-deep rectangular footprint surrounds a central courtyard eight meters deep. Indoor area is the outer footprint minus the open courtyard.',
  'Building width (m)',[
   ['Library Atrium',15],['Studio Court',16],['Nursery Court',17],['Civic Courtyard',18],['Museum Garden',20],
   ['Market Court',22],['School Forum',24],['Archive Courtyard',26],['Workshop Garden',28],['Community Plaza',32]
  ],(k,w)=>field(w*16-k*8,(x,y)=>{
    const mx=x*w/4,my=y*w/4;
    return Math.abs(mx)<w/2&&Math.abs(my)<8?(Math.abs(mx)<k/2&&Math.abs(my)<4?.23:.9):.06;
  })],
 ['row-capacity','layouts','Seat pitch (m)',.7,1.5,.05,1,'Whole rows',
  'Place rows at equal spacing with no partial row. The diagram shows occupied row depth and the unused remainder. Access and building constraints are outside the model.',
  'Usable depth (m)',[
   ['Interview Room',4],['Small Seminar',6],['Screening Nook',7.5],['Lecture Room',9],['Meeting Hall',10.5],
   ['Practice Theater',12],['Community Auditorium',14],['Recital Hall',16],['Main Theater',18],['Conference Floor',22]
  ],(k,d)=>{const n=Math.floor(d/k);return field(n,(x,y)=>{
    const meter=(y+2)*d/4;
    return Math.abs(x)<1.45&&meter<n*k&&(meter%k)<k*.48?.83:.13;
  });}],
 ['parallel-desks','services','Jobs per desk each hour',2,25,1,8,'Total hourly capacity',
  'Identical desks work independently at a fixed rate with enough demand to keep them busy. This is a throughput scenario.',
  'Desk count',[
   ['Single Help Desk',1],['Welcome Pair',2],['Clinic Reception Model',3],['Advising Center Model',4],['Test Center Model',5],
   ['Ticket Hall',6],['Registration Hub',7],['Community Fair',8],['Service Counter Row',9],['Main Event Check-In',10]
  ],(k,d)=>bars(k*d,Array.from({length:d},(_,i)=>String(i+1)),Array.from({length:d},()=>k))],
 ['shift-overlap','services','Shift B start (hour)',0,12,.25,5,'Overlap (hours)',
  'Shift A starts at hour zero. Shift B lasts six hours. Their overlap is the length of the intersection of the two intervals.',
  'Shift A duration (hours)',[
   ['Opening Crew',3],['Morning Prep',3.5],['Short Service Shift',4],['Weekend Desk',4.5],['Morning Team',5],
   ['Studio Block',5.5],['Workshop Shift',6],['Cafe Shift',7],['Day Shift',8],['Extended Shift',10]
  ],(k,a)=>curve(max(0,min(a,k+6)-k),[[[0,1],[a,1]],[[k,2],[k+6,2]]],[[k,2],[k+6,2],[a,1]])],
 ['mean-precision','observation','Independent observations',1,100,1,16,'Standard error of the mean',
  'For independent observations with the specified standard deviation, the sample mean has a standard error of σ divided by the square root of the count.',
  'Standard deviation (model units)',[
   ['Bench Scale Repeatability',.15],['Ruler Repeatability',.25],['Stopwatch Repeatability',.4],['Optical Readings',.6],['Sensor Averaging',.8],
   ['Mixing Samples',1.2],['Field Readings',1.6],['Batch Measurements',2.1],['Visitor Counts',3.4],['Daily Variation',5.5]
  ],(k,s)=>curve(s/sqrt(k),[sample(100,(_,i)=>[i+1,s/sqrt(i+1)])],[[k,s/sqrt(k)]])],
 ['offset-gauge','observation','Raw measurement',0,100,1,55,'Corrected measurement',
  'The reference pattern compares the raw reading with the reading after subtraction of a fixed zero offset. Displayed negative corrected values are retained.',
  'Zero offset (model units)',[
   ['Dial Zero',-.7],['Scale Tare',-1.5],['Optical Zero',-3],['Pressure Zero Model',-5],['Laboratory Meter',.4],
   ['Spare Gauge',1.3],['Caliper Offset',2],['Bench Probe',3.5],['Reference Sensor',6],['Calibration Check',9]
  ],(k,o)=>curve(k-o,[[[0,0],[100,100]],[[0,-o],[100,100-o]]],[[k,k-o]])]
];

const slug=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
export const galleryModels=families.flatMap(([family,topic,control,min,max,step,initial,metric,method,fixed,examples,solve])=>
  examples.map(([name,constant])=>[
    family+'-'+slug(name),name,topic,fixed+' · '+constant,control,min,max,step,initial,metric,
    method+' '+fixed+' is '+constant+'. Illustrative inputs.',k=>solve(k,constant)
  ]));
export const galleryArtwork=new Map(families.flatMap(([family,,,,,,,,,,examples])=>
  examples.map(([name,constant],i)=>[family+'-'+slug(name),{family,constant,i}])
));
