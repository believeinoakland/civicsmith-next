import { readFileSync } from "node:fs";
import { hands } from "/home/user/walk-2/packages/e2e/journeys/here/hands.ts";
import type { Hand } from "/home/user/walk-2/packages/e2e/journeys/here/hands.ts";
export const at = "/home/user/walk-2-data/copies/s4/";
export const on = JSON.parse(readFileSync(at + "subjects.json", "utf8"));
export const docs = JSON.parse(readFileSync(at + "documents.json", "utf8"));
export const browser = await hands("s4");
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
browser.logged();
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
  const ok = await h.page.evaluate<boolean>(`(()=>{document.querySelectorAll('[data-walk]').forEach(e=>e.removeAttribute('data-walk'));const w=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);let n,f=null;while(n=w.nextNode()){if(n.data.trim()===${JSON.stringify(words)}&&n.parentElement.checkVisibility()){f=n;if(${JSON.stringify(which)}==='first')break;}}if(!f)return false;const all=[...document.querySelectorAll('main '+${JSON.stringify("X")}.replace('X',''))];const c=[...document.querySelector('main').querySelectorAll(${JSON.stringify(css)})].filter(e=>e.checkVisibility()&&(f.compareDocumentPosition(e)&4));if(!c[${nth}])return false;c[${nth}].setAttribute('data-walk','1');return true})()`.replace(/const all=.*?;const c=/, "const c="));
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
export async function guide(h: Hand, l: string, n = 1800) { const d=(h.page as any).locator('dialog:visible,[role=dialog]:visible'); const k=await d.count(); for(let i=0;i<k;i++)console.log(`\n## ${l} [${i}]\n`+flat(await d.nth(i).innerText()).slice(0,n)); if(!k)console.log(`\n## ${l}: no dialog`); }
// What the guide rings now.
export const rung = (h: Hand) => h.page.evaluate<string>(`[...document.querySelectorAll('main *')].filter(e=>/ring|shown|pointed|mark/i.test(e.className?.toString()||'')||[...e.attributes].some(a=>/ring|guide|shown/i.test(a.name))).map(e=>e.tagName+'.'+e.className+' '+[...e.attributes].map(a=>a.name).join(',')+': '+(e.innerText||"").slice(0,60)).join('\\n')`);
export const P = "/app/project/" + on.project[0];
export const IN = "/home/user/walk-2-data/to-bring-in/";
export async function tab(h: Hand, w: string) { await (h.page as any).getByRole("tab", { name: w }).first().click(); await h.quiet(); }
export async function bring(h: Hand, file: string) { await h.go(P); await h.press("Add a document"); await tab(h, "A file or photo"); await h.give(IN + file); await h.page.waitForTimeout(1500); await h.quiet(); }
process.on("uncaughtException", async (e) => { console.log("STOPPED", String(e).slice(0, 500), (e as Error).stack?.match(/scripts\/\w+\.ts:\d+/g)); process.exit(1); });
export async function whom(h: Hand, heading: string, name: string, like: RegExp) { // one chosen by name beneath its heading
  const f = await after(h, heading, "input[type=text]"); await f.fill(name); await (await after(h, heading, "button")).click(); await h.quiet();
  const l = (h.page as any).locator("label:visible", { hasText: like }); if (!(await l.count())) { console.log("NO SUCH", heading, name, like); await say(h, "where", heading, 500); return; }
  console.log(heading, "offers:", flat((await l.allInnerTexts()).join(" || "))); await l.first().click(); await h.quiet();
}
export type Fig = { words: string; paper: RegExp; figure: string; kind: string; phase: string; stage?: string; settled?: string; basis?: string; fiscal?: string; from?: string; to?: string; payer?: [string, RegExp]; payerW?: string; payee?: [string, RegExp]; payeeW?: string; acc?: string; buys?: string; concerns?: [string, RegExp]; event?: RegExp };
export async function figure(h: Hand, f: Fig, label: string, press = true) {
  const before = (await main(h));
  const p = h.page as any; if (!(await p.getByRole("button", { name: "Close this" }).count())) await h.press("Read a figure");
  if (await p.getByRole("button", { name: "Choose another" }).count()) { console.log("source stands:", flat(await h.words()).match(/You chose.{0,200}/)?.[0]); }
  else { await p.getByLabel("Words the document uses").first().fill(f.words); await p.getByRole("button", { name: "Look", exact: true }).first().click(); await h.quiet(); const l = p.locator("label:visible", { hasText: f.paper }); console.log("passages:", flat((await l.allInnerTexts()).join(" || ")).slice(0, 700)); await l.first().click(); await h.quiet(); }
  await h.fill("The figure, as printed", f.figure);
  await p.getByLabel("What kind of money is it?").selectOption({ label: f.kind }); await h.quiet();
  await p.getByLabel("Planned, or did it happen?").selectOption({ label: f.phase }); await h.quiet();
  if (f.stage) { const s = p.getByLabel(/How far|stage|had it got/i).first(); await s.selectOption({ label: f.stage }); await h.quiet(); }
  await p.getByLabel("How settled does its source call it?").selectOption({ label: f.settled ?? "Its source doesn't say" }); await h.quiet();
  await p.getByLabel("Accounting basis").selectOption({ label: f.basis ?? "Undetermined" });
  if (f.fiscal) await h.fill("Its fiscal year, as printed", f.fiscal);
  if (f.from) await h.fill("Period from", f.from); if (f.to) await h.fill("Period until", f.to);
  if (f.payerW) await h.fill("From whom, as printed", f.payerW); if (f.payeeW) await h.fill("To whom, as printed", f.payeeW);
  if (f.acc) await h.fill("Account it comes from", f.acc); if (f.buys) await h.fill("What it pays for", f.buys);
  if (f.payer) await whom(h, "Who paid, or is to pay", ...f.payer); if (f.payee) await whom(h, "Who was paid, or is to be", ...f.payee); if (f.concerns) await whom(h, "What it concerns", ...f.concerns);
  if (press) { await p.getByRole("button", { name: "Read a figure" }).last().click(); await h.quiet(); }
  await news(h, label, 2500, before);
}
export const main = async (h: Hand) => flat(await h.page.evaluate<string>("(document.querySelector('main')||document.body).innerText"));
// One act pressed, and what of the main part is new after it.
export async function news(h: Hand, label: string, most = 1800, before = "") { const now = (await main(h)).split(" | "); const was = new Set(before.split(" | ")); console.log(`\n== ${label}\n` + now.filter((x) => !was.has(x)).join(" | ").slice(0, most)); const t = h.troubles(); if (t.length) console.log("!! " + t.join("; ").slice(0, 600)); const l = browser.logged(); if (l.length) console.log("LOG " + l.join("\n").slice(0, 600)); }
export async function doing(h: Hand, label: string, act: () => Promise<unknown>, most = 1800) { const b = await main(h); await act(); await h.quiet(); await news(h, label, most, b); }
export async function bringFrom(h: Hand, words: string, paper: RegExp) { const p = h.page as any; if (await p.getByRole("button", { name: "Bring in a figure you hold" }).count()) await h.press("Bring in a figure you hold");
  if (await p.getByRole("button", { name: "Choose another" }).count()) await p.getByRole("button", { name: "Choose another" }).last().click(), await h.quiet();
  const w = p.getByLabel("Words the document uses").last(); await w.fill(words); await (await after(h, "Words the document uses", "button")).click(); await h.quiet(); const l = p.locator("label:visible", { hasText: paper }); await l.first().click(); await h.quiet(); }
export async function inOut(h: Hand, id: string, b: "Include" | "Leave out", why: string) { const p = h.page as any; const row = p.locator(`main a[href*="${id}"]`).first().locator("xpath=ancestor::*[.//button[starts-with(normalize-space(.),'Include')]][1]");
  await row.getByRole("button", { name: new RegExp("^" + b) }).first().click(); await h.quiet(); const t = p.locator("textarea:visible").first(); await t.fill(why); await doing(h, `${id} ${b}`, () => t.locator("xpath=ancestor::*[.//button][1]").getByRole("button").first().click(), 2500); }
export async function openRow(h: Hand, like: RegExp, n = 0) { await (h.page as any).locator("main table button, main [role=row] button", { hasText: like }).nth(n).click(); await h.quiet(); }
export async function reason(h: Hand, label: string, press: () => Promise<unknown>, why: string, most = 2000) { const p = h.page as any; await press(); await h.quiet(); const t = p.locator("textarea:visible").first(); await t.fill(why); await doing(h, label, () => t.locator("xpath=ancestor::*[.//button][1]").getByRole("button").first().click(), most); }
export async function withdrawRow(h: Hand, nth: number, why: string) { const p = h.page as any; await openRow(h, /^\s*(Payment|Spending)/, nth); await reason(h, "withdrawn " + nth, () => p.getByRole("button", { name: /^Withdraw this figure/ }).first().click(), why); }
export type Read = { trail: string; words: string; paper: RegExp; figure: string; kind?: string; phase?: string; stage?: string; from?: string; to?: string; fiscal?: string; payer?: [string, RegExp]; payee?: [string, RegExp]; about?: [string, RegExp]; event?: RegExp };
export async function readIn(h: Hand, f: Read) { const p = h.page as any; await h.go("/app/money/" + f.trail); await h.press("Read a figure");
  await p.getByLabel("Words the document uses").first().fill(f.words); await p.getByRole("button", { name: "Look", exact: true }).first().click(); await h.quiet(); const l = p.locator("label:visible", { hasText: f.paper }); console.log("passages", await l.count(), flat((await l.allInnerTexts()).join(" || ")).slice(0, 400)); await l.first().click(); await h.quiet();
  await h.fill("The figure, as printed", f.figure); await p.getByLabel("What kind of money is it?").selectOption({ label: f.kind ?? "Payment" }); await h.quiet(); await p.getByLabel("Planned, or did it happen?").selectOption({ label: f.phase ?? "Actual" }); await h.quiet();
  if (f.stage) { await p.getByLabel("How far had it gone?").selectOption({ label: f.stage }); await h.quiet(); }
  await p.getByLabel("How settled does its source call it?").selectOption({ label: "Its source doesn't say" }); await p.getByLabel("Accounting basis").selectOption({ label: "Undetermined" });
  if (f.from) await h.fill("Period from", f.from); if (f.to) await h.fill("Period until", f.to); if (f.fiscal) await h.fill("Its fiscal year, as printed", f.fiscal);
  if (f.payer) await whom(h, "From whom does the money come?", ...f.payer); if (f.payee) await whom(h, "To whom does the money go?", ...f.payee); if (f.about) await whom(h, "What it is about", ...f.about);
  if (f.event) { const e = p.locator("main label", { hasText: /event|When it moved/i }); const s = p.locator("main select").filter({ hasText: /·/ }).last(); const o = await s.evaluate((x: any) => [...x.options].map((y: any) => y.text)); console.log("events", o); await s.selectOption({ index: o.findIndex((t: string) => f.event!.test(t)) }); await h.quiet(); }
  await p.getByRole("button", { name: "Read a figure" }).last().click(); await h.quiet(); const t = await main(h); console.log("->", (t.match(/Refused.{0,500}/) ?? t.match(/Recorded by.{0,60}/) ?? ["nothing said"])[0]); }
export async function cap(h: Hand, l: string, no: RegExp, name: string) { const p = h.page as any; await h.go("/app/money/MSR-2027-0001"); await h.press("Committed against paid"); await p.getByLabel("A name").first().fill(l); await h.press("Look"); await p.locator("label:visible", { hasText: no }).first().click(); await h.quiet(); const t = await main(h); const i = t.indexOf("Choose another"); console.log("\n## " + l, t.slice(i, t.indexOf("What is noticed"))); await h.shot(name); }
export async function declare(h: Hand, words: string, paper: RegExp, cols: [string, string, string?][], opt: { settled: string; rowOf: string; day: string }) { const p = h.page as any;
  await h.go("/app/calculation"); await h.press("Declare the table"); await h.fill("Words the document uses", words); await h.press("Look"); await p.locator("label:visible", { hasText: paper }).first().click(); await h.quiet();
  await h.fill("The names of its columns", cols.map((c) => c[0]).join("\n")); await h.press("Go on to the columns");
  for (let i = 0; i < cols.length; i++) { await p.getByLabel("What does it hold?").nth(i).selectOption({ label: cols[i]![1] }); await h.quiet(); if (/umbers/.test(cols[i]![1])) await p.getByLabel("How its figures are written").nth(i).selectOption({ index: 1 }); if (cols[i]![2]) await p.getByLabel("Its unit or currency").nth(i).fill(cols[i]![2]!); }
  await p.getByLabel("How settled does its source call these figures?").selectOption({ label: opt.settled }); await p.getByLabel("Which period is each row of?").selectOption({ label: opt.rowOf }); await h.quiet(); await p.getByLabel("When was its source made or given out?").selectOption({ label: "It can't be told" }); await p.getByLabel("Which column says what day or period each row is for?").selectOption({ label: opt.day }); await h.quiet();
  await doing(h, "declared", () => p.getByRole("button", { name: "Declare the table" }).last().click(), 2500); console.log(p.url()); }
export const PP = (h: Hand) => h.page as any;
// What the program answered, op by op.
export const ops = (h: Hand, like = /./) => PP(h).on("response", async (r: any) => { try { if (r.request().method() !== "POST") return; const q = (r.request().postData() ?? "").slice(0, 260); if (!like.test(q)) return; const t = await r.text(); console.log(`OP ${r.status()} ${q} -> ${t.slice(0, 400)}`); } catch {} });
// Brings a file in from Pier 7, sent by somebody; says what the page then tells and where it leads.
export async function add(h: Hand, file: string, o: { who?: string; b?: boolean; keep?: boolean; n?: number } = {}) {
  const p = PP(h); await bring(h, file); await p.getByLabel(/^Somebody sent it/).check(); await h.quiet();
  await p.getByLabel("Who or where it came from").first().fill(o.who ?? "A neighbour"); await p.getByLabel(o.b ? /^B: they/ : /^C: only/).check();
  if (o.keep) await p.getByLabel(/^Keep it to this project/).check();
  await h.press("Add this file"); await h.page.waitForTimeout(2000); await h.quiet(); await h.quiet();
  await say(h, `${file}${o.keep ? " KEPT" : ""}`, "", o.n ?? 1800);
  console.log("links: " + await h.page.evaluate<string>(`[...document.querySelectorAll('main a[href]')].map(a=>a.innerText.replace(/\\s+/g,' ')+' -> '+a.getAttribute('href')).join('\\n')`));
}
export const D = { letter: "INFO-2027-i546b938zm5rygmw", zip: "INFO-2027-3mcv1wks0wwzo9wl", empty: "INFO-2027-92fcr810ixrutguy", infected: "INFO-2027-bi47vi9otp5w7668", told: "INFO-2027-9jnl03ip1oorn05a" };
// A sending of a large file broken off after its first part.
export async function broken(h: Hand, file: string) {
  const p = PP(h); await bring(h, "empty.txt"); await h.give(file); await p.getByLabel(/^Somebody sent it/).check(); await h.quiet(); await p.getByLabel("Who or where it came from").first().fill("A neighbour"); await p.getByLabel(/^C: only/).check();
  let n = 0; await p.route("**/*", (r: any) => { const q = r.request(); const b = q.postDataBuffer?.(); if (q.method() === "POST" && b && b.subarray(0, 4000).toString("latin1").includes("put_upload_part")) { n++; if (n > 1) return r.abort("connectionreset"); } return r.continue(); });
  await h.press("Add this file"); await p.waitForTimeout(2500); await h.quiet(); await p.unroute("**/*");
}
export const I = { letter: "INBX-2027-3f11if7p93oyau0u", boats: "INBX-2027-8ncsurqpb0yczugb", deck: "INBX-2027-6gwlx4d1abp1owk9", gate: "INBX-2027-c4yatqk44bm651ao" };
// Takes a file as the member's browser would, and keeps it.
export async function take(h: Hand, href: string, to: string) { const { writeFileSync } = await import("node:fs"); const r = await PP(h).context().request.get(href.startsWith("http") ? href : "https://team.example.org" + href, { failOnStatusCode: false }).catch((e: any) => { console.log("no: " + e.message); return null; }); if (!r) return; console.log("TAKEN", r.status(), JSON.stringify(r.headers()).slice(0, 600)); writeFileSync(to, await r.body()); }
// The same within the page, by its own fetch, since the request above doesn't go by the browser's own way to the copy.
export async function takeIn(h: Hand, href: string, to: string) { const { writeFileSync } = await import("node:fs"); const r = await h.page.evaluate<any>(`fetch(${JSON.stringify(href)},{credentials:'include'}).then(async r=>({s:r.status,h:[...r.headers].join(' ; '),b:btoa([...new Uint8Array(await r.arrayBuffer())].map(c=>String.fromCharCode(c)).join(''))}))`); console.log("TAKEN", r.s, r.h.slice(0, 700)); writeFileSync(to, Buffer.from(r.b, "base64")); }
// Keeps every file's bytes that come to this browser, in ../own, under that name.
export async function keep(h: Hand, name: string) { const { writeFileSync } = await import("node:fs"); let n = 0; const p = PP(h);
  p.on("response", async (r: any) => { const t = r.headers()["content-type"] || ""; if (/javascript|css|svg|font|html|json/.test(t) || r.url().includes("/assets/")) return; const b = await r.body().catch(() => null); if (b && b.length) { const f = `../own/${name}-${n++}`; writeFileSync(f, b); console.log("BYTES", r.status(), r.url().slice(25, 200), t, (r.headers()["content-disposition"] || ""), (r.request().postData() || "").slice(0, 200), f, b.length); } });
  p.on("download", async (d: any) => { const f = `../own/${name}-dl${n++}-${d.suggestedFilename()}`; console.log("DOWNLOAD", d.suggestedFilename(), f); await d.saveAs(f); }); }
// Takes every file that links of the page lead to (the file routes), as this member or as nobody.
export async function files(h: Hand, name: string) { const l = await h.page.evaluate<string[]>(`[...new Set([...document.querySelectorAll('a[href*="/api/files/"]')].map(a=>a.getAttribute('href')))]`); let n = 0; for (const x of l) { const f = `../own/${name}-${n++}-${x.split("/")[3].split("?")[0]}`; console.log(x.slice(0, 260)); await takeIn(h, x, f); } return l; }
export const C = { nell: "INFO-2027-9e20bb61abk3qscj", ivo: "INFO-2027-l1egcqqnwqjx98e2", ivoOrig: "INFO-2027-6ui0prlx56slntdf" };
export async function why(h: Hand, words: string) { const p = PP(h); const w = p.locator("textarea[data-first]:visible"); if (await w.count()) { await w.first().fill(words); await w.first().locator("xpath=ancestor::*[.//button][1]").getByRole("button").first().click(); await h.quiet(); } else console.log("(no reason asked)"); }
export async function seek(h: Hand, words: string, label = words) { const q = PP(h); await h.go("/app/find"); await q.locator("main input[type=text],main input[type=search]").first().fill(words); await q.keyboard.press("Enter"); await h.quiet(); await h.quiet(); const t = flat(await h.page.evaluate<string>("document.querySelector('main').innerText")); const i = Math.max(t.indexOf("Waiting for review"), 0); console.log(`\n== FIND ${label}\n` + t.slice(i, i + 1100)); }
