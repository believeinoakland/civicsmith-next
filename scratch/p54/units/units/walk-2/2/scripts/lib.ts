import { readFileSync } from "node:fs";
import { hands } from "/home/user/walk-2/packages/e2e/journeys/here/hands.ts";
import type { Hand } from "/home/user/walk-2/packages/e2e/journeys/here/hands.ts";
export const at = "/home/user/walk-2-data/copies/s2/";
export const on = JSON.parse(readFileSync(at + "subjects.json", "utf8"));
export const docs = JSON.parse(readFileSync(at + "documents.json", "utf8"));
export const browser = await hands("s2");
export const flat = (s: string) => s.replace(/\s*\n\s*/g, " | ");
// Words of the main part alone, from a phrase on, at most so many.
export async function say(h: Hand, label: string, from = "", most = 3000) {
  const all = flat(await h.page.evaluate<string>("(document.querySelector('main')||document.body).innerText"));
  const i = from === "" ? 0 : all.indexOf(from);
  console.log(`\n== ${label} @ ${h.page.url().replace("https://team.example.org", "")}\n${i < 0 ? `(no "${from}") ` + all.slice(0, most) : all.slice(i, i + most)}`);
  const t = h.troubles(); if (t.length) console.log("!! " + t.join("; ").slice(0, 600));
  const l = browser.logged(); if (l.length) console.log("LOG " + l.join("\n").slice(0, 600));
}
export async function can(h: Hand, label: string, like: RegExp = /./, most = 4000) {
  console.log(`\n-- can: ${label}\n` + (await h.pressable()).split("\n").filter((x) => like.test(x)).join("\n").slice(0, most));
}
export const end = () => browser.close();
// Selects words of the document's page with the mouse, as a reader does.
export async function choose(h: Hand, words: string) {
  await h.page.evaluate(`(()=>{const w=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const i=n.data.indexOf(${JSON.stringify(words)});if(i>=0){n.parentElement.scrollIntoView({block:'center'});window.__n=n;window.__i=i;break}}})()`);
  await h.page.waitForTimeout(200);
  const box = await h.page.evaluate<number[]|null>(`(()=>{if(!window.__n)return null;const r=document.createRange();r.setStart(window.__n,window.__i);r.setEnd(window.__n,window.__i+${words.length});const q=[...r.getClientRects()];const a=q[0],b=q[q.length-1];return [a.left,a.top+a.height/2,b.right,b.top+b.height/2]})()`);
  if (!box) { console.log("NOT ON PAGE: " + words); return; }
  const m = (h.page as any).mouse; await m.move(box[0]+0.5, box[1]); await m.down(); await m.move((box[0]+box[2])/2, box[3]); await m.move(box[2]-0.5, box[3]); await m.up(); await h.quiet();
}
// The fold of that heading, opened.
export async function fold(h: Hand, words: string) {
  const d = (h.page as any).locator("details", { has: (h.page as any).locator("> summary", { hasText: words }) }).first();
  if (!(await d.evaluate((x: any) => x.open))) { await d.locator("> summary").click(); await h.quiet(); }
  return d;
}
export const inner = async (d: any, label: string, most = 3000) => console.log(`\n== ${label}\n` + flat(await d.innerText()).slice(0, most));
// Every field in a part with its choices.
export const fields = async (d: any) => console.log("-- fields\n" + await d.evaluate((x: any) => [...x.querySelectorAll("input,select,textarea,button,a[href]")].filter((e: any) => e.checkVisibility()).map((e: any) => [e.tagName.toLowerCase(), e.type || "", e.disabled ? "off" : "", (e.getAttribute("aria-label") || e.labels?.[0]?.innerText || e.innerText || "").replace(/\s+/g, " ").slice(0, 110), e.tagName === "SELECT" ? "[" + [...e.options].map((o: any) => o.text).join(" ; ") + "]" : ""].filter(Boolean).join(" | ")).join("\n")));
// An act that asks a reason: pressed, filled, pressed again.
export async function reasoned(h: Hand, button: any, why: string) {
  await button.click(); await h.quiet();
  const t = (h.page as any).locator("textarea[data-first]:visible").first();
  await t.fill(why); const box = t.locator("xpath=ancestor::*[.//button][1]");
  await box.getByRole("button").first().click(); await h.quiet();
}
// The first field or button to be seen after some words on the page.
export async function after(h: Hand, words: string, css: string, nth = 0, which: "first" | "last" = "last") {
  await h.page.waitForTimeout(500); const ok = await h.page.evaluate<boolean>(`(()=>{document.querySelectorAll('[data-walk]').forEach(e=>e.removeAttribute('data-walk'));const w=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);let n,f=null;while(n=w.nextNode()){if(n.data.trim()===${JSON.stringify(words)}&&n.parentElement.checkVisibility()){f=n;if(${JSON.stringify(which)}==='first')break;}}if(!f)return false;const all=[...document.querySelectorAll('main '+${JSON.stringify("X")}.replace('X',''))];const c=[...document.querySelector('main').querySelectorAll(${JSON.stringify(css)})].filter(e=>e.checkVisibility()&&(f.compareDocumentPosition(e)&4));if(!c[${nth}])return false;c[${nth}].setAttribute('data-walk','1');return true})()`.replace(/const all=.*?;const c=/, "const c="));
  if (!ok) throw new Error(`nothing after "${words}" like ${css}`);
  return (h.page as any).locator("[data-walk]");
}
// Chooses a passage in a form, beneath the words that head its field.
export async function passage(h: Hand, heading: string, words: string, paper: RegExp) {
  const f = await after(h, heading, "input[type=text]"); await f.fill(words);
  await (await after(h, heading, "button")).click(); await h.quiet();
  const l = (h.page as any).locator("label:visible", { hasText: paper }); if ((await l.count()) === 0) { console.log("NO SUCH PASSAGE", paper, await l.count()); return; }
  await l.last().click(); await h.quiet();
}
// Records an event from a passage by the form of a timeline.
export async function event(h: Hand, e: { kind: string; became?: string; words: string; paper: RegExp; day?: string; dayKind?: string; known?: RegExp; where?: string }, label: string) {
  const p = h.page as any;
  if ((await p.getByLabel("What happened").count()) === 0) await h.press("Record an event");
  await p.getByLabel("What happened").selectOption({ label: e.kind }); await p.getByLabel("What became of it").selectOption({ label: e.became ?? "It took place, or is still to come as planned" });
  if (!(await p.getByText("The passage that says so", { exact: true }).count())) await p.getByText("A document", { exact: true }).first().click(); await h.quiet();
  if (await p.getByRole("button", { name: "Choose another" }).count()) { await p.getByRole("button", { name: "Choose another" }).first().click(); await h.quiet(); }
  await passage(h, "The passage that says so", e.words, e.paper);
  if (e.day) { await p.getByLabel("The day it gives").fill(e.day); await p.getByLabel("Which date it is").selectOption({ label: e.dayKind }); await p.getByRole("button", { name: "Record this date" }).click(); await h.quiet(); await say(h, label + ": the date recorded", "The date read in it", 700); }
  const s = p.getByLabel("The date read in it"); if (await s.count()) { const o = await s.evaluate((x: any) => [...x.options].map((y: any) => y.text + (y.selected ? " (chosen)" : ""))); console.log("dates:", o); if (e.known) { const i = o.findIndex((t: string) => e.known!.test(t)); await s.selectOption({ index: i }); await h.quiet(); } }
  if (e.where) await p.getByLabel("Where it was, as the source says").fill(e.where);
  await p.getByRole("button", { name: "Record an event" }).last().click(); await h.quiet();
  await say(h, label, "", 3000);
}
// Prints what the program answered where it has that word.
export const hear = (h: Hand, word: string) => (h.page as any).on("response", async (r: any) => { try { if (r.request().method() !== "POST") return; const t = await r.text(); const i = t.indexOf(word); if (i >= 0) console.log(`HEARD ${r.request().postData()?.slice(0, 200)} -> …${t.slice(Math.max(0, i - 300), i + 500)}`); } catch {} });
export const guide = async (h: Hand, l: string, n = 700) => { const all = flat(await h.words()); const i = all.indexOf("The wizard's guide"); console.log(`\n== GUIDE ${l} @ ${h.page.url().slice(24)}\n` + (i < 0 ? "(no guide)" : all.slice(i, i + n))); };
export const where = async (h: Hand, l: string) => { const w = (h.page as any).getByRole("button", { name: /Show me where/ }); if (!(await w.count())) return console.log("no 'Show me where'"); await w.first().click(); await h.page.waitForTimeout(700); console.log("RUNG", l, await h.page.evaluate("document.activeElement.className+' '+document.activeElement.innerText.slice(0,80)+' | '+[...document.querySelectorAll('.cs-target')].map(x=>x.innerText.slice(0,60)).join(';')")); await guide(h, l + " after"); };
export async function duty(h: Hand, o: { order: RegExp; who: string; pick: RegExp; what: string; para: string; words: string; paper: RegExp; day: string }, label: string) {
  const p = h.page as any;
  await h.go("/app/proceeding/ENT-2027-0016"); await h.press("Hold an order as an obligation"); await p.getByLabel(/^A decision or an order made/).click(); await h.quiet();
  const s = p.getByLabel("Which decision or order"); const t = await s.evaluate((x: any) => [...x.options].map((y: any) => y.text)); await s.selectOption({ index: t.findIndex((x: string) => o.order.test(x)) }); await h.quiet();
  await (await after(h, "Who has to do it", "input[type=text]")).fill(o.who); await (await after(h, "Who has to do it", "button")).click(); await h.quiet(); await p.locator("label:visible", { hasText: o.pick }).first().click(); await h.quiet();
  await p.getByLabel("What has to be done").fill(o.what); await p.getByLabel("The paragraph that says so").fill(o.para);
  await passage(h, "The passage that states it, with its day", o.words, o.paper); await say(h, label + " before the day", "Who has to do it", 1500);
  const d = p.getByLabel(/^(The day|Its day|By which day|The day it)/); console.log("day fields", await d.count()); if (await d.count()) await d.first().fill(o.day);
  const b = p.getByRole("button", { name: /Hold an order as an obligation/ }).last(); await b.click(); await h.quiet();
  const r = p.locator("textarea[data-first]:visible"); if (await r.count()) { await r.fill("The order says so."); await b.click(); await h.quiet(); }
  await say(h, label, "ORDERS, HELD", 900); await say(h, label + " foot", "How current these rules are", 900);
}
