// What never waits: withdrawals, court orders and deletions for cause, with what an owner is told before each, and who
// else is told after.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { docketEntryAt, publicDocketRebuild, settleNumbers } from "@civicsmith/slice-public-docket";
import { destroyedAt, publishedEdition, readPublishedFile, whereIs } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { rebuilt } from "@civicsmith/workers-test/copies";
import { asCoveredCopy, fileOf, publish } from "@civicsmith/world-docket/cases";
import { held as file } from "@civicsmith/world-published/publishers";
import * as C from "../../contract.ts";
import {
  actor,
  DAY,
  DUES,
  deletionOrdered,
  id,
  MINUTES,
  OFFICE,
  published,
  response,
  TIPS,
  UNLAWFUL,
  value,
  type World,
  world,
} from "./support.ts";

const ORDER = "In the matter of the lease: the page is to be sealed.\n";
type Order = C.OrderAsked;
const ordering = (of: string, document: string, over: Partial<Order> = {}): Order => ({
  place: "court_order",
  case: of,
  editions: 1,
  document,
  origin: "served on the team",
  carries: false,
  order: { effect: "seal", parts: [{ part: "material", material: fileOf(MINUTES) }] },
  says: "A judge ordered that part of this case be withheld.",
  drafted: null,
  filing: null,
  ...over,
});
const enter = async (w: World, asked: Order) => w.done("bo", C.enterCourtOrder, await w.signed(asked));
const editionAt = (w: World, of: string, edition = 1) =>
  value(publishedEdition(w.publication, { case: of as never, edition }));
const range = { offset: 0, length: 1000 };

const BECAUSE = { is: "unlawful_to_hold" } as const;
const why = { place: "deletion", reason: "It showed something nobody may hold." } as const;
/** The deletion of a document from an edition of a case. */
const deletion = (
  of: string,
  {
    material = fileOf(MINUTES),
    from = 1,
    ground = BECAUSE,
  }: { readonly material?: string; readonly from?: number; readonly ground?: C.DeletionGround } = {},
): C.DeletionAsked => ({ ...why, case: of, what: { material, from }, ground });
const copyDeletion = (of: string, copyOf: number): C.DeletionAsked => ({
  ...why,
  case: of,
  what: { copyOf },
  ground: BECAUSE,
});
const byOrder = (of: string, entry: number) => ({ is: "court_order", order: { case: of, entry } }) as const;
const wholeDeletion = (of: string, ground: ReturnType<typeof byOrder>): C.DeletionAsked => ({
  ...why,
  case: of,
  what: { edition: 1 },
  ground,
});
/** Tells, signs and deletes. */
async function remove(w: World, asked: C.DeletionAsked, who: "bo" | "cy" = "bo") {
  const told = (await w.done(who, C.beforeDeletion, asked)) as unknown as C.DeletionTold;
  const placed = await w.done(who, C.deleteForCause, { ...(await w.signed(asked, who)), seen: told.seen });
  return { told, placed };
}

export const Cases = casesObject({
  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  "a withdrawal stamps each edition through the newest one named, once and for good, and none published since": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const first = await published(w);
    const { case: of } = first;
    const next = () => publish(w, { project: TIPS, findings: [{ ...first.finding, office: OFFICE }] }, of);
    w.clock.advance(DAY);
    await next();
    const asked = { place: "withdrawal", case: of, editions: { through: 2 }, reason: "We were wrong." } as const;
    assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, editions: { through: 1 } }), "entry_stale");
    assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, editions: 3 }), "edition_unknown");
    assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, reason: " " }), "text_malformed");
    const { told } = await w.done("bo", C.prepareEntry, asked);
    assert.deepEqual([told.final, told.stamps.map(({ edition }) => edition)], [true, [1, 2]]);
    const placed = await w.done("bo", C.withdrawEditions, await w.signed(asked));
    assert.equal(placed.state, "placed");
    for (const edition of [1, 2]) {
      const { standing, document } = editionAt(w, of, edition);
      assert.deepEqual([standing.withdrawn, document.shown], [true, "whole"]);
    }
    assert.equal(await w.refused("bo", C.prepareEntry, asked), "already_withdrawn");
    w.clock.advance(DAY);
    await next();
    assert.equal(editionAt(w, of, 3).standing.withdrawn, false);
  },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an order withholds what it names everywhere from the call that signs it, though its own copy is sealed or unchecked":
    async (state, env) => {
      const w = await world(state, env);
      const one = await published(w);
      const two = await publish(w, { project: TIPS, title: "Another", findings: [{ ...one.finding, office: OFFICE }] });
      // Limited to the project, and not through its safety check.
      const document = await w.brought(new TextEncoder().encode(ORDER));
      await w.limit(document, [TIPS]);
      const filed = {
        kind: "court_order",
        case: one.case,
        edition: 1,
        reason: "The court sent it.",
        received: "2026-12-22",
        origin: null,
      } as const;
      const filing = await w.filed(filed, { document }, "bo");
      const read = await w.shown(filing, "bo");
      assert.deepEqual([read.owed, read.bars], [true, []], "nothing of its document holds it back");
      assert.equal(await w.refused("bo", C.prepareEntry, { place: "filing", filing }), "filing_barred");
      const asked = ordering(one.case, document, { filing });
      assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, carries: true }), "document_barred");
      assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, origin: null }), "text_malformed");
      const { told } = await w.done("bo", C.prepareEntry, asked);
      assert.deepEqual(told.stamps, [{ case: one.case, edition: 1 }]);
      assert.deepEqual(new Set(told.reaches?.map((ref) => ref.case)), new Set([one.case, two.case]));
      const placed = await enter(w, asked);
      assert.equal(placed.state, "placed");
      for (const { case: of } of [one, two]) assert.equal(editionAt(w, of).document.shown, "in_part");
      const { says } = value(docketEntryAt(w.publicDocket, one.case, placed.entry));
      assert.ok("entry" in says && says.entry.body.kind === "court_order");
      const { captured } = says.entry.body;
      assert.deepEqual(captured, {
        sha256: fileOf(ORDER),
        sealed: false,
        copy: null,
        origin: "served on the team",
        grade: "B",
        archived: null,
        carried: false,
      });
      const { stands, owed } = await w.shown(filing, "bo");
      assert.deepEqual([stands, owed], [{ is: "placed", entry: placed.entry, takenBackBy: null }, false]);
      // Whoever an order withholds is named no longer to a member who files.
      assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, filing }), "filing_settled");
      const back = { place: "take_back", case: one.case, entry: placed.entry, reason: "No." } as const;
      assert.equal(await w.refused("bo", C.prepareEntry, back), "entry_final");
      const ending = { effect: "unseal", order: placed.entry, parts: null } as const;
      await enter(w, ordering(one.case, document, { order: ending, says: "The judge ended it." }));
      assert.equal(editionAt(w, two.case).document.shown, "whole");
    },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "an order's copy goes with it where the owner says, unless it is too large to go at once": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const document = await w.fetched("order", ORDER);
    const asked = ordering(of, document, { carries: true, origin: null });
    const placed = await enter(w, asked);
    assert.ok((await readPublishedFile(w.publication, fileOf(ORDER), range)).ok);
    const large = await w.fetched("scan", "It is ordered. ".repeat(600_000));
    assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, document: large }), "copy_would_wait");
    const without = await w.done("bo", C.prepareEntry, { ...asked, document: large, carries: false });
    assert.ok(without.text.includes('"carried":false'));
    assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, document: "INFO-x" }), "document_unknown");
    assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, says: "" }), "text_malformed");
    const nothing = { effect: "seal", parts: [{ part: "entry", entry: 9 }] } as const;
    assert.equal(await w.refused("bo", C.prepareEntry, { ...asked, order: nothing }), "order_unmatched");
    assert.equal(placed.entry, 1);
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "an unlawful document is destroyed in an edition that stays; its owner is told first what goes and what stays, and others after":
    async (state, env) => {
      const w = await world(state, env);
      const one = await published(w);
      const other = await w.claimed("budget", "The port spent more than it said", "The port's budget for the year.\n");
      const resting = { ...other, key: "budget" };
      const chained = { ...one.finding, key: "lease", office: OFFICE };
      w.clock.advance(DAY);
      const two = await publish(w, { project: TIPS, findings: [chained, resting] }, one.case);
      // Another project's case carries the same minutes, and cy owns it.
      const theirs = await publish(w, { project: DUES, title: "The dues", findings: [chained] }, undefined, "cy");
      const [paper] = one.finding.papers;
      const asked = deletion(one.case, { from: two.edition });
      const told = (await w.done("bo", C.beforeDeletion, asked)) as unknown as C.DeletionTold;
      assert.equal(told.order, null);
      assert.deepEqual(told.document, {
        from: [{ edition: 2, material: fileOf(MINUTES), findings: [one.finding.question] }],
        otherForms: [],
        neverWhole: true,
      });
      assert.equal(told.whole, null);
      const minutes = told.stays.find(({ file }) => file === fileOf(MINUTES));
      assert.ok(minutes?.cause === true && minutes.at.length === 2, "the first edition, and cy's case");
      assert.equal(told.goes, 0, "what goes stands elsewhere too");
      assert.deepEqual([told.held, told.underHold, told.elsewhere, told.host], [[paper?.document], false, true, true]);
      assert.equal(await w.refused("cy", C.beforeDeletion, asked), "not_an_owner");

      const signed = await w.signed(asked);
      assert.equal(await w.refused("bo", C.deleteForCause, { ...signed, seen: "something else" }), "deletion_moved");
      const placed = await w.done("bo", C.deleteForCause, { ...signed, seen: told.seen });
      assert.equal(placed.state, "placed");
      assert.equal(editionAt(w, one.case, 2).document.shown, "whole", "and it stays readable");
      assert.deepEqual(
        editionAt(w, one.case, 2).standing.stamps.map(({ is }) => is),
        ["document_deleted"],
      );
      assert.equal(editionAt(w, one.case, 1).document.shown, "whole");
      const stands = async () =>
        (await w.done("dee", C.placings, { case: one.case, after: null, limit: 1 })).items[0]?.stands;
      assert.deepEqual(await stands(), { is: "placed", at: placed.at, destroyed: null });
      await w.settle();
      const destroyed = destroyedAt(w.publication, { case: one.case, entry: placed.entry });
      assert.deepEqual(await stands(), { is: "placed", at: placed.at, destroyed });
      assert.ok(destroyed !== null);
      assert.equal(await w.refused("bo", C.prepareEntry, asked), "already_deleted");

      // The owners of what carries it still, and whoever brought in the document that holds it.
      const still = async (who: "ann" | "bo" | "cy" | "dee") =>
        (await w.items(who)).filter((item) => /still/.test(item.kind.name)).map((item) => item.summary);
      // What an item is known by tells nobody how many others there are.
      for (const who of ["ann", "bo", "cy"] as const)
        for (const { id, kind } of await w.items(who))
          if (/still/.test(kind.name)) assert.match(id, /^docket-[56]:DSTL-2026-[0-9a-z]{16}$/);
      const { next } = await w.itemsAfter("bo", null, 1);
      assert.ok(next === null || !/"0+\d+"/.test(next));
      const on = "2026-12-23";
      assert.deepEqual(await still("bo"), [{ code: "unlawful_still_published", values: { on, edition: 1 } }]);
      assert.deepEqual(await still("cy"), [{ code: "unlawful_still_published", values: { on, edition: 1 } }]);
      assert.deepEqual(await still("ann"), [{ code: "unlawful_still_held", values: { on } }]);
      assert.deepEqual(await still("dee"), []);
      const [item] = (await w.items("cy")).filter((each) => each.kind.name === "docket_still_published");
      const text = JSON.stringify(item);
      for (const secret of [one.case, fileOf(MINUTES), paper?.document, '"bo"'])
        assert.ok(!text.includes(String(secret)), `the item tells ${secret}`);
      const budget = deletion(one.case, { material: fileOf("The port's budget for the year.\n"), from: 2 });
      assert.equal((await remove(w, budget)).told.goes, 3, "the file, its text and the archive that held them");
      assert.equal((await still("bo")).length, 1, "another document's deletion leaves it");
      await remove(w, deletion(theirs.case), "cy");
      assert.deepEqual(await still("cy"), [], "it leaves by an act of its own owner's");
      await w.done("ann", expungeDocument, {
        document: String(paper?.document),
        ground: UNLAWFUL,
        reason: "It shows a child.",
      });
      assert.equal((await still("ann")).length, 1, "the budget is held still");
    },

  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a document the owner may not see holds the material too: they are not told which, and whoever brought it in is":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const letter = "A letter with a picture nobody may hold.\n";
      const document = await w.fetched("letter", letter);
      const says = "We left out this letter.";
      const rests = { document, origin: null };
      const asked = {
        place: "disclosure",
        case: of,
        edition: 1,
        says,
        drafted: null,
        document: rests,
        answers: null,
      } as const;
      await w.place(asked);
      await w.limit(document, [DUES]);
      const { told } = await remove(w, copyDeletion(of, 1));
      assert.deepEqual([told.held, told.elsewhere], [[], true]);
      assert.deepEqual(
        (await w.items("ann")).map((item) => item.summary.code),
        ["unlawful_still_held"],
      );
      assert.ok(!JSON.stringify(await w.items("bo")).includes(document));
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  "an order is a ground only where it requires deletion and names what goes, a document on whichever docket it stands":
    async (state, env) => {
      const w = await world(state, env);
      const one = await published(w);
      const theirs = await publish(
        w,
        { project: DUES, title: "The dues", findings: [{ ...one.finding, office: OFFICE }] },
        undefined,
        "cy",
      );
      const document = await w.fetched("order", ORDER);
      const sealed = await enter(w, ordering(one.case, document));
      const on = (entry: number) => deletion(one.case, { ground: byOrder(one.case, entry) });
      assert.equal(await w.refused("bo", C.beforeDeletion, on(sealed.entry)), "order_not_fitting");
      assert.equal(await w.refused("bo", C.beforeDeletion, on(7)), "order_not_fitting");
      const parts = [{ part: "material", material: fileOf(MINUTES) }] as const;
      const order = { effect: "delete", parts } as const;
      const entered = await enter(w, ordering(one.case, document, { order, says: "A judge ordered it deleted." }));
      const whole = (entry: number) => wholeDeletion(one.case, byOrder(one.case, entry));
      assert.equal(await w.refused("bo", C.beforeDeletion, whole(entered.entry)), "order_not_fitting");
      assert.equal(
        await w.refused("bo", C.beforeDeletion, { ...whole(entered.entry), ground: BECAUSE } as never),
        "arguments_malformed",
      );
      const { told } = await remove(w, { ...on(entered.entry), case: theirs.case } as C.DeletionAsked, "cy");
      assert.deepEqual(told.order, { requires: order, says: "A judge ordered it deleted." });
      assert.deepEqual(
        told.document?.from.map(({ edition, findings }) => [edition, findings.length]),
        [[1, 1]],
      );
      const codes = async (who: "ann" | "bo") => (await w.items(who)).map((item) => item.summary.code);
      assert.ok((await codes("bo")).includes("ordered_still_published"));
      assert.deepEqual(await codes("ann"), ["ordered_still_held"]);

      // One that names the whole edition tells what a later one could bring again: all that it names by no part besides.
      const all = async (named: readonly object[]) => {
        const order = { effect: "delete", parts: named } as never;
        const last = await enter(w, ordering(one.case, document, { order, says: "All of it." }));
        const rest = (await w.done("bo", C.beforeDeletion, whole(last.entry))) as unknown as C.DeletionTold;
        assert.equal(rest.document, null);
        return rest.whole;
      };
      const inquiry = one.finding.question;
      assert.deepEqual(await all([{ part: "edition" }]), {
        edition: 1,
        materials: [fileOf(MINUTES)],
        findings: [{ inquiry, touched: false }],
      });
      assert.deepEqual(await all([{ part: "edition" }, ...parts]), {
        edition: 1,
        materials: [],
        findings: [{ inquiry, touched: true }],
      });
      // What was destroyed there already is carried no more.
      await remove(w, on(entered.entry));
      assert.deepEqual(await all([{ part: "edition" }]), {
        edition: 1,
        materials: [],
        findings: [{ inquiry, touched: true }],
      });
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "a destroyed document that stands elsewhere as a covered copy, or in an archive the record learns of later, is told of there":
    async (state, env) => {
      const w = await world(state, env);
      const one = await published(w);
      const chained = { ...one.finding, office: OFFICE };
      const theirs = await publish(
        w,
        { project: DUES, title: "The dues", findings: [chained], over: asCoveredCopy },
        undefined,
        "cy",
      );
      const mail = file("The mail that brought the minutes and a letter.\n");
      const letter = await w.claimed("letter", "The port knew of it", "The Board approved the lease of pier two.\n");
      const mailed = await publish(w, {
        project: TIPS,
        title: "The letter",
        findings: [{ ...letter, office: OFFICE }],
        over: ({ materials }) => ({
          materials: materials.map((held) => ({ ...held, travels: { as: "whole", container: mail } }) as typeof held),
        }),
      });
      await w.settle();
      const still = async (who: "bo" | "cy") =>
        (await w.items(who))
          .filter((item) => item.kind.name === "docket_still_published")
          .map((item) => [item.subject.id, item.summary.code]);
      const { told } = await remove(w, deletion(one.case));
      const copy = fileOf("The page, its address covered.\n");
      const there = told.stays.find((one) => one.file === copy);
      assert.deepEqual([there?.cause, there?.at.length], [true, 1]);
      assert.equal(told.goes, 2, "the file and the archive that held it; the copy travels with the same text");
      assert.deepEqual([await still("cy"), await still("bo")], [[[theirs.case, "unlawful_still_published"]], []]);

      const mailId = id("INFO-2026-0099-mail");
      w.here.archiveBytes.set(mailId, mail);
      w.here.archives.set(fileOf(MINUTES), [mailId]);
      await w.pass(DAY);
      assert.deepEqual(await still("bo"), [[mailed.case, "unlawful_still_published"]]);
      await remove(w, deletion(mailed.case, { material: mail }));
      await w.pass(DAY);
      assert.deepEqual(await still("bo"), [], "it leaves by an act of the owner's");
    },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  "nothing an order withholds, nor a file being destroyed, is said or carried again by a new entry": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    const other = await publish(w, { project: TIPS, title: "Another", findings: [{ ...finding, office: OFFICE }] });
    const [paper] = finding.papers;
    const filing = await w.filed(response({ case: of, edition: 1 }), { document: String(paper?.document) });
    const again = { place: "filing", filing } as const;
    const signed = await w.signed(again);
    const says = `We said this: ${finding.claim}`;
    const disclosure = {
      place: "disclosure",
      case: of,
      edition: 1,
      drafted: null,
      document: null,
      answers: null,
    } as const;
    const document = await w.fetched("order", ORDER);
    const claim = { effect: "redact", parts: [{ part: "field", edition: 1, at: "chain[0].claim" }] } as const;
    await enter(w, ordering(of, document, { order: claim }));
    assert.equal(await w.refused("bo", C.prepareEntry, { ...disclosure, says: finding.claim }), "words_under_order");
    assert.equal(await w.refused("bo", C.prepareEntry, { ...disclosure, says }), "accepted", "words are matched whole");
    const { entry } = await enter(w, ordering(of, document));
    assert.equal(await w.refused("bo", C.prepareEntry, again), "material_under_order");
    assert.equal(await w.refused("bo", C.placeEntry, signed), "material_under_order");
    await enter(
      w,
      ordering(of, document, { order: { effect: "unseal", order: entry, parts: null }, says: "It ended." }),
    );
    assert.equal(await w.refused("bo", C.prepareEntry, again), "accepted");
    for (const on of [of, other.case]) await remove(w, wholeDeletion(on, await deletionOrdered(w, on)));
    assert.equal(await w.refused("bo", C.prepareEntry, again), "file_being_destroyed");
    await w.settle();
    assert.equal(await w.refused("bo", C.prepareEntry, again), "accepted", "once it is gone it is carried anew");
    const findings = [{ ...finding, claim: "Nobody recorded a vote" }] as const;
    const third = await publish(w, { project: TIPS, title: "A third", findings });
    await remove(w, deletion(third.case));
    assert.equal(await w.refused("bo", C.prepareEntry, again), "material_unlawful", "it was unlawful to hold there");
  },

  // canon:krb8v7 — A published case is revised only as a new edition
  "in a copy put back a case is read as before, nothing is prepared for it until its numbers are settled, and then the lost edition may be named":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const standing = () => w.done("dee", C.standingOf, { case: of, after: null, limit: 5 });
      const before = await standing();
      const withdrawal = (editions: C.WithdrawalAsked["editions"]) =>
        w.refused("bo", C.prepareEntry, { place: "withdrawal", case: of, editions, reason: "We were wrong." });
      assert.equal(await withdrawal(1), "accepted");
      rebuilt(publicDocketRebuild(w.publicDocket));
      assert.deepEqual(await standing(), before);
      assert.equal(await withdrawal(1), "numbers_unsure");
      const edition = { number: 2, sha256: sha256("the second edition, which this copy lacks") };
      value(
        settleNumbers(w.publicDocket, { case: of, project: TIPS as Id<string> }, { edition, entry: null }, actor("bo")),
      );
      const named = [1, 2, { through: 2 }, { through: 1 }, 3] as const;
      const said: string[] = [];
      for (const editions of named) said.push(await withdrawal(editions));
      assert.deepEqual(said, ["accepted", "accepted", "accepted", "entry_stale", "edition_unknown"]);
    },

  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  "standing ended by an entry that an order withholds since is ended all the same": async (state, env) => {
    const w = await world(state, env);
    const edition = await published(w);
    const { case: of } = edition;
    const [holder, reason] = ["Bo Chen", "It is about his berth."];
    await w.place({ place: "standing_granted", case: of, edition: 1, holder, reason });
    await w.place({ place: "standing_withdrawn", case: of, grant: 1, reason: "He sold the berth." });
    const given = async () => (await w.done("dee", C.standingOf, { case: of, after: null, limit: 5 })).items;
    const before = await given();
    assert.deepEqual(before[0]?.ended, { by: 2, day: "2026-12-22" });
    const document = await w.fetched("order", ORDER);
    await enter(w, ordering(of, document, { order: { effect: "seal", parts: [{ part: "entry", entry: 2 }] } }));
    assert.deepEqual(await given(), before);
    w.clock.advance(3 * DAY);
    const from = { who: "holder", name: holder, grant: 1 } as const;
    const states = response(edition, { from, received: "2026-12-25" }) as never;
    const rests = { document: await w.read("A word from Bo Chen.\n") };
    assert.equal(await w.refused("dee", C.fileToDocket, { states, rests }), "no_standing");
    const again = { place: "standing_withdrawn", case: of, grant: 1, reason: "Again." } as const;
    assert.equal(await w.refused("bo", C.prepareEntry, again), "entry_final");
  },

  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "the copy an entry carries is deleted for cause, and the entry stays whole but for it": async (state, env) => {
    const w = await world(state, env);
    const { case: of, ...edition } = await published(w);
    const letter = "A letter with a picture nobody may hold.\n";
    const document = await w.read(letter);
    const filing = await w.filed(response({ case: of, ...edition }), { document });
    await w.place({ place: "filing", filing });
    const copy = fileOf(letter);
    const asked = copyDeletion(of, 1);
    assert.equal(await w.refused("bo", C.beforeDeletion, copyDeletion(of, 4)), "entry_unknown");
    w.here.hold = true;
    const { told, placed } = await remove(w, asked);
    assert.deepEqual([told.whole, told.goes, told.stays, told.held], [null, 1, [], [document]]);
    assert.equal(told.underHold, true, "neither ground waits for a hold");
    const { says: said } = value(docketEntryAt(w.publicDocket, of, placed.entry));
    assert.ok("entry" in said);
    const { kind, reason } = said.entry.body as { readonly kind: string; readonly reason: string };
    assert.deepEqual([kind, reason], ["copy_deletion", asked.reason]);
    const { says, copyDeleted } = value(docketEntryAt(w.publicDocket, of, 1));
    assert.ok("entry" in says && copyDeleted?.by === placed.entry);
    const place = { docket: { case: of, entry: 1 }, as: "captured_copy" };
    const deletedBy = { case: of, entry: placed.entry };
    assert.deepEqual(value(whereIs(w.publication, copy)), [{ ...place, deletedBy }]);
    await w.settle();
    assert.ok(destroyedAt(w.publication, deletedBy) !== null);
    assert.equal(await w.refused("bo", C.beforeDeletion, asked), "already_deleted");
    assert.equal(await w.refused("bo", C.beforeDeletion, copyDeletion(of, placed.entry)), "nothing_carried");
    const { expunged, next } = C.docketExpungedUnderHold(w.docket, null, 10);
    assert.deepEqual(
      expunged.map(({ what, ground, by, hold }) => [what, ground, by, hold]),
      [[{ placing: placed.placing }, "unlawful_to_hold", "bo", "in_place"]],
    );
    assert.deepEqual(C.docketExpungedUnderHold(w.docket, next, 10), { expunged: [], next });
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:ngdkqw — What has already crossed stays crossed
  "when the record gives up a document, the owners of what still publishes it are told, but not of a confidence":
    async (state, env) => {
      const w = await world(state, env);
      const one = await published(w);
      const letter = "A letter somebody asked to have back.\n";
      const document = await w.read(letter);
      await w.place({ place: "filing", filing: await w.filed(response(one), { document }) });
      const told = async () =>
        (await w.items("bo")).filter((item) => item.kind.name === "docket_still_published").map((item) => item.summary);
      const [paper] = one.finding.papers;
      const reason = "It was asked for.";
      await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason });
      await w.settle();
      assert.deepEqual(await told(), []);
      const demand = { ground: "lawful_demand", demandKind: "records_act_order", demand: "No. 7" } as const;
      await w.done("ann", expungeDocument, { document: String(paper?.document), ground: demand, reason });
      await w.settle();
      const on = "2026-12-22";
      assert.deepEqual(await told(), [{ code: "demanded_still_published", values: { on, edition: 1 } }]);
      const [item] = (await w.items("bo")).filter((each) => each.kind.name === "docket_still_published");
      assert.deepEqual([item?.door, item?.options], ["general_resolve", []], "a demand is no ground to delete");
      assert.ok(!JSON.stringify(item).includes(String(paper?.document)));
    },
});
