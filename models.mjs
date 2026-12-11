const {sin, cos, sqrt, atan2, hypot, PI} = Math;
export const turn = 2 * PI;
const point = (x, y) => [x, y];
const polar = (r, t, x = 0, y = 0) => [x + r*cos(t), y + r*sin(t)];
const deg = t => t * 180 / PI;
const line = (a,b,color=0) => ({a,b,color});
const disc = (p,r,color=0,t=0) => ({p,r,color,t});

export const exhibits = [
 ['slider-crank','Slider Crank','Convert a shaft turn into a piston stroke.','Rod length',2.5,1.35,3.4,'Slider position','u','#f5b66b','The offset of the slider from its pivot is r cos θ + √(L² − r² sin² θ). Increasing rod length makes the motion closer to a cosine. Stroke stays at 2r.'],
 ['scotch-yoke','Scotch Yoke','Follow a perfect cosine through a sliding slot.','Crank radius',1.1,.45,1.6,'Yoke position','u','#ff9790','The vertical slot absorbs the pin’s vertical movement. The yoke tracks only the horizontal component r cos θ.'],
 ['four-bar','Four-Bar Linkage','Watch a full turn become a rocking motion.','Crank length',.65,.35,.8,'Rocker angle','°','#9ee3b3','The moving joint is an intersection of two circles centered on the crank tip and fixed rocker pivot. This model uses the upper assembly branch, with a 3.2 u ground, 2.8 u coupler and 1.7 u rocker.'],
 ['geneva','Geneva Drive','See one continuous turn become a quarter-turn and a dwell.','Center spacing',2.4,1.6,3,'Wheel advance','°','#afafff','A four-slot external Geneva drive advances 90° per turn. At the engagement boundaries of ±45°, the pin moves tangent to the slot direction and the wheel speed falls to zero. The locking disc is omitted.'],
 ['trammel','Elliptic Trammel','Draw an ellipse with two perpendicular sliders.','Tracer beyond slider',.65,.15,1.1,'Tracer x-position','u','#83e1f4','Two points 1.5 u apart slide on perpendicular rails. A point a distance e beyond the second slider follows an ellipse with semiaxes e and 1.5 + e.'],
 ['quick-return','Quick Return','See why two strokes can take different amounts of time.','Crank radius',.8,.25,1.15,'Lever deviation','°','#f4a4db','A pin on a constant-speed crank slides along a pivoted lever. The two extremes occur when the lever is tangent to the pin circle. The short input arc takes less time than the long one.'],
 ['rack','Rack and Pinion','Turn angular motion into linear travel.','Pitch radius',.8,.4,1.05,'Rack displacement','u','#edda86','At the pitch line the ideal rack travels a distance rθ without slip. The model uses a reversible sweep so the rack remains in view. Teeth are schematic.'],
 ['cam','Cam and Follower','Program a rise and fall into a rotating profile.','Lift',.7,.2,1.05,'Follower lift','u','#edb4a0','A radial knife-edge follower samples a sinusoidal cam profile, with lift h(1 − cos θ)/2. Contact is enforced geometrically. Springs, friction and inertia are outside the model.'],
 ['tusi','Tusi Couple','Trace a straight line with two rolling circles.','Outer radius',2.2,1.4,2.6,'Tracer x-position','u','#9ce1cd','A circle half the radius of the fixed ring rolls inside it. A point on the inner circumference contributes a counter-rotating vector of equal length, canceling vertical motion.'],
 ['belt','Belt and Pulleys','Explore the trade-off between size and angular speed.','Driven radius',.94,.48,1.18,'Driven revolutions','rev','#accbff','An open, ideal belt turns both pulleys in the same direction. Matching belt speeds gives ω₂/ω₁ = r₁/r₂. The driver radius is 0.7 u. Belt stretch and slip are omitted.']
];

export function solve(id,t,k) {
  const origin = point(0,0);
  switch(id) {
    case 'slider-crank': {
      const o = point(-2,0), p = polar(1,t,...o);
      const x = cos(t) + sqrt(k*k-sin(t)**2), q = point(x-2,0);
      return {value:x,bars:[line(o,p),line(p,q,1)],discs:[disc(o,.32,2,t),disc(q,.23,1)],rails:[line(point(-.8,0),point(2.65,0))]};
    }
    case 'scotch-yoke': {
      const p = polar(k,t), x=p[0];
      return {value:x,bars:[line(origin,p),line([x,-1.8],[x,1.8],1),line([x,-1.8],[x+1.25,-1.8],1)],discs:[disc(origin,.36,2,t)],rails:[line([-2.7,-1.8],[2.8,-1.8])]};
    }
    case 'four-bar': {
      const o=[-1.6,0], fixed=[1.6,0], p=polar(k,t,...o);
      const dx=fixed[0]-p[0], dy=-p[1], d=hypot(dx,dy);
      const a=(2.8**2-1.7**2+d*d)/(2*d), h=sqrt(2.8**2-a*a);
      const q=[p[0]+(a*dx-h*dy)/d,p[1]+(a*dy+h*dx)/d];
      return {value:deg(atan2(q[1],q[0]-fixed[0])),bars:[line(o,p),line(p,q,1),line(q,fixed,2)],discs:[disc(o,.24),disc(fixed,.24,2)],rails:[line(o,fixed)]};
    }
    case 'geneva': {
      const a=t-PI, r=k/sqrt(2), p=polar(r,a,-k/2,0), c=[k/2,0];
      const engagement=Math.max(-PI/4,Math.min(PI/4,a));
      const deflection=atan2(r*sin(engagement),k-r*cos(engagement));
      const slots=Array.from({length:4},(_,i)=>{
        const angle=PI-deflection+i*PI/2;
        return line(polar(k*.22,angle,...c),polar(k*.74,angle,...c));
      });
      return {value:deg(deflection+PI/4),bars:[line([-k/2,0],p)],discs:[disc(c,k*.75,1),disc([-k/2,0],r*.86,2,a),disc(p,.075)],overlays:slots};
    }
    case 'trammel': {
      const p=[-1.5*cos(t),0],q=[0,1.5*sin(t)],s=[k*cos(t),(1.5+k)*sin(t)];
      return {value:s[0],bars:[line(p,q),line(q,s,1)],discs:[disc(p,.18,2),disc(q,.18,2),disc(s,.11)],rings:[Array.from({length:81},(_,i)=>[k*cos(i*turn/80),(1.5+k)*sin(i*turn/80)])],rails:[line([-2.35,0],[2.35,0]),line([0,-2.65],[0,2.65])]};
    }
    case 'quick-return': {
      const crank=[0,-.25], pivot=[0,-1.75], p=polar(k,t,...crank);
      const angle=atan2(p[1]-pivot[1],p[0]), q=polar(3.3,angle,...pivot);
      return {value:90-deg(angle),bars:[line(pivot,q,1),line(crank,p)],discs:[disc(crank,.25,2,t),disc(p,.12),disc(pivot,.22,2)],rings:[circle(crank,k)]};
    }
    case 'rack': {
      const a=1.2*sin(t), x=k*a;
      const teeth=Array.from({length:19},(_,i)=>line([x+(i-9)*.27,-.12],[x+(i-9)*.27+.1,-.02],1));
      return {value:x,bars:[line([x-2.48,-.21],[x+2.48,-.21],1),...teeth],discs:[disc([0,k],k,0,a)],rails:[line([-3.6,-.45],[3.6,-.45])]};
    }
    case 'cam': {
      const base=.9, lift=k*(1-cos(t))/2, y=base+lift;
      const profile=Array.from({length:97},(_,i)=>{
        const a=i*turn/96;
        return polar(base+k*(1-cos(a))/2,a+t+PI/2);
      });
      return {value:lift,plates:[profile],bars:[line([0,y],[0,y+.85],1)],discs:[disc(origin,.22,2,t)],rails:[line([0,.83],[0,2.9])]};
    }
    case 'tusi': {
      const c=polar(k/2,t), p=polar(k/2,-t,...c);
      return {value:p[0],bars:[line(origin,c,2),line(c,p)],discs:[disc(c,k/2,1,-t),disc(p,.11)],rings:[circle(origin,k)],rails:[line([-k,0],[k,0])]};
    }
    case 'belt': {
      const l=[-1.55,0],r=[1.55,0],ratio=.7/k,nx=(.7-k)/3.1,ny=sqrt(1-nx*nx);
      const rails=[-1,1].map(sign=>line([l[0]+nx*.7,sign*ny*.7],[r[0]+nx*k,sign*ny*k]));
      const a=atan2(ny,nx);
      const wrap=(center,radius,start,end)=>Array.from({length:41},(_,i)=>polar(radius,start+(end-start)*i/40,...center));
      return {value:t/turn*ratio,bars:[],discs:[disc(l,.7,0,t),disc(r,k,1,t*ratio)],rails,rings:[wrap(l,.7,a,turn-a),wrap(r,k,-a,a)]};
    }
    default: throw new Error('Unknown exhibit');
  }
}
function circle(center,radius) {
  return Array.from({length:81},(_,i)=>polar(radius,i*turn/80,...center));
}
