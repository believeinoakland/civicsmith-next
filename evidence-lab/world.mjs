// Stand-in internet: DNS answering 127.0.0.1 for everything, TLS for any name, routes from a module.
import dgram from "node:dgram"; import https from "node:https"; import http from "node:http"; import zlib from "node:zlib"; import tls from "node:tls";
import { execFileSync } from "node:child_process"; import { appendFileSync, readFileSync, existsSync, writeFileSync } from "node:fs";
const [routesFile, log] = process.argv.slice(2);
const routes = (await import(routesFile)).default;
const say = (o) => appendFileSync(log, JSON.stringify(o) + "\n");
const dir = import.meta.dirname;
if (!existsSync(dir + "/ca.key")) execFileSync("openssl", ["req","-x509","-newkey","rsa:2048","-nodes","-keyout",dir+"/ca.key","-out",dir+"/ca.crt","-days","30","-subj","/CN=lab"], {stdio:"ignore"});
const ctx = new Map();
const cert = (n) => { if (!ctx.has(n)) { const b = `${dir}/certs-${n.replace(/[^\w.-]/g,"_")}`;
  if (!existsSync(b+".crt")) { writeFileSync(b+".ext", `subjectAltName=${/^[\d.]+$/.test(n)?"IP":"DNS"}:${n}`);
  execFileSync("openssl",["req","-newkey","rsa:2048","-nodes","-keyout",b+".key","-out",b+".csr","-subj","/CN=x"],{stdio:"ignore"});
  execFileSync("openssl",["x509","-req","-in",b+".csr","-CA",dir+"/ca.crt","-CAkey",dir+"/ca.key","-CAcreateserial","-out",b+".crt","-days","30","-extfile",b+".ext"],{stdio:"ignore"}); }
  ctx.set(n, tls.createSecureContext({key:readFileSync(b+".key"),cert:readFileSync(b+".crt")})); } return ctx.get(n); };
const dns = dgram.createSocket("udp4");
dns.on("message",(m,r)=>{ let i=12,name=[]; while(m[i]){name.push(m.subarray(i+1,i+1+m[i]).toString());i+=m[i]+1;} const type=m.readUInt16BE(i+1); const q=m.subarray(12,i+5);
  const a = type===1; const h=Buffer.from(m.subarray(0,12)); h.writeUInt16BE(0x8180,2); h.writeUInt16BE(1,4); h.writeUInt16BE(a?1:0,6); h.writeUInt32BE(0,8);
  if(a) say({dns:name.join(".")}); dns.send(Buffer.concat([h,q,...(a?[Buffer.from([0xc0,12,0,1,0,1,0,0,0,60,0,4,127,0,0,1])]:[])]),r.port,r.address); });
dns.bind(53,"127.0.0.1");
const handle = async (q,r) => { const c=[]; for await (const x of q) c.push(x); const enc=q.headers["content-encoding"]; let raw=Buffer.concat(c); if(enc==="gzip")raw=zlib.gunzipSync(raw); else if(enc==="zstd")raw=zlib.zstdDecompressSync(raw); else if(enc==="br")raw=zlib.brotliDecompressSync(raw); const body=raw.toString("utf8"); const host=q.headers.host; 
  const auth=q.headers.authorization ?? q.headers["x-api-key"]; say({req:`${q.method} ${host}${q.url}`, auth, body: body.slice(0, Number(process.env.BODY ?? 1500))});
  try { const done = await routes({ q, r, host, url:new URL(q.url,"https://"+host), body, json:(v,s=200,h={})=>r.writeHead(s,{"content-type":"application/json",...h}).end(JSON.stringify(v)) }); if (done===false) { say({unanswered:`${host}${q.url}`}); r.writeHead(404,{"content-type":"application/json"}).end('{"error":"not found"}'); } } catch(e){ say({err:String(e.stack)}); r.destroy(); } };
https.createServer({SNICallback:(n,cb)=>cb(null,cert(n))},handle).on("tlsClientError",(e)=>say({tls:e.message})).listen(443,"127.0.0.1");
http.createServer(handle).listen(80,"127.0.0.1");
writeFileSync(dir+"/up","");
