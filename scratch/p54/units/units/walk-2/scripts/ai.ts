// What the stand-in makes of a run, asked through the program's own ops as a member's page asks them.
import { hands } from "/home/user/walk-2/packages/e2e/journeys/here/hands.ts";
import { PASSWORD } from "/home/user/walk-2/packages/e2e/journeys/here/places.ts";
import { PATHS } from "/home/user/walk-2/packages/app/plane/contract.ts";
const browser = await hands(process.argv[2] ?? "try");
type H = Awaited<ReturnType<typeof browser.as>>;
const ask = async (hand: H, op: string, args: object, password = false): Promise<any> => {
  const body = JSON.stringify({ op, args, ...(password && { password: PASSWORD }) });
  const said = await hand.page.evaluate<any>(`fetch(${JSON.stringify(PATHS.ask)}, { method: "POST", headers: { "content-type": "application/json" }, body: ${JSON.stringify(body)} }).then((r) => r.json())`);
  if (!said.ok) console.log("REFUSED", op, JSON.stringify(said).slice(0, 500));
  return said.ok ? (said.value?.written ?? said.value) : null;
};
export { ask, browser };
const fay = await browser.as("fay");
await ask(fay, "choose_assistant", { reach: "team_and_members" }, true);
const cleo = await browser.as(process.env.AS ?? "cleo");
if (((await ask(cleo, "my_ai", { project: null }))?.accounts ?? []).length === 0) {
  const told = [{ provider: "stand-in", host: "stand-in" }];
  const made = await ask(cleo, "connect_ai_account", { owner: { kind: "own" }, plan: "stand-in-by-use", name: "Mine", given: { way: "built_in" }, told, limitsTold: [] }, true);
  console.log("connected", JSON.stringify(made).slice(0, 500));
  await ask(cleo, "switch_ai_account", { account: made?.account?.account, on: true }, true);
  await ask(cleo, "agree_to_ai_recipient", told[0] as object);
}
// Each further word of the command is a question, or the run as JSON: { over, asked }.
for (const words of process.argv.slice(3)) {
  const given = words.startsWith("{") ? JSON.parse(words) : { over: { kind: "record", item: null }, asked: { is: "ask", words, before: [] } };
  const asked = { bounds: null, remakes: null, agreed: [], ...given };
  const quote = await ask(cleo, "quote_run", asked);
  if (quote === null) continue;
  const begun = await ask(cleo, "start_run", { ...asked, shown: quote.shown });
  const from = Date.now();
  for (let turn = 0; turn < 90 && begun !== null; turn++) {
    await new Promise((r) => setTimeout(r, 1000));
    const now = JSON.stringify(await ask(cleo, "read_run", { run: begun.run }));
    if (/"state":"(ended|waiting)/.test(now) || turn === 89) {
      console.log(`\n### ${words} (${Date.now() - from} ms)\n${now.slice(0, 1200)}\n-- ${JSON.stringify(await ask(cleo, "run_progress", { run: begun.run })).slice(0, 2500)}`);
      break;
    }
  }
}
console.log("logged", browser.logged().slice(0, 6));
await browser.close();
