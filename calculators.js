// NumWise — calculators.js (fixed)
// Fixes:
//  1. Profit Calculator main result now uses money() — was a bare number
//     (e.g. "3000" instead of "$3,000.00"). All 6 calculators now format
//     every money value the same way.
//  2. Currency choice now persists across ALL calculators (localStorage).
//     Before, picking PKR on Discount reset to USD/your browser locale
//     when you opened Profit, Margin, etc.
//  3. Obsolete currencies removed from the selector: SLL (replaced by SLE
//     in 2022), ZWL (ended 2024), HRK (Croatia uses EUR since 2023),
//     CUC (Cuba ended it in 2021).
// No HTML changes needed — every calculator page loads this one file.

const fallback=`AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SVC SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VES VND VUV WST XAF XCD XOF XPF YER ZAR ZMW ZWL`.split(' ');
const countryMap={US:'USD',GB:'GBP',PK:'PKR',IN:'INR',CA:'CAD',AU:'AUD',NZ:'NZD',DE:'EUR',FR:'EUR',ES:'EUR',IT:'EUR',PT:'EUR',NL:'EUR',BE:'EUR',AT:'EUR',FI:'EUR',GR:'EUR',JP:'JPY',CN:'CNY',KR:'KRW',HK:'HKD',SG:'SGD',MY:'MYR',ID:'IDR',TH:'THB',PH:'PHP',VN:'VND',BD:'BDT',LK:'LKR',NP:'NPR',AE:'AED',SA:'SAR',QA:'QAR',KW:'KWD',BH:'BHD',OM:'OMR',TR:'TRY',IL:'ILS',EG:'EGP',ZA:'ZAR',NG:'NGN',KE:'KES',GH:'GHS',CH:'CHF',NO:'NOK',SE:'SEK',DK:'DKK',PL:'PLN',CZ:'CZK',HU:'HUF',RO:'RON',UA:'UAH',RU:'RUB',BR:'BRL',MX:'MXN',AR:'ARS',CL:'CLP',CO:'COP',PE:'PEN'};

// Currencies that no longer exist — keep them out of the selector even
// though Intl.supportedValuesOf('currency') still lists some of them.
const OBSOLETE_CURRENCIES=new Set(['SLL','ZWL','HRK','CUC']);

let codes=fallback;
try{codes=[...new Set([...fallback,...Intl.supportedValuesOf('currency'),'XAF','XOF','XPF','XCD'])].sort()}catch(e){}
codes=codes.filter(c=>!OBSOLETE_CURRENCIES.has(c));

let displayNames;try{displayNames=new Intl.DisplayNames(['en'],{type:'currency'})}catch(e){}
function label(c){let n=displayNames?displayNames.of(c):c;return `${n&&n!==c?n:c} (${c})`}
function detect(){try{let l=new Intl.Locale(navigator.language||'en-US');return countryMap[l.region]||'USD'}catch(e){return 'USD'}}

// Remember the visitor's currency across every calculator page.
// First visit: guess from browser country/region (as before).
// After that: use the saved choice, so PKR on Discount stays PKR on Profit.
const CURRENCY_STORAGE_KEY='numwise-currency';
function loadCurrency(){
  try{
    const saved=localStorage.getItem(CURRENCY_STORAGE_KEY);
    if(saved && codes.includes(saved)) return saved;
  }catch(e){}
  const detected=detect();
  return codes.includes(detected) ? detected : 'USD';
}
function saveCurrency(code){
  try{localStorage.setItem(CURRENCY_STORAGE_KEY,code)}catch(e){}
}
let currency=loadCurrency();
function money(n){try{return new Intl.NumberFormat(navigator.language||'en-US',{style:'currency',currency,maximumFractionDigits:2}).format(n)}catch(e){return currency+' '+Number(n).toLocaleString()}}
function pct(n){return Number(n).toFixed(2)+'%'}
const configs={
profit:{name:'Profit Calculator',category:'Business',desc:'Calculate total profit or loss, revenue, profit per item and profit margin.',fields:[['cost','Cost per item',500],['price','Selling price per item',800],['qty','Quantity',10],['discount','Discount (%)',0]],calc:v=>{let c=v.cost*v.qty,r=v.price*(1-v.discount/100)*v.qty,p=r-c;return{main:money(p),label:p>=0?'Total profit':'Total loss',rows:[['Total cost',money(c)],['Revenue after discount',money(r)],['Profit per item',money(p/v.qty)],['Profit margin',pct(r?p/r*100:0)],['Markup',pct(c?p/c*100:0)]]}}},
margin:{name:'Profit Margin Calculator',category:'Business',desc:'Calculate profit margin from revenue and total costs.',fields:[['revenue','Revenue',10000],['cost','Total costs',6500]],calc:v=>{let p=v.revenue-v.cost;return{main:money(p),label:p>=0?'Profit':'Loss',rows:[['Profit margin',pct(v.revenue?p/v.revenue*100:0)],['Total costs',money(v.cost)],['Revenue',money(v.revenue)]]}}},
markup:{name:'Markup Calculator',category:'Business',desc:'Find markup percentage and calculate a selling price from cost.',fields:[['cost','Cost price',500],['markup','Markup (%)',40]],calc:v=>{let p=v.cost*v.markup/100;return{main:money(v.cost+p),label:'Selling price',rows:[['Markup amount',money(p)],['Cost price',money(v.cost)],['Markup percentage',pct(v.markup)]]}}},
discount:{name:'Discount Calculator',category:'Shopping',desc:'Calculate the sale price and savings after a percentage discount.',fields:[['price','Original price',2500],['discount','Discount (%)',20]],calc:v=>{let s=v.price*v.discount/100;return{main:money(v.price-s),label:'Price after discount',rows:[['You save',money(s)],['Original price',money(v.price)],['Discount',pct(v.discount)]]}}},
tax:{name:'Sales Tax Calculator',category:'Finance',desc:'Calculate sales tax and the total price including tax.',fields:[['price','Price before tax',5000],['tax','Tax rate (%)',18]],calc:v=>{let t=v.price*v.tax/100;return{main:money(v.price+t),label:'Total including tax',rows:[['Tax amount',money(t)],['Price before tax',money(v.price)],['Tax rate',pct(v.tax)]]}}},
break:{name:'Break-even Calculator',category:'Business',desc:'Estimate how many units you need to sell to cover fixed and variable costs.',fields:[['fixed','Fixed costs',20000],['price','Selling price per unit',500],['variable','Variable cost per unit',250]],calc:v=>{let c=v.price-v.variable,u=c>0?Math.ceil(v.fixed/c):null;return{main:u===null?'Not possible':u.toLocaleString()+' units',label:'Break-even sales quantity',rows:[['Contribution per unit',money(c)],['Fixed costs',money(v.fixed)],['Break-even revenue',u===null?'—':money(u*v.price)]]}}}
};
function initCalculator(id){
 const t=configs[id], root=document.getElementById('calculator');
 if(!t||!root)return;
 root.innerHTML=`<div class="panel calc"><a class="back" href="../index.html">← All calculators</a><div class="section-head"><div><h2>${t.name}</h2><p>${t.desc}</p></div><span class="pill">${t.category}</span></div><div class="field-grid">${t.fields.map(f=>`<div class="field"><label for="f-${f[0]}">${f[1]}</label><input id="f-${f[0]}" type="number" min="0" step="any" value="${f[2]}"></div>`).join('')}<div class="field currency-field"><label for="currency">Display currency</label><select id="currency">${codes.map(c=>`<option value="${c}">${label(c)}</option>`).join('')}</select><div class="help">Suggested from your browser's country/region. You can select another currency anytime — your choice is remembered on all calculators.</div></div></div><div id="output" class="result" aria-live="polite"></div><p class="note">Currency selection changes the display symbol and formatting only; it does not convert exchange rates. Calculations are estimates.</p></div>`;
 const update=()=>{let v={};for(const f of t.fields){const el=document.getElementById('f-'+f[0]);v[f[0]]=Number(el.value);if(el.value===''||!Number.isFinite(v[f[0]])||v[f[0]]<0){document.getElementById('output').innerHTML='<b>Check your inputs</b><p>Enter valid numbers greater than or equal to zero.</p>';return;}}const r=t.calc(v);document.getElementById('output').innerHTML=`<div class="result-label">${r.label}</div><div class="result-main ${String(r.main).includes('-')?'bad':'good'}">${r.main}</div><div class="result-rows">${r.rows.map(x=>`<div class="result-row"><span>${x[0]}</span><strong>${x[1]}</strong></div>`).join('')}</div>`;};
 t.fields.forEach(f=>document.getElementById('f-'+f[0]).addEventListener('input',update));
 const select=document.getElementById('currency');select.value=currency;select.addEventListener('change',e=>{currency=e.target.value;saveCurrency(currency);update();});
 update();
}
