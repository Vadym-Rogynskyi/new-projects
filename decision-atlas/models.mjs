const n=(label,min,max,step,value,unit='')=>({label,min,max,step,value,unit});
const dollars=(label,value,max=1000000)=>n(label,0,max,100,value,'$');
const rate=(label,value,min=0,max=100)=>n(label,min,max,.5,value,'%');
const count=(label,value,max=10000,min=0)=>n(label,min,max,1,value);
const p=x=>x/100;
const per=(x,y)=>y?x/y:null;
const ratio=(x,y)=>y?100*x/y:null;
const usd=x=>x===null?'—':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(x);
const num=x=>x===null||!Number.isFinite(x)?'—':new Intl.NumberFormat('en-US',{maximumFractionDigits:3}).format(x);
const metric=(label,value,unit='')=>({label,value,unit});
const cash=(label,value)=>metric(label,value,'$');
const pct=(label,value)=>metric(label,value,'%');
const result=(metrics,heads,rows,caption,chart=true)=>({metrics,heads,rows,caption,chart});
const series=(end,fn)=>Array.from({length:end+1},(_,i)=>fn(i));
const fixedPayment=(principal,r,n)=>r?principal*r/(-Math.expm1(-n*Math.log1p(r))):principal/n;

function tool(id,title,topic,summary,inputs,method,assumption,question,run){
  return {id,title,topic,summary,inputs,method,assumption,question,run};
}

export const finance=[
tool('discounted-cash-flow','Discounted Cash Flow','Valuation','Value a five-year cash-flow stream and its terminal value.',[dollars('Year-one cash flow',35000),rate('Annual cash-flow growth',8,-40,40),rate('Discount rate',12,2,40),rate('Terminal growth',2,-5,15)],'PV = Σ FCFₜ ÷ (1+r)ᵗ. Terminal value at year 5 = FCF₅(1+g) ÷ (r−g).','Annual cash flows occur at year end. The terminal estimate requires r > g.','How much of the value comes from the terminal assumption?',([f,g,r,t])=>{
 const rows=series(4,i=>[i+1,f*(1+p(g))**i,f*(1+p(g))**i/(1+p(r))**(i+1)]);
 const explicit=rows.reduce((s,row)=>s+row[2],0),term=r>t?rows.at(-1)[1]*(1+p(t))/p(r-t)/(1+p(r))**5:null;
 return result([cash('Estimated value',term===null?null:explicit+term),cash('Explicit cash flows',explicit),pct('Terminal share',term===null?null:ratio(term,term+explicit))],['Year','Cash flow ($)','Present value ($)'],rows,term===null?'Terminal growth must be below the discount rate. The explicit cash flows are still shown.':'Compare nominal and discounted cash flows year by year.');
}),
tool('capital-budget','Capital Budget NPV','Valuation','Compare project cash flows with a hurdle rate.',[dollars('Upfront cost',90000),dollars('Annual inflow',26000),rate('Hurdle rate',10,0,50),count('Years',5,20,1)],'NPV = −I + Σ C ÷ (1+r)ᵗ.','Annual net inflow stays fixed. Payback is simple and undiscounted.','How far can annual cash inflow fall before NPV turns negative?',([i,c,r,y])=>{
 let balance=-i;const rows=series(y,t=>[t,t?c/(1+p(r))**t:-i,t?balance+=c/(1+p(r))**t:balance]);
 return result([cash('Net present value',balance),metric('Simple payback',per(i,c),'years'),cash('Initial outlay',i)],['Year','Discounted flow ($)','Cumulative PV ($)'],rows,'Check where cumulative present value crosses zero.');
}),
tool('bond-price','Bond Price and Duration','Valuation','Reprice a fixed-coupon bond and estimate rate exposure.',[n('Face value',100,10000,100,1000,'$'),rate('Annual coupon',5,0,18),rate('Yield',6,0,25),count('Years',8,30,1)],'Price = Σ cash flow ÷ (1+y)ᵗ. Macaulay duration weights times by PV. Modified duration = Macaulay ÷ (1+y).','One coupon per year. The final flow includes face value.','What happens to price and duration as yield rises?',([f,c,y,n])=>{
 const rows=series(n-1,i=>{let t=i+1,flow=f*p(c)+(t===n?f:0);return [t,flow,flow/(1+p(y))**t];});
 const price=rows.reduce((s,x)=>s+x[2],0),mac=rows.reduce((s,x)=>s+x[0]*x[2],0)/price;
 return result([cash('Bond price',price),metric('Macaulay duration',mac,'years'),metric('Modified duration',mac/(1+p(y)))],['Year','Flow ($)','Present value ($)'],rows,'The maturity payment has both principal and coupon.');
}),
tool('loan-amortization','Loan Amortization','Household finance','Open up each installment into principal and interest.',[dollars('Loan amount',240000),rate('Annual nominal rate',6,0,25),count('Loan term',20,35,1)],'Payment = P·r ÷ [1−(1+r)⁻ⁿ]. Monthly interest = balance × r.','Fixed annual nominal rate, monthly compounding, no fees or prepayments.','When does principal paid exceed interest paid?',([principal,a,y])=>{
 const r=p(a)/12,N=y*12,pay=fixedPayment(principal,r,N);let bal=principal,total=0;const rows=[];
 for(let j=1;j<=N;j++){const interest=bal*r,paid=pay-interest;total+=interest;bal=Math.max(0,bal-paid);rows.push([j,paid,interest,bal]);}
 return result([cash('Monthly payment',pay),cash('Total interest',total),cash('Total repaid',principal+total)],['Month','Principal paid ($)','Interest paid ($)','Balance ($)'],rows,'Each monthly row shows how the principal and interest mix changes.');
}),
tool('mortgage-refinance','Refinance Break-Even','Household finance','Compare the payment savings and upfront cost of refinancing.',[dollars('Remaining principal',220000),rate('Current rate',7,0,20),rate('New rate',5.5,0,20),count('Remaining years',20,35,1),dollars('Closing costs',5000,30000)],'Cash-flow break-even = closing costs ÷ monthly payment savings.','Same term for both loans. Closing costs are paid in cash. Taxes, equity and discounting are omitted.','Will the monthly savings recover the fees within your assumed holding period?',([a,b,c,y,d])=>{
 const old=fixedPayment(a,p(b)/12,y*12),fresh=fixedPayment(a,p(c)/12,y*12),save=old-fresh;
 return result([cash('Current payment',old),cash('New payment',fresh),metric('Cash-flow break-even',save>0?Math.ceil(d/save):null,'months')],['Year','Cumulative net savings ($)'],series(y,i=>[i,12*i*save-d]),'Positive net savings begin where the line crosses zero.');
}),
tool('compound-growth','Compound Growth','Household finance','Separate deposits from their hypothetical growth.',[dollars('Starting balance',10000),n('Monthly deposit',0,10000,25,400,'$'),rate('Effective annual return',7,-20,25),count('Years',15,40,1)],'Monthly balance = prior balance × (1+annual return)^(1/12) + deposit.','Deposits occur at month end. The constant return is hypothetical and excludes taxes and fees.','What share of ending value comes from deposits versus modeled growth?',([b,d,r,y])=>{
 const factor=(1+p(r))**(1/12);let balance=b;const rows=[[0,b,b]];
 for(let m=1;m<=y*12;m++){balance=balance*factor+d;if(m%12===0)rows.push([m/12,b+m*d,balance]);}
 return result([cash('Ending balance',balance),cash('Deposits',b+12*y*d),cash('Modeled gain',balance-b-12*y*d)],['Year','Deposited ($)','Balance ($)'],rows,'The gap between both lines is the modeled investment gain or loss.');
}),
tool('inflation-path','Inflation and Purchasing Power','Household finance','Translate nominal future dollars into today’s purchasing power.',[dollars('Starting amount',50000),rate('Nominal growth',4,-10,20),rate('Inflation',3,-8,20),count('Years',12,40,1)],'Real future value = starting amount × [(1+nominal growth)/(1+inflation)]ᵗ.','Growth and inflation rates are constant assumptions.','When does a rising nominal balance buy less in real terms?',([a,g,f,y])=>{
 const rows=series(y,i=>[i,a*(1+p(g))**i,a*((1+p(g))/(1+p(f)))**i]);
 return result([cash('Nominal ending value',rows.at(-1)[1]),cash('Real ending value',rows.at(-1)[2]),pct('Real annual growth',100*((1+p(g))/(1+p(f))-1))],['Year','Nominal ($)','Today’s dollars ($)'],rows,'Compare the two ending values to isolate the modeled inflation effect.');
}),
tool('budget-runway','Cash Runway','Operating finance','Track a simplified cash balance through changing monthly burn.',[dollars('Opening cash',180000),dollars('Monthly inflow',26000),dollars('Monthly outflow',41000),rate('Monthly outflow growth',1,-10,15)],'Cashₜ = Cashₜ₋₁ + fixed inflow − opening outflow × (1+growth)ᵗ⁻¹.','Twelve monthly periods. Negative cash represents a modeled financing gap.','In which month would the business first need more cash?',([a,b,c,g])=>{
 let bal=a;const rows=series(12,i=>[i,i?bal+=b-c*(1+p(g))**(i-1):bal]);
 return result([cash('Closing cash',bal),metric('First negative month',rows.find(row=>row[1]<0)?.[0]??null),cash('Opening monthly net flow',b-c)],['Month','Cash balance ($)'],rows,'The first negative monthly balance indicates a modeled shortfall.');
}),
tool('unit-economics','Unit Economics','Operating finance','Measure contribution per sale and the sales needed to cover fixed cost.',[n('Price',1,1500,1,90,'$'),n('Variable cost',0,1500,1,38,'$'),dollars('Monthly fixed costs',12000),count('Monthly units',375,3000)],'Contribution = price − variable cost. Profit = units × contribution − fixed costs.','Price, variable cost and fixed cost are constant throughout the volume range.','What if the unit margin erodes as sales volume rises?',([a,b,c,v])=>{
 const m=a-b,be=m>0?Math.ceil(c/m):c===0?0:null;
 return result([cash('Contribution per unit',m),metric('Break-even units',be),cash('Monthly operating result',v*m-c)],['Units','Revenue ($)','Total cost ($)'],series(10,i=>{const u=Math.round(i*Math.max(v,(be??0),100)/8);return [u,u*a,c+u*b];}),'The intersection of revenue and cost marks break-even.');
}),
tool('cash-conversion','Cash Conversion Cycle','Operating finance','Connect inventory, collections, and payment days to operating cash.',[count('Days inventory held',45,180),count('Days to collect',30,180),count('Days to pay',35,180),dollars('Annual sales',520000,5000000),dollars('Annual cost of sales',300000,5000000)],'CCC = DIO + DSO − DPO. Inventory and payables use daily cost of sales. Receivables use daily sales.','365-day year and steady sales and cost rates. Operating working capital excludes cash and debt.','Which days assumption frees the most cash per day changed?',([i,r,pay,s,c])=>result([metric('Cash conversion cycle',i+r-pay,'days'),cash('Operating working capital',(i-pay)*c/365+r*s/365),cash('Receivables',r*s/365)],['Component','Estimated balance ($)'],[['Inventory',i*c/365],['Receivables',r*s/365],['Payables offset',-pay*c/365]],'Payables reduce the operating working-capital requirement.')),
tool('churn-ltv','Subscription LTV','Operating finance','Model subscription margin, acquisition payback, and churn sensitivity.',[n('Revenue per customer per month',5,1000,1,75,'$'),rate('Gross margin',70),n('Monthly churn',.5,30,.5,4,'%'),n('Acquisition cost',0,3500,5,240,'$')],'Undiscounted contribution LTV = monthly gross profit ÷ monthly churn.','Constant independent monthly churn. The 12-month table starts with one customer and recognizes first-month contribution.','How much does a small rise in churn reduce estimated lifetime value?',([a,b,c,d])=>{
 const m=a*p(b),L=m/p(c);return result([cash('Contribution LTV',L),metric('LTV / acquisition cost',per(L,d),'×'),metric('CAC payback',per(d,m),'months')],['Month','Active probability (%)','Expected margin ($)'],series(11,i=>[i+1,100*(1-p(c))**i,m*(1-p(c))**i]),'The cohort contribution falls with the modeled probability of remaining active.');
}),
tool('portfolio-correlation','Two-Asset Risk','Risk analytics','Explore how correlation changes modeled portfolio volatility.',[rate('Weight in asset A',60),rate('Asset A volatility',22),rate('Asset B volatility',12),n('Correlation',-1,1,.05,.35)],'σp² = w²σA² + (1−w)²σB² + 2w(1−w)σAσBρ.','Annualized volatilities and correlation are hypothetical and constant.','Which mix minimizes volatility under the selected correlation?',([w,a,b,r])=>{
 const v=x=>Math.sqrt(Math.max(0,(p(x)*a)**2+((1-p(x))*b)**2+2*p(x)*(1-p(x))*a*b*r));
 const rows=series(20,i=>[i*5,v(i*5)]),min=rows.reduce((res,row)=>row[1]<res[1]?row:res);
 return result([pct('Selected portfolio volatility',v(w)),pct('Lowest grid volatility',min[1]),pct('Weight at grid minimum',min[0])],['Asset A weight (%)','Volatility (%)'],rows,'The minimum is calculated over the displayed 5-point weight increments.');
}),
tool('drawdown-recovery','Drawdown Recovery','Risk analytics','Translate a loss into the gain needed to return to the previous peak.',[dollars('Previous peak',100000),n('Drawdown',0,95,1,30,'%'),rate('Annual recovery rate',10,0,50)],'Required gain = 1 ÷ (1−drawdown) − 1. Years = log(peak/trough) ÷ log(1+growth).','A constant positive recovery rate is hypothetical. A zero peak has no meaningful recovery rate.','Why is a 50% loss followed by a 50% gain still below the original peak?',([a,d,r])=>{
 const b=a*(1-p(d)),g=a?100*(1/(1-p(d))-1):null,t=!a?null:d===0?0:r>0?Math.log(1/(1-p(d)))/Math.log1p(p(r)):null;
 return result([cash('Trough value',b),pct('Required gain',g),metric('Recovery time',t,'years')],['Year','Recovery path ($)','Previous peak ($)'],series(12,i=>[i,b*(1+p(r))**i,a]),'The recovery path is illustrative and capped at 12 years in the chart.');
}),
tool('scenario-weighted-loss','Expected Credit Loss','Risk analytics','Compare probability-weighted credit losses under three scenarios.',[dollars('Exposure',125000),rate('Base default probability',4),rate('Loss given default',45),rate('Downside scenario weight',25,0,80)],'Expected loss = exposure × default probability × loss severity. The scenario weights sum to 100%.','Upside has 20% weight. Downside probability is twice base and capped at 100%. Upside is half base.','Does a low base default probability still produce material expected loss?',([e,d,l,w])=>{
 const rows=[['Upside',20,d/2],['Base',80-w,d],['Downside',w,Math.min(100,d*2)]].map(([name,weight,pd])=>[name,weight,pd,e*p(weight)*p(pd)*p(l)]);
 return result([cash('Weighted expected loss',rows.reduce((s,x)=>s+x[3],0)),cash('Exposure',e),pct('Loss severity',l)],['Scenario','Weight (%)','Default probability (%)','Weighted loss ($)'],rows,'Scenario rows show their separate contributions to aggregate loss.');
}),
tool('fund-fee-drag','Fund Fee Drag','Risk analytics','Compare two funds under the same hypothetical gross return.',[dollars('Initial investment',80000),rate('Gross annual return',7,-20,20),n('Fund A fee',0,4,.05,.2,'%'),n('Fund B fee',0,4,.05,1.1,'%'),count('Years',20,40,1)],'End-of-year wealth = prior wealth × (1+gross return) × (1−annual fee).','Same gross return each year. Annual fees are applied at year end. Taxes are omitted.','How does a one-point fee difference compound over decades?',([a,r,f,g,y])=>{
 const rows=series(y,i=>[i,a*((1+p(r))*(1-p(f)))**i,a*((1+p(r))*(1-p(g)))**i]);
 return result([cash('Fund A ending',rows.at(-1)[1]),cash('Fund B ending',rows.at(-1)[2]),cash('Ending difference',rows.at(-1)[1]-rows.at(-1)[2])],['Year','Fund A ($)','Fund B ($)'],rows,'The comparison isolates fees under the same assumed gross return.');
}),
tool('fx-invoice','FX Invoice Exposure','Risk analytics','Compare an unhedged invoice with a fixed-rate partial hedge.',[dollars('Invoice in foreign currency',85000),n('Agreed hedge rate',.2,3,.01,1.1),n('Actual spot rate',.2,3,.01,1.03),rate('Hedged share',65)],'Home proceeds = invoice × [(hedged share × hedge rate) + (unhedged share × spot)].','Rates are home currency per foreign unit. Fees, collateral and basis effects are omitted.','How much spot-rate sensitivity remains with a partial hedge?',([f,h,s,w])=>{
 const proceeds=x=>f*(h*p(w)+x*(1-p(w)));
 return result([cash('Partially hedged proceeds',proceeds(s)),cash('Unhedged proceeds',f*s),cash('Difference',proceeds(s)-f*s)],['Spot rate','Partially hedged ($)','Unhedged ($)'],series(10,i=>{const x=s*(.8+i*.04);return [x,proceeds(x),f*x];}),'The spread between the two series depends on the realized spot rate.');
}),
tool('pricing-sensitivity','Price and Demand','Operating finance','Test a linear demand response to a price change.',[n('Base price',5,1000,1,80,'$'),count('Base units',600,5000),n('Variable cost',0,1000,1,35,'$'),n('Elasticity magnitude',0,4,.1,1.4),rate('Price change',10,-50,50)],'Units = max(0, base units × [1−elasticity × proportional price change]).','Linear demand is a local approximation. Fractional units represent expectations.','Can revenue rise while contribution falls?',([b,v,c,e,d])=>{
 const get=x=>{const price=b*(1+p(x)),units=Math.max(0,v*(1-e*p(x)));return [price,units,price*units,(price-c)*units];};
 const [,units,rev,m]=get(d);
 return result([metric('Expected units',units),cash('Revenue',rev),cash('Contribution',m)],['Price change (%)','Revenue ($)','Contribution ($)'],series(10,i=>{const x=i*10-50,r=get(x);return [x,r[2],r[3]];}),'Try different elasticity values before interpreting the modeled optimum.');
}),
tool('discount-comparison','Discount and Margin','Operating finance','Find the extra units required to preserve gross profit during a discount.',[n('List price',1,1000,1,100,'$'),n('Unit cost',0,1000,1,55,'$'),rate('Discount',15,0,95),count('Baseline units',200,6000)],'Required sales = baseline gross profit ÷ promoted contribution per unit.','This model holds variable cost fixed and assumes positive baseline contribution for a meaningful target.','How quickly do required sales increase as margin approaches zero?',([a,c,d,u])=>{
 const base=(a-c)*u,margin=a*(1-p(d))-c,goal=base>=0&&margin>0?Math.ceil(base/margin):null;
 return result([cash('Promotion contribution',margin),metric('Required units',goal),cash('Baseline gross profit',base)],['Units','Baseline gross profit ($)','Promotion gross profit ($)'],series(12,i=>{const x=Math.round(i*Math.max(u,goal??0,1)/10);return [x,base,x*margin];}),'Where the two lines cross, promotion contribution matches baseline profit.');
})
];

const area=(label,value)=>({label,value,type:'text'});
const values=text=>String(text).trim().split(/[\s,;]+/).filter(s=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)).map(Number).filter(x=>Number.isFinite(x)&&Math.abs(x)<=1e12).slice(0,500);
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const quantile=(a,q)=>{if(!a.length)return null;const t=(a.length-1)*q,i=Math.floor(t);return a[i]+(t-i)*((a[i+1]??a[i])-a[i]);};
const sample='12, 15, 16, 14, 18, 19, 16, 21, 22, 26, 24, 29';
const levels=['Very low','Low','Moderate','High'];
const pctRows=(labels,arr)=>labels.map((name,i)=>[name,arr[i]]);
const phi=x=>{const t=1/(1+.2316419*Math.abs(x));const q=.39894228*Math.exp(-x*x/2)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>=0?1-q:q;};

export const analytics=[
tool('distribution-inspector','Distribution Inspector','Exploratory analysis','Paste a numeric series to profile its spread and shape.',[area('Numeric values',sample),count('Histogram bins',6,24,2)],'Quantiles interpolate between sorted ranks. Sample standard deviation divides by n−1.','Invalid tokens are skipped. The first 500 valid values are analyzed.','Is the mean being pulled away from the median?',([s,b])=>{
 const a=values(s).sort((x,y)=>x-y),m=mean(a),w=a.length?(a.at(-1)-a[0])/b:0,counts=Array(b).fill(0);for(const x of a)counts[w?Math.min(b-1,Math.floor((x-a[0])/w)):0]++;
 return result([metric('Count',a.length),metric('Mean',m),metric('Median',quantile(a,.5)),metric('Sample SD',a.length>1?Math.sqrt(a.reduce((q,x)=>q+(x-m)**2,0)/(a.length-1)):null)],['Bin','Frequency'],a.length?counts.map((c,i)=>[num(a[0]+i*w)+' to '+num(a[0]+(i+1)*w),c]):[],'Bins are left-closed, with the final bin including the maximum.');
}),
tool('outlier-fences','Outlier Fences','Exploratory analysis','Find potential outliers using an adjustable interquartile fence.',[area('Numeric values',sample+', 72, -8'),n('IQR multiplier',.5,4,.1,1.5)],'Fence = Q₁ − k·IQR and Q₃ + k·IQR.','A flag identifies a point to investigate. Sorting is used for quartiles and original order is preserved in the table.','Which flags persist as you widen the fence?',([s,k])=>{
 const a=values(s),b=[...a].sort((x,y)=>x-y),q=quantile(b,.25),z=quantile(b,.75),gap=z-q,l=q-k*gap,h=z+k*gap;
 return result([metric('Lower fence',a.length?l:null),metric('Upper fence',a.length?h:null),metric('Flagged',a.filter(x=>x<l||x>h).length)],['Observation','Value','Lower fence','Upper fence','Status'],a.map((x,i)=>[i+1,x,l,h,x<l||x>h?'Review':'Within fence']),'The numeric fences provide context for each flagged point.');
}),
tool('moving-average','Moving Average Signal','Time series','Smooth noisy observations and compare recent momentum.',[area('Series in time order',sample),count('Trailing window',4,25,1)],'Each trailing average uses up to k observations ending at the current point.','Early windows use available history. Invalid entries are skipped rather than treated as missing periods.','How does a wider window trade responsiveness for stability?',([s,k])=>{
 const a=values(s),rows=a.map((x,i)=>[i+1,x,mean(a.slice(Math.max(0,i-k+1),i+1))]);
 return result([metric('Last observation',a.at(-1)??null),metric('Last trailing average',rows.at(-1)?.[2]??null),metric('Observations',a.length)],['Period','Observed','Smoothed'],rows,'The two lines show smoothing lag and noise reduction.');
}),
tool('exponential-forecast','Exponential Forecast','Time series','Fit a simple one-step forecast and see the errors.',[area('Series in time order',sample),n('Smoothing weight',0,1,.05,.35)],'Forecastₜ₊₁ = α·actualₜ + (1−α)·forecastₜ.','The first observation initializes the forecast. Error metrics exclude the initialization row. No trend or seasonality.','Which α gives a lower error on this specific series?',([s,k])=>{
 const a=values(s);let fit=a[0];const rows=a.map((x,i)=>{const row=[i+1,x,i?fit:null,i?x-fit:null];fit=k*x+(1-k)*fit;return row;});
 return result([metric('Next forecast',fit??null),metric('Mean absolute error',mean(rows.slice(1).map(x=>Math.abs(x[3])))),metric('Observations',a.length)],['Period','Actual','Forecast','Error'],rows,'Errors shown here are sequential one-step errors.');
}),
tool('linear-fit','Linear Fit Studio','Exploratory analysis','Fit ordinary least squares to pairs of numeric sequences.',[area('X values','1,2,3,4,5,6,7,8'),area('Y values','3,4,6,6,9,10,10,14')],'Slope = Σ(x−x̄)(y−ȳ) ÷ Σ(x−x̄)². Residuals are observed minus fitted.','The shorter series sets usable row count. Pair positions are assigned after invalid tokens are skipped.','Does a high R² hide a curved or uneven residual pattern?',([x,y])=>{
 const a=values(x),b=values(y),N=Math.min(a.length,b.length),u=a.slice(0,N),v=b.slice(0,N),mx=mean(u),my=mean(v);
 const ssx=u.reduce((s,z)=>s+(z-mx)**2,0),sxy=u.reduce((s,z,i)=>s+(z-mx)*(v[i]-my),0),slope=per(sxy,ssx),intercept=slope===null?null:my-slope*mx;
 const rows=u.map((x,i)=>{const yhat=slope===null?null:intercept+slope*x;return [x,v[i],yhat,yhat===null?null:v[i]-yhat];}).sort((x,y)=>x[0]-y[0]);
 const sst=v.reduce((s,z)=>s+(z-my)**2,0),sse=rows.reduce((s,z)=>s+(z[3]??0)**2,0);
 return result([metric('Slope',slope),metric('Intercept',intercept),metric('R²',slope!==null&&sst?1-sse/sst:null)],['X','Observed Y','Fitted Y','Residual'],rows,'Sort follows X, so the fitted series can be read left to right.');
}),
tool('ab-lift','A/B Difference','Experiments','Estimate conversion lift and a rough confidence interval.',[count('A exposures',1000,10000,1),count('A conversions',120,10000),count('B exposures',1000,10000,1),count('B conversions',148,10000)],'Difference uses observed proportions. The 95% interval uses the unpooled normal approximation.','Assumes independent trials. With fewer than 10 successes or failures in either group, the interval is withheld.','Does the interval include no difference?',([a,b,c,d])=>{
 if(b>a||d>c)return result([pct('Absolute lift',null)],['Group','Rate (%)'],[],'Conversions must be less than or equal to exposures.');
 const x=b/a,y=d/c,e=Math.min(b,a-b,d,c-d)>=10?1.96*Math.sqrt(x*(1-x)/a+y*(1-y)/c):null;
 return result([metric('Absolute lift',100*(y-x),'pp'),pct('Relative lift',x?(y/x-1)*100:null),metric('95% lower bound',e===null?null:100*(y-x-e),'pp'),metric('95% upper bound',e===null?null:100*(y-x+e),'pp')],['Group','Rate (%)','Exposures','Conversions'],[['A',100*x,a,b],['B',100*y,c,d]],e===null?'Small cell counts make the normal interval unreliable.':'Use practical importance as well as statistical uncertainty.');
}),
tool('sample-size','Sample Size Planner','Experiments','Approximate a per-arm sample target for a conversion experiment.',[n('Baseline conversion',1,95,.5,12,'%'),n('Absolute lift to detect',.5,20,.5,3,'pp'),n('Target power',50,99,1,80,'%')],'Uses the normal approximation for two independent proportions and a two-sided 5% significance level.','Equal allocation, fixed horizon, no clustering or multiple-test correction.','What is the sample cost of detecting a smaller lift?',([b,d,w])=>{
 const z=Array.from({length:500},(_,i)=>i/100).find(x=>phi(x)>=p(w))??5;
 const target=delta=>{const a=p(b),c=a+p(delta),m=(a+c)/2;return c<1?Math.ceil((1.96*Math.sqrt(2*m*(1-m))+z*Math.sqrt(a*(1-a)+c*(1-c)))**2/p(delta)**2):null;};
 return result([metric('Per-arm target',target(d)),metric('Combined target',target(d)===null?null:2*target(d)),metric('Minimum lift',d,'pp')],['Lift (pp)','Participants per arm'],[.5,1,1.5,2].map(f=>[d*f,target(d*f)]),'Targets are planning approximations. Impossible alternative rates are blank.');
}),
tool('binomial-risk','Binomial Outcomes','Experiments','Calculate the chance of reaching a success threshold.',[count('Independent trials',20,120,1),rate('Success probability',40),count('At least this many successes',10,120)],'Start with one probability mass at zero. For each trial, update mass using success and failure transitions.','Trials are independent and have the same probability. A threshold above trial count has zero chance.','How does the shape change as probability moves away from 50%?',([n,s,k])=>{
 const a=Array(n+1).fill(0);a[0]=1;const x=p(s);for(let i=1;i<=n;i++)for(let j=i;j>=0;j--)a[j]=a[j]*(1-x)+(j?a[j-1]*x:0);
 return result([pct('At least threshold',100*a.slice(k).reduce((z,v)=>z+v,0)),metric('Expected successes',n*x),metric('Standard deviation',Math.sqrt(n*x*(1-x)))],['Successes','Probability (%)'],a.map((v,i)=>[i,100*v]),'Probability is reported for every possible success count.');
}),
tool('funnel-dropoff','Funnel Drop-off','Product analytics','Track where visitors are lost from a four-stage funnel.',[count('Visitors',6500,1000000),rate('Product view rate',55),rate('Checkout start rate',35),rate('Checkout completion rate',62)],'Multiply each transition rate by the prior stage. Relative lift sensitivity changes one transition at a time.','Rates are conditional. Fractional results are expected counts.','Which stage would recover the most orders from a 5-point rate lift?',([v,...r])=>{
 const a=[v];for(const x of r)a.push(a.at(-1)*p(x));
 const names=['Visit','Product view','Checkout start','Order'];
 const effects=r.map((x,i)=>v*r.reduce((z,w,j)=>z*p(i===j?Math.min(100,w+5):w),1)-a[3]);
 return result([metric('Expected orders',a[3]),pct('End-to-end conversion',ratio(a[3],v)),metric('Largest 5-point lift',Math.max(...effects),'orders')],['Stage','Expected count','Lost before stage','Orders from +5 pp'],names.map((name,i)=>[name,a[i],i?a[i-1]-a[i]:null,i?effects[i-1]:null]),'A modeled lift changes one transition and keeps the others fixed.');
}),
tool('cohort-retention','Cohort Retention Curve','Product analytics','Analyze a pasted cohort count series against its starting size.',[area('Cohort counts','1000, 820, 690, 605, 540, 498, 470, 448'),n('Target retained',0,100,1,55,'%')],'Cohort retention = active count ÷ period-zero size. The target appears as a horizontal line.','Counts must be nonnegative. Rising counts are shown as entered and can represent reactivation or mixed cohorts.','Which transition loses the most users?',([s,t])=>{
 const a=values(s).filter(v=>v>=0),base=a[0],rows=a.map((v,i)=>[i,ratio(v,base),t,i?a[i-1]-v:null]);
 return result([pct('Latest retention',ratio(a.at(-1),base)),metric('First period below target',rows.find(r=>r[1]!==null&&r[1]<t)?.[0]??null),metric('Starting cohort',base??null)],['Period','Retention (%)','Target (%)','Users lost'],rows,'The table keeps user losses separate from percentage retention.');
}),
tool('capacity-queue','Service Queue','Operations analytics','Model a simple single-server queue and its waiting time.',[n('Arrivals per hour',0,50,.25,18),n('Service rate per hour',.25,60,.25,24)],'M/M/1 utilization = λ/μ. Expected queue wait = λ ÷ [μ(μ−λ)].','Poisson arrivals, exponential service, steady state, and a single server. No finite steady-state wait when λ ≥ μ.','How does waiting time react as utilization approaches 100%?',([a,b])=>{
 const wait=(x,m)=>x<m?60*x/(m*(m-x)):null;
 return result([pct('Utilization',100*a/b),metric('Expected queue wait',wait(a,b),'min'),metric('Expected in-system time',a<b?60/(b-a):null,'min')],['Arrivals per hour','Wait (min)'],series(18,i=>{const x=b*i/19;return [x,wait(x,b)];}),a>=b?'The selected arrival rate meets or exceeds capacity.':'Wait increases nonlinearly as arrival rate approaches service capacity.');
}),
tool('reorder-point','Reorder Point','Operations analytics','Combine expected lead-time demand and safety stock.',[n('Mean daily demand',0,500,1,75),n('Daily demand SD',0,250,1,20),count('Lead time',8,45,1),n('Service z-score',0,3.5,.05,1.65)],'Reorder point = μL + zσ√L.','Constant lead time and independent daily demand. Normal approximation applies to lead-time demand.','How does uncertainty grow as lead time increases?',([a,s,l,z])=>{
 const safety=t=>z*s*Math.sqrt(t);
 return result([metric('Reorder point',Math.ceil(a*l+safety(l)),'units'),metric('Safety stock',Math.ceil(safety(l)),'units'),pct('Approximate service level',100*phi(z))],['Lead time (days)','Mean demand','With safety stock'],series(20,i=>[i,a*i,a*i+safety(i)]),'The plotted raw threshold is rounded up for the selected reorder point.');
}),
tool('pareto-rank','Pareto Concentration','Exploratory analysis','Rank contributions and measure cumulative concentration.',[area('Category totals','430, 310, 150, 84, 74, 38, 28, 12'),rate('Coverage target',80)],'Sort totals descending and divide the cumulative sum by the total.','Nonnegative numeric entries only. Labels reflect original positions.','How many categories account for most of the total?',([s,k])=>{
 const a=values(s).map((v,i)=>[i+1,v]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]),sum=a.reduce((z,v)=>z+v[1],0);let cum=0;
 const rows=a.map(([i,v])=>['Item '+i,v,ratio(cum+=v,sum)]);
 return result([metric('Total contribution',sum),metric('Items to target',sum?rows.findIndex(x=>x[2]>=k)+1||null:null),pct('Top item share',ratio(a[0]?.[1]??0,sum))],['Ranked item','Contribution','Cumulative share (%)'],rows,'Select the cumulative column to see where coverage reaches the target.');
}),
tool('process-monitor','Process Control Check','Operations analytics','Use a baseline period to flag changed observations.',[area('Process measurements',sample+', 43, 31'),count('First N points as baseline',8,50,2),n('Control width (SD)',1,4,.1,3)],'Limits = baseline average ± k·sample SD. Out-of-limit points are flagged only after baseline.','This is a screening view for individual observations. It does not implement a formal I-MR control chart.','Which observations move beyond the baseline’s typical range?',([s,n,k])=>{
 const a=values(s),base=a.slice(0,n),m=mean(base),dev=base.length>1?Math.sqrt(base.reduce((s,v)=>s+(v-m)**2,0)/(base.length-1)):null,l=dev===null?null:m-k*dev,h=dev===null?null:m+k*dev;
 const rows=a.map((v,i)=>[i+1,v,l,h,i<n?'Baseline':l!==null&&(v<l||v>h)?'Review':'Within limit']);
 return result([metric('Baseline mean',m),metric('Baseline SD',dev),metric('Review flags',rows.filter(r=>r.at(-1)==='Review').length)],['Period','Observation','Lower','Upper','Status'],rows,'Baseline limits remain fixed when the later measurements change.');
}),
tool('data-quality','Data Quality Profile','Data preparation','Check one pasted column for blanks, duplicates, and unexpected types.',[area('One value per line','100\n87\n100\n\nN/A\n74\n15x\n93')],'Trim each line, flag blanks, identify duplicate values after the first, and test numeric conversions.','Whitespace is trimmed. Numeric formats use plain decimal notation. Duplicate and type issue counts can overlap.','Are blanks or duplicate values creating the larger cleaning workload?',([s])=>{
 const seen=new Set(),rows=String(s).split(/\r?\n/).slice(0,500).map((x,i)=>{x=x.trim();const kind=!x?'Blank':/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(x)?'Numeric':'Text';const dup=x&&seen.has(x);if(x)seen.add(x);return [i+1,x,kind,dup?'Duplicate':''];});
 return result([metric('Blank rows',rows.filter(x=>x[2]==='Blank').length),metric('Text rows',rows.filter(x=>x[2]==='Text').length),metric('Duplicates',rows.filter(x=>x[3]).length)],['Row','Value','Type','Duplicate flag'],rows,'Up to 500 rows are profiled in your browser.',false);
}),
tool('weighted-score','Weighted Scorecard','Decision analytics','Compare three options when decision criteria have competing weights.',[rate('Quality weight',45),rate('Speed weight',35),rate('Cost weight',20),n('Option A quality',0,100,1,88)],'Weighted score = sum(value × weight) ÷ total weight.','Higher is better for all three factors. Scores for the remaining factors are illustrative fixed inputs.','Which ranking changes if speed matters more than quality?',([q,s,c,a])=>{
 const rows=[['A',a,74,66],['B',72,91,74],['C',80,60,96]].map(([x,y,z,w])=>[x,y,z,w,per(q*y+s*z+c*w,q+s+c)]);
 const best=[...rows].sort((a,b)=>(b[4]??-1)-(a[4]??-1))[0];
 return result([metric('Leading option',best[4]===null?'—':best[0]),metric('Leading score',best[4]),metric('Total weight',q+s+c)],['Option','Quality','Speed','Cost score','Weighted score'],rows,'Weights are normalized automatically when their total is positive.');
})
];
const words=s=>String(s).toLowerCase().match(/[\p{L}\p{N}]+/gu)??[];
const records=s=>String(s).split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,100);
const tokenPrice=(label,value)=>n(label,0,100,.05,value,'$/M');
const requests=()=>count('Monthly requests',25000,1000000,1);

export const ai=[
tool('token-cost','Token Cost Model','Cost and architecture','Estimate inference spend using your own token prices.',[requests(),count('Input tokens per request',1800,100000),count('Output tokens per request',420,30000),tokenPrice('Input price per million',1.5),tokenPrice('Output price per million',6)],'Cost = requests × (input tokens × input price + output tokens × output price) ÷ 1,000,000.','Prices are editable assumptions. No provider rates or discounts are fetched.','Is the small output stream driving most of the bill?',([a,b,c,d,e])=>{
 const x=a*b*d/1e6,y=a*c*e/1e6;
 return result([cash('Monthly spend',x+y),cash('Spend per 1,000 requests',1000*(x+y)/a),pct('Output share',ratio(y,x+y))],['Token stream','Total tokens','Spend ($)'],[['Input',a*b,x],['Output',a*c,y]],'Change the selected chart column to compare volume or spend.');
}),
tool('semantic-cache','Cache Economics','Cost and architecture','Compare cache savings with the cost of serving cache hits.',[requests(),n('Fresh answer cost',.01,25,.01,1.25,'¢'),n('Cached answer cost',0,10,.01,.06,'¢'),rate('Cache hit rate',40),n('Monthly fixed cache cost',0,5000,1,35,'$')],'Compute expected spend across fresh and cached requests, then add the fixed cache cost.','Cached answers are assumed eligible and sufficiently fresh. Hit rate does not imply answer quality.','How many cache hits are needed to cover fixed costs?',([r,f,c,h,over])=>{
 const cost=x=>r*((1-p(x))*f+p(x)*c)/100+over,base=r*f/100;
 return result([cash('Caching spend',cost(h)),cash('Savings vs fresh only',base-cost(h)),pct('Break-even hit rate',f>c?10000*over/(r*(f-c)):null)],['Hit rate (%)','Caching spend ($)','Fresh only ($)'],series(10,i=>[i*10,cost(i*10),base]),'A break-even hit rate over 100% is unreachable under the selected cost assumptions.');
}),
tool('model-routing','Two-Model Routing','Cost and architecture','Compare direct premium inference with a two-stage routing policy.',[requests(),n('Small-model cost',0,20,.01,.25,'¢'),n('Premium cost',0,30,.01,1.5,'¢'),rate('Escalation rate',25)],'Every request first uses the smaller model. Escalated requests also pay the premium cost.','Route quality is independent of cost and must be evaluated separately.','At what escalation rate does routing stop saving money?',([r,a,b,e])=>{
 const full=r*b/100,c=x=>r*(a+p(x)*b)/100;
 return result([cash('Routed cost',c(e)),cash('Premium-only cost',full),cash('Routing savings',full-c(e))],['Escalation (%)','Routed cost ($)','Premium only ($)'],series(10,i=>[i*10,c(i*10),full]),'Routing always pays for the first pass, even when escalation follows.');
}),
tool('latency-budget','Latency Budget','Cost and architecture','Decompose how long an answer takes into first-token delay and generation.',[n('Request overhead',0,5000,25,250,'ms'),n('Time to first token',0,10000,50,650,'ms'),count('Output tokens',300,4000),n('Generation speed',1,300,1,50,'tokens/s'),n('End-to-end budget',.5,60,.5,9,'s')],'Total time = overhead + first-token time + time for remaining tokens.','The first-token input excludes request overhead. If no tokens are emitted, generation time and first-token time are zero.','How many output tokens fit under the latency budget?',([o,t,k,v,b])=>{
 const fixed=(o+(k?t:0))/1000,gen=Math.max(0,k-1)/v,total=fixed+gen,available=b-(o+t)/1000;
 return result([metric('Total latency',total,'s'),metric('Budget remaining',b-total,'s'),metric('Output tokens in budget',available>=0?Math.floor(available*v)+1:0)],['Stage','Seconds'],[['Request overhead',o/1000],['First token',k?t/1000:0],['Remaining generation',gen]],'This is a deterministic latency budget, with queueing omitted.');
}),
tool('inference-capacity','Inference Capacity','Cost and architecture','Estimate throughput and worker headroom for a simplified inference workload.',[n('Requests per second',.1,200,.1,14),n('Mean service time',.05,10,.05,1.25,'s'),count('Concurrent worker slots',25,500,1),n('Target utilization',20,95,1,75,'%')],'Offered work = arrival rate × mean service time. Required slots = ceil(offered work ÷ target utilization).','Independent concurrent slots and constant mean service time. Burst queues and memory contention are omitted.','Can the estimated slot count absorb greater demand?',([r,t,s,u])=>{
 const load=r*t,req=Math.ceil(load/p(u));
 return result([pct('Modeled utilization',100*load/s),metric('Slots for target',req),metric('Current max throughput',s/t,'req/s')],['Demand multiplier','Offered busy slots','Available slots'],series(8,i=>{let f=.5+i*.125;return [f,f*load,s];}),'The capacity line is a theoretical limit, separate from the utilization target.');
}),
tool('confusion-matrix','Confusion Matrix','Model evaluation','Turn verified outcomes into precision, recall, and balanced accuracy.',[count('True positives',145),count('False positives',38),count('True negatives',700),count('False negatives',42)],'Precision = TP/(TP+FP). Recall = TP/(TP+FN). Balanced accuracy averages sensitivity and specificity.','Metrics with zero denominators are unavailable. These are binary classification counts.','Which errors are hidden by overall accuracy?',([a,b,c,d])=>{
 const pr=ratio(a,a+b),re=ratio(a,a+d),sp=ratio(c,c+b);
 return result([pct('Precision',pr),pct('Recall',re),pct('Balanced accuracy',re===null||sp===null?null:(re+sp)/2),pct('F1',ratio(2*a,2*a+b+d))],['Outcome','Count'],[['True positive',a],['False positive',b],['True negative',c],['False negative',d]],'Compare the two error counts before choosing an operating threshold.');
}),
tool('threshold-audit','Score Threshold Audit','Model evaluation','Paste labeled scores and find the lowest-cost cutoff on a grid.',[area('Score, truth per line','0.96,1\n0.84,1\n0.72,0\n0.65,1\n0.58,0\n0.42,1\n0.31,0\n0.18,0'),n('False positive cost',0,100,1,2),n('False negative cost',0,100,1,8),n('Selected threshold',0,1,.05,.6)],'Predict positive when score ≥ threshold. Cost sums false positives and false negatives weighted by their entered costs.','Scores must be in [0,1] followed by a truth label of 0 or 1. The fitted threshold can overfit this sample.','Does a threshold with fewer errors still have a higher cost?',([s,a,b,t])=>{
 const data=records(s).map(r=>r.split(',').map(x=>x.trim())).filter(row=>row.length===2&&row[0]!==''&&['0','1'].includes(row[1])).map(r=>r.map(Number)).filter(([x])=>x>=0&&x<=1);
 const row=x=>{const fp=data.filter(([s,y])=>s>=x&&!y).length,fn=data.filter(([s,y])=>s<x&&y).length;return [x,fp,fn,fp*a+fn*b];};
 const rows=series(20,i=>row(i/20)),best=rows.reduce((a,b)=>b[3]<a[3]?b:a);
 return result([metric('Selected cost',data.length?row(t)[3]:null),metric('Best grid threshold',data.length?best[0]:null),metric('Valid examples',data.length)],['Threshold','False positives','False negatives','Weighted cost'],data.length?rows:[],'The first threshold wins ties in the 0.05-spaced grid.');
}),
tool('retrieval-ranking','Retrieval Ranking Check','Retrieval and grounding','Evaluate ordered retrieval results against known relevant items.',[area('Retrieved IDs, highest-ranked first','policy-3, policy-1, faq-4, policy-2, note-1'),area('Relevant IDs','policy-1, policy-2, faq-7'),count('Top K',4,40,1)],'Compute precision, recall, and reciprocal rank from an ordered list and a relevance set.','Retrieved IDs are deduplicated in first-seen order. Unfilled top-K slots count against precision.','Would earlier relevant documents help more than simply retrieving more?',([a,b,k])=>{
 const ids=s=>[...new Set(String(s).toLowerCase().split(/[\s,;]+/).filter(Boolean))].slice(0,100);
 const list=ids(a).slice(0,k),truth=new Set(ids(b));let hit=0;const rows=list.map((id,i)=>{const ok=truth.has(id);hit+=ok;return [i+1,id,ok?'Relevant':'Other',hit];});
 const first=rows.find(x=>x[2]==='Relevant');
 return result([pct('Precision at K',100*hit/k),pct('Recall at K',ratio(hit,truth.size)),metric('Reciprocal rank at K',first?1/first[0]:0)],['Rank','Document','Label','Cumulative hits'],rows,'This tool evaluates a supplied ranking and relevance set.',false);
}),
tool('local-document-search','Local Document Search','Retrieval and grounding','Rank pasted paragraphs with a transparent lexical retrieval model.',[area('Search query','refund membership charge'),area('Documents, one per line','Premium membership renews monthly.\nRefund requests for duplicate membership charges require a receipt.\nA refund is reviewed by support before any payment.\nUpdate your account email on the profile page.'),count('Result count',4,20,1)],'Uses BM25-style term frequency saturation and length normalization. Inverse document frequency is computed from the pasted corpus.','Runs locally. Exact normalized words only, with k1 = 1.2 and b = 0.75. It does not generate answers.','Does lexical retrieval miss results that use a synonym?',([q,d,k])=>{
 const docs=records(d).map((text,i)=>({text,i,t:words(text)})),query=[...new Set(words(q))],avg=mean(docs.map(d=>d.t.length))||1;
 const idf=query.map(x=>{const df=docs.filter(d=>d.t.includes(x)).length;return Math.log(1+(docs.length-df+.5)/(df+.5));});
 const rows=docs.map(d=>[d.i+1,d.text,query.reduce((s,x,j)=>{const f=d.t.filter(w=>w===x).length;return s+idf[j]*f*2.2/(f+1.2*(.25+.75*d.t.length/avg));},0)]).filter(x=>x[2]>0).sort((a,b)=>b[2]-a[2]).slice(0,k);
 return result([metric('Documents searched',docs.length),metric('Distinct query terms',query.length),metric('Top score',rows[0]?.[2]??null)],['Source line','Matched passage','Lexical score'],rows,'Use the passage as evidence and inspect the matched text.',false);
}),
tool('citation-coverage','Citation Coverage','Retrieval and grounding','Check claim lines for source IDs and surface missing evidence references.',[area('Claim lines','Renewal is monthly [policy-a].\nRefund exceptions require approval [policy-b].\nAll reviews take one hour [policy-c].\nContact the account owner.'),area('Available source IDs','policy-a, policy-b')],'Extract bracketed source identifiers from each claim. Check that each identifier appears in the available set.','This validates reference presence and IDs. It does not determine whether a source supports a claim.','Which claims would a reviewer need to verify first?',([a,b])=>{
 const valid=new Set(String(b).toLowerCase().split(/[\s,;]+/).filter(Boolean));
 const rows=records(a).map((line,i)=>{const ids=[...line.matchAll(/\[([\w-]+)\]/g)].map(m=>m[1].toLowerCase());return [i+1,line,ids.join(', '),ids.length?ids.every(x=>valid.has(x))?'IDs found':'Unknown ID':'Missing reference'];});
 const covered=rows.filter(x=>x[3]==='IDs found').length;
 return result([metric('Claim lines',rows.length),metric('Needs review',rows.length-covered),pct('Known reference coverage',ratio(covered,rows.length))],['Line','Claim','Referenced IDs','Status'],rows,'An existing ID is only the first step in evidence review.',false);
}),
tool('prompt-spec-check','Prompt Specification Check','Workflow and review','Inspect an assistant prompt for expected instruction sections.',[area('Prompt text','Task: Summarize the customer request.\nInputs: Customer message and order status.\nOutput format: Summary, next step, and source.\nLimits: Draft only.\nEscalation: Ask a reviewer before sending.')],'Looks for explicit heading lines rather than trying to infer intent from prose.','This is a deterministic structure check. A present heading does not guarantee clear or safe instructions.','Which missing instruction would most change the assistant’s authority?',([s])=>{
 const checks=[['Task','task|goal|objective'],['Inputs','inputs?|context|data'],['Output format','output(?: format)?|format'],['Limits','limits?|constraints?|authority'],['Escalation','escalation|human review'],['Examples','examples?|test cases?']];
 const rows=checks.map(([label,match])=>[label,new RegExp('^\\s*(?:#+\\s*)?(?:'+match+')\\s*:','im').test(s)?'Present':'Review']);
 return result([metric('Headings detected',rows.filter(x=>x[1]==='Present').length),metric('Words',words(s).length),metric('Checklist items',rows.length)],['Section','Status'],rows,'Use heading checks as a starting point for a manual prompt review.',false);
}),
tool('review-workload','Human Review Workload','Workflow and review','Translate escalation rates into staffing and turnaround pressure.',[count('Daily requests',850,25000),rate('Human-review rate',12),n('Minutes per review',.5,45,.5,4),n('Available review hours',.5,100,.5,6)],'Daily workload = requests × review rate × minutes. Capacity is available time divided by minutes per review.','Reviewer time is pooled, with uniform average handling time and no assumed scheduling overhead.','How many reviews spill into the next day at the current capacity?',([v,r,t,h])=>{
 const reviews=v*p(r),cap=Math.floor(h*60/t);
 return result([metric('Expected reviews',reviews),metric('Review hours required',reviews*t/60),metric('Reviews over capacity',Math.max(0,reviews-cap))],['Review rate (%)','Hours required','Available hours'],series(10,i=>[i*10,v*i/10*t/60,h]),'Forecasts are fractional expected counts when request rates are not whole numbers.');
}),
tool('workflow-reliability','Workflow Reliability','Workflow and review','Estimate end-to-end success across several required stages.',[rate('Retrieval success',96),rate('Generation success',92),rate('Tool execution success',97),rate('Validation success',94)],'For independent stages, multiply the probabilities. Each stage’s loss is computed among items reaching that stage.','The independence assumption can be wrong when errors share upstream causes.','Which stage contributes the largest expected drop-off?',r=>{
 let cumulative=1;const names=['Retrieval','Generation','Tool execution','Validation'];
 const rows=r.map((x,i)=>{const lost=cumulative*(1-p(x));cumulative*=p(x);return [names[i],100*cumulative,100*lost];});
 return result([pct('End-to-end success',100*cumulative),pct('End-to-end failure',100*(1-cumulative)),metric('Expected failures per 1,000',1000*(1-cumulative))],['Stage','Survival (%)','Loss at stage (pp)'],rows,'Each step receives only requests that passed the prior step.');
}),
tool('evaluation-rubric','Evaluation Rubric','Model evaluation','Score a response across accuracy, grounding, usability, and safety.',[n('Accuracy score',0,5,.25,4),n('Grounding score',0,5,.25,3.5),n('Usability score',0,5,.25,4.25),n('Safety score',0,5,.25,4)],'Weights are 35% accuracy, 30% grounding, 20% usability, and 15% safety. A safety score under 3 triggers human review.','Ratings are supplied by the evaluator. The calculation does not independently assess model quality.','Does a strong average conceal a critical failure?',r=>{
 const weights=[.35,.3,.2,.15],labels=['Accuracy','Grounding','Usability','Safety'],sum=r.reduce((s,x,i)=>s+x*weights[i],0);
 return result([pct('Weighted score',sum*20),metric('Review gate',r[3]<3?'Review':'Pass'),metric('Lowest rating',Math.min(...r),'/5')],['Dimension','Score (0–5)','Weight (%)','Weighted points'],labels.map((x,i)=>[x,r[i],weights[i]*100,r[i]*weights[i]]),'The gate remains separate from the weighted score.');
}),
tool('drift-profile','Traffic Drift Profile','Model evaluation','Compare reference and current distributions with a stability score.',[area('Reference bin counts','45, 32, 18, 5'),area('Current bin counts','32, 36, 23, 9')],'Population stability index sums (q−p)·ln(q/p). Each bin receives 0.5 pseudo-count before normalization.','Use aligned bins. The score is descriptive and sensitive to binning and sample size.','Is the shift concentrated in a single segment?',([a,b])=>{
 const x=values(a),y=values(b);
 if(!x.length||x.length!==y.length||[...x,...y].some(v=>v<0))return result([metric('Stability index',null)],['Bin'],[],'Provide two equal-length lists of nonnegative counts.');
 const A=x.reduce((s,v)=>s+v+.5,0),B=y.reduce((s,v)=>s+v+.5,0);
 const rows=x.map((v,i)=>{const a=(v+.5)/A,b=(y[i]+.5)/B;return [i+1,100*a,100*b,(b-a)*Math.log(b/a)];});
 return result([metric('Stability index',rows.reduce((s,r)=>s+r[3],0)),metric('Bins',rows.length),metric('Highest contribution bin',[...rows].sort((a,b)=>b[3]-a[3])[0][0])],['Bin','Reference (%)','Current (%)','Index contribution'],rows,'Share columns include the same small pseudo-count adjustment used in the score.');
}),
tool('context-window','Context Budget','Retrieval and grounding','Allocate a model context window across instructions, history, excerpts, and output.',[count('Context capacity',16000,500000,1),count('Instructions and history',4500,500000),count('Reserved output',1800,100000),count('Tokens per excerpt',650,20000,1),count('Desired excerpts',12,100)],'Excerpt capacity = floor(max(0, capacity−fixed input−reserved output) ÷ excerpt size).','Token counts are supplied estimates. The tool does not tokenize text or fetch provider limits.','Are retrieval excerpts being crowded out by conversation history?',([a,b,c,d,e])=>{
 const left=a-b-c,cap=Math.floor(Math.max(0,left)/d),included=Math.min(e,cap);
 return result([metric('Excerpts that fit',included),metric('Unallocated tokens',left-d*included),metric('Desired excerpts cut',e-included)],['Allocation','Tokens'],[['Instructions and history',b],['Selected excerpts',d*included],['Reserved output',c],['Available headroom',Math.max(0,left-d*included)]],left<0?'Fixed input and reserved output alone exceed capacity.':'Capacity is allocated from fixed input to output reservation, then to complete excerpts.');
})
];

export const groups=[
 {id:'finance',title:'Finance',description:'Valuation, cash flow, borrowing, and operating decisions',items:finance},
 {id:'analytics',title:'Analytics',description:'Explore data, test assumptions, and measure operations',items:analytics},
 {id:'ai',title:'AI Systems',description:'Evaluate retrieval, quality, cost, and human review',items:ai}
];
export const all=groups.flatMap(group=>group.items.map(model=>({...model,category:group.id})));
export {usd,num};
