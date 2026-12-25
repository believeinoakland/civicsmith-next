import * as J from "/home/user/fc-overdue-ahead/packages/found/jurisdictions/contract.ts";
for (const k of Object.keys(J)) console.log(k, typeof J[k]);
const p=J.get(J.profileId("test-port-ellery"));
for(const d of p.deadlines) console.log(JSON.stringify(d).slice(0,420));
