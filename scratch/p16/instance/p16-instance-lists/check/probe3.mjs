import {get,combine} from "/home/user/p16-instance-lists/packages/found/jurisdictions/contract.ts";
import {rulesOf} from "/home/user/p16-instance-lists/packages/kernel/instance/src/place-lists.ts";
for (const basis of ["K1","item 97","DEC-1","ruled 2026-01-01","2026-01-01 x","R1","abc123"]){
const a=get("oakland-alameda"),b={...structuredClone(a),id:"altered"};const d=b.deadlines.find(x=>x.rule==="anti_slapp_motion");d.status="ruled";d.basis=basis;
const c=combine([a,b]);if(c.ok){console.log(basis,JSON.stringify(rulesOf(c).find(x=>x.rule==="anti_slapp_motion").withheld),JSON.stringify(c.conflicts));break}}
