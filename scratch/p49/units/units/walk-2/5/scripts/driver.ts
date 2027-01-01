// One browser kept open for the walk; each step's code comes in by HTTP on this machine.
import { createServer } from "node:http";
import { hands } from "/home/user/walk-2/packages/e2e/journeys/here/hands.ts";
const browser = await hands(process.argv[2]);
const people: Record<string, any> = {};
const who = async (n: string, on: "wide" | "phone" = "wide") => (people[`${n}-${on}`] ??= await browser.as(n, on));
const flat = (s: string) => s.replace(/\s*\n\s*/g, " | ");
const F = Object.getPrototypeOf(async function () {}).constructor;
createServer((q, a) => {
  let b = ""; q.on("data", (d) => (b += d)); q.on("end", async () => {
    const out: string[] = []; const say = (...x: unknown[]) => void out.push(x.map((y) => (typeof y === "string" ? y : JSON.stringify(y, null, 1))).join(" "));
    try { await new F("browser", "who", "flat", "say", "people", b)(browser, who, flat, say, people); } catch (e) { say("SCRIPT THREW", String(e).slice(0, 900)); }
    for (const [n, h] of Object.entries(people)) { const t = h.troubles(); if (t.length) say("!!", n, t.join("; ").slice(0, 900)); }
    const l = browser.logged(); if (l.length) say("LOGGED", l.join("\n").slice(0, 1500));
    a.end(out.join("\n") + "\n");
    if (b.startsWith("//close")) { await browser.close(); process.exit(0); }
  });
}).listen(Number(process.argv[3]), "127.0.0.1");
