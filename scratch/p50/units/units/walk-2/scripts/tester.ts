import { hands } from "/home/user/walk-2/packages/e2e/journeys/here/hands.ts";
import { PASSWORD } from "/home/user/walk-2/packages/e2e/journeys/here/places.ts";
const browser = await hands("try"); const fay = await browser.as("fay");
const ask = async (op: string, args: object): Promise<any> => { const body = JSON.stringify({ op, args });
  const said: any = await fay.page.evaluate(`fetch("/api/ask",{method:"POST",headers:{"content-type":"application/json"},body:${JSON.stringify(body)}}).then((r)=>r.json())`);
  if (!said.ok) console.log("REFUSED", op, JSON.stringify(said).slice(0, 400)); return said.value?.written ?? said.value; };
const unknown = { known: false };
const checks = Object.fromEntries(["no_training","no_human_reading","retention_stated","place_and_law_stated","no_onward_passing","limits_and_notice_hold","developer_origin"].map((c) => [c, unknown]));
const line = (metered: string) => ({ metered, units: 1000000, price: { amount: "2", currency: "USD" }, aboveInput: null });
const own = { name: "Our stand-in", address: "https://ai.stand-in-here.org/v1", takesKey: false, gateway: null, model: "stand-in-1", adapter: "openai-chat", host: "This walk", developer: "This walk", checks, prices: { known: true, value: [line("input"), line("output")], by: "team", page: null, read: "2027-01-01", quote: null } };
const saved = await ask("save_own_ai", { ai: null, own }); console.log("saved", JSON.stringify(saved).slice(0, 200));
const parts = ["ask", "check"];
console.log("estimate", JSON.stringify(await ask("estimate_ai_test", { ai: saved.ai, parts })).slice(0, 300));
const { test } = await ask("start_ai_test", { ai: saved.ai, parts, withKey: false, ceiling: { amount: "5", currency: "USD" }, named: null, limitsTold: [], password: PASSWORD }) ?? {};
for (let n = 0; n < 14; n++) { await new Promise((r) => setTimeout(r, 8000)); const [now] = await ask("ai_tests", {}); console.log(n, now.state, now.partsDone, JSON.stringify(now.spent?.money)); if (now.state !== "running") { console.log(JSON.stringify(now.parts.ask).slice(0, 300), now.unsealed, now.sent); break; } }
console.log("holds", JSON.stringify(await ask("ai_test_holds", { test: test?.test })).slice(0, 300));
await fay.go("/app/ai-providers"); console.log((await fay.words()).replace(/\s*\n\s*/g, " | ").slice(150, 2600)); await fay.shot("fay-ai-providers"); console.log(fay.troubles(), browser.logged());
await browser.close();
