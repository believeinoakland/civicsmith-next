const {openRows}=await import("/home/user/w8-row-changes/packages/found/row-changes/contract.ts");
const enc=new TextEncoder();
const T=(t,p=65536)=>{const b=typeof t==="string"?enc.encode(t):t;return{read:async function*(){for(let a=0;a<b.length;a+=p)yield b.subarray(a,a+p)}}};
const read=async(t,k,p)=>{const o=await openRows(T(t,p),k);if(!o.ok)return o.code;const r=[];for await(const x of o.rows())r.push(x);return[o.form,r]};
const time=async(n,t,k=null)=>{const s=performance.now();const r=await read(t,k);console.log(n,Math.round(performance.now()-s),"ms",Array.isArray(r)?r[0]+" "+r[1].length:r)};
await time("doctype 18M","<!DOCTYPE r ["+"<!a ".repeat(4.5e6));
await time("records 40k","id: 1\nx: 1\n"+(" "+"a".repeat(100)+"\n").repeat(40000));
await time("records 80k","id: 1\nx: 1\n"+(" "+"a".repeat(100)+"\n").repeat(79000));
await time("soft quotes",'a,b\n'+'""a,'.repeat(2e6));
await time("stray each line",'a,b,c\n'+'1,"x,y\n'.repeat(1e6));
await time("even",'a,b,c\n"q,'+'""b,'.repeat(1e6)+'\n');
await time("rule lines",("-".repeat(4000)+"x\n").repeat(2000));
await time("rowspan","<table><tr>"+"<td rowspan=65534>x".repeat(9000)+"<tr><td>y".repeat(30000)+"</table>");
await time("maps",'['+Array.from({length:300000},(_,i)=>`{"id":${i},"by":{"k${i}":{"a":[1]}}}`)+']',"id");
await time("deep maps",'{'+Array.from({length:300},(_,i)=>`"a${i}":{${Array.from({length:900},(_,j)=>`"b${j}":[{"id":"x${j}"}]`)}}`)+'}',"id");
await time("28 comments","<!-- a -->".repeat(27)+"<!--"+"b".repeat(9000)+"--><html><table><tr><td>a<td>b<tr><td>1<td>2</table>");
for(const n of ["windows-1259","iso-8859-12","iso-8859-0","windows-1250","windows-1258","windows-1257",...Array.from({length:16},(_,i)=>"iso-8859-"+(i+1))]) await read(`<?xml version="1.0" encoding="${n}"?><l><r id="7"/><r id="8"/></l>`,"id");
// pieces make no difference
const cs=['"','"','"',',',',','\n','a',' ','\r\n','""'];let bad=0;
for(let n=0;n<6000;n++){let t="id,n,m\n1,2,3\n";for(let i=0;i<Math.random()*40;i++)t+=cs[Math.floor(Math.random()*cs.length)];
 const a=JSON.stringify(await read(t,"id",1e6));for(const p of[1,3])if(JSON.stringify(await read(t,"id",p))!==a){bad++;if(bad<4)console.log(JSON.stringify(t),a)}}
console.log("bad",bad);
const cut='id,name,n\n'+Array.from({length:6},(_,i)=>`${i},"Oak, ${i} St","n"\n`).join("");
console.log(JSON.stringify((await read(cut.slice(0,-12),"id"))[1].at(-1)));
