const c=await import("/home/user/w5-part-locks/packages/found/part-locks/contract.ts");
const L=c.partLocks({fill:b=>void crypto.getRandomValues(b)});
const P=2n**255n-19n,mod=x=>((x%P)+P)%P,pw=(b,e)=>{let r=1n;b=mod(b);while(e){if(e&1n)r=r*b%P;b=b*b%P;e>>=1n}return r};
const dbl=u=>{const n=pw(mod(u*u-1n),2n),d=mod(4n*u*(u*u+486662n*u+1n));return d===0n?"inf":mod(n*pw(d,P-2n))};
for(const x of [325606250916557431795983626356110631294008115727848805560023387167927233504n,39382357235489614581723060781553021112529911719440698176882885853963445705823n]) console.log("order8?",dbl(x),x<P);
const t=b=>"part-lock-1."+Buffer.from(b).toString("base64url");
const le=n=>{const b=Buffer.alloc(32);for(let i=0;i<32;i++){b[i]=Number(n&255n);n>>=8n}return b};
for(const n of [0n,1n,P-1n,P,P+1n,2n**256n-1n,2n,9n+2n**255n]) console.log(n.toString(16).slice(0,8),L.lockOf(t(le(n))));
for(const v of [null,undefined,1,{},"","part-lock-1.","part-lock-2."+t(le(9n)).slice(12),t(le(9n))+"\n",t(le(9n))+"="])console.log(JSON.stringify(v),L.lockOf(v),await L.matches(v),await L.open(v,"b",new Uint8Array(60)));
const op=b=>"part-opener-1."+Buffer.from(b).toString("base64url");
console.log("zero opener",await L.matches(op(Buffer.alloc(32))));
const o=op(Buffer.alloc(32,5)),l=await L.matches(o);
for(const pg of [new Uint8Array(0),new Uint8Array(5e6)]){const a=await L.seal(l,"b",pg),b=await L.seal(l,"b",pg);console.log(a.length-pg.length,Buffer.compare(a,b)!==0,(await L.open(o,"b",a))?.length,await L.open(o,"c",a),await L.open(o,"b",a.subarray(0,48)),await L.open(o,"b",a.subarray(0,a.length-1)),await L.open(o,"b",new Uint8Array(0)))}
const lo=new Uint8Array(60);lo[0]=1;console.log("low order page",await L.open(o,"b",lo));
for(const p of ["abcdefghijk","abcdefghijke\u0301".slice(1),"😀".repeat(11),"😀".repeat(12)]){const r=await c.lockFrom(p,"c","h");console.log([...p].length,r)}
await L.seal("part-lock-1.secret","b",new Uint8Array(1)).catch(e=>console.log(e.message));
const sv=globalThis.crypto;Object.defineProperty(globalThis,"crypto",{value:{},configurable:true});console.log(await c.lockFrom("a".repeat(12),"c","h"));
