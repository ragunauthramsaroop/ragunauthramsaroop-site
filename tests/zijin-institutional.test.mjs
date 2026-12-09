import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
const require=createRequire(import.meta.url);
const {operatingEconomics,reverseDcf,OZ_PER_TONNE}=require("../tools/zijin-2259/institutional-economics.js");
const {dcf}=require("../tools/zijin-2259/pro.js");
const near=(a,b)=>assert.ok(Math.abs(a-b)<=Math.max(1e-8,Math.abs(b)*1e-10));
test("operating economics reconciles troy ounces, sold production, margin and sensitivity",()=>{
 const a=operatingEconomics({tonnes:59.2,gold:4000,aisc:1649,soldFraction:.8});
 near(a.sold,59.2*OZ_PER_TONNE*.8);near(a.revenue,a.sold*4000);near(a.spread,a.sold*(4000-1649));near(a.delta100,a.sold*100);
 near(a.marginRate,(4000-1649)/4000);
});
test("economics rejects invalid inputs and preserves losses",()=>{
 assert.equal(operatingEconomics({tonnes:-1,gold:4000,aisc:1500}),null);
 assert.equal(operatingEconomics({tonnes:1,gold:4000,aisc:1500,soldFraction:1.1}),null);
 assert.equal(operatingEconomics({tonnes:1,gold:0,aisc:1500}),null);
 assert.ok(operatingEconomics({tonnes:1,gold:1000,aisc:1500}).spread<0);
 assert.equal(operatingEconomics({tonnes:1,gold:4000,aisc:1500,soldFraction:0}).revenue,0);
});
test("reverse DCF round trips existing valuation engine",()=>{
 const args={shares:2.68e9,netDebt:600e6,fx:7.8,growth:.05,wacc:.1,terminal:.02,years:5};
 const r=reverseDcf({...args,priceHkd:100});assert.ok(r);
 const d=dcf(r.baseFcff,args.growth,args.wacc,args.terminal,args.years,args.netDebt,args.shares,args.fx);near(d.price,100);
 assert.equal(reverseDcf({...args,priceHkd:100,wacc:.02}),null);
 assert.equal(reverseDcf({...args,priceHkd:100,shares:0}),null);
});
test("new workbench uses local assumptions and validated daily price",()=>{
 const html=readFileSync("tools/zijin-2259/index.html","utf8"),pro=readFileSync("tools/zijin-2259/pro.js","utf8"),engine=readFileSync("tools/zijin-2259/institutional-economics.js","utf8");
 assert.match(html,/institutional-economics[.]js/);assert.match(html,/id="zgi-economics"/);
 assert.match(pro,/latest=null;if\(root[.]ZGIResearchGate/);
 assert.doesNotMatch(pro,/addEventListener\("zgi:chart"/);
 assert.doesNotMatch(engine,/localStorage|sessionStorage|fetch\(|XMLHttpRequest/);
});
