// Who sees a look: whole or not at all, by the act it was made under and by everything it names; and what a purged, a
// deleted and a hidden document each do to the looks that name them.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type LookAuthority,
  type LookGiven,
  type LookId,
  looksUnder,
  readLook,
  recordLead,
  recordLeadLook,
  registerAuthority,
  registerEntityReader,
  shareLead,
  subjectsLooked,
} from "../../contract.ts";
import {
  absent,
  append,
  ask,
  type CallerName,
  type Captured,
  capture,
  digest,
  EVENT,
  id,
  idsOf,
  logged,
  MINUTE,
  onPage,
  present,
  purgeDocument,
  refusedWith,
  remove,
  show,
  TIPS,
  TIPS_EVENT,
  value,
  type World,
  world,
  written,
} from "./support.ts";

const EVERYONE = [
  "ann",
  "bo",
  "cy",
  "dee",
  "run1",
  "run2",
  "scheduler",
  "operator",
  "stranger",
] as const satisfies readonly CallerName[];

/** The callers who are answered a look, by its id. */
const seenBy = (w: World, look: LookId): readonly CallerName[] =>
  EVERYONE.filter((who) => {
    const answer = readLook(w.looks, w.ctx[who], look);
    if (!answer.ok) refusedWith(answer, "look_unknown");
    return answer.ok;
  });

const TEAM = ["ann", "bo", "cy", "dee", "run1", "run2", "scheduler", "operator"];
/** Those whose sight holds the project `TIPS`. */
const IN_TIPS = ["ann", "cy", "dee", "run1", "scheduler", "operator"];

const failed = (project: string | null): Partial<LookGiven> => ({
  authority: { kind: "capture", document: null, project: project === null ? null : id(project) },
});

export const Cases = casesObject({
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "a look under an act is seen by those its package says may see the act, whatever else they see": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "bo", "run2");
    assert.deepEqual(seenBy(w, logged(w, absent(w))), ["bo", "run2"]);
  },

  "a kind of act with no reader, or whose reader throws or answers anything but true, withholds its looks": async (
    s,
  ) => {
    const w = await world(s, { readers: false });
    const looks = (["sweep", "watch", "follow"] as const).map((kind) =>
      logged(w, absent(w, { authority: { kind, act: id("ACT-1") } })),
    );
    value(
      registerAuthority(w.looks, "watch", () => {
        throw new Error("unreadable");
      }),
    );
    value(registerAuthority(w.looks, "follow", (() => "yes") as never));
    for (const look of looks) assert.deepEqual(seenBy(w, look), []);
    value(registerAuthority(w.looks, "sweep", () => true));
    assert.deepEqual(seenBy(w, looks[0] as LookId), TEAM);
    refusedWith(
      registerAuthority(w.looks, "sweep", () => true),
      "authority_registered",
    );
  },

  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "a look is hidden whole when one thing it names is hidden, wherever it names it": async (s) => {
    const w = await world(s);
    const open = capture(w, "open");
    const shut = capture(w, "shut", TIPS);
    const made = { kind: "extraction", document: open.document } as const;
    const naming = (held: Captured): readonly Partial<LookGiven>[] => {
      const passage = { document: held.document, extent: onPage(1) };
      return [
        { authority: { kind: "link", document: held.document } },
        { authority: { kind: "capture", document: held.document } },
        { authority: { kind: "extraction", document: held.document } },
        { authority: { kind: "derivation", from: [open.document, held.document] } },
        { authority: made, subject: { kind: "capture", capture: held.capture } },
        { authority: made, subject: { kind: "passage", passage } },
        { authority: made, subject: { kind: "reference", reference: "the clerk", document: held.document } },
        { authority: made, state: "present", result: { kind: "capture", capture: held.capture } },
        { authority: made, state: "present", result: { kind: "passage", passage } },
        { authority: made, state: "present", result: { kind: "record", id: held.document } },
      ];
    };
    for (const given of naming(open))
      assert.deepEqual(seenBy(w, logged(w, absent(w, given))), TEAM, JSON.stringify(given));
    for (const given of naming(shut))
      assert.deepEqual(seenBy(w, logged(w, absent(w, given))), IN_TIPS, JSON.stringify(given));
    // What is held as a row of a registered kind is seen as its own package answers.
    for (const [event, seen] of [
      [EVENT, TEAM],
      [TIPS_EVENT, IN_TIPS],
      [id("EVT-2026-9999"), []],
    ] as const) {
      const given = { authority: made, state: "present", result: { kind: "record", id: event } } as const;
      assert.deepEqual(seenBy(w, logged(w, absent(w, given))), seen, event);
    }
    for (const given of [
      { authority: { kind: "link", document: id("DOC-2026-9999") } },
      { authority: made, subject: { kind: "capture", capture: digest("never held") } },
    ] satisfies readonly Partial<LookGiven>[])
      assert.deepEqual(seenBy(w, logged(w, absent(w, given))), [], "something never held is seen by no one");
  },

  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "a look that names an entity is seen as the registry of entities answers, and an entity never stands for a document":
    async (s) => {
      const w = await world(s);
      const open = capture(w, "open");
      const made = { kind: "extraction", document: open.document } as const;
      const [board, unknown] = [id("ENT-2026-0001"), id("ENT-2026-0002")];
      const naming = (one: typeof board) => [
        logged(w, absent(w, { authority: made, subject: { kind: "entity", entity: one } })),
        logged(w, absent(w, { authority: made, state: "present", result: { kind: "record", id: one } })),
      ];
      const [named, others] = [naming(board), naming(unknown)];
      const asDocument = logged(w, absent(w, { authority: { kind: "link", document: board } }));
      for (const one of named) assert.deepEqual(seenBy(w, one), [], "nobody answers for entities yet");
      value(registerEntityReader(w.looks, (ctx, one) => one === board && ctx.class !== "assistant"));
      const answered = TEAM.filter((who) => !who.startsWith("run"));
      for (const one of named) assert.deepEqual(seenBy(w, one), answered);
      for (const one of [...others, asDocument]) assert.deepEqual(seenBy(w, one), []);
      refusedWith(
        registerEntityReader(w.looks, () => true),
        "entity_reader_registered",
      );
    },

  "a capture that brought nothing in is seen by those who see the project it was made in, or by the team": async (
    s,
  ) => {
    const w = await world(s);
    assert.deepEqual(seenBy(w, logged(w, absent(w, failed(TIPS)), "ann")), IN_TIPS);
    assert.deepEqual(seenBy(w, logged(w, absent(w, failed(null)), "ann")), TEAM);
  },

  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a look at bytes held in several homes is seen by who sees one of them, and nothing tells of another": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", ...EVERYONE);
    const open = capture(w, "twice");
    const look = logged(w, present(w, open));
    const shut = capture(w, "twice", TIPS);
    assert.equal(open.capture, shut.capture);
    // A home gained that the team may not see writes the team no new row, and neither does one lost.
    const again = () => {
      w.clock.advance(1000);
      return value(append(w, present(w, open, { change: "unchanged" }))).logged;
    };
    assert.equal(again(), "counted");
    const both = logged(w, present(w, open, { authority: { kind: "sweep", act: id("SWP-1") }, change: "changed" }));
    assert.deepEqual(seenBy(w, both), TEAM);
    await purgeDocument(w, shut);
    assert.equal(again(), "counted");
    for (const one of [look, both]) {
      assert.deepEqual(seenBy(w, one), TEAM);
      assert.deepEqual(value(readLook(w.looks, w.ctx.operator, one)).purged, []);
    }
    await purgeDocument(w, open);
    for (const one of [look, both]) {
      assert.deepEqual(seenBy(w, one), ["scheduler", "operator"]);
      assert.deepEqual(value(readLook(w.looks, w.ctx.operator, one)).purged, [open.capture]);
    }
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a purged, a deleted and a hidden document are told apart": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", ...EVERYONE);
    const gone = capture(w, "purged");
    const deleted = capture(w, "deleted");
    const shut = capture(w, "shut", TIPS);
    const byDigest = logged(w, present(w, gone));
    const byId = logged(w, absent(w, { authority: { kind: "derivation", from: [gone.document, deleted.document] } }));
    const history = logged(w, present(w, deleted));
    const hidden = logged(w, present(w, shut));
    await purgeDocument(w, gone);
    remove(w, deleted);
    for (const [look, named] of [
      [byDigest, gone.capture],
      [byId, gone.document],
    ] as const) {
      assert.deepEqual(seenBy(w, look), ["scheduler", "operator"]);
      assert.deepEqual(value(readLook(w.looks, w.ctx.operator, look)).purged, [named]);
    }
    assert.deepEqual(seenBy(w, history), TEAM);
    assert.deepEqual(value(readLook(w.looks, w.ctx.scheduler, history)).purged, []);
    assert.deepEqual(seenBy(w, hidden), IN_TIPS);
    // The same bytes captured afresh have another home: the look names the capture whose home was purged.
    const again = capture(w, "purged");
    assert.notEqual(again.document, gone.document);
    assert.deepEqual(seenBy(w, byDigest), ["scheduler", "operator"]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:nyx5qk — At the internet level, everyone outside a lead's reach is answered as for a lead that does not exist
  "a look a caller may not see moves nothing they are answered": async (s) => {
    const w = await world(s);
    show(w, "sweep SWP-1", "bo", "ann");
    const open = capture(w, "open");
    const shut = capture(w, "shut", TIPS);
    logged(w, present(w, open));
    const asked = [
      { subject: { kind: "address", address: "https://clerk.example.gov/minutes" }, entered: null, trace: "none" },
      { subject: { kind: "capture", capture: open.capture }, entered: null, trace: "none" },
    ] as const;
    const everything = (who: CallerName) =>
      JSON.stringify([
        subjectsLooked(w.looks, w.ctx[who], "documents", asked),
        looksUnder(w.looks, w.ctx[who], { kind: "sweep", act: id("SWP-1") }, null, 10),
      ]);
    const [bo, ann] = [everything("bo"), everything("ann")];
    w.clock.advance(MINUTE);
    logged(w, present(w, shut, { change: "changed" }));
    logged(w, present(w, shut, { subject: { kind: "capture", capture: open.capture } }));
    assert.equal(everything("bo"), bo);
    assert.notEqual(everything("ann"), ann);
  },

  // canon:cntv9f — A lead is readable by its author and those it was shared with
  "a look on a lead is seen by those who may read the lead, and never by administrators, the scheduler or the operator":
    async (s) => {
      const w = await world(s);
      const { lead } = written(await ask(w, "ann", recordLead, { words: "a towing contract", locator: null }));
      const say = { lead, at: null, state: "looked_absent", result: null, words: "asked the clerk" };
      const { look } = written(await ask(w, "ann", recordLeadLook, say));
      assert.deepEqual(seenBy(w, look.id), ["ann"]);
      value(await ask(w, "ann", shareLead, { lead, project: TIPS, reason: "it is ours" }));
      assert.deepEqual(seenBy(w, look.id), ["ann", "cy", "run1"]);
      const authority: LookAuthority = { kind: "lead", lead };
      const under = (who: CallerName) => idsOf(value(looksUnder(w.looks, w.ctx[who], authority, null, 10)).items);
      assert.deepEqual(under("cy"), [look.id]);
      for (const who of ["bo", "dee", "scheduler", "operator"] as const) assert.deepEqual(under(who), [], who);
    },
});
