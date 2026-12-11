const {PI,cos,sin,exp,sqrt,abs,log,min,max,ceil}=Math;
const series=(end,fn)=>Array.from({length:97},(_,i)=>{const x=end*i/96;return [x,fn(x)];});
const plot=(value,...series)=>({value,series});
const bars=(value,labels,...values)=>({value,bars:values,labels});
const field=(value,fn)=>({value,field:fn});
const point=(value,series,x,y)=>({value,series:[series],dots:[[x,y]]});

export const scenarioTopics={
  energy:['Energy & power','#ffce78','Power studies'],
  audio:['Acoustics & listening','#8de4de','Acoustic plots'],
  motion:['Motion & travel','#abcfff','Motion plots'],
  testing:['Quality & reliability','#c9dc86','Reliability charts'],
  supply:['Inventory & delivery','#ffa991','Flow diagrams and charts'],
  product:['Product analytics','#d1bbff','Cohort and revenue charts'],
  shape:['Spatial design','#8dd5ff','Geometry and contours'],
  weather:['Atmosphere & climate','#a4dbc2','Idealized atmospheric models'],
  sustainability:['Resource efficiency','#c3e39b','Resource comparisons'],
  media:['Digital media','#edaad8','Media and color studies']
};

// Each family specifies a model. Each named project supplies its own scenario constants.
const families=[
 ['battery-duration','Battery runtime','Load (W)',5,250,1,60,'Runtime (hours)',
  'Runtime is usable energy in watt-hours divided by constant load in watts.',
  [['Reading Lamp',36],['Field Recorder',52],['Portable Router',78],['Display Cart',120],['Sensor Hub',145],['Notebook Station',180],['Model Railway',210],['Interview Kit',260],['Mobile Kiosk',320],['Weather Station',480]],
  (k,e)=>point(e/k,series(250,x=>e/max(5,x)),k,e/k),
  e=>'Usable capacity is '+e+' Wh.'],
 ['power-loss','Electrical loss','Current (A)',0,15,.1,5,'Resistive loss (W)',
  'The resistance is held constant. Dissipated power grows with the square of current.',
  [['Bench Lead',.035],['Lighting Cable',.08],['Test Coil',.12],['Control Harness',.18],['Heater Connection',.24],['Meter Shunt',.015],['Motor Lead',.055],['Relay Harness',.15],['Lab Load',.32],['Speaker Cable',.065]],
  (k,r)=>point(r*k*k,series(15,x=>r*x*x),k,r*k*k),
  r=>'The modeled resistance is '+r+' Ω.'],
 ['room-echo','Echo timing','Temperature (°C)',-10,35,1,20,'Return delay (ms)',
  'The sound travels to the reflecting wall and back. In this simplified dry-air model, sound speed is 331.3 + 0.606T meters per second.',
  [['Practice Booth',2],['Recording Room',3.5],['Court Gallery',6],['Music Hall',9],['School Atrium',12],['Empty Warehouse',18],['Stone Corridor',24],['Rail Platform',32],['Quarry Wall',49],['Across the Canyon',81]],
  (k,d)=>{const delay=2000*d/(331.3+.606*k);return plot(delay,[[0,0],[delay/2,d],[delay,0]]);},
  d=>'The reflecting surface is '+d+' m away.'],
 ['plucked-scale','String modes','Harmonic number',1,10,1,3,'Frequency (Hz)',
  'An ideal fixed string has mode frequencies that are integer multiples of its fundamental. The display shows the normalized standing-wave shape.',
  [['Bass C',65.4],['Low Guitar E',82.4],['Cello G',98],['Concert A Below Middle C',220],['Middle C String',261.6],['Viola D',293.7],['High Guitar E',329.6],['Concert A String',440],['Upper Octave C',523.3],['Upper Octave E',659.3]],
  (k,f)=>plot(k*f,series(1,x=>sin(k*PI*x))),
  f=>'The illustrative fundamental is '+f+' Hz.'],
 ['braking-distance','Stopping distance','Speed (km/h)',5,100,1,35,'Total stopping distance (m)',
  'The first second is reaction travel. Afterward, constant deceleration produces a braking distance proportional to speed squared. This is an idealized lesson, not a driving-distance recommendation.',
  [['Slow Cart',1.1],['Indoor Trolley',1.5],['Campus Shuttle',2],['Electric Runabout',2.5],['Cargo Bike Model',3],['Test Sled',3.6],['Track Vehicle',4.3],['Passenger Car Model',5],['High-Grip Sled',6.2],['Instrumented Cart',7.5]],
  (k,a)=>{const v=k/3.6;return bars(v+v*v/(2*a),['Reaction','Braking'],v,v*v/(2*a));},
  a=>'The scenario assumes a constant deceleration of '+a+' m/s².'],
 ['belt-throughput','Conveyor throughput','Belt speed (m/s)',.1,2,.05,.8,'Items per minute',
  'Items are evenly spaced. Count per minute equals belt speed divided by spacing, multiplied by 60.',
  [['Envelope Lane',.12],['Bottle Lane',.20],['Carton Lane',.30],['Parts Tray Lane',.42],['Parcel Lane',.55],['Canister Lane',.66],['Case Lane',.8],['Crate Lane',1.05],['Pallet Lane',1.35],['Oversize Lane',1.7]],
  (k,s)=>point(60*k/s,series(2,x=>60*x/s),k,60*k/s),
  s=>'Object centers are '+s+' m apart.'],
 ['parallel-resilience','Redundant systems','Unit availability',.45,.99,.01,.85,'At least one unit works',
  'Independent units all share the selected availability. The system is available unless every unit is unavailable.',
  [['Dual Sensor',2],['Triple Fan Bank',3],['Four-Pump Rack',4],['Five Relay Bank',5],['Six Channel Rack',6],['Seven-Antenna Array',7],['Eight Link Cluster',8],['Nine Probe Array',9],['Ten Beacon Cluster',10],['Twelve Module Cluster',12]],
  (k,n)=>plot(1-(1-k)**n,series(n,x=>1-(1-k)**x)),
  n=>'The example has '+n+' interchangeable units.'],
 ['inspection-coverage','Acceptance sampling','Detection per defect (%)',10,100,1,67,'Probability of finding a defect',
  'The lot has a fixed count of defects. Each defective item is independently detected with the selected probability. The model assumes every item is screened.',
  [['Single Scratch',1],['Two Bad Labels',2],['Fastener Trio',3],['Four Bent Pins',4],['Ink Test Lot',5],['Screened Panel Lot',6],['Cap Seal Lot',7],['Eight Fiber Faults',8],['Ten Misprints',10],['Twelve Voids',12]],
  (k,n)=>bars(1-(1-k/100)**n,['Detected','Missed'],1-(1-k/100)**n,(1-k/100)**n),
  n=>'The lot contains '+n+' defective items.'],
 ['stock-coverage','Inventory coverage','Daily demand (units)',3,80,1,24,'Days of stock',
  'Days of stock assumes fixed demand and no replenishment. The graph stops at zero inventory.',
  [['Tea Cart',45],['Tape Drawer',70],['Parts Bin',95],['Tennis Ball Locker',130],['Cafe Cups',180],['Print Shop Paper',290],['Workshop Gloves',420],['Event Wristbands',600],['Warehouse Labels',900],['Campus Welcome Packs',1120]],
  (k,n)=>plot(n/k,series(30,x=>max(0,n-k*x))),
  n=>'Starting inventory is '+n+' units.'],
 ['order-lot','Dispatch batching','Package capacity (units)',1,50,1,12,'Packages required',
  'Round the total units divided by capacity up to a whole package. Empty positions reflect the unused space in the last package.',
  [['Badge Dispatch',17],['Poster Dispatch',33],['Mug Dispatch',55],['Book Dispatch',77],['Shirt Dispatch',104],['Battery Case Dispatch',147],['Sleeve Dispatch',193],['Spare Parts Dispatch',238],['Pin Dispatch',317],['Sticker Dispatch',523]],
  (k,n)=>{const q=ceil(n/k);return bars(q,['Filled slots','Empty slots'],n,q*k-n);},
  n=>'There are '+n+' units to dispatch.'],
 ['retention-cohort','Cohort retention','Weekly retention (%)',40,99,1,81,'Users remaining after 8 weeks',
  'Each week retains a constant share of the previous week. Fractional users are expected counts in this illustrative model.',
  [['Language Learners',40],['Club Members',64],['Trial Subscribers',100],['Recipe Readers',160],['Student Volunteers',250],['Course Viewers',410],['Newsletter Readers',640],['Marketplace Trial',900],['Training Portal',1450],['Community Launch',2400]],
  (k,n)=>plot(n*(k/100)**8,series(8,x=>n*(k/100)**x)),
  n=>'The cohort starts with '+n+' users.'],
 ['conversion-run','Conversion outcomes','Conversion rate (%)',.5,35,.5,8,'Expected conversions',
  'Conversion count equals the modeled number of visits multiplied by the same conversion probability for every visit.',
  [['Portfolio Contact Form',60],['Event RSVP Page',110],['Peer Tutor Signup',180],['Tennis Clinic Booking',290],['Product Trial Form',470],['Workshop Registration',750],['Course Waitlist',1060],['Partner Signup',1600],['Membership Checkout',2400],['Open House Campaign',3800]],
  (k,n)=>bars(n*k/100,['Expected conversions','Other visits'],n*k/100,n*(1-k/100)),
  n=>'The page receives '+n+' modeled visits.'],
 ['cutout-area','Spatial cutouts','Hole diameter (units)',.2,1.5,.05,.8,'Area remaining (square units)',
  'A central circular cutout is removed from a rectangle whose height is two units. Each project uses a different panel width.',
  [['Narrow Fascia',1.6],['Small Plate',1.8],['Square Plate',2],['Wide Frame',2.2],['Vent Panel',2.35],['Instrument Face',2.5],['Sign Blank',2.8],['Display Backer',3],['Large Baffle',3.3],['Stage Panel',3.6]],
  (k,w)=>field(2*w-PI*(k/2)**2,(x,y)=>abs(x)<w/2&&abs(y)<1&&x*x+y*y>(k/2)**2?.91:.12),
  w=>'The panel width is '+w+' units.'],
 ['sector-window','Circular sectors','Central angle (degrees)',10,350,1,105,'Sector area (square units)',
  'The central angle selects the same fraction of the disk area as it does of one full turn. Shading marks the selected portion.',
  [['Dial Cutout',.45],['Kitchen Arc',.6],['Inlay Segment',.75],['Round Table Segment',.9],['Gallery Fan',1],['Acoustic Petal',1.15],['Fanlight Sector',1.3],['Floor Medallion',1.5],['Garden Sector',1.7],['Plaza Segment',1.92]],
  (k,r)=>field(PI*r*r*k/360,(x,y)=>x*x+y*y<=r*r&&((Math.atan2(y,x)*180/PI+360)%360)<=k?.87:.13),
  r=>'The circle radius is '+r+' units.'],
 ['temperature-profile','Altitude and temperature','Altitude (km)',0,5,.05,2,'Modeled temperature (°C)',
  'The scenario assumes a uniform lapse rate of 6.5°C per kilometer. Actual atmospheric lapse rates vary.',
  [['Cool Dawn Profile',4],['Autumn Profile',8],['Valley Morning Profile',11],['Coastal Profile',15],['Cloudy Lowland Profile',17],['Mild Spring Profile',20],['Plateau Profile',23],['Dry Afternoon Profile',27],['Hot Valley Profile',32],['Heatwave Profile',38]],
  (k,t)=>point(t-6.5*k,series(5,x=>t-6.5*x),k,t-6.5*k),
  t=>'The starting temperature at zero altitude is '+t+'°C.'],
 ['wind-power-density','Wind energy flux','Wind speed (m/s)',1,22,.5,9,'Available flux (W/m²)',
  'Ideal wind kinetic energy flux is ρv³/2. This describes airflow through a unit area before losses or turbine extraction.',
  [['Thin Air Flux',.72],['High Steppe Flux',.81],['Upland Flux',.90],['Dry Ridge Flux',.99],['Foothill Flux',1.05],['Warm Meadow Flux',1.11],['Coastal Plain Flux',1.17],['Standard Density Flux',1.225],['Cool Shore Flux',1.28],['Dense Winter Air Flux',1.34]],
  (k,d)=>point(d*k**3/2,series(22,x=>d*x**3/2),k,d*k**3/2),
  d=>'The assumed air density is '+d+' kg/m³.'],
 ['flow-savings','Water use','New flow rate (L/min)',1,24,.5,6,'Water used (liters)',
  'At constant flow, water use is the product of flow rate and duration. The comparison baseline uses 12 liters per minute.',
  [['Quick Rinse',.5],['Mug Wash',1],['Tool Rinse',1.5],['Produce Wash',2],['Bucket Fill Study',3],['Kit Cleanup',4],['Garden Cycle',6],['Studio Cleanup',8],['Outdoor Washdown',12],['Workshop Flush',20]],
  (k,t)=>bars(k*t,['Baseline','Selected'],12*t,k*t),
  t=>'The flow runs for '+t+' minutes.'],
 ['idle-energy','Idle energy','Idle time (hours)',0,24,.25,7,'Idle energy (Wh)',
  'The device is modeled with a fixed idle draw. Energy equals power multiplied by time.',
  [['Standby Clock',.6],['Desk Charger',1.1],['Speaker Dock',2],['Tablet Stand',3.5],['Monitor Sleep Mode',5],['Network Switch',8],['Media Receiver',13],['Office Console',21],['Workbench Display',34],['Render Station',60]],
  (k,p)=>point(k*p,series(24,x=>x*p),k,k*p),
  p=>'The illustrative idle power is '+p+' W.'],
 ['video-storage','Video storage','Bit rate (Mb/s)',1,40,.5,8,'Storage (decimal MB)',
  'The bit rate is constant. Eight bits make one byte. Container overhead and audio are omitted.',
  [['Quick Clip',.25],['Product Teaser',.5],['Full Rally',1],['Demo Walkthrough',2],['Campus Interview',4],['Project Tour',7],['Workshop Segment',12],['Practice Review',18],['Lecture Capture',35],['Feature Session',60]],
  (k,t)=>point(k*t*7.5,series(40,x=>x*t*7.5),k,k*t*7.5),
  t=>'The clip lasts '+t+' minutes.'],
 ['wave-mask','Pattern masks','Cycles per unit',.25,3,.05,1,'Pattern wavelength',
  'A sinusoidal mask is evaluated along a rotated coordinate. Wavelength is the reciprocal of spatial frequency.',
  [['Horizontal Raster',0],['Shallow Rake',10],['Diagonal Silk',20],['Slant Print',30],['Quarter Turn Weave',45],['Sharp Skew',55],['Paper Ribbing',65],['Steep Lattice',75],['Vertical Scan',90],['Reverse Slant',120]],
  (k,a)=>field(1/k,(x,y)=>(1+cos(2*PI*k*(x*cos(a*PI/180)+y*sin(a*PI/180))))/2),
  a=>'The pattern axis is rotated '+a+' degrees.']
];

const slugify=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
const topics=['energy','energy','audio','audio','motion','motion','testing','testing','supply','supply','product','product','shape','shape','weather','weather','sustainability','sustainability','media','media'];
export const scenarioLabs=families.flatMap(([family,kind,label,min,max,step,initial,metric,method,examples,solve,context],i)=>
  examples.map(([name,constant])=>[
    family+'-'+slugify(name),name,topics[i],kind+'. '+context(constant),label,min,max,step,initial,metric,
    method+' '+context(constant)+' All inputs are illustrative.',value=>solve(value,constant)
  ])
);

export const scenarioArtwork=new Map(families.flatMap(([family,,,,,,,,,examples])=>
  examples.map(([name,constant],i)=>[family+'-'+slugify(name),{family,constant,i}])
));
