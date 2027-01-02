import { browser, say, can, end, fold, inner, fields, flat, reasoned } from "./lib.ts";
const ann = await browser.as("ann"); const ben = await browser.as("ben"); const p = ann.page as any;
await ann.go("/app/person/ENT-2027-0007");
await reasoned(ann, p.getByRole("button",{name:/Withdraw this fact/}).last(), "I chose the wrong paper; nothing says that he has died.");
await say(ann,"withdrawn","Names, dates and places",1300);
const claim = async (h:any, other: RegExp, what: string, rests: string, why: string, passages: [string,RegExp][] = []) => {
  const d = await fold(h, "Say whether another record is this person");
  await d.getByLabel("A name").fill("Fenn"); await d.getByRole("button",{name:"Look"}).first().click(); await h.quiet();
  await d.locator("label",{hasText:other}).first().click(); await h.quiet();
  await d.getByText(what,{exact:true}).click(); await d.getByText(rests,{exact:true}).click(); await h.quiet();
  await fields(d);
  for (const [w,x] of passages) { await d.getByLabel("Words the document uses").first().fill(w); await d.getByRole("button",{name:"Look"}).last().click(); await h.quiet(); await d.locator("label",{hasText:x}).first().click(); await h.quiet(); }
  await d.getByLabel("Why, in your own words").fill(why);
  await d.getByRole("button",{name:/Record what I say/}).click(); await h.quiet();
  await say(h, what+" "+rests, "SAME PERSON?", 2500);
};
await claim(ann, /T\. Fenn/, "Claimed the same person", "My own word", "T. Fenn signs as Harbour Master in the letters I have seen.");
await ben.go("/app/person/ENT-2027-0007");
await claim(ben, /T\. Fenn/, "Unsure", "My own word", "An initial alone; it could be anybody.");
await ben.shot("same-ben");
await end();
