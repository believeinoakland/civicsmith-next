// acp.mjs SECONDS '[["method",{params}],...]' cmd... : speaks ACP lines, prints all that comes
import { spawn } from "node:child_process"; import { createInterface } from "node:readline";
const [secs, calls, cmd, ...args] = process.argv.slice(2);
const p = spawn(cmd, args, { stdio: ["pipe","pipe","pipe"], env: {...process.env} });
let id = 1; const wait = new Map(); let session;
const send = (m) => p.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...m }) + "\n");
createInterface({ input: p.stdout }).on("line", (l) => { console.log("<", l.slice(0, 3000)); let m; try { m = JSON.parse(l);} catch { return; } if (m.id !== undefined && wait.has(m.id) && !m.method) { wait.get(m.id)(m); wait.delete(m.id);} else if (m.method && m.id !== undefined) send({id:m.id, ...(m.method==="session/request_permission"?{result:{outcome:{outcome:"cancelled"}}}:{error:{code:-32601,message:"Method not found"}})}); });
createInterface({ input: p.stderr }).on("line", (l) => console.log("!", l.slice(0, 1500)));
p.on("exit", (c) => { console.log("exit", c); process.exit(); });
setTimeout(() => { console.log("time"); p.kill("SIGKILL"); process.exit(); }, secs * 1000);
for (const [method, params] of JSON.parse(calls)) { const i = id++; const done = new Promise((r) => wait.set(i, r));
  const text = JSON.stringify(params).replaceAll("$S", session ?? "").replaceAll("$H", process.env.HOME); console.log(">", method, text); send({ id: i, method, params: JSON.parse(text) }); const m = await done; session = m.result?.sessionId ?? session; }
if (process.env.END) p.stdin.end();
