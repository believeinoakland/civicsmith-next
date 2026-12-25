// Expunging the words kept beside the log: by a member who can read them, or by the thing purged that the look they are
// kept with names; the row that says who looked and what was found always stays.
import assert from "node:assert/strict";
import {
  append as appendRow,
  askHold,
  bindPackage,
  declareTable,
  type ExpungeGround,
  type HoldCheck,
  type OneBundle,
  openStore,
  parseStoreName,
  type Row,
  type TableDeclaration,
  transact,
  type WholeStore,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  carryLook,
  cutLookAddress,
  expungeWords,
  forgetLookWords,
  LOOKS_PACKAGE,
  type LookGiven,
  type LookId,
  readLead,
  readLook,
  recordLead,
  recordLeadLook,
  shareLead,
  subjectsLooked,
  type WordsItem,
  wordsExpungedUnderHold,
} from "../../contract.ts";
import {
  absent,
  actor,
  ask,
  byScheduler,
  type CallerName,
  type Captured,
  capture,
  code,
  digest,
  expungings,
  id,
  instant,
  inTx,
  logged,
  OPENED,
  OTHER,
  present,
  purgeDocument,
  refusedWith,
  remove,
  rowsHeld,
  STEPS,
  searched,
  show,
  TIPS,
  value,
  type World,
  world,
  written,
} from "./support.ts";

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const WORDS = "the towing contract";

const wipe = (w: World, item: WordsItem, ground: ExpungeGround = UNLAWFUL, who: CallerName = "ann") =>
  ask(w, who, expungeWords, { item, ground });

/** A look by a sweep Ann, Bo and the operator see, for something described. */
const described = (w: World, held: Captured, given: Partial<LookGiven> = {}) =>
  logged(w, present(w, held, { subject: { kind: "described", words: WORDS }, ...given }));

const wordsOf = (w: World, look: Parameters<typeof readLook>[2], who: CallerName = "operator") => {
  const { subject } = value(readLook(w.looks, w.ctx[who], look));
  return "words" in subject ? subject.words : assert.fail("the look keeps no words");
};

async function sharedLead(w: World) {
  const { lead } = written(await ask(w, "ann", recordLead, { words: WORDS, locator: "the basement" }));
  value(await ask(w, "ann", shareLead, { lead, project: TIPS, reason: "it is ours" }));
  return lead;
}

const reading = async (w: World, lead: string, who: CallerName = "ann") =>
  value(await ask(w, who, readLead, { lead, after: null, limit: 10 }));

/** A world whose sweep `SWP-1` is seen by the callers the cases read as. */
async function sweeping(s: DurableObjectState, holds?: HoldCheck): Promise<World> {
  const w = await world(s, holds === undefined ? {} : { holds });
  show(w, "sweep SWP-1", "ann", "bo", "scheduler", "operator");
  return w;
}

/** Forgets what was taken from a source, as the package that expunges it does, in its own transaction. */
const forget = (
  w: World,
  source: string,
  ground: ExpungeGround = UNLAWFUL,
  over: WholeStore | OneBundle = { form: "whole" },
) =>
  askHold(w.intakeStore, over, (hold) =>
    inTx(w, (tx) => forgetLookWords(w.looks, tx, id(source), ground, w.ctx.ann.caller, hold)),
  );

const NAME = "Jane Roe, the complainant";
const LINKED = "https://clerk.example.gov/complaints/jane-roe";
const MOVED = "https://clerk.example.gov/archive/jane-roe";
const at = (address: string) => ({ kind: "address", address }) as const;
const GONE = { kind: "address", address: null } as const;
const WITHHELD = { ...GONE, withheld: true } as const;

/** A look at a name a document mentions, one at an address it links to, and one that read an address in it. */
function taken(w: World, { document }: Captured) {
  const named = { kind: "reference", reference: NAME, document } as const;
  const given = [
    { level: "meaning", authority: { kind: "extraction", document }, subject: named },
    { authority: { kind: "link", document }, subject: at(LINKED), state: "present", result: at(MOVED) },
    { authority: { kind: "derivation", from: [document] }, subject: at(LINKED) },
  ] as const satisfies readonly Partial<LookGiven>[];
  const looks = given.map((one) => logged(w, absent(w, one)));
  const read = (who: CallerName) =>
    looks.map((look) => {
      const { subject, result } = value(readLook(w.looks, w.ctx[who], look));
      return [subject, result];
    });
  return { named, looks, read };
}

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
  "a lead's words, its locator and its reasons go, and the lead and the looks on it stay": async (s) => {
    const w = await sweeping(s);
    const lead = await sharedLead(w);
    const say = { lead, at: null, state: "looked_absent", result: null, words: "asked the clerk" };
    value(await ask(w, "cy", recordLeadLook, say));
    refusedWith(await wipe(w, { lead }, UNLAWFUL, "bo"), "lead_unknown");
    assert.deepEqual(written(await wipe(w, { lead }, UNLAWFUL, "cy")), { expunged: true });
    const { lead: after, looks } = await reading(w, lead);
    assert.deepEqual([after.words, after.locator, after.expunged, after.state], [null, null, true, "looked_absent"]);
    assert.deepEqual(
      after.sharedWith.map((one) => [one.project, one.reason]),
      [[TIPS, null]],
    );
    assert.deepEqual(
      looks.items.map((one) => [one.words, one.look.subject]),
      [["asked the clerk", { kind: "lead", lead, words: null }]],
    );
    refusedWith(await wipe(w, { lead }), "nothing_to_expunge");
    // A reason written afterwards is expunged by calling again.
    w.joined.get("ann")?.add(OTHER);
    value(await ask(w, "ann", shareLead, { lead, project: OTHER, reason: "ours as well" }));
    assert.equal((await reading(w, lead, "cy")).lead.sharedWith.at(-1)?.reason, "ours as well");
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    const { lead: seen } = await reading(w, lead, "ann");
    assert.deepEqual(
      seen.sharedWith.map((one) => [one.project, one.reason]),
      [[TIPS, null]],
    );
    value(await wipe(w, { lead }, UNLAWFUL, "cy"));
    assert.equal((await reading(w, lead, "cy")).lead.sharedWith.at(-1)?.reason, null);
  },

  "a look's own words go, whether it described a subject or was made on a lead, and the look stays": async (s) => {
    const w = await sweeping(s);
    const look = described(w, capture(w, "minutes"));
    const lead = await sharedLead(w);
    const say = { lead, at: null, state: "looked_absent", result: null, words: "asked the clerk" };
    const told = written(await ask(w, "ann", recordLeadLook, say)).look.id;
    refusedWith(await wipe(w, { look }, UNLAWFUL, "cy"), "look_unknown");
    refusedWith(await wipe(w, { look: told }, UNLAWFUL, "bo"), "look_unknown");
    refusedWith(await wipe(w, { look: "look-0" }), "look_unknown");
    value(await wipe(w, { look }));
    value(await wipe(w, { look: told }));
    assert.equal(wordsOf(w, look), null);
    assert.equal((await reading(w, lead)).looks.items[0]?.words, null);
    assert.equal((await reading(w, lead)).lead.words, WORDS);
    refusedWith(await wipe(w, { look }), "nothing_to_expunge");
    refusedWith(await wipe(w, { look: logged(w, absent(w)) }), "nothing_to_expunge");
    const asked = [{ subject: { kind: "described", words: WORDS }, entered: null, trace: "none" }] as const;
    assert.equal(subjectsLooked(w.looks, w.ctx.ann, "documents", asked)[0]?.looked, false);
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "words kept with a look that names something purged go by the purged thing's id or digest, and nothing is said":
    async (s) => {
      const w = await sweeping(s);
      const [byId, byDigest, held] = ["one", "two", "three"].map((text) => capture(w, text)) as [
        Captured,
        Captured,
        Captured,
      ];
      const both = { kind: "derivation", from: [byId.document, held.document] } as const;
      const looks = [described(w, byId), described(w, byDigest), described(w, held)] as const;
      const derived = described(w, held, { authority: both });
      const lead = await sharedLead(w);
      const result = { kind: "record", id: byId.document };
      const say = { lead, at: null, state: "present", result, words: "found it" };
      const told = written(await ask(w, "ann", recordLeadLook, say)).look.id;
      const notSaid = { expunged: "not_said" };
      // Nothing named is purged yet, so nothing goes; the answer is the same for a thing held, hidden or never held.
      for (const purged of [byId.document, byDigest.capture, "DOC-2026-9999", digest("never held")])
        assert.deepEqual(written(await wipe(w, { purged })), notSaid);
      assert.equal(wordsOf(w, looks[0]), WORDS);
      assert.deepEqual(expungings(w), [], "where nothing was done nothing is left");
      await purgeDocument(w, byId);
      await purgeDocument(w, byDigest);
      refusedWith(await wipe(w, { look: looks[0] }), "look_unknown");
      assert.deepEqual(written(await wipe(w, { purged: byId.document }, UNLAWFUL, "bo")), notSaid);
      assert.deepEqual(
        [looks[0], derived, looks[1], looks[2]].map((look) => wordsOf(w, look)),
        [null, null, WORDS, WORDS],
      );
      assert.deepEqual(written(await wipe(w, { purged: byDigest.capture })), notSaid);
      assert.deepEqual([wordsOf(w, looks[1]), wordsOf(w, looks[2])], [null, WORDS]);
      assert.deepEqual(written(await wipe(w, { purged: byDigest.capture })), notSaid, "again");
      assert.equal((await reading(w, lead)).looks.items.length, 0, "the look on the lead stays withheld");
      assert.deepEqual(expungings(w), [
        ["look_words", { look: looks[0] }, false],
        ["look_words", { look: derived }, false],
        ["lead_look_words", { look: told }, false],
        ["shared_lead", { part: "lead_look_words", id: told, lead }, false],
        ["look_words", { look: looks[1] }, false],
      ]);
    },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a capture whose home the looker could not see is purged, marked and reached like any other": async (s) => {
    const w = await sweeping(s);
    const texts = ["by document", "by digest"] as const;
    const [byId, byDigest] = texts.map((text) => capture(w, text, TIPS)) as [Captured, Captured];
    const given = {
      subject: { kind: "described", words: WORDS },
      authority: { kind: "sweep", act: id("SWP-1") },
    } as const;
    const looks = [byId, byDigest].map((held) => logged(w, present(w, held, given), "bo")) as [LookId, LookId];
    for (const held of [byId, byDigest]) await purgeDocument(w, held);
    for (const [at, held] of [byId, byDigest].entries()) {
      const look = looks[at] as LookId;
      assert.deepEqual(value(readLook(w.looks, w.ctx.operator, look)).purged, [held.capture]);
      capture(w, texts[at] as string);
      refusedWith(readLook(w.looks, w.ctx.bo, look), "look_unknown", "captured again, it has another home");
    }
    value(await wipe(w, { purged: byId.document }));
    value(await wipe(w, { purged: byDigest.capture }));
    assert.deepEqual([wordsOf(w, looks[0]), wordsOf(w, looks[1])], [null, null]);
  },

  "the words kept with a look at bytes never held are reached by their digest, since nobody is shown it": async (s) => {
    const w = await sweeping(s);
    const never = digest("never held");
    const given = { subject: { kind: "described", words: WORDS }, state: "partial" } as const;
    const look = logged(w, absent(w, { ...given, result: { kind: "capture", capture: never } }));
    value(await wipe(w, { purged: never }));
    assert.deepEqual(expungings(w), [["look_words", { look }, false]]);
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a look under an act purged since is withheld and marked like any other, whatever its reader answers, and its words go":
    async (s) => {
      const w = await sweeping(s);
      const act = capture(w, "an objective");
      const project = capture(w, "a project");
      const under = { kind: "objective", act: act.document } as const;
      const failed = { kind: "capture", document: null, project: project.document } as const;
      const subject = { kind: "described", words: WORDS } as const;
      const looks = [under, failed].map((authority) => logged(w, absent(w, { authority, subject })));
      const [look, other] = looks as [LookId, LookId];
      show(w, `objective ${act.document}`, "ann");
      assert.equal(wordsOf(w, look, "ann"), WORDS);
      for (const held of [act, project]) await purgeDocument(w, held);
      for (const [one, held] of [
        [look, act],
        [other, project],
      ] as const) {
        refusedWith(readLook(w.looks, w.ctx.ann, one), "look_unknown");
        refusedWith(readLook(w.looks, w.ctx.dee, one), "look_unknown");
        assert.deepEqual(value(readLook(w.looks, w.ctx.operator, one)).purged, [held.document]);
        value(await wipe(w, { purged: held.document }));
        assert.equal(wordsOf(w, one), null);
      }
    },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
  "a reference's own text goes, by the look or by its purged document, and the look stays": async (s) => {
    const w = await sweeping(s);
    const [held, gone] = [capture(w, "minutes"), capture(w, "agenda")];
    const reference = "Jane Roe, the complainant";
    const named = ({ document }: Captured) => ({ kind: "reference", reference, document }) as const;
    const [look, other] = [held, gone].map((one) => logged(w, absent(w, { subject: named(one) }))) as [LookId, LookId];
    const asked = [{ subject: named(held), entered: null, trace: "none" }] as const;
    const latest = () => {
      const [found] = subjectsLooked(w.looks, w.ctx.ann, "documents", asked);
      return found?.looked === true ? found.latest : null;
    };
    assert.deepEqual([latest()?.id, latest()?.subject], [look, named(held)]);
    value(await wipe(w, { look }));
    assert.equal(latest(), null);
    assert.deepEqual(value(readLook(w.looks, w.ctx.ann, look)).subject, { ...named(held), reference: null });
    await purgeDocument(w, gone);
    value(await wipe(w, { purged: gone.document }));
    assert.deepEqual(value(readLook(w.looks, w.ctx.operator, other)).subject, { ...named(gone), reference: null });
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "while a hold stands, or cannot be told, confidential words stay, and a purged thing's id does not say so": async (
    s,
  ) => {
    let stands: boolean | null = false;
    const w = await sweeping(s, async () => stands);
    const held = capture(w, "minutes");
    const kept = capture(w, "agenda");
    const [look, other] = [described(w, held), described(w, kept)];
    const lead = await sharedLead(w);
    await purgeDocument(w, held);
    for (const [answer, code] of [
      [true, "hold_in_place"],
      [null, "hold_unknown"],
    ] as const) {
      stands = answer;
      refusedWith(await wipe(w, { lead }, CONFIDENTIAL), code);
      refusedWith(await wipe(w, { look: other }, CONFIDENTIAL), code);
      assert.deepEqual(written(await wipe(w, { purged: held.document }, CONFIDENTIAL)), { expunged: "not_said" });
    }
    assert.deepEqual([wordsOf(w, look), wordsOf(w, other), (await reading(w, lead)).lead.words], [WORDS, WORDS, WORDS]);
    assert.deepEqual(expungings(w), [], "what a hold keeps leaves nothing");
    stands = true;
    value(await wipe(w, { lead }, { ground: "court_order", order: "RG26-1" }));
    value(await wipe(w, { look: other }, { ground: "lawful_demand", demandKind: "erasure", demand: "letter 4" }));
    value(await wipe(w, { purged: held.document }));
    assert.deepEqual([wordsOf(w, look), wordsOf(w, other), (await reading(w, lead)).lead.words], [null, null, null]);
    assert.deepEqual(expungings(w), [
      ["lead_words", { lead }, true],
      ["share_reason", { lead, project: TIPS }, true],
      ["shared_lead", { part: "lead_words", id: lead, lead }, true],
      ["shared_lead", { part: "share_reason", id: TIPS, lead }, true],
      ["look_words", { look: other }, true],
      ["look_words", { look }, true],
    ]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "each act that goes on under a hold, or where none can be asked about, is told of once, without what it was of":
    async (s) => {
      let stands: boolean | null = false;
      const w = await sweeping(s, async () => stands);
      const [held, kept] = [capture(w, "minutes"), capture(w, "agenda")];
      const [look, other] = [described(w, held), described(w, kept)];
      const lead = await sharedLead(w);
      value(await wipe(w, { look }));
      stands = true;
      refusedWith(await wipe(w, { look: other }, CONFIDENTIAL), "hold_in_place");
      value(await wipe(w, { purged: held.document }));
      assert.deepEqual(wordsExpungedUnderHold(w.looks, null, 10), { expunged: [], next: null }, "nothing went");
      value(await wipe(w, { lead }));
      stands = null;
      value(await wipe(w, { look: other }, { ground: "court_order", order: "RG26-1" }, "bo"));
      const at = instant(OPENED);
      const { expunged, next } = wordsExpungedUnderHold(w.looks, null, 10);
      assert.deepEqual(
        expunged.map(({ position: _, ...told }) => told),
        [
          { ground: "unlawful_to_hold", by: "ann", at, hold: "in_place" },
          { ground: "court_order", by: "bo", at, hold: "unknown" },
        ],
      );
      const [one] = wordsExpungedUnderHold(w.looks, null, 1).expunged;
      assert.equal(wordsExpungedUnderHold(w.looks, one?.position ?? null, 10).expunged.length, 1);
      assert.deepEqual(wordsExpungedUnderHold(w.looks, next, 10), { expunged: [], next });
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "words expunged by naming something purged, whose answer says nothing, are told of once where a hold stands": async (
    s,
  ) => {
    let stands = false;
    const w = await sweeping(s, async () => stands);
    const held = capture(w, "minutes");
    const look = described(w, held);
    await purgeDocument(w, held);
    stands = true;
    value(await wipe(w, { purged: held.document }, CONFIDENTIAL));
    assert.deepEqual(wordsExpungedUnderHold(w.looks, null, 10).expunged, [], "the hold kept them");
    for (const _again of [1, 2]) value(await wipe(w, { purged: held.document }));
    assert.equal(wordsOf(w, look), null);
    assert.deepEqual(
      wordsExpungedUnderHold(w.looks, null, 10).expunged.map(({ position: _, ...told }) => told),
      [{ ground: "unlawful_to_hold", by: "ann", at: instant(OPENED), hold: "in_place" }],
    );
  },

  // canon:arfq6z — What each level's looks record
  "a run's search of the open web keeps no words to expunge": async (s) => {
    const w = await world(s);
    show(w, "run RUN-1", "ann");
    refusedWith(await wipe(w, { look: logged(w, searched(w), "run1") }), "nothing_to_expunge");
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "a ground that names no order or demand, or a demand of a kind no profile lists, is refused alike whatever the item, and any other ground is malformed":
    async (s) => {
      const w = await sweeping(s);
      const held = capture(w, "minutes");
      const look = described(w, held);
      const lead = await sharedLead(w);
      const order: ExpungeGround = { ground: "court_order", order: " " };
      const demand: ExpungeGround = { ground: "lawful_demand", demandKind: "erasure", demand: "" };
      for (const item of [{ look }, { lead }, { purged: held.document }, { purged: "DOC-2026-9999" }])
        for (const ground of [order, demand]) refusedWith(await wipe(w, item, ground), "ground_incomplete");
      const unlisted: ExpungeGround = { ground: "lawful_demand", demandKind: "takedown", demand: "letter 4" };
      for (const item of [{ look }, { lead }, { purged: held.document }, { purged: "DOC-2026-9999" }])
        refusedWith(await wipe(w, item, unlisted), "demand_kind_unlisted");
      refusedWith(await wipe(w, { purged: held.document }, UNLAWFUL, "run1"), "assistant_fenced");
      refusedWith(await wipe(w, { purged: held.document }, UNLAWFUL, "operator"), "class_refused");
      assert.equal(wordsOf(w, look), WORDS);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
  "what looks took from a document goes from every table with it, and from every comparison; the looks stay, and another's address too":
    async (s) => {
      const w = await sweeping(s);
      const [held, other] = [capture(w, "complaint"), capture(w, "agenda")];
      const { named, looks, read } = taken(w, held);
      const beside = taken(w, other);
      const own = logged(w, absent(w, { subject: at("https://clerk.example.gov/roe") }));
      const before = looks.map((look) => value(readLook(w.looks, w.ctx.ann, look)));
      value(await forget(w, held.document, UNLAWFUL, { form: "bundle", bundle: held.document }));
      const none = { ...named, reference: null };
      assert.deepEqual(read("ann"), [
        [none, null],
        [GONE, GONE],
        [GONE, null],
      ]);
      assert.deepEqual(
        looks.map((look) => value(readLook(w.looks, w.ctx.ann, look))),
        before.map((look, n) => ({
          ...look,
          subject: n === 0 ? none : GONE,
          result: look.result === null ? null : GONE,
        })),
      );
      assert.deepEqual(expungings(w), [
        ["look_words", { source: held.document }, false],
        ["look_found", { source: held.document }, false],
      ]);
      const asked = (subject: typeof named | ReturnType<typeof at>, level: "meaning" | "documents") =>
        subjectsLooked(w.looks, w.ctx.ann, level, [{ subject, entered: null, trace: "none" }])[0];
      assert.equal(asked(named, "meaning")?.looked, false);
      const [, , derived] = beside.looks;
      const still = asked(at(LINKED), "documents");
      assert.equal(still?.looked === true && still.latest.id, derived, "the same address, as another document gave it");
      assert.deepEqual(value(readLook(w.looks, w.ctx.ann, own)).subject, at("https://clerk.example.gov/roe"));
      value(await forget(w, other.document));
      assert.ok(!/jane|complainant/i.test(rowsHeld(s)), "no table holds any of it");
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a look handed over after its document was expunged is recorded without what it took, and one handed over again is answered as before":
    async (s) => {
      const w = await sweeping(s);
      const held = capture(w, "complaint");
      const look = absent(w, { authority: { kind: "link", document: held.document }, subject: at(LINKED) });
      const hand = (message: string) => carryLook(w.looks, STEPS, message, byScheduler(w), look);
      const first = value(hand("m-1"));
      refusedWith(
        carryLook(w.looks, STEPS, "m-1", byScheduler(w), { ...look, subject: at(MOVED) }),
        "message_reused",
        "another address",
      );
      value(await forget(w, held.document));
      assert.deepEqual(value(hand("m-1")), first);
      const late = value(hand("m-2"));
      if (late.logged !== "row") assert.fail("it is compared with none, so it is no revisit");
      assert.deepEqual(value(readLook(w.looks, w.ctx.ann, late.look)).subject, GONE);
      assert.ok(!rowsHeld(s).includes("jane"));
    },

  // canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a message counted on a look that found another address is told from one reused, until its document is expunged or that address cut":
    async (s) => {
      const w = await sweeping(s);
      const held = capture(w, "complaint");
      const found = (address: string, change: "first" | "unchanged" = "unchanged") =>
        present(w, held, {
          authority: { kind: "link", document: held.document },
          subject: at(LINKED),
          result: at(address),
          change,
        });
      const hand = (message: string, address: string) =>
        carryLook(w.looks, STEPS, message, byScheduler(w), found(address));
      const [first, second] = [`${MOVED}?copy=1`, `${MOVED}?copy=2`];
      logged(w, found(MOVED, "first"));
      const answers = [value(hand("m-1", first)), value(hand("m-2", second))];
      assert.deepEqual(
        answers.map((one) => one.logged),
        ["counted", "counted"],
      );
      for (const other of [second, MOVED]) refusedWith(hand("m-1", other), "message_reused", other);
      assert.deepEqual(value(hand("m-1", first)), answers[0]);
      value(
        await askHold(w.intakeStore, { form: "whole" }, (hold) =>
          inTx(w, (tx) => cutLookAddress(w.looks, tx, w.ctx.ann, { address: first, kept: MOVED, hold })),
        ),
      );
      assert.ok(!rowsHeld(s).includes("copy=1"));
      assert.deepEqual(value(hand("m-1", first)), answers[0]);
      value(await forget(w, held.document));
      assert.ok(!rowsHeld(s).includes("jane"));
      assert.deepEqual(value(hand("m-2", second)), answers[1]);
    },

  // canon:0c6kn6 — Purge
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a purge of the document takes what looks took from it, and leaves the looks to a call with no member behind it":
    async (s) => {
      const w = await sweeping(s);
      const held = capture(w, "complaint");
      const { named, looks, read } = taken(w, held);
      await purgeDocument(w, held);
      for (const look of looks) refusedWith(readLook(w.looks, w.ctx.ann, look), "look_unknown");
      assert.deepEqual(read("operator"), [
        [{ ...named, reference: null }, null],
        [GONE, GONE],
        [GONE, null],
      ]);
      logged(w, absent(w, { level: "meaning", subject: named }));
      assert.ok(!/jane|complainant/i.test(rowsHeld(s)));
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "while the document is out of use nobody is told what looks took from it, and it comes back with the document":
    async (s) => {
      const w = await sweeping(s);
      const held = capture(w, "complaint");
      const { named, looks, read } = taken(w, held);
      const shown = read("ann");
      assert.deepEqual(shown[1], [at(LINKED), at(MOVED)]);
      const hidden = [
        [{ ...named, reference: null, withheld: true }, null],
        [WITHHELD, WITHHELD],
        [WITHHELD, null],
      ];
      w.held.set(held.document, { use: "held", code: code("awaiting_scan") });
      for (const who of ["ann", "scheduler", "operator"] as const) assert.deepEqual(read(who), hidden, who);
      const [found] = subjectsLooked(w.looks, w.ctx.ann, "meaning", [{ subject: named, entered: null, trace: "none" }]);
      assert.equal(found?.looked === true && found.latest.id, looks[0]);
      w.held.delete(held.document);
      assert.deepEqual(read("ann"), shown);
      remove(w, held);
      assert.deepEqual(read("ann"), hidden, "removed from the live record");
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address taken from a document goes with it, cut back before or not; one asked for an import or a follow stays when that act goes":
    async (s) => {
      const w = await sweeping(s);
      const { document } = capture(w, "complaint");
      const [asked, short] = ["https://data.example.gov/rows?licence=4417", "https://data.example.gov/rows"];
      const other = at("https://data.example.gov/rows?licence=52");
      const under = (authority: LookGiven["authority"]) => [
        logged(w, absent(w, { authority, subject: at(asked), state: "present", result: at(asked) })),
        logged(w, absent(w, { authority, subject: other })),
      ];
      const read = (looks: readonly LookId[]) =>
        looks.map((look) => {
          const { subject, result } = value(readLook(w.looks, w.ctx.ann, look));
          return [subject, result];
        });
      const linked = under({ kind: "link", document });
      const acts = (["register", "follow"] as const).map((kind) => {
        const act = kind === "register" ? "RIMP-1" : "FOLLOW-1";
        show(w, `${kind} ${act}`, "ann");
        return { act, looks: under({ kind, act: id(act) }) };
      });
      value(
        await askHold(w.intakeStore, { form: "whole" }, (hold) =>
          inTx(w, (tx) => cutLookAddress(w.looks, tx, w.ctx.ann, { address: asked, kept: short, hold })),
        ),
      );
      const cut = read(linked);
      const subject = cut[0]?.[0];
      assert.equal(subject?.kind === "cut_address" && subject.address, short);
      assert.deepEqual(cut, [
        [subject, subject],
        [other, null],
      ]);
      assert.ok(!rowsHeld(s).includes("4417"));
      value(await forget(w, document));
      assert.deepEqual(read(linked), [
        [GONE, GONE],
        [GONE, null],
      ]);
      for (const { act, looks } of acts) {
        value(await forget(w, act));
        assert.deepEqual(read(looks), cut, act);
      }
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold what was taken from a document stays on the confidential ground, and goes on another": async (s) => {
    const w = await sweeping(s, async () => true);
    const held = capture(w, "complaint");
    const { read } = taken(w, held);
    const shown = read("ann");
    refusedWith(await forget(w, held.document, CONFIDENTIAL), "hold_in_place");
    assert.deepEqual(read("ann"), shown);
    const untouched = capture(w, "agenda");
    refusedWith(await forget(w, untouched.document, CONFIDENTIAL), "hold_in_place", "nothing is held of it yet");
    const { named, read: readLater } = taken(w, untouched);
    assert.deepEqual(readLater("ann")[0], [named, null], "so it was not forgotten");
    value(await forget(w, held.document));
    assert.deepEqual(expungings(w)[0], ["look_words", { source: held.document }, true]);
    assert.deepEqual(
      wordsExpungedUnderHold(w.looks, null, 10).expunged,
      [],
      "whoever expunges the document tells of it",
    );
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "words recorded before they named their source are read and expunged as before, and a reference is withheld with its document":
    async (s) => {
      const clock = { now: () => OPENED };
      const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
      const store = value(openStore(s.storage, value(parseStoreName("oakland-team")), clock, randomness));
      const tables = LOOKS_PACKAGE.tables
        .filter(({ name }) => ["look", "look_words"].includes(name))
        .map((one) =>
          String(one.name) === "look"
            ? one
            : value(declareTable({ ...one, bundleColumn: null, migrations: one.migrations.slice(0, 1) })),
        );
      const earlier = value(bindPackage(store, { ...LOOKS_PACKAGE, tables }));
      const add = (name: string, row: Row) =>
        value(
          transact(
            earlier,
            { producedBy: { component: LOOKS_PACKAGE.name, version: "0.1.0" }, actor: actor("operator") },
            (tx) => appendRow(tx, tables.find((one) => String(one.name) === name) as TableDeclaration, row),
          ),
        );
      const [look, authority] = ["look-1", '{"act":"SWP-1","kind":"sweep"}'];
      const made = { at: instant(OPENED), ms: OPENED, made_by: "scheduler", class: "scheduler", level: "documents" };
      const said = { authority, authority_key: authority, state: "looked_absent" };
      const none = { condition: null, bound: null, result: null, change: null, detail: null, first_order: null };
      const rest = { governed: 0, ends_run: 0, homes: "{}", recorded_at: instant(OPENED) };
      const document = "DOC-2026-0001";
      for (const [one, subject, words] of [
        [look, '{"kind":"described"}', WORDS],
        ["look-2", `{"document":"${document}","kind":"reference"}`, NAME],
      ] as const) {
        add("look", { id: one, subject, subject_key: one, ...made, ...said, ...none, ...rest });
        add("look_words", { look: one, subject, words });
      }
      const w = await sweeping(s);
      assert.equal(capture(w, "complaint").document, document);
      const named = { kind: "reference", reference: NAME, document };
      const read = () => value(readLook(w.looks, w.ctx.ann, "look-2" as LookId)).subject;
      assert.deepEqual(read(), named);
      w.held.set(document, { use: "held", code: code("awaiting_scan") });
      assert.deepEqual(read(), { ...named, reference: null, withheld: true });
      w.held.delete(document);
      value(await wipe(w, { look: "look-2" }));
      assert.deepEqual(read(), { ...named, reference: null });
      assert.equal(wordsOf(w, look as LookId), WORDS);
      value(await wipe(w, { look }));
      assert.equal(wordsOf(w, look as LookId), null);
    },
});
