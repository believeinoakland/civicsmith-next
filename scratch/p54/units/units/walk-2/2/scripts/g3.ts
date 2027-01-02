import { browser, say, can, end, on, fold, inner, flat, reasoned, after, passage } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
const pick = async (head: string, name: string, x: RegExp) => { await (await after(ann,head,"input[type=text]")).fill(name); await (await after(ann,head,"button")).click(); await ann.quiet(); await p.locator("label:visible",{hasText:x}).first().click(); await ann.quiet(); };
const order = async (cite: string, paper: string, rx: RegExp) => {
  await ann.go("/app/proceeding/ENT-2027-0016"); await ann.press("Enter a decision or an order");
  await p.getByLabel("What kind of rule is it?").selectOption({label:"Decision of a court"}); await ann.quiet();
  await p.getByLabel("How it is cited").fill(cite); await pick("Who made it?","Marlow",/Marlow County Court/);
  await p.getByLabel("Do you have its text?").selectOption({label:"Yes, my team holds it"}); await ann.quiet(); 
  await p.getByLabel("What copy of it do you have?").selectOption({label:"Official copy"}); await p.getByLabel("What kind of decision is it?").selectOption({label:"Order"});
  await pick("The case it was made in","Orrin",/^Orrin v/);
  await passage(ann,"The passage that holds its text",paper,rx); if (rx.test("second-order")) await p.getByLabel("In force from").fill("2026-12-14");
  await p.getByRole("button",{name:/Hold this rule/}).first().click(); await ann.quiet(); const t=p.locator("textarea[data-first]:visible"); await t.fill("The court's order in the suit we follow."); await p.getByRole("button",{name:"Hold this rule",exact:true}).last().click(); await ann.quiet(); await say(ann,"done "+cite,"",5000); await can(ann,"rule",/./,3500); await ann.shot("rule-"+(rx.test("second-order")?2:1));
};
await order("Order of 14 December 2026, MC-26-0142","shall file with the court a list of every closing",/second-order/);
await order("Order of 16 November 2026, MC-26-0142","shall file its answer to the complaint",/^(?!.*second).*order-MC/s);
await ann.go("/app/proceeding/ENT-2027-0016"); await say(ann,"case","DECISIONS AND ORDERS",900);
await end();
