import {get,combine} from "/home/user/p16-instance-lists/packages/found/jurisdictions/contract.ts";
import {rulesOf} from "/home/user/p16-instance-lists/packages/kernel/instance/src/place-lists.ts";
{const basis="TEST";
const a=get("test-port-ellery"),b={...structuredClone(a),id:"altered"};const d=b.deadlines.find(x=>x.rule==="claim_notice");console.log("was",d.status);d.status=d.status==="ruled"?"researched":"ruled";d.basis=basis;
const c=combine([a,b]);if(c.ok){console.log(basis,JSON.stringify(rulesOf(c).find(x=>x.rule==="claim_notice").withheld),JSON.stringify(c.conflicts))}}
