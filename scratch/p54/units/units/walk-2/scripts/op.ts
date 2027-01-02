import { hands } from "/home/user/walk-2/packages/e2e/journeys/here/hands.ts";
const [, , name = "", who = "", ...ops] = process.argv;
const browser = await hands(name); const hand = await browser.as(who);
for (const one of ops) { const [op, args] = JSON.parse(one); const body = JSON.stringify({ op, args });
  console.log(op, JSON.stringify(await hand.page.evaluate(`fetch("/api/ask",{method:"POST",headers:{"content-type":"application/json"},body:${JSON.stringify(body)}}).then((r)=>r.json())`)).slice(0, 900)); }
await browser.close();
