import * as c from "node:crypto";
const p = 2n**255n-19n;
const D = Buffer.from("302e020100300506032b656e04220420","hex"), S = Buffer.from("302a300506032b656e032100","hex");
const priv = (b)=>c.createPrivateKey({key:Buffer.concat([D,b]),format:"der",type:"pkcs8"});
const pubOf = (k)=>c.createPublicKey(k).export({format:"der",type:"spki"}).subarray(12);
const pub = (b)=>c.createPublicKey({key:Buffer.concat([S,b]),format:"der",type:"spki"});
const mk=(pass,copy,handle)=>{const half=c.pbkdf2Sync(Buffer.from(pass,"utf8"),JSON.stringify(["civicsmith part-lock",1,copy,handle]),600000,32,"sha256");const k=priv(half);return{k,opener:"part-opener-1."+half.toString("base64url"),lock:"part-lock-1."+pubOf(k).toString("base64url"),L:pubOf(k)}};
const a=mk("caf\u00e9 au lait, deux fois","export-2026-0007","ann"), b=mk("another passphrase","export-2026-0007","bo");
const eb=Buffer.alloc(32,7), e=priv(eb), E=pubOf(e);
const secret=c.diffieHellman({privateKey:e,publicKey:pub(a.L)});
const o=Buffer.from(c.hkdfSync("sha256",secret,Buffer.concat([E,a.L]),"civicsmith part-page 1",44));
const g=c.createCipheriv("aes-256-gcm",o.subarray(0,32),o.subarray(32)); g.setAAD(Buffer.from("part 0 page 0"));
const sealed=Buffer.concat([Buffer.of(1),E,g.update("what ann may see"),g.final(),g.getAuthTag()]);
console.log(a.opener,a.lock,"\n",b.opener,b.lock,"\n",sealed.toString("base64url"));
// the two small-order points of order 8, against OpenSSL: every one agrees nothing
for (const u of [0n,1n,p-1n,325606250916557431795983626356110631294008115727848805560023387167927233504n,39382357235489614581723060781553021112529911719440698176882885853963445705823n]){const h=Buffer.from(u.toString(16).padStart(64,"0"),"hex").reverse();try{console.log(c.diffieHellman({privateKey:e,publicKey:pub(h)}).toString("hex"))}catch(x){console.log("refused",x.code)}}
