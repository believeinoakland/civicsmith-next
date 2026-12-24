// host.mjs PROGRAM [key] prompts... : the real program host with the unmodified program, in the lab
import { mkdtempSync, existsSync, rmSync, writeFileSync, readFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { randomBytes } from "node:crypto";
const W = "/home/user/wt/p10-provider-programs/packages/fleet/provider-programs"; const L = import.meta.dirname;
const { adapters } = await import(W + "/container/adapters.mts"); const { createHost } = await import(W + "/container/host.mts"); const { standInDoor } = await import(W + "/test/door.ts");
const [program, way, ...prompts] = process.argv.slice(2); const door = await standInDoor(); const homes = mkdtempSync(tmpdir() + "/homes-");
const server = createHost({ program, adapter: adapters[program], runs: { bin: L + "/bin", user: null, ca: L + "/all.crt" }, homes, door: door.door, key: "k" });
await new Promise((r) => server.listen(8080, "127.0.0.1", r));
const post = (p, b = {}) => fetch("http://127.0.0.1:8080" + p, { method: "POST", headers: { "x-host-key": "k" }, body: JSON.stringify(b) });
const t0 = Date.now(); const say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6), ...a.map((x) => typeof x === "string" ? x : JSON.stringify(x)));
const ref = { signIn: "s1", member: "m1", holder: randomBytes(32).toString("base64url") }; door.begin(ref);
say("health", await (await post("/health")).json());
const flag = L + "/flags/wait"; writeFileSync(flag, "");
const opened = await (await post(way === "key" ? "/open-key" : "/open")).json(); say("open", opened);
say("finish 1", await (await post("/finish", ref)).json());
rmSync(flag);
if (way === "key") door.give(ref, process.env.KEYGIVEN ?? "test-key-0");
else if (way === "address") { const u = opened.page && new URL(opened.page); const back = u?.searchParams.get("redirect_uri") ?? "http://127.0.0.1:1/oauth/callback"; const state = u?.searchParams.get("state") ?? readFileSync(L + "/state", "utf8"); door.give(ref, `${back}?code=${process.env.CODE ?? "GOOD"}&state=${state}`); }
let f; for (let i = 0; i < 40; i++) { f = await (await post("/finish", ref)).json(); if (f.ok || f.code !== "sign-in-waiting") break; } say("finish", f, Object.keys(door.filesOf(ref)));
if (f.ok) for (const p of prompts) { const model = p.match(/^@(\S+) /)?.[1] ?? null; const times = door.times;
  const r = await post("/ask", { ...ref, ask: { instructions: p.includes("BARE") ? "" : "Say it kindly.", prompt: p.replace(/^@\S+ /, "").replace("BARE", ""), model }, answerMs: 180000, silenceMs: 180000 });
  const lines = (await r.text()).trim().split("\n"); say("ask", p, lines.slice(-4).map((l) => JSON.parse(l)), "kept again:", door.times - times); }
if (f.ok) say("sign-out", await (await post("/sign-out", ref)).json());
server.closeAllConnections(); server.close(); await door.close(); process.exit();
