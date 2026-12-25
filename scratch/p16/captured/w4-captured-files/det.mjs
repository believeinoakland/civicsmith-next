import {detectFormat,formatRows,writeSpreadsheet} from "/home/user/w4-captured-files/packages/found/formats/contract.ts";
for(const r of formatRows)console.log(r.format,r.container,JSON.stringify(r.limit),r.readBy);
const src=b=>({size:b.length,read:async(o,l)=>b.subarray(o,o+l),bytes:async(o,l)=>b.subarray(o,o+l)});
const x=writeSpreadsheet([{sheet:"a",name:"a",rows:[[{text:"1"}]]}],null);console.log(Object.keys(x.value??x));
const big=x.value?.bytes??x.bytes;
globalThis.S=src;
const t=new TextEncoder();
const cat=(...a)=>new Uint8Array(Buffer.concat(a));
for(const [n,b] of Object.entries({xlsx:big,cut:big.subarray(0,big.length-100),texthead:cat(t.encode("hello world\n".repeat(20)),big),mz:cat(t.encode("MZ\0\0\x01\x02"),new Uint8Array(500),big),text:t.encode("abc\n"),bin:new Uint8Array([1,2,3,0,255]),pdf:t.encode("%PDF-1.7\n"),pdfzip:cat(t.encode("%PDF-1.7\n"),big),empty:new Uint8Array(),gz:new Uint8Array([0x1f,0x8b,8,0,0,0,0,0,0,0]),cfb:cat(new Uint8Array([0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1]),new Uint8Array(600))})) console.log(n,JSON.stringify(await detectFormat(src(b),null)));
