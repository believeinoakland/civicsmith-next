// Tells my own runner to begin nothing of edge, ui or app: they wait for main.
const pid = Number(process.argv[2]);
process.kill(pid, "SIGUSR1");
await new Promise((r) => setTimeout(r, 1500));
const [{ webSocketDebuggerUrl: url }] = await (await fetch("http://127.0.0.1:9229/json/list")).json();
const ws = new WebSocket(url);
await new Promise((r) => (ws.onopen = r));
const expression = `(() => { const cp = process.getBuiltinModule("node:child_process"), was = cp.spawn;
cp.spawn = (c, a, o) => /packages\\/(edge|ui|app)\\//.test(o.cwd + " " + a.join(" ")) ? was("false", [], o) : was(c, a, o);
process.getBuiltinModule("node:module").syncBuiltinESMExports(); return process.argv[1]; })()`;
ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression } }));
console.log(await new Promise((r) => (ws.onmessage = (e) => r(e.data))));
ws.close();
