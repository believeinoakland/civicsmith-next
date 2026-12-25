import re
def load(f): return open(f).read()
def cases(s):
    """splits a cases file: head, [(text)], tail"""
    i=s.index("export const Cases = casesObject({\n")+len("export const Cases = casesObject({\n")
    j=s.rindex("});")
    body=s[i:j]; parts=re.split(r"\n\n(?=  (?://|\"))",body)
    return s[:i],[p.strip("\n") for p in parts],s[j:]
def r(s,*prs):
    for a,b in prs:
        if a not in s: raise SystemExit('missing '+a[:120])
        s=s.replace(a,b)
    return s
D='inbox/test/workers/'
# ---- inbox
s=load(D+'inbox.cases.ts')
s=r(s,
("  givenBy,\n",""),("  itemRecorded,\n","  itemRecorded,\n  itemsKnown,\n"),("  recordGiver,\n",""),("  source,\n",""),
("w.sources,","w.inbox,"),("intake_sources","intake_inbox"),
("""    const { arrivals } = await w.sourcesOf("bo", filed.document);
    assert.deepEqual(arrivals, [{ arrived: at(w.clock.now()), own: true, gave: "person", source: shown.source }]);
""","""    assert.deepEqual(
      itemsKnown(w.inbox, { document: id(filed.document) }).map((one) => [one.item, one.source, one.filed?.by]),
      [[receipt, shown.source, "bo"]],
    );
"""),
("""    assert.deepEqual(
      (await w.sourcesOf("bo", held)).arrivals.map(({ gave, own }) => [gave, own]),
      [
        ["unstated", false],
        ["person", true],
      ],
    );
""",""),
('"a knock pulled for named projects is absent for everyone else, in every list and from its sender\'s other material"','"a knock pulled for named projects is absent for everyone else, in every list"'),
("""      const who = await w.sourceBy(first.receipt);
""",""),
("""      const gave = async (name: "bo" | "cy") =>
        (await w.done(name, givenBy, { source: who, after: null, limit: 9 })).items;
      assert.deepEqual(ids((await gave("cy")) as never), [second.receipt]);
      assert.deepEqual(ids((await gave("bo")) as never), [second.receipt, first.receipt]);
      assert.equal((await w.done("cy", source, { source: who })).rung, "unknown");
      assert.equal((await w.done("bo", source, { source: who })).rung, "same_knocker");
""",""),
('"the file of another kind of item is filed once for its owner, and its giver then stated as an upload\'s is"','"the file of another kind of item is filed once for its owner, and waits until its owner\'s act is done"'),
("""    const [arrival] = (await w.sourcesOf("bo", document)).arrivals;
    assert.deepEqual([arrival?.gave, arrival?.own], ["unstated", true]);
    const giver = { document, arrived: arrival?.arrived ?? "", giver: "someone_new", reason: "they said so" } as const;
    refusedWith(await w.ask("ann", recordGiver, giver), "not_the_bringer");
    const { source: one } = await w.done("bo", recordGiver, giver);
    // It is no knock, so no receipt of one is told to who publishes.
    const { rests, sources } = await w.attribution(document);
    assert.deepEqual([rests, sources.map((each) => [each.source, each.receipts])], ["withheld", [[one, []]]]);
""","""    // It is no knock, so it has no sender and no receipt of one.
    const [known] = itemsKnown(w.inbox, { arrival: named });
    assert.deepEqual([known?.item, known?.source, known?.fingerprint, known?.filed?.by], [receipt, null, null, "bo"]);
"""),
("const { document, arrival: named, alreadyHeld }","const { document, arrival: named, alreadyHeld }"),
)
open(D+'inbox.cases.ts','w').write(s)
# ---- removing
s=load('sources/test/workers/removing.cases.ts')
head,cs,tail=cases(s)
names={'what was discarded is cleared','nothing is cleared while a hold','a file two items hold','a file that could not be dropped','expunging an item takes all','under any hold, or where none','what still holds an expunged item','a removal as confidential is told only','when a document is expunged the item','a copy started again','what remains has one item'}
def name(c): return re.search(r'^  "([^"]+)"',c,re.M).group(1)
mine=[c for c in cs if any(name(c).startswith(n) for n in names)]
rest=[c for c in cs if c not in mine]
assert len(mine)==len(names),(len(mine),[name(c) for c in cs])
m="\n\n".join(mine)
m=r(m,("w.sources,","w.inbox,"),
("""    const one = await w.sourceBy(items[2]);
    const { entry } = await w.disclosed("ann", one);
""",""),
("""    const detail = { source: one, entry, reason: "found out" };
""",""),
("""    refusedWith(await w.ask("bo", expungeDetail, { ...detail, ground: CONFIDENTIAL }), "hold_unknown");
""",""),
("""    value(await w.ask("bo", expungeDetail, { ...detail, ground: demand }));
""","""    value(await remove(w, items[2], demand));
"""),
("""        { was: "detail", ground: "lawful_demand",""","""        { was: "item", ground: "lawful_demand","""),
("""    const shown = { by: "issuer", who: "the harbor office", how: "its list names the same boats" } as const;
    await w.done("ann", recordShownGenuine, { document, shown, reason: "I compared the boats" });
""",""),
("""    // What was said to show the document genuine told of what it held.
    for (const words of ["ask for Sam", "the harbor office", "the same boats", "I compared the boats"])
      assert.equal(kept(w).includes(words), false, words);
""","""    assert.equal(kept(w).includes("ask for Sam"), false);
"""),
)
mh='''// What goes: discards after their week, and what an item held; what stays of it; and who is told where something still
// holds the bytes.
import assert from "node:assert/strict";
import { heldDocument } from "@civicsmith/intake-review";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type ExpungeGround, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { discardItems, expungedUnderHold, expungeItem, type InboxId, returnItem, waitingFile } from "../../contract.ts";
import { at, type CallerName, DAY, HOUR, kept, MINUTE, refusedWith, TIPS, value, type World, world } from "./support.ts";

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const remove = (w: World, item: string, ground: ExpungeGround = UNLAWFUL, who: CallerName = "bo") =>
  w.ask(who, expungeItem, { item, ground, reason: "found out" });
const discard = (w: World, ...items: readonly string[]) =>
  w.done("bo", discardItems, { items, reason: "nothing in it" });
/** Runs what drops files, once what spares a new one has ended. */
const dropped = (w: World) => w.wait(2 * HOUR);

export const Cases = casesObject({
'''
open(D+'removing.cases.ts','w').write(mh+m+"\n});\n")
open('sources/test/workers/removing.cases.ts','w').write(head+"\n\n".join(rest)+"\n"+tail)
print('stay in sources:',[name(c)[:60] for c in rest])
