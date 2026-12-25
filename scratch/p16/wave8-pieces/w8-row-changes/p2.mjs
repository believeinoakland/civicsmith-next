const {openRows}=await import("/home/user/w8-row-changes/packages/found/row-changes/contract.ts");
const enc=new TextEncoder();
const T=(t,p=65536)=>{const b=typeof t==="string"?enc.encode(t):t;return{read:async function*(){for(let a=0;a<b.length;a+=p)yield b.subarray(a,a+p)}}};
const read=async(t,k,p)=>{const o=await openRows(T(t,p),k);if(!o.ok)return o.code;const r=[];for await(const x of o.rows())r.push(x);return[o.form,r]};
const time=async(n,t,k=null)=>{const s=performance.now();const r=await read(t,k);console.log(n,Math.round(performance.now()-s),"ms",Array.isArray(r)?r[0]+" "+r[1].length:r)};
for(const n of[2.5e5,5e5,1e6,2e6])await time("even "+n,'a,b,c\n"q,'+'""b,'.repeat(n)+'\n');