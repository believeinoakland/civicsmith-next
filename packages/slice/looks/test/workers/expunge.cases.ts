// Expunging the words kept beside the log: by a member who can read them, or by the thing purged that the look they are
// kept with names; the row that says who looked and what was found always stays.
import assert from "node:assert/strict";
import type { ExpungeGround, HoldCheck } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  expungeWords,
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
  ask,
  type CallerName,
  type Captured,
  capture,
  digest,
  expungings,
  id,
  instant,
  logged,
  OPENED,
  OTHER,
  present,
  purgeDocument,
  refusedWith,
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
});
