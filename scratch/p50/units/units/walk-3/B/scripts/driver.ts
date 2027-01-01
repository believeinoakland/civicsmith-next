// One browser kept open for the walk; each step's code comes in by HTTP on this machine, after helpers.js and ids.js.
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { hands } from "/home/user/walk-3/packages/e2e/journeys/here/hands.ts";
const copy = process.argv[2], port = Number(process.argv[3]);
const at = import.meta.dirname;
const browser = await hands(copy);
const people: Record<string, any> = {};
const who = async (n: string, on: "wide" | "phone" = "wide") => (people[`${n}-${on}`] ??= await browser.as(n, on));
const flat = (s: string) => s.replace(/\s*\n\s*/g, " | ");
const F = Object.getPrototypeOf(async function () {}).constructor;
let n = Number(process.argv[4] ?? 0);
createServer((q, a) => {
  let b = ""; q.on("data", (d) => (b += d)); q.on("end", async () => {
    const out: string[] = []; const say = (...x: unknown[]) => void out.push(x.map((y) => (typeof y === "string" ? y : JSON.stringify(y, null, 1))).join(" "));
    writeFileSync(`${at}/log/${String(n++).padStart(3, "0")}.js`, b);
    const pre = readFileSync(`${at}/helpers.js`, "utf8") + "\n" + readFileSync(`${at}/ids.js`, "utf8") + "\n";
    try { await new F("browser", "who", "flat", "say", "people", pre + b)(browser, who, flat, say, people); } catch (e) { say("SCRIPT THREW", String(e).slice(0, 700)); }
    for (const [n, h] of Object.entries(people)) { const t = h.troubles(); if (t.length) say("!!", n, t.join("; ").slice(0, 900)); }
    const l = browser.logged(); if (l.length) say("LOGGED", l.join("\n").slice(0, 1500));
    a.end(out.join("\n") + "\n");
    if (b.startsWith("//close")) { await browser.close(); process.exit(0); }
  });
}).listen(port, "127.0.0.1");
