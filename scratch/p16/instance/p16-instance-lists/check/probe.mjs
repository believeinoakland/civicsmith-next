import {list,get,combine} from "/home/user/p16-instance-lists/packages/found/jurisdictions/contract.ts";
import {rulesOf,kindsOf} from "/home/user/p16-instance-lists/packages/kernel/instance/src/place-lists.ts";
const ids=list().map(x=>x.id);console.log(list());
for(const set of [...ids.map(i=>[i]),ids]){const c=combine(set);const r=rulesOf(c),k=kindsOf(c);
console.log("==",set,"view",c.view.deadlines?.length,"rules",r.length,"kinds",c.view.proceeding_kinds?.length,k.length,"conflicts",c.conflicts.length);
if(set.length===1)for(const x of r)console.log(JSON.stringify({...x,bases:undefined}));
if(set.length===1)for(const x of k)console.log(JSON.stringify({...x,bases:undefined}));
const m=new Map();for(const x of r){const s=JSON.stringify({...x,rule:0,bases:0});m.set(s,[...(m.get(s)??[]),x.rule])}
console.log("same answer:",[...m.values()].filter(v=>v.length>1));
console.log("claim kind:",c.view.action_kinds.some(a=>a.kind==="claim"));}
