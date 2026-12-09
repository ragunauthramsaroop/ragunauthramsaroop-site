/* ZGI institutional economics: explicit user assumptions, no network or storage.
   The revenue-minus-AISC proxy excludes taxes, growth capex, debt service and working capital. */
(function(root){
"use strict";
const finite=Number.isFinite;
const OZ_PER_TONNE=32150.74656862798;
function operatingEconomics({tonnes,gold,aisc,soldFraction=1}={}){
 if(![tonnes,gold,aisc,soldFraction].every(finite)||tonnes<=0||gold<=0||aisc<0||soldFraction<0||soldFraction>1)return null;
 const ounces=tonnes*OZ_PER_TONNE,sold=ounces*soldFraction,revenue=sold*gold,cost=sold*aisc,spread=revenue-cost;
 if(![ounces,sold,revenue,cost,spread].every(finite))return null;
 return {ounces,sold,revenue,cost,spread,marginPerOunce:gold-aisc,marginRate:(gold-aisc)/gold,delta100:sold*100};
}
// Solve the linear FCFF valuation model for the base annual FCFF consistent with an assumed share price.
function reverseDcf({priceHkd,shares,netDebt,fx,growth,wacc,terminal,years=5}={}){
 if(![priceHkd,shares,netDebt,fx,growth,wacc,terminal,years].every(finite)||priceHkd<=0||shares<=0||fx<=0||growth<=-1||terminal<=-1||wacc<=0||wacc<=terminal||!Number.isInteger(years)||years<1||years>30)return null;
 let multiplier=0,flow=1;
 for(let y=1;y<=years;y++){flow*=1+growth;multiplier+=flow/(1+wacc)**y;}
 multiplier+=flow*(1+terminal)/(wacc-terminal)/(1+wacc)**years;
 const impliedEV=priceHkd*shares/fx+netDebt,baseFcff=impliedEV/multiplier;
 return finite(baseFcff)&&finite(multiplier)&&multiplier>0&&impliedEV>=0?{baseFcff,impliedEV,multiplier}:null;
}
const api={operatingEconomics,reverseDcf,OZ_PER_TONNE};
if(typeof module==="object"&&module.exports)module.exports=api;
if(!root||!root.document)return;
const $=id=>document.getElementById(id);
const read=id=>{const x=$(id);return x&&x.value.trim()!==""?Number(x.value):NaN};
const usd=v=>finite(v)?new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",currencyDisplay:"code",maximumFractionDigits:2}).format(v):"Unavailable";
const billions=v=>finite(v)?usd(v/1e9)+" bn":"Unavailable";
const put=(id,value)=>{const x=$(id);if(x)x.textContent=value};
function render(){
 const tonnes=read("zgi-econ-tonnes"),gold=read("zgi-econ-gold"),aisc=read("zgi-econ-aisc"),soldFraction=read("zgi-econ-sold")/100;
 const a=operatingEconomics({tonnes,gold,aisc,soldFraction});
 put("zgi-econ-revenue",a?billions(a.revenue):"Enter valid assumptions");
 put("zgi-econ-spread",a?billions(a.spread):"Unavailable");
 put("zgi-econ-margin",a?(a.marginRate*100).toFixed(1)+"%":"Unavailable");
 put("zgi-econ-delta",a?usd(a.delta100/1e6)+" m":"Unavailable");
 const table=$("zgi-econ-matrix");if(table){
 table.replaceChildren();
 if(a)for(const priceFactor of [.8,.9,1,1.1,1.2]){
  const tr=document.createElement("tr"),h=document.createElement("th");h.scope="row";h.textContent=usd(gold*priceFactor);tr.append(h);
  for(const costFactor of [.9,1,1.1]){
   const td=document.createElement("td"),v=operatingEconomics({tonnes,gold:gold*priceFactor,aisc:aisc*costFactor,soldFraction});
   td.textContent=v?billions(v.spread):"Unavailable";if(v&&v.spread<0)td.className="zgi-econ-negative";tr.append(td);
  }table.append(tr);
 }
 }
 const r=reverseDcf({priceHkd:read("zgi-reverse-price"),shares:read("pro-issued")*1e6,netDebt:read("pro-debt")*1e6,fx:read("chart-award-fx"),growth:read("pro-growth")/100,wacc:read("pro-wacc")/100,terminal:read("pro-terminal")/100});
 put("zgi-reverse-fcff",r?usd(r.baseFcff/1e6)+" m":"Enter price, shares, net debt and valid DCF assumptions");
 put("zgi-reverse-ev",r?billions(r.impliedEV):"Unavailable");
}
if(!$("zgi-economics"))return;
document.querySelectorAll("#zgi-economics input,#pro-valuation input,#chart-award-fx").forEach(e=>e.addEventListener("input",render));
$("zgi-econ-reset")?.addEventListener("click",()=>{for(const [id,v] of Object.entries({"zgi-econ-tonnes":59.2,"zgi-econ-gold":4000,"zgi-econ-aisc":1649,"zgi-econ-sold":100,"zgi-reverse-price":""}))$(id).value=v;render();});
render();
})(typeof window!=="undefined"?window:null);
