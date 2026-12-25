import { list, get, combine } from "/home/user/p16-subjects-lists/packages/found/jurisdictions/contract.ts";
import { kindsOf, rulesOf } from "/home/user/p16-subjects-lists/packages/kernel/instance/src/place-lists.ts";
for (const {id,name} of list()) { const p=get(id); const g=combine([p]); console.log("##",id,name); for (const r of rulesOf(g,[p])) console.log(JSON.stringify(r)); console.log(JSON.stringify(kindsOf(g))); }
