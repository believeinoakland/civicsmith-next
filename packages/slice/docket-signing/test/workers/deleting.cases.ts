import assert from "node:assert/strict";
import { expungeDocument, holdersOf, type InformationId } from "@civicsmith/intake-capture";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { markPhoto } from "@civicsmith/slice-content";
import { publishedEdition, readPublishedFile } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DUES, MINE, MINUTE, TIPS, type World } from "@civicsmith/world";
import { type Paper, published } from "@civicsmith/world/editions";
import { bring, capture, capturingOf, limit } from "@civicsmith/world/intake-capture";
import { digestOf as fileDigest } from "@civicsmith/world/keys";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import {
  beforeDeletion,
  type DeletedWhat,
  type DeletionAsked,
  type DeletionGround,
  DOCKET_SIGNING_PACKAGE,
  deleteForCause,
  enterCourtOrder,
  expungeReasons,
  type OrderAsked,
  placeEntry,
  placings,
  prepareEntry,
  signingExpungedUnderHold,
} from "../../contract.ts";
import { restorable } from "../../src/deleting.ts";
import { runIn, type State } from "../../src/state.ts";
import { KEPT } from "../../src/tables.ts";
import { digestOf } from "../../src/values.ts";
import { packed } from "./packed.ts";
import { PHOTO, takes } from "./photo.ts";
import { aCase, files, inPublic, itemsOf, places, response, sent, signs, stateOf } from "./signing.ts";
import { signingOf, world } from "./world.ts";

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
/** The items by which a member is told what still holds something removed. */
const open = async (w: World, who: string) => [
  ...(await itemsOf(w, who, "docket-5")),
  ...(await itemsOf(w, who, "docket-6")),
];
type Told = Awaited<ReturnType<typeof open>>;
const publishedOf = (all: Told) =>
  all.flatMap(({ subject, summary: { code, values } }) => {
    const { day, ...of } = values;
    return subject.kind === "case" ? [[subject.id, of, code]] : [];
  });
const documentsOf = (all: Told) => all.flatMap(({ subject: { kind, id } }) => (kind === "document" ? [id] : [])).sort();
const shown = (w: World, of: string, edition: number) => {
  const read = publishedEdition(publicationOf(w), { case: of as never, edition });
  return read.ok ? read.value.document.shown : assert.fail("it is published");
};
/** The same papers in a case of another project. */
async function inDues(w: World, papers: readonly Paper[]) {
  const open = await bring(w, "Nobody signed for the paper.\n");
  const { question } = await concluded(w, "Who read the paper?", "Nobody did", open.document as never);
  return published(w, { project: DUES, question, papers });
}

/** Has the call that signed an entry cut off once its placing is written, before any of its file is carried. */
function cutsOff(state: State): void {
  const whole = state.transact;
  state.transact = ((...args: Parameters<typeof whole>) => {
    Reflect.deleteProperty(state, "transact");
    whole.apply(state, args);
    throw new Error("cut off");
  }) as typeof whole;
}

export const Cases = casesObject({
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  "an owner is told what goes and what stays before an edition is deleted, and whoever may act on the rest after":
    async (s, env) => {
      const w = world(s, env);
      const { about, paper: good } = await aCase(w);
      const bad = await bring(w, "A file nobody may hold.\n");
      await limit(w, bad.document, [DUES, MINE]);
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
      const mine = await open(w, "ann");
      assert.equal(publishedOf(mine).length, 2);
      for (const { case: of } of [other, third])
        assert.ok(publishedOf(mine).some((its) => its[0] === of && its[2] === "unlawful_still_published"));
      assert.deepEqual(documentsOf(mine), [bad.document]);
      // They tell the ground and the day: neither what was removed, nor where, nor who acted.
      for (const { id, addressed, ...item } of mine)
        for (const untold of [files[0], one.case, placed.placing, '"bo"'])
          assert.ok(!JSON.stringify(item).includes(untold), `${id} tells ${untold}`);
      assert.deepEqual(await open(w, "bo"), []);
      assert.deepEqual(await open(w, "dee"), []);

      await w.settle();
      const [last] = (await w.done("dee", placings, { case: one.case, after: null, limit: 5 })).items;
      assert.ok(last?.stands.is === "placed" && last.stands.destroyed !== null);
      // One deleted in its turn is no longer told of, and the one left is told of this removal too.
      const next = await tellsAndSigns(w, deletion(other.case, { edition: 1 }, { unlawful: files }));
      await w.done("ann", deleteForCause, next.act);
      assert.equal(publishedOf(await open(w, "ann")).length, 2);
      // Once its holder has left it is the owners' of each project it is limited to, of which a member learns only theirs.
      assert.deepEqual(documentsOf(await open(w, "cy")), [bad.document, bad.document]);
      (w.here.members.get("ann") ?? assert.fail("she is a member")).active = false;
      const theirs = await open(w, "cy");
      assert.deepEqual(documentsOf(theirs), [bad.document, bad.document]);
      for (const { addressed } of theirs) assert.deepEqual(addressed, [{ to: "owners", project: DUES }]);
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "what a deletion marks as its cause is told of after it, though nothing else in public leads to it any more": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const one = await aCase(w);
    const text = "A file nobody may hold.\n";
    const bad = await bring(w, text);
    await limit(w, bad.document, [DUES]);
    const twin = await bring(w, text, {}, "bo");
    await places(w, { place: "filing", filing: await files(w, response(one.case), twin.document) });
    const { case: of } = await published(w, { ...one.about, papers: [bad] });
    // The cause is its text, which the other entry doesn't carry.
    const cause = digest(bytesOf(`the text of ${bad.document}`));
    const { told, act } = await tellsAndSigns(w, deletion(of, { edition: 1 }, { unlawful: [cause] }));
    const at = [{ docket: { case: one.case, entry: 1 }, as: "captured_copy" }];
    const both = [bad.document, twin.document].sort();
    assert.deepEqual([told.stays, told.held], [[{ file: digest(bad.bytes), at, cause: true }], both]);
    await w.done("ann", deleteForCause, act);
    const mine = await open(w, "ann");
    assert.deepEqual(publishedOf(mine), [[one.case, { entry: 1 }, "unlawful_still_published"]]);
    assert.deepEqual(documentsOf(mine), both);
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "an archive that holds what is removed is told of where another edition carries it beside another file cut from it":
    async (s, env) => {
      const w = world(s, env);
      const { about } = await aCase(w);
      const [bad, good] = [bytesOf("A file nobody may hold.\n"), bytesOf("A file anybody may hold.\n")];
      const container = packed({ "inner.zip": packed({ "bad.txt": bad }), "good.txt": good });
      const whole = await bring(w, container, { name: "both.zip" });
      const cut = (bytes: Uint8Array) => {
        const held = holdersOf(capturingOf(w), sha256(bytes)).filter(({ document }) => document !== whole.document);
        return { document: held[0]?.document ?? assert.fail("it was cut from the archive"), bytes };
      };
      const { case: of } = await published(w, { ...about, papers: [cut(bad)] });
      const other = await inDues(w, [{ ...cut(good), container }]);
      const { told, act } = await tellsAndSigns(w, deletion(of, { edition: 1 }, { unlawful: [digest(bad)] }));
      const [archive, ...more] = told.stays.filter(({ cause }) => cause);
      assert.deepEqual([archive?.file, archive?.at.length, more], [digest(container), 1, []]);
      assert.ok(told.held.some((document) => document === whole.document));
      await w.done("ann", deleteForCause, act);
      const both = async () => publishedOf(await open(w, "ann"));
      const one = [other.case, { edition: 1 }, "unlawful_still_published"];
      await w.settle();
      assert.deepEqual(await both(), [one]);
      // So it is where the record gives up the file, and where it gives up the archive.
      const gone = [cut(bad).document, whole.document];
      for (const [i, document] of gone.entries()) {
        const ground = { ground: "unlawful_to_hold" } as const;
        await w.done("ann", expungeDocument, {
          document: document as InformationId,
          ground,
          reason: "It may not be held.",
        });
        await w.settle();
        assert.equal((await both()).length, i + 2);
      }
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "an archive that is gone is told of where it is carried, and never another that held the same file": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const good = bytesOf("A file anybody may hold.\n");
    const archive = async (name: string) => {
      const container = packed({ [`${name}.txt`]: bytesOf(`What ${name} alone holds.\n`), "good.txt": good });
      return { container, document: (await bring(w, container, { name: `${name}.zip` })).document };
    };
    const [one, two] = [await archive("one"), await archive("two")];
    const whole = [one.document, two.document] as readonly string[];
    const cut = holdersOf(capturingOf(w), sha256(good)).find(({ document }) => !whole.includes(document));
    const document = cut?.document ?? assert.fail("it was cut from the archives");
    const first = await inDues(w, [{ document, bytes: good, container: one.container }]);
    await w.settle();
    const expunges = async (gone: string, ground: "confidential" | "unlawful_to_hold") => {
      const reason = "It may not be held.";
      await w.done("ann", expungeDocument, { document: gone as InformationId, ground: { ground }, reason });
      await w.settle();
      return publishedOf(await open(w, "ann"));
    };
    assert.deepEqual(await expunges(one.document, "confidential"), []);
    const second = await inDues(w, [{ document, bytes: good, container: two.container }]);
    await w.settle();
    // The one archive is carried by the second alone, though the file cut from both is in each.
    const its = [second.case, { edition: 1 }, "unlawful_still_published"];
    assert.deepEqual(await expunges(two.document, "unlawful_to_hold"), [its]);
    // Once what was cut from it is gone too, an archive's removal still raises its own.
    const three = await archive("three");
    const third = await inDues(w, [{ document, bytes: good, container: three.container }]);
    await w.settle();
    const count = (all: ReturnType<typeof publishedOf>, of: string) => all.filter(([id]) => id === of).length;
    const after = await expunges(document, "unlawful_to_hold");
    assert.deepEqual(
      [first, second, third].map((of) => count(after, of.case)),
      [1, 2, 1],
    );
    const last = await expunges(three.document, "unlawful_to_hold");
    assert.deepEqual(
      [first, second, third].map((of) => count(last, of.case)),
      [1, 2, 2],
    );
  },

  // No fixture publishes an edition that gives a document's fingerprint alone, so what it says is given by hand.
  "a document that an order names is told of as still held only where a file of it went": async () => {
    const [whole, alone] = ["a", "b"].map((name) => sha256(name)) as [Sha256Hex, Sha256Hex];
    const materials = [
      { sha256: whole, document: "INFO-1" },
      { sha256: alone, document: "INFO-2" },
    ];
    const files = [
      { path: "a", sha256: whole, entry: { is: "original", material: whole } },
      { path: "b", sha256: sha256("signature"), entry: { is: "material_signature", material: alone } },
    ];
    const { whole: back, documents } = restorable(
      { materials, calculations: [], chain: [], findings: [] } as never,
      { edition: 1, files } as never,
      new Set([whole]),
      [],
      new Set(["INFO-1", "INFO-2"]),
    );
    assert.deepEqual([back.materials, documents], [[], ["INFO-1"]]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a deletion cut off after its entry is public is finished by the consumer, with all that is owed after it": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const { case: of, paper } = await aCase(w);
    const state = stateOf(w);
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
    assert.deepEqual(await open(w, "ann"), []);
    Reflect.deleteProperty(state, "drawn");
    await w.settle();
    const { placing } = await w.done("ann", deleteForCause, again);
    const mine = await open(w, "ann");
    assert.deepEqual(publishedOf(mine), [[other.case, { edition: 1 }, "unlawful_still_published"]]);
    assert.deepEqual(documentsOf(mine), [paper.document]);
    const held = signingExpungedUnderHold(signingOf(w), null, 10).expunged;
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
    const { case: of } = await aCase(w);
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
    const mine = await open(w, "ann");
    assert.deepEqual(
      [publishedOf(mine), documentsOf(mine), mine[0]?.summary.code],
      [[], [letter.document], "ordered_still_held"],
    );
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "what the record gave up and is still published is told to its owners, save what was given up as confidential":
    async (s, env) => {
      const w = world(s, env);
      const { case: of, about } = await aCase(w);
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
      assert.deepEqual(await open(w, "ann"), []);
      await expunges(letter, "unlawful_to_hold");
      const mine = await open(w, "ann");
      assert.deepEqual(publishedOf(mine), [[of, { entry: 1 }, "unlawful_still_published"]]);
      await expunges(about.papers[0] ?? assert.fail("it has a paper"), "unlawful_to_hold");
      const both = publishedOf(await open(w, "ann"));
      assert.equal(both.length, 2);
      assert.deepEqual(
        both.filter(([, its]) => Object.hasOwn(its as object, "edition")),
        [[of, { edition: 1 }, "unlawful_still_published"]],
      );
      assert.deepEqual(await open(w, "bo"), []);
    },

  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a file or an archive given up, brought in again and given up again is told of each time, by the ground and the day":
    async (s, env) => {
      const w = world(s, env);
      const { case: of, paper } = await aCase(w);
      const letter = await bring(w, "We disagree.\n");
      await places(w, { place: "filing", filing: await files(w, response(of), letter.document) });
      const good = bytesOf("A file anybody may hold.\n");
      const container = packed({ "good.txt": good });
      const archive = await bring(w, container, { name: "one.zip" });
      const cut = holdersOf(capturingOf(w), sha256(good)).find(({ document }) => document !== archive.document);
      const document = cut?.document ?? assert.fail("it was cut from the archive");
      const other = await inDues(w, [{ document, bytes: good, container }]);
      await w.settle();
      const again = [
        [paper, "The Board approved the lease.\n", of, "edition"],
        [letter, "We disagree.\n", of, "entry"],
        [archive, container, other.case, "edition"],
      ] as const;
      for (const [first, bytes, its, what] of again) {
        const told = async () =>
          publishedOf(await open(w, "ann")).filter(([id, at]) => id === its && Object.hasOwn(at as object, what));
        const expunges = async (gone: string, ground: "confidential" | "unlawful_to_hold") => {
          const reason = "It may not be held.";
          await w.done("ann", expungeDocument, { document: gone as InformationId, ground: { ground }, reason });
          await w.settle();
        };
        const one = [its, { [what]: 1 }, "unlawful_still_published"];
        await expunges(first.document, "unlawful_to_hold");
        assert.deepEqual(await told(), [one]);
        const back = async () =>
          (await bring(w, bytes, { name: bytes === container ? "again.zip" : "again.txt" })).document;
        await expunges(await back(), "confidential");
        assert.deepEqual(await told(), [one]);
        await expunges(await back(), "unlawful_to_hold");
        assert.deepEqual(await told(), [one, one]);
      }
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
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
    await aCase(w);
    const state = stateOf(w);
    const [one, two] = [await bring(w, "The first file.\n"), await bring(w, "The second file.\n")];
    const other = await inDues(w, [one, two]);
    const expunges = async ({ document }: { document: string }) => {
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
      await w.settle();
    };
    await expunges(one);
    const [first, ...more] = await open(w, "ann");
    assert.ok(first !== undefined && more.length === 0);
    // As in a copy put back, in which nothing of this table is: the consumer reads its feeds from the start again.
    state.transact(null, (tx) => ({ ok: true, value: runIn(tx, sql`DELETE FROM ${KEPT}`) }));
    await expunges(two);
    const both = await open(w, "ann");
    const told = [other.case, { edition: 1 }, "unlawful_still_published"];
    assert.deepEqual([publishedOf(both), both.some(({ id }) => id === first.id)], [[told, told], true]);
  },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "the copy of a photo is carried by the consumer as by its signer, and another copy of it elsewhere is told of":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      // Another document holds the same photo.
      const twin = await bring(w, PHOTO, { name: "photo.png" });
      await limit(w, twin.document, [DUES]);
      const { document } = await takes(w, PHOTO, "photo.png");
      const both = [document, twin.document].sort();
      const marks = async (at: number) => {
        const box = [at, at, at + 8, at + 8] as const;
        await w.done("bo", markPhoto, { document, areas: [{ box, shows: "person", reason: null }] });
        await w.pass(MINUTE);
      };
      const asked = {
        place: "disclosure",
        case: one.case,
        edition: 1,
        says: "It was left out.",
        drafted: null,
        document: { document, origin: "The counter", printed: { is: "covered" } },
        answers: null,
      } as const;
      const copyIn = (text: string): Sha256Hex => JSON.parse(text).body.captured.copy.copy;
      await marks(0);
      const early = await signs(w, asked);
      await marks(8);
      assert.equal(await w.refused("ann", placeEntry, sent(early)), "entry_differs");
      const signed = await signs(w, asked);
      cutsOff(stateOf(w));
      await assert.rejects(w.done("ann", placeEntry, sent(signed)));
      assert.deepEqual(inPublic(w, one.case), []);
      await w.settle();
      assert.equal(inPublic(w, one.case).length, 1);
      const range = { offset: 0, length: 100_000 };
      const file = await readPublishedFile(publicationOf(w), copyIn(signed.text), range);
      assert.ok(file.ok && !new TextDecoder("latin1").decode(file.value.bytes).includes("SECRET"));
      assert.equal((await readPublishedFile(publicationOf(w), sha256(PHOTO), range)).ok, false);

      // Marked again, it goes with another entry as another file, which is told of too once the first is deleted.
      await marks(16);
      const second = await signs(w, asked);
      await w.done("ann", placeEntry, sent(second));
      const deletes = (unlawful: string) => deletion(one.case, { copyOf: 1 }, { unlawful: [unlawful] });
      assert.equal(await w.refused("ann", beforeDeletion, deletes(sha256(PHOTO))), "nothing_carried");
      const { told, act } = await tellsAndSigns(w, deletes(copyIn(signed.text)));
      const at = [{ docket: { case: one.case, entry: 2 }, as: "captured_copy" }];
      const other = copyIn(second.text);
      assert.deepEqual([told.held, told.goes, told.stays], [both, 1, [{ file: other, at, cause: true }]]);
      await w.done("ann", deleteForCause, act);
      await w.settle();
      const mine = await open(w, "ann");
      assert.deepEqual(publishedOf(mine), [[one.case, { entry: 2 }, "unlawful_still_published"]]);
      assert.deepEqual(documentsOf(mine), both);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  "why an owner left an address visible is kept with the placing, and can be expunged before and after it is public":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const { document } = await takes(w, "She lives at 4 Elm Street.\n", "letter.txt");
      const printed = { is: "left_visible", reason: "SECRET, it is the site." } as const;
      const asked = {
        place: "disclosure",
        case: one.case,
        edition: 1,
        says: "It was left out.",
        drafted: null,
        document: { document, origin: "The counter", printed },
        answers: null,
      } as const;
      const shown = async () => {
        const { items } = await w.done("bo", placings, { case: one.case, after: null, limit: 1 });
        return items[0] ?? assert.fail("something was signed");
      };
      const expunges = async () => ({
        places: [{ at: "address_left_visible", placing: (await shown()).placing }] as const,
        ground: { ground: "unlawful_to_hold" } as const,
        reason: "It may not be held.",
      });
      const signed = await signs(w, asked);
      cutsOff(stateOf(w));
      await assert.rejects(w.done("ann", placeEntry, sent(signed)));
      assert.deepEqual((await shown()).printed, printed);
      await w.done("bo", expungeReasons, await expunges());
      const { stands: how } = await shown();
      assert.deepEqual([how.is, how.is === "stopped" && how.why], ["stopped", "document_barred"]);
      // Nor does the digest of the text it was to have, which was never public, and would let its words be found.
      for (const text of ["SECRET", signed.prepared.sha256])
        assert.deepEqual(w.keeps(DOCKET_SIGNING_PACKAGE, text), []);

      await w.done("ann", placeEntry, sent(signed));
      assert.deepEqual((await shown()).printed, printed);
      await w.done("bo", expungeReasons, await expunges());
      assert.deepEqual((await shown()).printed, { is: "left_visible", reason: null });
      // A plain digest over the reason would let it be found by trying.
      for (const text of ["SECRET", digestOf(asked)]) assert.deepEqual(w.keeps(DOCKET_SIGNING_PACKAGE, text), []);
      assert.equal((await w.done("ann", placeEntry, sent(signed))).state, "placed");
      assert.equal(await w.refused("bo", expungeReasons, await expunges()), "nothing_there");
    },
});
