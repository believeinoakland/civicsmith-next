import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { CITES, dependentsOf, focusOf, readBundle } from "@civicsmith/kernel-record";
import type { Actor } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addressServings,
  armCapture,
  arrivalNamed,
  arrivalsOf,
  type Captured,
  cutArrivals,
  documentCourse,
  documentsDue,
  documentsSeen,
  factsChanged,
  fileCitation,
  forgetCaptured,
  gradeOf,
  holdersOf,
  holdingOf,
  limitDocuments,
  limitedHeldBy,
  limitedSeen,
  markUnprotected,
  moveDocument,
  openDocuments,
  outOfUseSince,
  passDocuments,
  recordSourceStatus,
  registerPaidReader,
  registerWake,
  setDocumentEdge,
  tiesOf,
  useJudged,
  waitingFiles,
} from "../../contract.ts";
import {
  actor,
  bytesOf,
  codeOf,
  DAY,
  DUES,
  fetched,
  given,
  id,
  MINE,
  packageName,
  redacted,
  SCHEDULER,
  started,
  TIPS,
  unpacked,
  value,
  type World,
} from "./world.ts";

const PAGE = "https://city.example.org/lease";
const LONG = "https://paid.example.org/find/jane+doe?page=2";
const SHORT = "https://paid.example.org/find";
const SHORTER = "https://paid.example.org/";
const done = { ok: true, value: true } as const;
/** Acts on documents as a package of the family does, in a transaction of its own. */
const acting = (w: World, ctx: CallContext) => ({
  move: (document: Id<string>, to: "verified" | "retired", reason = "Read whole.") =>
    w.act(ctx, (tx) => moveDocument(w.hold, tx, ctx, document, to, reason)) as ReturnType<typeof moveDocument> & {
      readonly items?: readonly string[];
    },
  limit: (documents: readonly Id<string>[], projects: readonly Id<string>[], keepsOn = false) =>
    w.act(
      ctx,
      (tx) => limitDocuments(w.hold, tx, ctx, documents, projects, "Told in confidence."),
      keepsOn,
    ) as ReturnType<typeof limitDocuments> & { readonly items?: readonly string[] },
  open: (...documents: readonly Id<string>[]) =>
    value(w.act(ctx, (tx) => (openDocuments(w.hold, tx, ctx, documents, "They agreed.", null), done))),
  share: (projects: readonly Id<string>[], ...documents: readonly Id<string>[]) =>
    value(w.act(ctx, (tx) => (openDocuments(w.hold, tx, ctx, documents, "It bears on theirs.", projects), done))),
  pass: (to: Actor, ...documents: readonly Id<string>[]) =>
    value(w.act(ctx, (tx) => (passDocuments(w.hold, tx, ctx, documents, to, "I am leaving."), done))),
  edge: (document: Id<string>, to: Id<string>, stands: boolean, words: string | null) =>
    value(w.act(ctx, (tx) => (setDocumentEdge(w.hold, tx, ctx, document, CITES, to, stands, words), done))),
});
const idsOf = (of: readonly { readonly document: string }[]) => of.map(({ document }) => document);

export const Cases = casesObject({
  // canon:d44hbf — An information item's states
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document walks through each state that it and what is kept of it can have": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const bo = await w.as("bo");
    const did = acting(w, ann);
    const lastOf = <T>(all: readonly T[]) => all.at(-1);
    const fed = () => [factsChanged(w.capturing, null, 200).changed, documentsDue(w.hold, null, 200).due].map(idsOf);

    // Held, and its use: out of it as it comes, in it, and out again.
    const box = await w.captured("ann", "an archive", given({ letter: "C" }));
    const { document } = box;
    const seen = (ctx = ann) => documentsSeen(w.hold, ctx, [document])[0];
    assert.equal(seen()?.state, "collected");
    const since = () => value(outOfUseSince(w.capturing, ann, document));
    w.here.heldFor.set(document, "awaiting_check");
    assert.notEqual(since(), null);
    w.here.heldFor.delete(document);
    useJudged(w.capturing, [document]);
    assert.equal(since(), null);
    w.here.heldFor.set(document, "threat_found");
    w.pass(DAY);
    useJudged(w.capturing, [document]);
    assert.notEqual(since(), null);
    w.here.heldFor.delete(document);

    // Its sight, its holder, and whose it is for a litigation hold, which its opening leaves.
    const focus = () => value(focusOf(w.start.record, document));
    assert.deepEqual(focus(), []);
    const other = await w.captured("ann", "another", given());
    assert.equal(holdingOf(w.hold, document).holder, "ann");
    value(did.limit([document], [TIPS]));
    assert.deepEqual([holdingOf(w.hold, document).limitedTo, seen(await w.as("dee"))], [[TIPS], null]);
    assert.deepEqual(focus(), [TIPS]);
    assert.deepEqual(fed().map(lastOf), [document, document]);
    value(w.act(ann, (tx) => recordSourceStatus(w.capturing, tx, ann, other.document, "unchanged")));
    did.share([DUES], document);
    assert.deepEqual(
      [holdingOf(w.hold, document).limitedTo, focus()],
      [
        [TIPS, DUES],
        [TIPS, DUES],
      ],
    );
    assert.equal(holdingOf(w.hold, document).holder, "ann", "who holds it stays");
    assert.deepEqual(fed().map(lastOf), [document, document]);
    assert.throws(() => did.share([], document), TypeError);
    did.pass(actor("bo"), document);
    assert.equal(holdingOf(w.hold, document).holder, "bo");
    value(w.act(ann, (tx) => recordSourceStatus(w.capturing, tx, ann, other.document, "unchanged")));
    acting(w, bo).open(document);
    assert.deepEqual([holdingOf(w.hold, document).limitedTo, seen(await w.as("dee"))?.document], [null, document]);
    assert.deepEqual(focus(), [TIPS, DUES]);
    assert.deepEqual(fed().map(lastOf), [document, document]);

    // Its source and its letter.
    for (const status of ["unchanged", "modified", "removed", "unwatchable"] as const) {
      value(w.act(ann, (tx) => recordSourceStatus(w.capturing, tx, ann, document, status)));
      assert.equal(seen()?.source?.status, status);
    }
    const cut = await w.captured(SCHEDULER, "one", unpacked(box));
    const letter = (of: Pick<Captured, "document"> = box) => value(gradeOf(w.capturing, ann, of.document)).letter;
    assert.deepEqual([letter(), letter(cut)], ["C", "C"]);
    await w.again("ann", "an archive", fetched(w, "ann", LONG));
    assert.deepEqual([letter(), letter(cut)], ["B", "B"]);
    // The course of a file dates the letter that its archive's second sighting gave it, and it is fed anew.
    const { did: graded, at: when } = documentCourse(w.hold, ann, cut.document)?.at(-1) ?? assert.fail("it came");
    assert.deepEqual([graded, when], ["graded", arrivalsOf(w.capturing, document)[1]?.at]);
    for (const feed of fed()) assert.equal(feed.includes(cut.document), true);
    value(w.act(ann, (tx) => (markUnprotected(w.hold, tx, document), done)));
    assert.deepEqual([letter(), letter(cut)], ["C", "C"]);

    let isMarked = false;
    value(registerPaidReader(w.capturing, () => isMarked));
    assert.equal(letter(other), "B");
    isMarked = true;
    assert.equal(letter(other), "C");
    isMarked = false;
    assert.equal(letter(other), "B");

    // An arrival's address: none, whole, cut back, and cut back further.
    const [first, second] = arrivalsOf(w.capturing, document);
    const at = second?.at ?? assert.fail("it was fetched");
    const servings = () => addressServings(w.hold, { document }).map(({ address, cut }) => [address, cut]);
    assert.deepEqual(servings(), [[LONG, false]]);
    for (const kept of [SHORT, SHORTER]) {
      value(
        await w.underHold(ann, null, (tx, hold) => ({
          ok: true,
          value: cutArrivals(w.hold, tx, ann, hold, document, at, kept),
        })),
      );
      assert.deepEqual(servings(), [[kept, true]]);
      assert.equal(addressServings(w.hold, { address: kept }).length, 0);
    }

    // Its own state, one way and by a member's act; and gone, what others have of it staying.
    assert.throws(() => did.move(document, "retired"), TypeError);
    const released = value(did.move(document, "verified")).at;
    assert.equal(seen()?.state, "verified");
    assert.throws(() => did.move(document, "verified"), TypeError);
    const retired = value(did.move(document, "retired")).at;
    assert.equal(seen()?.state, "retired");
    assert.throws(() => did.move(document, "verified"), TypeError);
    assert.deepEqual(documentCourse(w.hold, ann, document)?.slice(-2), [
      { did: "released", at: released, by: "ann", reason: "Read whole." },
      { did: "retired", at: retired, by: "ann", reason: "Read whole." },
    ]);
    const forgotten = await w.underHold(ann, document, (tx, hold) => ({
      ok: true,
      value: forgetCaptured(w.hold, tx, ann, document, { ground: "unlawful_to_hold" }, "It may not be held.", hold),
    }));
    assert.deepEqual(value(forgotten), { cutFrom: [cut.document], removals: [] });
    assert.deepEqual([seen(), arrivalsOf(w.capturing, document)], [null, []]);
    assert.deepEqual(arrivalNamed(w.capturing, first?.arrival ?? id("")), { document, arrived: null });
    assert.equal(letter(cut), "C");

    // A purge leaves no name, and what was cut has what the last arrival made of it.
    const cleared = await w.captured("ann", "to be cleared", given({ letter: "C" }));
    const kept = await w.captured(SCHEDULER, "kept", unpacked(cleared));
    await w.again("ann", "to be cleared", fetched(w, "ann", PAGE));
    assert.equal(letter(kept), "B");
    const place = lastOf(factsChanged(w.capturing, null, 200).changed)?.position ?? null;
    for (const one of [cleared.document, document]) await w.purge(one);
    assert.equal(letter(kept), "B");
    for (const { arrival } of [cleared, box]) assert.equal(arrivalNamed(w.capturing, arrival), null);
    // Nor is a place in a feed given twice.
    await w.again("bo", "another", given());
    assert.deepEqual(idsOf(factsChanged(w.capturing, place, 200).changed), [other.document]);
  },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
  "a document that something cites is not retired, and what cites it is named": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const did = acting(w, ann);
    const { document } = await w.captured("ann", "minutes", given());
    value(did.move(document, "verified"));
    const citing = await w.reading(document);
    const before = w.held();
    const refused = w.act(ann, (tx) => moveDocument(w.hold, tx, ann, document, "retired", "Superseded."), true);
    assert.deepEqual(refused, { ok: false, code: "retirement_cited", items: [citing] });
    assert.deepEqual(w.held(), before);

    // Nobody vouches for a source of which nothing is held.
    const weighing = { classification: "fact", criticality: "supporting" } as const;
    const none = { question: null, project: null };
    const cited = value(
      w.act(ann, (tx) => fileCitation(w.hold, tx, ann, { words: "a deed" }, "It is in a vault.", weighing, none)),
    );
    assert.throws(() => did.move(cited.document, "verified"), TypeError);
  },

  // canon:xaka4d — The references of every document are held as edges between documents
  "an edge is written and withdrawn once, by the system or in a member's own words": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const page = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    const [one, two] = [await w.captured("ann", "one", given()), await w.captured("ann", "two", given())];
    const edges = () => value(readBundle(w.record, ann, page.document)).edges;
    const version = () => value(readBundle(w.record, ann, page.document)).version;
    const link = { kind: CITES, target: one.document, status: "confirmed", note: "" };
    const said = { kind: CITES, target: two.document, status: "confirmed", note: "They match." };
    const system = acting(w, await w.as(SCHEDULER));
    const did = acting(w, ann);
    system.edge(page.document, one.document, true, null);
    did.edge(page.document, two.document, true, "They match.");
    assert.deepEqual(edges(), [link, said]);
    assert.deepEqual(value(dependentsOf(w.record, ann, one.document)), [{ from: page.document, edge: link }]);
    const stood = version();
    did.edge(page.document, one.document, true, null);
    system.edge(page.document, page.document, false, null);
    assert.equal(version(), stood);
    // In a member's own call too, what no member says is no act of theirs.
    did.edge(page.document, one.document, false, null);
    did.edge(page.document, two.document, false, "They differ.");
    assert.deepEqual(edges(), [{ ...said, status: "severed", note: "They differ." }]);
    did.edge(page.document, two.document, true, "They match after all.");
    assert.deepEqual(edges(), [{ ...said, note: "They match after all." }]);
    // The file it holds and its state are as they were.
    value(did.move(page.document, "verified"));
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "documents are limited all or none, and never what was public or what others rest on": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const did = acting(w, ann);
    const plain = await w.captured("ann", "minutes", given());
    const page = await w.captured("ann", "an archive", fetched(w, "ann", PAGE));
    const cut = await w.captured("ann", "one", unpacked(page));
    const copy = await w.captured("ann", "a copy", redacted(w, "ann", page));
    const before = w.held();
    const refused = (documents: readonly Captured[], projects: readonly Id<string>[], who = did) =>
      who.limit(idsOf(documents) as Id<string>[], projects, true);
    for (const one of [page, cut, copy]) assert.equal(codeOf(refused([plain, one], [TIPS])), "public_not_limited");
    assert.equal(codeOf(refused([plain], [])), "restriction_malformed");
    assert.equal(codeOf(refused([plain], [id("PROJ-2026-dddddddddddddddd")])), "restriction_unseen");
    const { document } = await w.captured("bo", "notes", given());
    assert.equal(codeOf(acting(w, await w.as("bo")).limit([document], [DUES], true)), "restriction_unseen");
    assert.deepEqual(w.held().holding?.slice(0, before.holding?.length), before.holding);
    assert.deepEqual([w.held().changed, w.held().course?.length], [before.changed, (before.course?.length ?? 0) + 1]);

    const resting = await w.reading(plain.document);
    const other = await w.captured("ann", "other notes", given());
    const cited = refused([other, plain], [TIPS]);
    assert.deepEqual([codeOf(cited), cited.items], ["restriction_cited", [resting]]);
    assert.equal(holdingOf(w.hold, other.document).limitedTo, null);

    // What isn't as the item asks is the caller's to have seen to.
    assert.throws(() => did.limit([document], [TIPS]), TypeError, "another holds it");
    assert.throws(() => did.open(other.document), TypeError, "it is open");
    value(did.limit([other.document], [TIPS, MINE]));
    assert.throws(() => did.limit([other.document], [TIPS]), TypeError, "it is limited");
    assert.throws(() => did.limit([id("INFO-2026-none")], [TIPS]), TypeError, "it is not held");
    did.pass(actor("bo"), other.document);
    assert.throws(() => did.open(other.document), TypeError, "it was handed on");
    assert.throws(() => did.pass(actor("ann"), other.document), TypeError);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a file cut from a public archive can't be limited once that archive is gone either": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const box = await w.captured("ann", "an archive", given({}, "a neighbor", PAGE));
    const cut = await w.captured("ann", "one", unpacked(box));
    value(
      await w.underHold(ann, box.document, (tx, hold) => ({
        ok: true,
        value: forgetCaptured(w.hold, tx, ann, box.document, { ground: "confidential" }, "It was private.", hold),
      })),
    );
    assert.equal(codeOf(acting(w, ann).limit([cut.document], [TIPS])), "public_not_limited");
    // Nor can a copy, of whose original a purge left nothing.
    const page = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    const copy = await w.captured("ann", "a copy", redacted(w, "ann", page));
    await w.purge(page.document);
    assert.equal(codeOf(acting(w, ann).limit([copy.document], [TIPS])), "public_not_limited");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an open redacted copy is limited with its original, whoever holds the copy": async (state, env) => {
    const w = await started(state, env);
    const [ann, bo] = [acting(w, await w.as("ann")), acting(w, await w.as("bo"))];
    const { document, capture } = await w.captured("bo", "a tip", given());
    const copy = await w.captured("bo", "a copy", redacted(w, "bo", { document, capture }));
    value(bo.limit([document], [TIPS]));
    bo.pass(actor("ann"), document);
    ann.open(document);
    assert.deepEqual(
      [document, copy.document].map((one) => holdingOf(w.hold, one).holder),
      ["ann", "bo"],
    );
    value(ann.limit([document, copy.document], [TIPS]));
    for (const one of [document, copy.document]) {
      const { holder, limitedTo } = holdingOf(w.hold, one);
      assert.deepEqual([holder, limitedTo], ["ann", [TIPS]]);
    }
  },

  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  // canon:m3nb22 — A count is a disclosure
  "the limited documents are listed to whoever sees them, newest first, and by who holds them": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const did = acting(w, ann);
    const limited = (project: Id<string>) => given({ limitedTo: [project] });
    const one = await w.captured("ann", "one", limited(TIPS));
    const hidden = await w.captured("ann", "two", limited(DUES));
    const three = await w.captured("ann", "three", given());
    const four = await w.captured("ann", "four", limited(TIPS));
    const own = await w.captured("bo", "five", limited(TIPS));
    value(did.limit([three.document], [TIPS]));
    did.open(four.document);

    const read = async (who: string, after: string | null, limit: number) =>
      limitedSeen(w.hold, await w.as(who), after, limit);
    const all = [own.document, three.document, one.document];
    assert.deepEqual(value(await read("bo", null, 200)), { items: all, next: null });
    const paged: string[] = [];
    for (let after: string | null = null, more = true; more; ) {
      const page: { readonly items: readonly string[]; readonly next: string | null } = value(
        await read("bo", after, 1),
      );
      paged.push(...page.items);
      after = page.next;
      more = after !== null;
    }
    assert.deepEqual(paged, all);
    assert.deepEqual(value(await read("dee", null, 200)), { items: [], next: null });
    for (const after of ["", "x", "12", "-1"]) assert.equal(codeOf(await read("bo", after, 1)), "position_malformed");

    did.pass(actor("bo"), one.document);
    const heldBy = (who: string) => limitedHeldBy(w.hold, actor(who));
    assert.deepEqual(
      [heldBy("ann"), heldBy("bo")],
      [
        [hidden.document, three.document],
        [one.document, own.document],
      ],
    );
    const at = arrivalsOf(w.capturing, one.document)[0]?.at;
    assert.deepEqual(holdingOf(w.hold, one.document), { limitedTo: [TIPS], receivedBy: "ann", at, holder: "bo" });
    w.here.members.delete("bo");
    assert.equal(holdingOf(w.hold, one.document).holder, null);

    // Who brought in a file cut from an archive is who brought the archive; a copy was not brought in by its maker.
    const cut = await w.captured(SCHEDULER, "inside", unpacked(hidden));
    const made = redacted(w, "cy", hidden, { limitedTo: "as_source" });
    const copy = await w.captured("ann", "a copy", made);
    for (const { document } of [cut, copy]) assert.equal(holdingOf(w.hold, document).receivedBy, "ann");
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "whoever may act on a document that holds the bytes is told of them, or who stands in for them": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const open = await w.captured("bo", "the same", given());
    const held = await w.captured("cy", "in an archive", given());
    // Its file is named by the package that holds the archive's.
    const secret = await w.captured("ann", "kept close", given({ limitedTo: [TIPS] }));
    const tells = (of: Captured) => holdersOf(w.capturing, of.capture);
    const tellOf = (of: Captured) => tells(of).find(({ document }) => document === of.document)?.tell;
    assert.deepEqual(tells(open), [{ document: open.document, tell: { member: "bo" } }]);
    assert.deepEqual(tells(secret), [{ document: secret.document, tell: { member: "ann" } }]);
    acting(w, ann).pass(actor("bo"), secret.document);
    assert.deepEqual(tells(secret), [{ document: secret.document, tell: { member: "bo" } }]);
    w.nameEntry(held.document, secret.capture);
    assert.deepEqual(
      new Set(tells(secret).map(({ tell }) => JSON.stringify(tell))),
      new Set(['{"member":"bo"}', '{"member":"cy"}']),
    );
    w.here.projects.set(TIPS, ["ann"]);
    assert.deepEqual(tellOf(secret), { ownersOf: [TIPS] });
    w.here.members.delete("bo");
    assert.deepEqual([tellOf(secret), tellOf(open)], [{ ownersOf: [TIPS] }, "administrators"]);
    // The archive that has the file in it holds its bytes, and is no copy of it.
    const again = await w.captured("ann", "kept close", given());
    assert.deepEqual(
      new Set(tiesOf(w.capturing, [secret.document])),
      new Set([
        { document: secret.document, source: again.document, way: "same_bytes" },
        { document: secret.document, source: held.document, way: "part" },
      ]),
    );
  },

  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  "arming reaches each package above, and letting a waiting file go arms too": async (state, env) => {
    const w = await started(state, env);
    const woken: string[] = [];
    const wake = (name: string) => async () => void woken.push(name);
    for (const name of ["one", "two"]) registerWake(w.hold, packageName(name), wake(name));
    assert.throws(() => registerWake(w.hold, packageName("one"), wake("one")), TypeError);
    await armCapture(w.capturing);
    assert.deepEqual(woken, ["one", "two"]);
    const digest = w.digestOf("a leaflet");
    value(await waitingFiles(w.capturing).put(digest, bytesOf("a leaflet")));
    assert.equal(woken.length, 2);
    value(await waitingFiles(w.capturing).drop(digest));
    assert.deepEqual(woken, ["one", "two", "one", "two"]);
  },
});
