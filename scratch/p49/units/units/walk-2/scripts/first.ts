import { readFileSync } from "node:fs";
import { hands } from "/home/user/walk-2/packages/e2e/journeys/here/hands.ts";
const on = JSON.parse(readFileSync("/home/user/walk-2-data/copies/try/subjects.json", "utf8"));
const browser = await hands("try");
const ann = await browser.as("ann");
const see = async (path: string, name: string, most = 900) => { await ann.go(path); console.log(`\n== ${path}\n${(await ann.words()).replace(/\s*\n\s*/g, " | ").slice(0, most)}\n!! ${ann.troubles().join("; ").slice(0, 400)}`); await ann.shot(name); };
await see("/app/home", "home", 700);
await see(`/app/money/${on.money[0]}`, "money", 2600);
await see("/app/people", "people", 1800);
await see(`/app/hold/${on.project[0]}`, "hold", 500);
const cleo = await browser.as("cleo"); await cleo.go("/app/projects"); console.log("\n== cleo", (await cleo.words()).replace(/\s*\n\s*/g, " | ").slice(0, 700), cleo.troubles());
// A paper brought in by hand, which the first walk could not do.
await ann.go(`/app/add/${on.project[0]}`); console.log("\n== add", (await ann.pressable()).slice(0, 2500));
console.log("logged", browser.logged());
await browser.close();
