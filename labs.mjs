import {spatialTopics,spatialLabs} from './spatial-models.mjs';
import {galleryCollections,galleryModels} from './gallery-collection.mjs';
import {scenarioTopics,scenarioLabs} from './scenarios.mjs';
import {newCollections,newLabs} from './expansions.mjs';
const {sin,cos,exp,sqrt,abs,PI,log,floor}=Math;
const tau=2*PI;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const sample=fn=>seq(161,i=>fn(i/160));
const profile=(a,b,fn)=>sample(u=>{const x=a+(b-a)*u;return [x,fn(x)];});
const curve=(value,...series)=>({value,series});
const bin=(n,k)=>{let v=1;for(let j=1;j<=k;j++)v*= (n-j+1)/j;return v;};
const poisson=(lambda,k)=>{let v=exp(-lambda);for(let j=1;j<=k;j++)v*=lambda/j;return v;};
const total=values=>values.reduce((a,b)=>a+b,0);

export const collections = {
  ...newCollections,
  ...scenarioTopics,
  ...spatialTopics,
  ...galleryCollections,
  signals:['Signal & sound','#7edbd7','Waveforms'],
  fields:['Fields & surfaces','#f6ad75','Heatmaps'],
  geometry:['Geometry & curves','#c5a8ff','Parametric drawings'],
  networks:['Networks & routes','#92d4a3','Node diagrams'],
  color:['Color & perception','#f7a6c0','Color studies'],
  chance:['Probability & chance','#e5cb75','Distributions'],
  methods:['Numerical methods','#9abaff','Comparison plots'],
  business:['Business systems','#f2b098','Scenario charts']
};

// Each scenario defines its own units, range, model and interpretation.
export const labs = [
 ['beat-pattern','Beat Pattern','signals','Watch two nearby tones form a pulsing envelope.','Frequency gap (Hz)',.2,3,.1,1.2,'Beat frequency (Hz)','Two unit sine waves at 5 Hz and 5 + Δf Hz add together. The amplitude envelope repeats at the frequency difference.',k=>curve(k,profile(0,3,x=>sin(tau*5*x)+sin(tau*(5+k)*x)),profile(0,3,x=>2*abs(cos(PI*k*x))))],
 ['pulse-width','Pulse Width','signals','Change the duty cycle of a digital pulse.','Duty cycle',.05,.95,.01,.42,'Mean signal','A unit pulse is high for a fraction d of each cycle. Its average over any full cycle is d.',k=>curve(k,profile(0,3,x=>x%1<k?1:0),[[0,k],[3,k]])],
 ['standing-string','Standing String','signals','See how higher modes add nodes to a fixed string.','Harmonic number',1,8,1,3,'Interior nodes','A fixed string in mode n has displacement proportional to sin(nπx) along its normalized length. The endpoints and n − 1 interior points are nodes.',k=>curve(k-1,profile(0,1,x=>sin(k*PI*x)),profile(0,1,x=>-sin(k*PI*x)))],
 ['exponential-echo','Exponential Echo','signals','Change how quickly an oscillation fades.','Decay constant (1/s)',.1,2,.05,.7,'Half-amplitude time (s)','The envelope e^(−kt) multiplies a sinusoid. Half amplitude occurs at ln(2)/k.',k=>curve(log(2)/k,profile(0,6,x=>exp(-k*x)*cos(tau*x)),profile(0,6,x=>exp(-k*x)))],
 ['sample-alias','Alias Station','signals','Compare a signal with what its samples can distinguish.','Input frequency (Hz)',1,18,.25,7,'Baseband alias (Hz)','At 10 samples per second, f and its folding into 0–5 Hz have the same sampled frequency magnitude. The fine line is the input and the dots are the samples.',k=>({...curve(abs(k-10*Math.round(k/10)),profile(0,1,x=>cos(tau*k*x))),dots:seq(11,i=>[i/10,cos(tau*k*i/10)])})],

 ['gaussian-field','Gaussian Field','fields','Widen a peak and inspect its cross-section by color.','Width σ',.2,1.4,.05,.55,'Half-maximum radius','A circular Gaussian of unit peak reaches 0.5 at σ√(2 ln 2). Coordinates run from −2 to 2.',k=>({value:k*sqrt(2*log(2)),field:(x,y)=>exp(-(x*x+y*y)/(2*k*k))})],
 ['two-source-field','Two-Source Field','fields','Pull two Gaussian peaks apart.','Half-separation',0,1.7,.05,.7,'Value at center','Two equal Gaussian bumps with σ = 0.45 are averaged. The center falls as the sources move outward.',k=>({value:exp(-k*k/(2*.45**2)),field:(x,y)=>(exp(-((x-k)**2+y*y)/(2*.45**2))+exp(-((x+k)**2+y*y)/(2*.45**2)))/2})],
 ['saddle-field','Saddle Field','fields','Rotate the ridges and valleys of a quadratic surface.','Rotation (degrees)',0,180,1,30,'Value at x = 1, y = 0','The field z = (u² − v²)/8 uses rotated coordinates. The legend maps signed values to warm and cool colors.',k=>({value:cos(2*k*PI/180)/8,signed:true,field:(x,y)=>{const a=k*PI/180;return ((x*cos(a)+y*sin(a))**2-(-x*sin(a)+y*cos(a))**2)/8;}})],
 ['radial-rings','Radial Rings','fields','Change the number of radial bands per unit distance.','Cycles per unit',.25,3,.05,1,'Radial period','A synthetic field uses [1 + cos(2πkr)]/2. Each period spans 1/k units radially.',k=>({value:1/k,field:(x,y)=>(1+cos(tau*k*sqrt(x*x+y*y)))/2})],
 ['polka-field','Crossed Grating','fields','Turn a pair of crossed sinusoidal patterns into finer checks.','Cycles per unit',.25,2,.05,.75,'Grid period','The field is [1 + cos(2πkx)cos(2πky)]/2. Along either coordinate axis the pattern repeats every 1/k units.',k=>({value:1/k,field:(x,y)=>(1+cos(tau*k*x)*cos(tau*k*y))/2})],

 ['superellipse','Superellipse Studio','geometry','Morph a diamond into a rounded rectangle.','Exponent',1,8,.1,2.6,'Diagonal coordinate','For |x|^n + |y|^n = 1, the coordinate on the positive diagonal is 2^(−1/n).',k=>curve(2**(-1/k),sample(u=>{let x=cos(tau*u),y=sin(tau*u);return [Math.sign(x)*abs(x)**(2/k),Math.sign(y)*abs(y)**(2/k)];}))],
 ['log-spiral','Logarithmic Spiral','geometry','See how the radius grows by a constant factor every turn.','Spiral growth constant',.03,.3,.01,.14,'Growth factor per turn','A logarithmic spiral follows r = exp(kθ). Increasing θ by 2π multiplies the radius by exp(2πk).',k=>curve(exp(tau*k),sample(u=>{const a=4*PI*u,r=exp(k*(a-4*PI));return [r*cos(a),r*sin(a)];}))],
 ['cardioid','Cardioid Family','geometry','Push a polar curve through the cusp into an inner loop.','Cosine coefficient',0,1.7,.02,1,'Signed radius at 180°','The radius is 1 + k cos θ. At k = 1 a cusp appears. For k greater than 1, negative radii produce an inner loop.',k=>curve(1-k,sample(u=>{const a=tau*u,r=1+k*cos(a);return [r*cos(a),r*sin(a)];}))],
 ['bezier-ribbon','Bézier Ribbon','geometry','Move the handles of a cubic Bézier curve.','Handle height',.15,2,.05,1.2,'Curve height at midpoint','The two inner control points share height h and both endpoints have height zero. The cubic’s midpoint height is 3h/4.',k=>({...curve(.75*k,sample(u=>{const v=1-u;return [-(v**3)-.9*v*v*u+.9*v*u*u+u**3,3*k*v*u];})),dots:[[-1,0],[-.3,k],[.3,k],[1,0]]})],
 ['cycloid-trace','Cycloid Trace','geometry','Move a tracer inside or outside a rolling circle.','Tracer radius / wheel radius',.2,1.6,.02,1,'Maximum tracer height','A radius-one wheel rolls along a line. A tracer offset d follows (θ − d sin θ, 1 − d cos θ). The height reaches 1 + d.',k=>curve(1+k,sample(u=>{const a=2*tau*u;return [a-k*sin(a),1-k*cos(a)];}))],

 ['route-choice','Route Choice','networks','Find when a cheaper link changes the shortest route.','Upper link cost',1,12,.5,5,'Shortest path cost','The upper route costs k + 3. The lower route costs 9. The highlighted route has the lower total.',k=>network(Math.min(k+3,9),[[0,1,k],[1,3,3],[0,2,4],[2,3,5]],k+3<=9?[0,1]:[2,3])],
 ['bridge-capacity','Bridge Capacity','networks','See the bottleneck on a two-link route.','First link capacity',1,12,.5,4,'Maximum flow (units)','With a single route, the flow cannot exceed either link capacity. The second link carries at most 7 units.',k=>network(Math.min(k,7),[[0,1,k],[1,3,7]],k<=7?[0]:[1])],
 ['parallel-flow','Parallel Flow','networks','Add capacity on an independent branch.','Upper branch capacity',1,12,.5,5,'Maximum flow (units)','Each path has its own links. The upper path capacity is min(k, 8). The lower path capacity is 4, so their capacities add.',k=>network(Math.min(k,8)+4,[[0,1,k],[1,3,8],[0,2,4],[2,3,6]],[0,1,2,3])],
 ['link-threshold','Link Threshold','networks','Reveal links whose weight meets the cutoff.','Minimum weight',1,10,.5,4,'Visible links','The original edge weights are 2, 4, 6, 8 and 10. Moving the threshold filters them without changing the network layout.',k=>{const edges=[[0,1,2],[0,2,4],[1,2,6],[1,3,8],[2,3,10]].filter(e=>e[2]>=k);return network(edges.length,edges,[]);}],
 ['route-reliability','Route Reliability','networks','Compare a redundant path with a single point of failure.','Upper link success probability',.05,1,.01,.74,'At least one path succeeds','The upper path uses independent links with probabilities p and 0.9. The lower path succeeds with probability 0.6 × 0.8. Path failures are independent.',k=>network(1-(1-.9*k)*(1-.6*.8),[[0,1,k],[1,3,.9],[0,2,.6],[2,3,.8]],[0,1,2,3])],

 ['hue-wheel','Hue Wheel','color','Rotate the base hue and its complementary hue.','Base hue (degrees)',0,360,1,35,'Complement hue (degrees)','In HSL coordinates a complementary hue is 180° away. Equal HSL lightness can look different across hues.',k=>palette((k+180)%360,[[k,76,54],[(k+180)%360,76,54]])],
 ['split-palette','Split Palette','color','Spread the hues around a complementary color.','Split offset (degrees)',0,80,1,28,'Distance between accent hues (degrees)','Starting from base hue 38°, accents are placed at 218° minus the offset and 218° plus the offset.',k=>palette(2*k,[[38,85,59],[218-k,74,62],[218+k,74,62]])],
 ['lightness-ramp','Lightness Ramp','color','Adjust the midpoint of a five-stop HSL ramp.','Midpoint lightness (%)',25,75,1,50,'Midpoint lightness (%)','The five swatches use the same hue and saturation, with lightness spaced 10 percentage points apart.',k=>palette(k,seq(5,i=>[206,67,k+(i-2)*10]))],
 ['chroma-ramp','Saturation Ramp','color','Move a hue from gray toward vivid color.','Endpoint saturation (%)',0,100,1,82,'Endpoint saturation (%)','Five swatches increase in HSL saturation while hue and lightness stay fixed.',k=>palette(k,seq(5,i=>[329,k*i/4,61]))],
 ['hue-steps','Hue Steps','color','Change the spacing in a five-hue sequence.','Hue spacing (degrees)',5,85,1,31,'Last hue (degrees)','The first hue is 12°. Each following hue adds the same angle and wraps at 360°.',k=>palette((12+4*k)%360,seq(5,i=>[(12+k*i)%360,72,55]))],

 ['coin-count','Coin Count','chance','Change the success probability across twelve independent trials.','Success probability',.05,.95,.01,.45,'Expected successes','A binomial model counts successes across twelve independent trials with the same probability. The expectation is 12p.',k=>bars(12*k,seq(13,i=>bin(12,i)*k**i*(1-k)**(12-i)))],
 ['arrival-count','Arrival Count','chance','Change the average number of events in a window.','Mean count λ',.2,8,.1,3,'Expected events','The Poisson model uses constant-rate independent arrivals. The chart displays counts 0–24 and omits the remaining tail.',k=>bars(k,seq(25,i=>poisson(k,i)))],
 ['waiting-time','Waiting Time','chance','Compare exponential survival curves at different rates.','Rate (events/min)',.1,2,.05,.65,'Median wait (min)','Under a constant arrival rate, P(T > t) = e^(−λt). The median is ln(2)/λ.',k=>curve(log(2)/k,profile(0,12,x=>exp(-k*x)))],
 ['first-hit','First Hit','chance','See how many trials it can take to get a first success.','Success probability',.1,.9,.01,.32,'Expected trials','Each trial is independent. The probability of first success on trial n is (1 − p)^(n−1)p. The chart displays trials 1–20.',k=>bars(1/k,seq(20,i=>(1-k)**i*k),1)],
 ['biased-die','Weighted Die','chance','Give the sixth face extra weight and inspect the new odds.','Weight for face six',.2,8,.1,3,'Expected roll','Faces 1–5 each weigh one. Face 6 has the selected weight. All weights are divided by their sum to obtain probabilities.',k=>bars((15+6*k)/(5+k),[1,1,1,1,1,k].map(v=>v/(5+k)),1)],

 ['midpoint-area','Midpoint Area','methods','Approximate the area under x² with rectangles.','Subinterval count',1,32,1,4,'Absolute area error','Each rectangle uses the height of x² at its midpoint. The exact integral from 0 to 1 is 1/3.',k=>{const pts=seq(k,i=>[i/k,(i+.5)**2/k**2]);return {...curve(abs(total(pts.map(p=>p[1]))/k-1/3),profile(0,1,x=>x*x)),steps:pts};}],
 ['trapezoid-area','Trapezoid Area','methods','Compare a piecewise straight approximation with x².','Subinterval count',1,24,1,4,'Absolute area error','The trapezoidal rule adds the areas under straight segments connecting sampled values of x². The exact area is 1/3.',k=>curve(1/(6*k*k),profile(0,1,x=>x*x),seq(k+1,i=>[i/k,(i/k)**2]))],
 ['euler-decay','Euler Decay','methods','See how step size changes a numerical decay curve.','Step count',2,32,1,6,'Error at t = 2','Forward Euler multiplies the state by 1 − h at each step for y′ = −y. The exact trajectory is e^(−t).',k=>curve(abs((1-2/k)**k-exp(-2)),profile(0,2,x=>exp(-x)),seq(k+1,i=>[2*i/k,(1-2/k)**i]))],
 ['linear-sine','Linear Sine','methods','Reconstruct a sine wave using straight segments.','Segment count',2,24,1,5,'Sampled maximum error','The estimate joins evenly spaced samples on one sine cycle. Error is evaluated on a 961-point grid.',k=>{const at=x=>sin(tau*x);const anchors=seq(k+1,i=>[i/k,at(i/k)]);const error=Math.max(...seq(961,i=>{const x=i/960,j=Math.min(k-1,floor(k*x)),u=k*x-j;return abs(at(x)-((1-u)*anchors[j][1]+u*anchors[j+1][1]));}));return curve(error,profile(0,1,at),anchors);}],
 ['finite-slope','Finite Slope','methods','Compare a secant slope with the derivative of a parabola.','Step size',.02,1,.01,.38,'Slope error','For f(x) = x², the forward difference at x = 1 is 2 + h. The true slope is 2, so the error is h.',k=>curve(k,profile(0,2.15,x=>x*x),[[1,1],[1+k,(1+k)**2]],[[0,-1],[2.15,3.3]])],

 ['capacity-gap','Capacity Gap','business','See when a growing backlog starts to shrink.','Daily capacity (jobs)',30,110,1,64,'Backlog after 14 days (jobs)','The synthetic queue starts with 120 jobs and receives 70 jobs per day. Backlog after each day is bounded below by zero.',k=>curve(Math.max(0,120+14*(70-k)),seq(15,i=>[i,Math.max(0,120+i*(70-k))]))],
 ['service-level','Service Level','business','Compare fulfilled demand against a fixed stock level.','Starting stock (units)',10,160,1,78,'Demand fulfilled on day one (%)','A one-day model serves the smaller of demand and available stock. The curve compares fulfillment over a range of demand levels. The readout uses 100 units of demand.',k=>curve(Math.min(k,100),profile(20,180,d=>100*Math.min(1,k/d)))],
 ['capacity-mix','Capacity Mix','business','Estimate throughput when two process stages have different capacities.','Stage A capacity (units/h)',20,160,1,70,'Line throughput (units/h)','Stage B runs at 85 units per hour. With a steady supply of work, the slower stage sets the line throughput.',k=>bars(Math.min(k,85),[k,85,Math.min(k,85)],0,['Stage A','Stage B','Line'])],
 ['return-pressure','Return Pressure','business','Explore how returns change retained orders.','Return rate (%)',0,50,1,14,'Orders kept from 250','The model applies one constant return percentage to every order volume. The readout shows the resulting expected number kept out of 250 orders.',k=>curve(250*(1-k/100),profile(0,500,x=>x*(1-k/100)),[[0,0],[500,500]])],
 ['funnel-lab','Funnel Lab','business','Trace the effect of checkout completion on the whole funnel.','Checkout completion (%)',10,100,1,62,'Purchases per 1,000 visits','Of 1,000 visits, 40% view an item and 25% of those start checkout. A configurable share of those sessions becomes a purchase.',k=>bars(k,[1000,400,100,k],0,['Visits','Item views','Checkouts','Purchases'])],
 ...newLabs,
 ...scenarioLabs,
 ...galleryModels,
 ...spatialLabs
];

function network(value,edges,highlight){return {value,edges,highlight};}
function palette(value,swatches){return {value,swatches};}
function bars(value,values,start=0,labels){return {value,bars:values,labels:labels??values.map((_,i)=>String(i+start))};}

export const references = {
  'waiting-time':['NIST Engineering Statistics Handbook','https://www.itl.nist.gov/div898/handbook/eda/section3/eda3667.htm'],
  'arrival-count':['OpenStax introductory business statistics','https://openstax.org/books/introductory-business-statistics/pages/5-3-the-exponential-distribution'],
  'midpoint-area':['OpenStax numerical integration','https://openstax.org/books/calculus-volume-2/pages/3-6-numerical-integration'],
  'trapezoid-area':['OpenStax numerical integration','https://openstax.org/books/calculus-volume-2/pages/3-6-numerical-integration']
};
