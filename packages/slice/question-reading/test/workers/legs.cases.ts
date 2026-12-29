import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import { recordObservation, withdrawObservation } from "@civicsmith/slice-content";
import { drawCaseId, editionsOf } from "@civicsmith/slice-publication";
import type { HeldLeg } from "@civicsmith/slice-question-keeping";
import { createEntity, testify } from "@civicsmith/substrate-entities";
import { declareNorm, holdPortion } from "@civicsmith/substrate-norms";
import { declareObligation, occurrencesOf, withdrawObligation } from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { paperOf, publishCase, soundCase } from "@civicsmith/world-published/publishers";
import { hunchesToClear, lettersJudged, strengthOf, wordsCited } from "../../contract.ts";
import { State } from "../../src/state.ts";
import { actor, bytesOf, DUES, TIPS, value } from "./callers.ts";
import { para, using } from "./support.ts";
import { world } from "./world.ts";

const LEASE = "The Board met on Monday.\n\nAcme Dredging signed the lease.\n\nNothing else was done.\n";
const begin = async (state: DurableObjectState, env: Parameters<typeof world>[1]) => {
  const w = await world(state, env);
  return { w, ...using(w) };
};
type Begun = Awaited<ReturnType<typeof begin>>;
/** A body named in the second paragraph of the lease, on a member's word. */
async function acme({ done }: Begun, document: string): Promise<Id<"ENT">> {
  const { entity } = await done("ann", createEntity, { kind: "institution", label: "Acme Dredging", aliases: [] });
  await done("ann", testify, {
    document,
    entity,
    basis: "I know the firm.",
    reference: {
      passage: { document: document as Id<string>, extent: para(1) as never },
      text: "Acme Dredging",
      key: null,
      name: "Acme Dredging",
    },
  });
  return entity;
}
const codes = (leg: { readonly conditions: readonly { readonly what: string }[] }) =>
  leg.conditions.map((one) => one.what);

export const Cases = casesObject({
  // canon:1y83f5 — A portion's connection grade is answered from the mention inside it
  // canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
  "a passage earns its connection from the mention inside it, and is told why where it earns none": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const document = await t.read(LEASE);
    const entity = await acme(t, document);
    const { id } = await t.asked("Who signed the lease?", [{ entity }]);
    const inside = await t.shown(id, await t.cited(id, t.cites({ document, place: para(1) })));
    assert.deepEqual(inside.connection, { state: "earned", letter: "D", bounds: [{ kind: "edge", letter: "D" }] });
    assert.deepEqual(inside.through, [{ subject: { entity }, by: "mention", letter: "D", why: "established" }]);
    assert.ok(inside.capture.bounds.some((one) => one.kind === "document_capture" && one.letter !== null));
    const outside = await t.shown(id, await t.cited(id, t.cites({ document, place: para(0) })));
    assert.equal(outside.connection.state, "none");
    assert.equal(outside.through[0]?.why, "outside_the_passage");
    const other = await t.read("A letter that names nobody.\n");
    const none = await t.shown(id, await t.cited(id, t.cites({ document: other, place: null })));
    assert.equal(none.through[0]?.why, "none_held");
  },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "the words of others that legs give are those of a passage or a rule's portion, as the call may read them": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const { id } = await t.asked("Was the lease voted on?");
    const rule = "A lease is put to a vote.";
    const document = await t.read(`${rule}\n\nThe Board violated the rule, says the court.\n`);
    const norm = await t.done("ann", declareNorm, {
      ...{ citation: "Port Code 12", kind: "ordinance", issuer: { name: "City of Oakland" }, basis: null },
      held: { state: "text", text: [{ document, extent: para(0) as never }] },
      copy: { declared: "official", saysOfItself: [], currentThrough: null },
      period: { start: { stated: false }, end: { stated: false } },
      ...{ supersedes: null, reason: "It binds the port.", inquiry: null, restrictedTo: null, detail: null },
    });
    const passage = { document, extent: para(0) as never };
    await t.done("ann", holdPortion, { norm: norm.id, path: "12" as never, passage, requires: [] });
    const secret = await t.read("They broke the law, I was told.\n");
    await t.limit(secret, [TIPS]);
    const { observation } = await t.done("ann", recordObservation, {
      ...{ words: "They violated the rule.", observedAt: "2026-12-01", where: null, basis: "I was there." },
      ...{ relays: null, draft: null, project: null },
    } as never);
    const targets = [
      await t.cited(id, t.cites({ document, place: para(1) })),
      await t.cited(id, t.cites({ document, place: null })),
      await t.cited(id, t.cites({ document: secret, place: para(0) }), {}, true),
      await t.cited(id, t.cites({ document: observation, place: null })),
      await t.cited(id, t.cites({ kind: "standard", norm: norm.id, portion: "12" as never })),
      await t.cited(id, t.cites({ kind: "standard", norm: norm.id, portion: null })),
    ].map(({ target }) => target);
    const ruled = "The Board violated the rule, says the court.";
    assert.deepEqual(wordsCited(t.w.reading, await t.w.as("ann"), targets), [
      ruled,
      "They broke the law, I was told.",
      rule,
    ]);
    assert.deepEqual(wordsCited(t.w.reading, await t.w.as("dee"), targets), [ruled, rule]);
  },

  // canon:sxt8qr — What a leg may rest on, and nothing else
  // canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
  // canon:wtjztg — The evidence stays shared, with named exceptions
  "a leg is refused by what is wrong with what it names, and one on something limited until the member says so": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const first = await t.asked("What was agreed?");
    const second = await t.asked("Who agreed to it?");
    const why = async (target: JsonValue, limited = false, who: "ann" | "dee" = "ann") => {
      const refused = await t.judged(first, { as: "cited", rests: { target }, role: "supports" }, limited, who);
      return refused.ok ? null : { code: refused.code, facts: refused.facts, items: refused.items };
    };
    const lead = { kind: "derived_connection", id: "x", relationship: "in_tension_with", from: "a", to: "b" };
    assert.deepEqual((await why({ ...lead, method: "m", asOf: "2026-01-01" }))?.facts, [
      { name: "kind", code: "lead", owner: "@civicsmith/slice-basis" },
    ]);
    assert.equal((await why({ kind: "hypothesis", id: "HYP-1" }))?.code, "leg_never");
    assert.equal((await why({ kind: "inquiry", inquiry: "INQ-2026-aaaaaaaaaaaaaaaa" }))?.code, "target_unknown");
    const imported = {
      kind: "imported_finding",
      imported: await t.read("Their case.\n"),
      edition: 1,
      finding: "INQ-9",
    };
    assert.equal((await why(imported))?.code, "acceptance_absent");

    await t.cited(second.id, t.cites({ kind: "inquiry", inquiry: first.id }));
    const circle = await why({ kind: "inquiry", inquiry: second.id });
    assert.equal(circle?.code, "circle_found");
    assert.deepEqual(circle?.items, [first.id, second.id, first.id]);
    assert.deepEqual((await why({ kind: "inquiry", inquiry: first.id }))?.items, [first.id, first.id]);

    const third = await t.asked("Was it paid?");
    await t.write(third.id, { state: "dismissed" }, { did: "set_aside", said: { reason: "Nobody needs it." } });
    assert.equal((await why({ kind: "inquiry", inquiry: third.id }))?.code, "target_retired");

    const document = await t.read(LEASE);
    await t.limit(document, [TIPS]);
    const rests = t.cites({ document, place: null });
    const refused = await t.judged(first, rests);
    assert.ok(!refused.ok && refused.code === "target_limited");
    assert.deepEqual(refused.items, [document]);
    assert.ok((await t.judged(first, rests, true)).ok);
    const unseen = await t.judged(first, rests, true, "dee");
    assert.ok(!unseen.ok);
    assert.deepEqual([unseen.code, unseen.items, unseen.facts], ["target_unknown", undefined, undefined]);
  },

  // canon:1zq178 — A retired object is not citable by any path
  "a leg carried on is judged again: by its code alone for a member who may not see it": async (state, env) => {
    const t = await begin(state, env);
    const question = await t.asked("What was agreed?");
    const document = await t.read(LEASE);
    await t.limit(document, [DUES]);
    const leg = await t.cited(question.id, t.cites({ document, place: para(1) }), {}, true);
    assert.ok((await t.judged(question, { as: "carried", leg }, true)).ok);
    const told = await t.judged(question, { as: "carried", leg });
    assert.ok(!told.ok && told.code === "target_limited");
    assert.deepEqual([told.items, told.facts], [[document], [{ name: "leg", value: leg.leg }]]);
    const untold = await t.judged(question, { as: "carried", leg }, false, "bo");
    assert.ok(!untold.ok && untold.code === "target_limited");
    assert.deepEqual([untold.items, untold.facts], [undefined, undefined]);
    // One that stands cites nothing new, and is never refused.
    assert.ok((await t.judged(question, { as: "standing", leg })).ok);
  },

  // canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
  // canon:fh4g7b — A leg is refused for claiming a letter it has not earned, never for being unmeasured
  "a letter stated is no stronger than what is earned there, but for a D on connection that says how": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const question = await t.asked("Who signed the lease?");
    const beneath = await t.asked("Who may sign?");
    const document = await t.read(LEASE);
    const passage = value(await t.judged(question, t.cites({ document, place: para(1) })));
    const finding = value(await t.judged(question, t.cites({ kind: "inquiry", inquiry: beneath.id })));
    const why = (
      judged: typeof passage,
      axis: "capture" | "connection",
      letter: "A" | "C" | "D",
      note: string | null,
    ) => {
      const stated = { capture: null, connection: null, [axis]: letter };
      const said = lettersJudged(judged, stated, false, note);
      return said.ok ? "stands" : said.code;
    };
    assert.equal(why(passage, "connection", "D", "He told me so himself."), "stands");
    assert.equal(why(passage, "connection", "D", " "), "bearing_unsaid");
    assert.equal(why(passage, "connection", "C", "He told me so himself."), "letter_unearned");
    assert.equal(why(passage, "capture", "D", null), "letter_not_on_axis");
    assert.equal(why(passage, "capture", "A", null), "letter_unearned");
    assert.equal(why(finding, "capture", "C", null), "letter_without_referent");
    assert.equal(why(finding, "connection", "D", "It turns on it."), "stands");
    const stated = { capture: null, connection: "D" } as const;
    const hunch = lettersJudged(passage, stated, true, "A hunch.");
    assert.ok(!hunch.ok && hunch.code === "hunch_graded");
    assert.deepEqual(hunch.facts, [{ name: "axis", code: "connection", owner: "@civicsmith/slice-basis" }]);
    // canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
    // A letter that was earned as it was stated counts for nothing once nothing is earned there.
    const { id } = question;
    const leg = await t.cited(id, t.cites({ document, place: para(1) }), { stated: { connection: "B" } });
    assert.equal((await t.shown(id, leg)).connection.state, "none");
    const { axes } = await t.done("ann", strengthOf, { question: id, version: null, asPublished: false });
    assert.deepEqual(
      axes.connection.legs.map((one) => one.state),
      ["inert"],
    );
  },

  // canon:zj8j2j — The obligation is derived on read from facts about the target
  // canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
  "what became of a question since is told of a leg on it, and what stood so already is not": async (state, env) => {
    const t = await begin(state, env);
    const beneath = await t.asked("Was it signed?");
    const above = await t.asked("Is the lease good?");
    const leg = await t.cited(above.id, t.cites({ kind: "inquiry", inquiry: beneath.id }));
    assert.deepEqual(codes(await t.shown(above.id, leg)), []);
    await t.write(beneath.id, { state: "deferred" }, { did: "set_aside", said: { reason: "Later." } });
    const aside = await t.shown(above.id, leg);
    assert.deepEqual(codes(aside), ["set_aside"]);
    assert.equal(aside.conditions[0]?.since, (await t.held(beneath.id)).aside?.at);
    assert.deepEqual(aside.conditions, (await t.shown(above.id, leg)).conditions);
    const after = await t.asked("Who else signed?");
    const later = await t.cited(after.id, t.cites({ kind: "inquiry", inquiry: beneath.id }));
    assert.deepEqual(codes(await t.shown(after.id, later)), []);
    // Set aside again, it is another move, and told of the later leg too.
    await t.write(beneath.id, { state: "open" }, { did: "reopened", said: { reason: "Now." } });
    assert.deepEqual(codes(await t.shown(above.id, leg)), []);
    await t.write(beneath.id, { state: "deferred" }, { did: "set_aside", said: { reason: "Later." } });
    const again = await t.shown(after.id, later);
    assert.deepEqual(codes(again), ["set_aside"]);
    assert.notEqual(again.conditions[0]?.move, aside.conditions[0]?.move);
    const { id } = await t.asked("Who signed last?");
    assert.deepEqual(codes(await t.shown(id, await t.carried(id, later))), []);

    // Divided, which an account rejected doesn't hold back, it has no conclusion, and nobody reopened it.
    const whole = await t.asked("Was it signed and paid?");
    for (const text of ["It was signed.\n", "It was paid.\n"])
      await t.cited(whole.id, t.cites({ document: await t.read(text), place: null }));
    await t.conclude(whole.id, "First", "It was.");
    const last = await t.asked("Is it settled?");
    await t.cited(last.id, t.cites({ kind: "inquiry", inquiry: whole.id }));
    const account = await t.account(last.id, "Rejected", "It is.");
    const moved = { by: "ann" as never, at: account.at, reason: "It isn't." };
    await t.write(last.id, { versions: [{ ...account, state: "rejected", moved }] }, { did: "version_moved" });
    await t.write(last.id, { live: { legs: [], grounds: [] } }, { did: "leg_withdrawn" });
    await t.divided(whole.id, ["Was it signed?", "Was it paid?"]);
    const asked = { question: last.id, version: "Rejected", asPublished: false };
    const [divided] = (await t.done("ann", strengthOf, asked)).conditions;
    assert.ok(divided !== undefined);
    assert.deepEqual(codes(divided), ["set_aside"]);
    assert.notEqual(divided.conditions[0]?.since, null);
  },

  // canon:zj8j2j — The obligation is derived on read from facts about the target
  "a document out of use leaves only a D stated to count, and an account taken back leaves nothing": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const document = await t.read(LEASE);
    const { id } = await t.asked("Who signed the lease?");
    const leg = await t.cited(id, t.cites({ document, place: para(1) }));
    t.w.verdicts.set(sha256(bytesOf(LEASE)), ["Eicar-Signature"]);
    await t.pass(8 * DAY);
    await t.settle();
    const out = await t.shown(id, leg);
    assert.deepEqual(codes(out), ["out_of_use"]);
    assert.notEqual(out.conditions[0]?.since, null);
    assert.equal(out.capture.state, "undetermined");
    const refused = await t.judged(await t.held(id), t.cites({ document, place: para(1) }));
    assert.ok(!refused.ok && refused.code === "document_not_in_use");
    // One cited before is carried on all the same.
    assert.ok((await t.judged(await t.held(id), { as: "carried", leg })).ok);

    const observed = await t.done("ann", recordObservation, {
      words: "I saw them sign it.",
      observedAt: "2026-12-01",
      where: null,
      basis: "I was there.",
      relays: null,
      draft: null,
      project: null,
    } as never);
    const account = (observed as { readonly observation: Id<string> }).observation;
    const seen = await t.cited(id, t.cites({ document: account, place: null }));
    assert.equal((await t.shown(id, seen)).testimony, true);
    await t.done("ann", withdrawObservation, { observation: account, reason: "It was another lease." });
    const taken = await t.shown(id, seen);
    assert.deepEqual(codes(taken), ["account_withdrawn"]);
    assert.equal(taken.testimony, false);
    const anew = await t.judged(await t.held(id), { as: "carried", leg: seen });
    assert.ok(!anew.ok && anew.code === "observation_withdrawn");
  },

  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  "a leg on a published finding takes the strength its edition froze, and is told of each later edition": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const { publication, publicDocket, clock } = t.w;
    const w = { publication, docket: publicDocket, clock, team: "oakland-team" as never };
    const by = { ctx: await t.w.as("bo"), member: actor("bo"), key: t.w.keyOf("bo") };
    const document = await t.read(LEASE);
    const finding = await t.asked("Was the lease voted on?");
    const { id } = await t.asked("Is the lease good?");
    const of = value(drawCaseId(publication));
    const next = async () => {
      const about = { project: TIPS, question: finding.id, papers: [paperOf(document)] } as const;
      clock.advance(DAY);
      await publishCase(w, by, soundCase(w, of, about));
    };
    await next();
    const target = { kind: "published_case", case: of, edition: 1, finding: finding.id } as const;
    const leg = await t.cited(id, t.cites(target));
    const first = await t.shown(id, leg);
    assert.equal(first.inherits?.strength.capture.state, "graded");
    assert.deepEqual(codes(first), []);
    await next();
    const second = await t.shown(id, leg);
    assert.deepEqual([codes(second), second.inherits], [["superseded"], first.inherits]);
    // A leg written now knows of the second, and is told of the third alone.
    const other = await t.asked("Who may sign?");
    const later = await t.cited(other.id, t.cites(target));
    assert.deepEqual(codes(await t.shown(other.id, later)), []);
    await next();
    const third = await t.shown(other.id, later);
    assert.deepEqual(codes(third), ["superseded"]);
    assert.notEqual(third.conditions[0]?.move, second.conditions[0]?.move);
    assert.equal(third.conditions[0]?.since, editionsOf(publication, of)[2]?.publishedAt);
  },

  // canon:zj8j2j — The obligation is derived on read from facts about the target
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "a law and what it obliges earn by their held text, and are told as they are superseded, revised and withdrawn":
    async (state, env) => {
      const t = await begin(state, env);
      const { id } = await t.asked("Was the lease posted in time?");
      const papers: Id<string>[] = [];
      const declare = async (
        text: string,
        supersedes: string | null,
        restrictedTo: readonly string[] | null = null,
      ) => {
        const document = await t.read(text);
        papers.push(document);
        return await t.done("ann", declareNorm, {
          citation: "Oakland Municipal Code 1.01",
          kind: "ordinance",
          issuer: { name: "City of Oakland" },
          held: { state: "text", text: [{ document, extent: para(0) }] },
          copy: { declared: "official", saysOfItself: [], currentThrough: null },
          period: { start: { stated: false }, end: { stated: false } },
          basis: null,
          supersedes,
          reason: "It binds the port.",
          inquiry: null,
          restrictedTo,
          detail: null,
        });
      };
      const law = await declare("Every lease is posted within ten days.\n", null);
      const leg = await t.cited(id, t.cites({ kind: "standard", norm: law.id, portion: null }));
      // How the text was read bounds it as it bounds a passage of it, until a member attests that text.
      // canon:nvqmnn — Each step of derivation can only weaken a grade
      const passage = await t.cited(id, t.cites({ document: papers[0] as Id<string>, place: para(0) }));
      const capture = async (one: HeldLeg) => (await t.shown(id, one)).capture;
      assert.deepEqual([(await capture(passage)).state, (await capture(leg)).state], ["undetermined", "undetermined"]);
      await t.attested(passage);
      const read = await t.shown(id, leg);
      assert.equal(read.capture.letter, (await capture(passage)).letter);
      assert.deepEqual([read.capture.state, read.capture.bounds.map((one) => one.kind)], ["earned", ["held_text"]]);
      assert.deepEqual([read.connection.state, codes(read)], ["none", []]);

      const { entity: port } = await t.done("ann", createEntity, {
        kind: "office",
        label: "The Port Clerk",
        aliases: [],
      });
      const { obligation } = await t.done("ann", declareObligation, {
        clause: "within ten days",
        fields: {
          modality: "duty",
          obligor: port,
          obligee: null,
          actingFor: null,
          performance: { act: "Post the lease", moneyFacts: [], reaches: [] },
          source: { kind: "norm", norm: law.id, path: null },
          commitsTo: null,
          trigger: { kind: "date", date: { value: "2026-11-01", precision: "day", zone: "America/Los_Angeles" } },
          due: { basis: "window", date: null },
          exceptions: [],
          enforcer: null,
          observers: [],
          matter: null,
          reported: [],
          delegation: null,
          reviews: null,
          focus: null,
        },
      });
      const asOf = `${new Date(t.w.clock.now()).toISOString().slice(0, 19)}Z`;
      const all = await t.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
      const occurrence = (all as { readonly occurrences: readonly { readonly key: string }[] }).occurrences[0]?.key;
      assert.ok(occurrence !== undefined);
      const owed = await t.cited(id, t.cites({ kind: "occurrence", obligation, occurrence }));
      assert.deepEqual(
        (await t.shown(id, owed)).capture.bounds.map((one) => one.kind),
        ["held_text"],
      );

      const later = await declare("Every lease is posted within five days.\n", law.id);
      const superseded = await t.shown(id, leg);
      assert.deepEqual([codes(superseded), superseded.conditions[0]?.since], [["norm_superseded"], later.at]);

      t.w.clock.advance(1000);
      await t.done("ann", withdrawObligation, { obligation, reason: "It was read wrongly." });
      assert.deepEqual(codes(await t.shown(id, owed)), ["obligation_withdrawn"]);
      const anew = await t.judged(await t.held(id), { as: "carried", leg: owed });
      assert.ok(!anew.ok && anew.code === "target_retired");
    },

  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  "another team's finding counts while its acceptance is in force, and is told once it has ended": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const graded = { state: "graded", letter: "B", sourceWithheld: false } as const;
    const strength = { capture: graded, connection: graded, testimony: { state: "unrated", letter: null } } as const;
    let inForce = true;
    State.of(t.w.reading).accepted = () => ({
      inForce,
      since: "2026-12-20T00:00:00.000Z" as never,
      strength,
      claim: "The lease was void.",
    });
    const { id } = await t.asked("Is the lease good?");
    const target: LegTarget = {
      kind: "imported_finding",
      imported: await t.read("Their case.\n"),
      edition: 2,
      finding: "INQ-9",
    };
    const leg = await t.cited(id, t.cites(target));
    assert.deepEqual((await t.shown(id, leg)).inherits, { version: null, strength });
    inForce = false;
    const ended = await t.shown(id, leg);
    assert.deepEqual([codes(ended), ended.inherits], [["acceptance_ended"], null]);
    State.of(t.w.reading).accepted = () => null;
    assert.deepEqual(codes(await t.shown(id, leg)), ["gone"]);
  },

  // canon:2t8z0b — A standing "Hunches to clear" list sits where the work lives
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "the hunches a question leans on are listed down to those beneath it, and the list says when it isn't whole": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const document = await t.read(LEASE);
    const beneath = await t.asked("Was it signed?");
    const above = await t.asked("Is the lease good?");
    const hunch = { hunch: true, note: "It must be." };
    const own = await t.cited(beneath.id, t.cites({ document, place: para(1) }), hunch);
    await t.cited(above.id, t.cites({ kind: "inquiry", inquiry: beneath.id }));
    const listed = await t.done("bo", hunchesToClear, { question: above.id, version: null });
    assert.deepEqual(listed, {
      hunches: [{ question: beneath.id, version: null, leg: own.leg, by: own.by, at: own.at, note: "It must be." }],
      whole: true,
    });
    const apart = await t.read("Given in confidence.\n");
    await t.limit(apart, [DUES]);
    const kept = await t.cited(beneath.id, t.cites({ document: apart, place: null }), hunch, true);
    const less = await t.done("bo", hunchesToClear, { question: above.id, version: null });
    assert.deepEqual([less.hunches, less.whole], [listed.hunches, false]);
    const all = await t.done("ann", hunchesToClear, { question: above.id, version: null });
    assert.deepEqual([all.hunches.map((one) => one.leg), all.whole], [[own.leg, kept.leg], true]);
    const absent = await t.ask("bo", hunchesToClear, { question: above.id, version: "no such account" });
    assert.ok(!absent.ok && absent.code === "version_unknown");
  },
});
