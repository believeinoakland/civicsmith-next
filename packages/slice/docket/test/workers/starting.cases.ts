import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-capture";
import { sha256 } from "@civicsmith/kernel-grammar";
import { publishedEdition } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, TIPS, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { digestOf as fileDigest } from "@civicsmith/world/keys";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import {
  beforeDeletion,
  type DeletedWhat,
  type DeletionAsked,
  type DeletionGround,
  DOCKET_PACKAGE,
  deleteForCause,
  docketExpungedUnderHold,
  enterCourtOrder,
  type OrderAsked,
  placings,
  prepareEntry,
  setResponseAside,
  suggestResponse,
} from "../../contract.ts";
import { keep } from "../../src/state.ts";
import { type StillOpen, stillOpen } from "../../src/still.ts";
import { aCase, files, inPublic, places, response, sent, signs } from "./signing.ts";
import { docketOf, world } from "./world.ts";

const digest = (bytes: Uint8Array): string => fileDigest(sha256(bytes));
const deletion = (of: string, what: DeletedWhat, ground: DeletionGround): DeletionAsked => ({
  place: "deletion",
  case: of,
  what,
  ground,
  reason: "It carried what may not be held.",
});
async function tellsAndSigns(w: World, asked: DeletionAsked, by = "ann") {
  const told = await w.done(by, beforeDeletion, asked);
  return { told, act: { ...sent(await signs(w, asked, by)), seen: told.seen } };
}
type State = Awaited<ReturnType<typeof aCase>>["state"];
const open = async (w: World, state: State, who: string) => stillOpen(state, await w.as(who));
const publishedOf = (all: readonly StillOpen[]) =>
  all.flatMap((one) => (one.about === "published" ? [[one.case, one.of, one.ground]] : []));
const documentsOf = (all: readonly StillOpen[]) =>
  all.flatMap((one) => (one.about === "document" ? [one.document] : [])).sort();
const shown = (w: World, of: string, edition: number) => {
  const read = publishedEdition(publicationOf(w), { case: of as never, edition });
  return read.ok ? read.value.document.shown : assert.fail("it is published");
};
/** The same papers in a case of another project. */
async function inDues(w: World, papers: readonly Awaited<ReturnType<typeof bring>>[]) {
  const open = await bring(w, "Nobody signed for the paper.\n");
  const { question } = await concluded(w, "Who read the paper?", "Nobody did", open.document as never);
  return published(w, { project: DUES, question, papers });
}

export const Cases = casesObject({
  "an owner is told what goes and what stays before an edition is deleted, and whoever may act on the rest after":
    async (s, env) => {
      const w = world(s, env);
      const { about, paper: good, state } = await aCase(w);
      const bad = await bring(w, "A file nobody may hold.\n");
      await limit(w, bad.document, [DUES]);
      const one = await published(w, { ...about, papers: [good, bad] });
      await published(w, { ...about, papers: [good] }, { of: one.case });
      const other = await inDues(w, [bad]);
      w.here.projects.get(TIPS)?.owners.add("bo" as never);

      const files = [digest(bad.bytes)] as const;
      const asked = deletion(one.case, { edition: 1 }, { unlawful: files });
      const nowhere = deletion(one.case, { edition: 2 }, { unlawful: files });
      assert.equal(await w.refused("ann", beforeDeletion, nowhere), "nothing_carried");
      assert.equal(await w.refused("dee", beforeDeletion, asked), "not_an_owner");

      const { told, act: early } = await tellsAndSigns(w, asked, "bo");
      assert.deepEqual(told.whole, {
        edition: 1,
        materials: [digest(good.bytes)],
        findings: [{ inquiry: about.question, touched: true }],
      });
      const cause = told.stays.filter((stays) => stays.cause);
      assert.deepEqual(
        cause.map(({ file, at }) => [file, at.some((place) => "at" in place && place.at.case === other.case)]),
        [[files[0], true]],
      );
      assert.ok(told.goes > 0 && told.stays.some((stays) => stays.file === digest(good.bytes) && !stays.cause));
      assert.deepEqual([told.order, told.held, told.quotedIn], [null, [], { editions: [2], entries: [] }]);
      const seen = await w.done("ann", beforeDeletion, asked);
      assert.deepEqual(seen.held, [bad.document]);

      // Another edition carries it by the time the first is to go.
      const third = await inDues(w, [bad]);
      assert.equal(await w.refused("bo", deleteForCause, early), "deletion_moved");
      assert.deepEqual([shown(w, one.case, 1), inPublic(w, one.case)], ["whole", []]);
      const { act } = await tellsAndSigns(w, asked, "bo");
      const placed = await w.done("bo", deleteForCause, act);
      assert.deepEqual(await w.done("bo", deleteForCause, act), placed);
      assert.deepEqual(
        [shown(w, one.case, 1), shown(w, one.case, 2), shown(w, other.case, 1)],
        ["deleted", "whole", "whole"],
      );
      const [entry] = inPublic(w, one.case);
      assert.ok(entry !== undefined && "entry" in entry.says && !entry.says.text.includes(files[0]));

      // Each edition that carries it, to its own owners alone, and the document to who sees it.
      const mine = await open(w, state, "ann");
      assert.equal(publishedOf(mine).length, 2);
      for (const { case: of } of [other, third])
        assert.ok(publishedOf(mine).some((its) => its[0] === of && its[2] === "unlawful_to_hold"));
      assert.deepEqual(documentsOf(mine), [bad.document]);
      assert.deepEqual(await open(w, state, "bo"), []);
      assert.deepEqual(await open(w, state, "dee"), []);

      await w.settle();
      const [last] = (await w.done("dee", placings, { case: one.case, after: null, limit: 5 })).items;
      assert.ok(last?.stands.is === "placed" && last.stands.destroyed !== null);
      // One deleted in its turn is no longer told of, and the one left is told of this removal too.
      const next = await tellsAndSigns(w, deletion(other.case, { edition: 1 }, { unlawful: files }));
      await w.done("ann", deleteForCause, next.act);
      assert.equal(publishedOf(await open(w, state, "ann")).length, 2);
    },

  "a deletion stopped after its entry is public loses nothing that is owed after it": async (s, env) => {
    const w = world(s, env);
    const { case: of, paper, state } = await aCase(w);
    const other = await inDues(w, [paper]);
    const { act } = await tellsAndSigns(w, deletion(of, { edition: 1 }, { unlawful: [digest(paper.bytes)] }));
    w.here.hold = true;
    assert.equal(await w.refused("ann", deleteForCause, act), "deletion_moved");
    const { act: again } = await tellsAndSigns(w, deletion(of, { edition: 1 }, { unlawful: [digest(paper.bytes)] }));
    state.secret();
    state.drawn = () => {
      throw new Error("cut off");
    };
    await assert.rejects(w.ask("ann", deleteForCause, again));
    assert.equal(inPublic(w, of).length, 1);
    assert.deepEqual(await open(w, state, "ann"), []);
    Reflect.deleteProperty(state, "drawn");
    const { placing } = await w.done("ann", deleteForCause, again);
    const mine = await open(w, state, "ann");
    assert.deepEqual(publishedOf(mine), [[other.case, { edition: 1 }, "unlawful_to_hold"]]);
    assert.deepEqual(documentsOf(mine), [paper.document]);
    const held = docketExpungedUnderHold(docketOf(w), null, 10).expunged;
    assert.deepEqual(
      held.map(({ what, by, hold }) => [what, by, hold]),
      [[{ placing }, "ann", "in_place"]],
    );
  },

  "the copy an entry carries goes on an order to delete alone, though the order withholds that entry": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const { case: of, state } = await aCase(w);
    const letter = await bring(w, "We disagree, and enclose the file.\n");
    const filing = await files(w, response(of), letter.document);
    await places(w, { place: "filing", filing });
    const paper = await bring(w, "It is ordered.\n");
    const orders = async (effect: "seal" | "delete") => {
      const order: OrderAsked = {
        place: "court_order",
        case: of,
        editions: 1,
        document: paper.document,
        origin: "The county court",
        carries: false,
        printed: null,
        order: { effect, parts: [{ part: "entry", entry: 1 }] },
        says: "A court ordered it.",
        drafted: null,
        filing: null,
      };
      return (await w.done("ann", enterCourtOrder, sent(await signs(w, order)))).entry;
    };
    const by = (entry: number) => deletion(of, { copyOf: 1 }, { courtOrder: { case: of, entry } });
    const sealed = await orders("seal");
    assert.equal(await w.refused("ann", prepareEntry, by(sealed)), "order_not_fitting");
    assert.equal(await w.refused("ann", prepareEntry, by(1)), "order_not_fitting");
    const { told, act } = await tellsAndSigns(w, by(await orders("delete")));
    assert.deepEqual([told.whole, told.goes, told.stays, told.held], [null, 1, [], [letter.document]]);
    assert.equal(told.order?.says, "A court ordered it.");
    await w.done("ann", deleteForCause, act);
    assert.notEqual(inPublic(w, of)[0]?.copyDeleted, null);
    assert.equal(await w.refused("ann", prepareEntry, by(3)), "already_deleted");
    const mine = await open(w, state, "ann");
    assert.deepEqual([publishedOf(mine), documentsOf(mine), mine[0]?.ground], [[], [letter.document], "court_order"]);
  },

  "what the record gave up and is still published is told to its owners, save what was given up as confidential":
    async (s, env) => {
      const w = world(s, env);
      const { case: of, about, state } = await aCase(w);
      const secret = await bring(w, "Told in confidence.\n");
      const letter = await bring(w, "We disagree.\n");
      await published(w, { ...about, papers: [secret] }, { of });
      const filing = await files(w, response(of), letter.document);
      await places(w, { place: "filing", filing });
      const expunges = async ({ document }: { document: string }, ground: string) => {
        await w.done("ann", expungeDocument, { document, ground: { ground }, reason: "It may not be held." } as never);
        await w.settle();
      };
      await expunges(secret, "confidential");
      assert.deepEqual(await open(w, state, "ann"), []);
      await expunges(letter, "unlawful_to_hold");
      const mine = await open(w, state, "ann");
      assert.deepEqual(publishedOf(mine), [[of, { entry: 1 }, "unlawful_to_hold"]]);
      await expunges(about.papers[0] ?? assert.fail("it has a paper"), "unlawful_to_hold");
      assert.deepEqual(publishedOf(await open(w, state, "ann")).slice(1), [[of, { edition: 1 }, "unlawful_to_hold"]]);
      assert.deepEqual(await open(w, state, "bo"), []);
    },

  "an order to delete a document is ground for the edition that carries it, and its own copy goes as any other": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const { about, paper: good } = await aCase(w);
    const bad = await bring(w, "A file a court wants gone.\n");
    const { case: of } = await published(w, { ...about, papers: [good, bad] });
    const other = await inDues(w, [bad]);
    const paper = await capture(w, "https://example.org/order", "It is ordered.\n");
    const order: OrderAsked = {
      place: "court_order",
      case: of,
      editions: { through: 1 },
      document: paper.document,
      origin: "The county court",
      carries: true,
      printed: { is: "none" },
      order: { effect: "delete", parts: [{ part: "material", material: digest(bad.bytes) as never }] },
      says: "A court ordered a document deleted.",
      drafted: null,
      filing: null,
    };
    await w.done("ann", enterCourtOrder, sent(await signs(w, order)));
    // It reaches the other case, and is ground there too.
    const ground = { courtOrder: { case: of, entry: 1 } };
    const { told, act } = await tellsAndSigns(w, deletion(other.case, { edition: 1 }, ground));
    assert.deepEqual(told.whole?.findings, [{ inquiry: told.whole?.findings[0]?.inquiry, touched: true }]);
    assert.deepEqual([told.whole?.materials, told.held, told.order?.requires], [[], [bad.document], order.order]);
    const causes = told.stays.filter(({ cause }) => cause).map(({ file }) => file);
    assert.ok(causes.includes(digest(bad.bytes) as never) && !causes.includes(digest(good.bytes) as never));
    await w.done("ann", deleteForCause, act);
    const own = await w.done("ann", beforeDeletion, deletion(of, { edition: 1 }, ground));
    assert.deepEqual([own.whole?.materials, own.stays.some(({ cause }) => cause)], [[digest(good.bytes)], false]);

    const copy = await tellsAndSigns(w, deletion(of, { copyOf: 1 }, { unlawful: [digest(paper.bytes)] }));
    assert.deepEqual([copy.told.goes, copy.told.held], [1, [paper.document]]);
    await w.done("ann", deleteForCause, copy.act);
    assert.notEqual(inPublic(w, of)[0]?.copyDeleted, null);
  },

  "each removal is told once, one on the same ground of the same edition too": async (s, env) => {
    const w = world(s, env);
    const { state } = await aCase(w);
    const [one, two] = [await bring(w, "The first file.\n"), await bring(w, "The second file.\n")];
    const other = await inDues(w, [one, two]);
    const expunges = async ({ document }: { document: string }) => {
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
      await w.settle();
    };
    await expunges(one);
    const [first, ...more] = await open(w, state, "ann");
    assert.ok(first !== undefined && more.length === 0);
    // The consumer reads its feed from the start again.
    state.transact(null, (tx) => ({ ok: true, value: keep(tx, "documents gone", 0) }));
    await expunges(two);
    const both = await open(w, state, "ann");
    const told = [other.case, { edition: 1 }, "unlawful_to_hold"];
    assert.deepEqual([publishedOf(both), both[0]?.id], [[told, told], first.id]);
  },

  "what was suggested of a document goes with it, and one that a hold stops waits alone": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const suggests = async (words: string) => {
      const { document } = await bring(w, `${words}\n`);
      const from = { who: "subject", name: "The Port Board" };
      const proposal = { case: of, edition: 1, document, kind: "response", from, why: words, summary: null };
      const sent = await w.done(aiIn(TIPS), suggestResponse, { request: null, proposal } as never);
      return { document, proposal: sent.proposal ?? assert.fail("it was taken in") };
    };
    const [secret, unlawful] = [await suggests("SECRET one"), await suggests("SECRET two")];
    await w.done("bo", setResponseAside, { proposal: unlawful.proposal, reason: "SECRET three" });
    const expunges = (document: string, ground: string) =>
      w.done("ann", expungeDocument, { document, ground: { ground }, reason: "It may not be held." } as never);
    await expunges(secret.document, "confidential");
    w.here.hold = true;
    await expunges(unlawful.document, "unlawful_to_hold");
    await w.settle();
    const kept = (words: string) => w.keeps(DOCKET_PACKAGE, words).length;
    assert.ok(kept("SECRET one") > 0);
    assert.deepEqual([kept("SECRET two"), kept("SECRET three")], [0, 0]);
    const underHold = docketExpungedUnderHold(docketOf(w), null, 10).expunged;
    assert.deepEqual(
      underHold.map(({ what, by, ground, hold }) => [what, by, ground, hold]),
      [[{ suggestion: unlawful.proposal }, "ann", "unlawful_to_hold", "in_place"]],
    );
    w.here.hold = false;
    await w.pass(2 * 86_400_000);
    await w.settle();
    assert.equal(kept("SECRET one"), 0);
  },
});
