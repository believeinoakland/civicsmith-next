import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { type DetermineAuthorityArgs, determineAuthority } from "@civicsmith/kernel-provenance";
import { DEPTH_BOUND, type LegTarget } from "@civicsmith/slice-basis";
import { recordObservation } from "@civicsmith/slice-content";
import { receiveDrawings } from "@civicsmith/slice-inquiry";
import type { HeldLeg, HeldVersion } from "@civicsmith/slice-question-keeping";
import { createCalculation, type InputRef } from "@civicsmith/substrate-analysis";
import { declareTable, freezeSet, freezeUses } from "@civicsmith/substrate-datasets";
import { createEntity } from "@civicsmith/substrate-entities";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation, linkUse } from "@civicsmith/substrate-obligations";
import { recordLine } from "@civicsmith/substrate-organisations";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  basisRead,
  chainOf,
  conclusionRead,
  drawingsOf,
  registerSuggestedVersions,
  type StrengthShown,
  strengthOf,
  whatIf,
} from "../../contract.ts";
import { at, bytesOf, type CallerName, DUES, MINE, TIPS, value } from "./callers.ts";
import { para, using } from "./support.ts";
import { world } from "./world.ts";

const DAY = { value: "2026-11-01", precision: "day", zone: "America/Los_Angeles" } as const;
const LEASE = "The Board met on Monday.\n\nAcme Dredging signed the lease.\n\nNothing else was done.\n";
const begin = async (state: DurableObjectState, env: Parameters<typeof world>[1]) => {
  const w = await world(state, env);
  const t = using(w);
  t.accepting();
  const strength = (who: CallerName, question: string, version: string | null = null): Promise<StrengthShown> =>
    t.done(who, strengthOf, { question, version, asPublished: false });
  return { w, ...t, strength };
};

export const Cases = casesObject({
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  // canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
  "everybody is given the same letter, and the parts beside it come of the legs they may see": async (state, env) => {
    const t = await begin(state, env);
    const { id } = await t.asked("Is the lease good?");
    const open = await t.worth(id, "B");
    const kept = await t.worth(id, "C", {}, DUES);
    const against = await t.worth(id, "A", { role: "cuts_against" });
    const hunch = await t.worth(id, "D", { hunch: true, note: "It must be." }, DUES);
    const all = await t.strength("ann", id);
    const some = await t.strength("bo", id);
    const { capture } = all.axes;
    assert.deepEqual([capture.state, capture.letter, capture.setBy], ["graded", "C", kept.leg]);
    assert.deepEqual([capture.needed?.letter, capture.needed?.setBy], ["C", kept.leg]);
    assert.deepEqual([all.hunches, all.withheld, all.ungraded], [1, false, [hunch.leg]]);
    const told = some.axes.capture;
    assert.deepEqual([told.state, told.letter, told.setBy], ["graded", "C", null]);
    assert.deepEqual([told.needed?.letter, told.needed?.setBy], ["B", open.leg]);
    assert.deepEqual([some.hunches, some.withheld, some.ungraded], [0, true, []]);
    // canon:vpfkms — A leg that cuts against is in no part of the strength, and its grade is kept beside the answer
    const beside = told.legs.map((one) => [one.leg, one.role, one.state === "counted" ? one.letter : one.why]);
    assert.deepEqual(beside, [
      [open.leg, "supports", "B"],
      [against.leg, "cuts_against", "A"],
    ]);
    assert.ok(!JSON.stringify(some).includes(kept.leg) && !JSON.stringify(some).includes(hunch.leg));
    assert.equal(all.axes.testimony.state, "unrated");
    // canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
    assert.deepEqual(all.support, { state: "counts", legs: [open.leg, kept.leg] });
    assert.deepEqual(some.support, { state: "counts", legs: [open.leg] });
  },

  // canon:1agfmv — Across legs all needed, strength is the weakest; across independent grounds, the strongest ground
  // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
  // canon:nkb9cw — A "what if" over a basis is exploration, never a record value
  "other sets of reasons are tried once somebody has said how the legs belong together, and nothing is kept": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const { id } = await t.asked("Is the lease good?");
    const strong = await t.worth(id, "A");
    const weak = await t.worth(id, "C");
    const against = await t.worth(id, "A", { role: "cuts_against" });
    const apart = [
      { label: "The deed", legs: [strong.leg] },
      { label: "The vote", legs: [weak.leg] },
    ];
    const ask = { question: id, version: null, without: [] as string[], grounds: null as typeof apart | null };
    const before = await t.strength("ann", id);
    assert.deepEqual(
      [before.structure, before.axes.capture.letter, before.origins.state],
      ["not_stated", "C", "not_asked"],
    );
    const early = await t.ask("ann", whatIf, { ...ask, grounds: apart });
    assert.ok(!early.ok && early.code === "structure_unstated");
    const without = await t.done("ann", whatIf, { ...ask, without: [weak.leg] });
    assert.deepEqual([without.axes.capture.letter, without.exploration], ["A", true]);

    await t.group(id, {});
    const tried = await t.done("ann", whatIf, { ...ask, grounds: apart });
    assert.deepEqual(
      [tried.axes.capture.letter, tried.axes.capture.setBy, tried.structure],
      ["A", strong.leg, "stated"],
    );
    assert.deepEqual(
      tried.axes.capture.grounds.map((one) => [one.label, one.reading.letter]),
      [
        ["The deed", "A"],
        ["The vote", "C"],
      ],
    );
    assert.equal(tried.axes.capture.needed, null);
    const why = async (grounds: typeof apart, left: string[] = []) => {
      const refused = await t.ask("ann", whatIf, { ...ask, grounds, without: left });
      assert.ok(!refused.ok);
      return [refused.code, (refused as { readonly facts?: unknown }).facts];
    };
    const [deed, vote] = apart as [(typeof apart)[0], (typeof apart)[0]];
    assert.deepEqual(await why(apart, ["no leg"]), ["leg_unknown", [{ name: "leg", value: "no leg" }]]);
    assert.deepEqual(await why([deed, { ...vote, legs: [strong.leg] }]), [
      "leg_twice_grouped",
      [{ name: "leg", value: strong.leg }],
    ]);
    assert.deepEqual(await why([{ label: "Against", legs: [against.leg] }]), [
      "cutting_leg_in_ground",
      [{ name: "leg", value: against.leg }],
    ]);
    for (const label of [" The deed", "The\ndeed"])
      assert.equal((await why([{ ...deed, label }]))[0], "ground_label_refused");
    assert.deepEqual(await why([deed, { ...vote, label: deed.label }]), [
      "ground_label_refused",
      [{ name: "ground", value: deed.label }],
    ]);
    assert.deepEqual(await why([{ ...deed, legs: [] }]), ["ground_empty", [{ name: "ground", value: deed.label }]]);
    const after = await t.strength("ann", id);
    assert.deepEqual([after.axes, after.exploration], [before.axes, false]);
  },

  // canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
  // canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
  "a leg on a question takes the strength its own conclusion stands on, and says which leg beneath sets it": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const beneath = await t.asked("Was it signed?");
    const above = await t.asked("Is the lease good?");
    const kept = await t.worth(beneath.id, "B", {}, DUES);
    const concluded = await t.conclude(beneath.id, "First", "It was signed.");
    const leg = await t.cited(above.id, t.cites({ kind: "inquiry", inquiry: beneath.id }));
    await t.write(beneath.id, { state: "open" }, { did: "reopened", said: { reason: "Look again." } });
    const later = await t.worth(beneath.id, "C");
    const read = await t.strength("ann", above.id);
    // Reopened, it is read by its live basis, and the leg says what became of it.
    assert.deepEqual(read.axes.capture.legs[0], {
      leg: leg.leg,
      role: "supports",
      ground: null,
      sourceWithheld: false,
      state: "counted",
      letter: "C",
      loweredBy: [],
      beneath: [{ question: beneath.id, leg: later.leg }],
    });
    assert.deepEqual(
      read.conditions.map((one) => [one.question, one.leg, one.conditions.map(({ what }) => what)]),
      [[above.id, leg.leg, ["reopened"]]],
    );
    // By the account it had stood on, the leg that sets it is one that bo may not see.
    const stands = new Map([[beneath.id as Id<string>, concluded.conclusion?.version as string]]);
    const asked = { question: above.id, version: null, stands, audience: "team", credits: [] } as const;
    const chain = value(await chainOf(t.w.reading, await t.w.as("bo"), asked));
    assert.deepEqual([chain.whole, chain.seen], [true, false]);
    const found = chain.findings.get(beneath.id);
    assert.deepEqual([found?.version, found?.claim, found?.seen], ["First", "It was signed.", true]);
    assert.deepEqual(
      found?.legs.map((one) => [one.leg, one.seen]),
      [[kept.leg, false]],
    );

    let top = above.id;
    for (let depth = 2; depth < DEPTH_BOUND; depth += 1) {
      const next = await t.asked(`Does it hold ${depth}?`);
      await t.cited(next.id, t.cites({ kind: "inquiry", inquiry: top }));
      top = next.id;
      if (depth < DEPTH_BOUND - 1) assert.equal((await t.strength("ann", top)).axes.capture.letter, "C");
    }
    const deep = await t.strength("ann", top);
    assert.equal(deep.axes.capture.letter, "C");
    const past = await t.asked("Does it hold at last?");
    await t.cited(past.id, t.cites({ kind: "inquiry", inquiry: top }));
    const [first] = (await t.strength("ann", past.id)).axes.capture.legs;
    assert.deepEqual(first?.state === "undetermined" && first.why, "depth_reached");
  },

  // canon:bce683 — A machine may only add a suggested version
  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  "an account only suggested is read by whoever may see it and names it, and by nobody else": async (state, env) => {
    const t = await begin(state, env);
    const { id } = await t.asked("Is the lease good?");
    await t.worth(id, "B");
    const { live } = await t.held(id);
    await t.write(id, { live: { legs: [], grounds: [] } }, { did: "leg_withdrawn" });
    const early = await t.ask("ann", strengthOf, { question: id, version: "PROP-1", asPublished: false });
    assert.ok(!early.ok && early.code === "version_unknown");
    const reader: Parameters<typeof registerSuggestedVersions>[1] = (ctx, question, proposal) =>
      question === id && proposal === "PROP-1" && ctx.caller === "ann"
        ? { ...live, proposal: "PROP-1" as never, claim: "It is good." }
        : null;
    value(registerSuggestedVersions(t.w.reading, reader));
    const twice = registerSuggestedVersions(t.w.reading, reader);
    assert.ok(!twice.ok && twice.code === "suggested_versions_registered");
    const read = await t.strength("ann", id, "PROP-1");
    assert.deepEqual([read.version, read.axes.capture.letter, read.structure], ["PROP-1", "B", "not_stated"]);
    const other = await t.ask("bo", strengthOf, { question: id, version: "PROP-1", asPublished: false });
    assert.ok(!other.ok && other.code === "version_unknown");
    assert.equal((await t.strength("ann", id)).axes.capture.state, "unrated");
  },

  // canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
  // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
  "sets of reasons that come from one thing are said to, by its kind, and never whose word they share": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const account = async (who: "ann" | "bo", words: string): Promise<LegTarget> => {
      const { observation, address } = await t.done(who, recordObservation, {
        words,
        observedAt: "2026-12-01",
        where: null,
        basis: "I was there.",
        relays: null,
        draft: null,
        project: null,
      } as never);
      return { kind: "content", document: observation, address };
    };
    const document = await t.read(LEASE);
    const { id } = await t.asked("Who signed the lease?");
    const first = await t.cited(id, t.cites({ document, place: para(0) }));
    const second = await t.cited(id, t.cites({ document, place: para(1) }));
    await t.group(id, { One: [first], Two: [second] });
    const origins = async (who: CallerName) => (await t.strength(who, id)).origins;
    assert.deepEqual(await origins("dee"), {
      state: "shared",
      shared: [{ first: "One", second: "Two", through: ["document", "capture", "address"] }],
    });

    const seen = await t.cited(id, t.cites(await account("ann", "I saw them sign it.")));
    const heard = await t.cited(id, t.cites(await account("ann", "I heard them sign it.")));
    await t.group(id, { One: [seen], Two: [heard] });
    assert.deepEqual(await origins("dee"), {
      state: "shared",
      shared: [{ first: "One", second: "Two", through: ["not_told"] }],
    });
    const other = await t.cited(id, t.cites(await account("bo", "I saw it signed.")));
    await t.group(id, { One: [seen], Two: [other] });
    assert.deepEqual(await origins("dee"), { state: "independent", shared: [] });
    // Who issued a document can't be told here, and that is never read as independence.
    await t.group(id, { One: [seen], Two: [first] });
    assert.deepEqual(await origins("dee"), { state: "undetermined", shared: [] });

    // Two questions beneath that rest on one document share it, whoever may see that.
    const above = await t.asked("Is the lease good?");
    const beneath = [await t.asked("Was it signed?"), await t.asked("Was it voted on?")] as const;
    const kept = await t.read("Given in confidence.\n\nTo two people.\n");
    await t.limit(kept, [DUES]);
    const legs: HeldLeg[] = [];
    for (const [place, one] of beneath.entries()) {
      await t.cited(one.id, t.cites({ document: kept, place: para(place) }), {}, true);
      legs.push(await t.cited(above.id, t.cites({ kind: "inquiry", inquiry: one.id })));
    }
    await t.group(above.id, { One: [legs[0] as HeldLeg], Two: [legs[1] as HeldLeg] });
    const shared = async (who: CallerName) => (await t.strength(who, above.id)).origins.shared[0]?.through;
    assert.deepEqual(await shared("cy"), ["document", "capture", "address"]);
    assert.deepEqual(await shared("bo"), ["not_told"]);
    // canon:m3nb22 — A count is a disclosure
    // A set of which nothing is seen is in no part of the answer.
    const apart = await t.asked("Was it lawful?");
    const one = await t.cited(apart.id, t.cites({ document, place: para(0) }));
    const two = await t.cited(apart.id, t.cites({ document: kept, place: para(0) }), {}, true);
    await t.group(apart.id, { One: [one], Two: [two] });
    const stands = async (who: CallerName) => (await t.strength(who, apart.id)).origins.state;
    assert.deepEqual([await stands("cy"), await stands("bo")], ["shared", "not_asked"]);
  },

  // canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
  "laws share who issued them, never for certain where a line leads from one body to another, and a sum its papers":
    async (state, env) => {
      const t = await begin(state, env);
      const body = async (label: string) =>
        (await t.done("ann", createEntity, { kind: "institution", label, aliases: [] })).entity;
      const [port, city, county] = [await body("Port"), await body("City"), await body("County")];
      await t.done("ann", recordLine, {
        kind: "part_of",
        from: port,
        to: city,
        role: null,
        capacity: null,
        title: null,
        valid: { valid: {} },
        basis: { testimony: { author: "ann", statement: "It is a department." } },
      });
      const { id } = await t.asked("Was the lease posted in time?");
      const law = async (number: number, entity: Id<"ENT">) => {
        const document = await t.read(`Rule ${number} binds every lease.\n`, `https://port.example.org/${number}`);
        const norm = await t.done("ann", declareNorm, {
          citation: `Rule ${number}`,
          kind: "ordinance",
          issuer: { entity },
          held: { state: "text", text: [{ document, extent: para(0) }] },
          copy: { declared: "official", saysOfItself: [], currentThrough: null },
          period: { start: { stated: false }, end: { stated: false } },
          basis: null,
          supersedes: null,
          reason: "It binds the port.",
          inquiry: null,
          restrictedTo: null,
          detail: null,
        });
        return { document, leg: await t.cited(id, t.cites({ kind: "standard", norm: norm.id, portion: null })) };
      };
      const [first, same, above, apart] = [
        await law(1, port),
        await law(2, port),
        await law(3, city),
        await law(4, county),
      ];
      const between = async (one: HeldLeg, other: HeldLeg) => {
        await t.group(id, { One: [one], Two: [other] });
        const { state: answer, shared } = (await t.strength("dee", id)).origins;
        return [answer, shared.flatMap((pair) => pair.through)];
      };
      assert.deepEqual(await between(first.leg, above.leg), ["undetermined", []]);
      assert.deepEqual(await between(first.leg, apart.leg), ["independent", []]);
      assert.deepEqual(await between(first.leg, same.leg), ["shared", ["issuer"]]);

      const figure = (value: string) => ({
        name: value === "10" ? "a" : "b",
        ref: {
          figure: { value, sign: "+", precision: "exact" },
          cites: { document: first.document, extent: para(0) },
        },
      });
      const sum = await t.done("ann", createCalculation, {
        question: "How many days were left?",
        terms: { counts: "days", population: null, definition: null, measuresOn: null },
        period: { value: "2026", precision: "edtf", zone: "America/Los_Angeles" },
        kind: "difference",
        inputs: [figure("10"), figure("5")],
        recipe: null,
        threshold: null,
        methodNote: null,
        evidenceOf: [],
        focus: null,
      });
      const leg = await t.cited(id, t.cites({ kind: "calculation", calculation: sum.id }));
      const [answer, through] = await between(first.leg, leg);
      assert.deepEqual([answer, (through as string[]).includes("document")], ["shared", true]);
      const asked = { question: id, version: null, asPublished: true };
      const published = (await t.done("ann", strengthOf, asked)).axes.capture.legs.find((one) => one.leg === leg.leg);
      assert.equal(published?.sourceWithheld, true);
    },

  // canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "a count shares no origin through a table it left out, another state of the same being counted": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const { id } = await t.asked("How many were cited?");
    const declared = async (standing: "preliminary" | "final", csv: string) => {
      const document = await t.read(csv, `https://port.example.org/${standing}`);
      const bytes = bytesOf(csv);
      const grade = { state: "graded", letter: "B" } as never;
      t.w.here.captures.set(sha256(bytes), { bytes, document: document as never, grade });
      const column = { type: "string", role: null, resolves: null, unit: null, combinedMeasure: false, locale: null };
      const table = await t.done("ann", declareTable, {
        capture: sha256(bytes),
        extent: { whole: "file" },
        columns: [{ ...column, name: "who" }],
        header: ["who"],
        vintage: null,
        focus: null,
        said: {
          standing: { standing, words: standing, passage: { document, extent: para(0) } },
          resolution: { whole: { start: "2026-01-01", end: "2026-12-31" } },
          sourceDate: null,
        },
      });
      return { name: standing, ref: { table: table.key } };
    };
    const early = await declared("preliminary", "who\r\nAcme\r\n");
    const late = await declared("final", "who\r\nAcme\r\nBay\r\n");
    const counted = async (inputs: readonly unknown[]) => {
      const states = { by: "standing", standing: "final" };
      const count = await t.done("ann", createCalculation, {
        question: "How many?",
        terms: { counts: "vendors", population: null, definition: null, measuresOn: null, figures: { states } },
        period: { value: "2026", precision: "edtf", zone: "America/Los_Angeles" },
        kind: "count",
        inputs,
        recipe: null,
        threshold: null,
        methodNote: null,
        evidenceOf: [],
        focus: null,
      });
      return (await t.cited(id, t.cites({ kind: "calculation", calculation: count.id }))) as HeldLeg;
    };
    const [both, first, last] = [await counted([early, late]), await counted([early]), await counted([late])];
    const through = async (other: HeldLeg) => {
      await t.group(id, { One: [both], Two: [other] });
      const { shared } = (await t.strength("ann", id)).origins;
      return (shared.flatMap((pair) => pair.through) as string[]).filter((kind) => kind === "table");
    };
    assert.deepEqual(await through(last), ["table"]);
    assert.deepEqual(await through(first), []);
  },

  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a count is marked in a published case by a withheld source's paper beneath it, and claims no letter there where its papers can't all be told":
    async (state, env) => {
      const t = await begin(state, env);
      const document = await t.read("The clerk may waive a fee.\n", "https://port.example.org/fees");
      const { id } = await t.asked("Were fees waived?");
      const counts = async (ref: InputRef) => {
        const count = await t.done("ann", createCalculation, {
          question: "How many?",
          terms: { counts: "acts", population: null, definition: null, measuresOn: null },
          period: { value: "2026", precision: "edtf", zone: "America/Los_Angeles" },
          kind: "count",
          inputs: [{ name: "a", ref }],
          recipe: null,
          threshold: null,
          methodNote: null,
          evidenceOf: [],
          focus: null,
        });
        const { leg } = await t.cited(id, t.cites({ kind: "calculation", calculation: count.id }));
        const read = async (asPublished: boolean) => {
          const { axes } = await t.done("ann", strengthOf, { question: id, version: null, asPublished });
          const said = axes.capture.legs.find((one) => one.leg === leg);
          return [said?.state, said?.sourceWithheld];
        };
        return [await read(false), await read(true)];
      };
      const set = await t.done("ann", freezeSet, { query: "Papers", ids: [document], focus: null });
      // A set of ids has no letter of its own, and is marked all the same.
      assert.deepEqual(await counts({ set: set.key }), [
        ["undetermined", false],
        ["undetermined", true],
      ]);

      // A law's text that nobody gave marks nothing; a member's testimony to a use of it stands in no paper.
      const rule = await t.fetched("The clerk may waive any fee.\n", "https://port.example.org/rule-4");
      const law = await t.done("ann", declareNorm, {
        citation: "Rule 4",
        kind: "ordinance",
        issuer: { name: "Port" },
        held: { state: "text", text: [{ document: rule, extent: para(0) }] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: { stated: false }, end: { stated: false } },
        basis: null,
        supersedes: null,
        reason: "It binds the port.",
        inquiry: null,
        restrictedTo: null,
        detail: null,
      });
      const clerk = await t.done("ann", createEntity, { kind: "office", label: "The Port Clerk", aliases: [] });
      const { obligation } = await t.done("ann", declareObligation, {
        clause: "may waive a fee",
        fields: {
          modality: "power",
          obligor: clerk.entity,
          obligee: null,
          actingFor: null,
          performance: { act: "Waive a fee", moneyFacts: [], reaches: [] },
          source: { kind: "norm", norm: law.id, path: null },
          commitsTo: null,
          trigger: { kind: "date", date: DAY },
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
      const waived = await t.done("ann", holdEvent, {
        kind: "waiver",
        status: "scheduled",
        attestation: { testimony: { basis: "I was there.", date: DAY } },
        where: null,
        concerns: [clerk.entity],
        within: null,
      });
      await t.done("ann", linkUse, { obligation, event: waived.id, linked: true, reason: "It cites the rule." });
      const uses = await t.done("ann", freezeUses, {
        powers: null,
        classBy: null,
        office: null,
        from: null,
        to: null,
        focus: null,
      });
      assert.deepEqual(await counts({ table: uses.table.key }), [
        ["counted", false],
        ["undetermined", false],
      ]);
    },

  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  "a figure read in a member's own account is marked in a published case only where the account relays somebody unnamed":
    async (state, env) => {
      const t = await begin(state, env);
      const { id } = await t.asked("How many days were left?");
      const read = async (relays: unknown) => {
        const { observation } = await t.done("ann", recordObservation, {
          words: "I counted 10 days.",
          observedAt: "2026-12-01",
          where: null,
          basis: "I was there.",
          relays,
          draft: null,
          project: null,
        } as never);
        const figure = { value: "10", sign: "+", precision: "exact" } as const;
        const count = await t.done("ann", createCalculation, {
          question: "How many days?",
          terms: { counts: "days", population: null, definition: null, measuresOn: null },
          period: { value: "2026", precision: "edtf", zone: "America/Los_Angeles" },
          kind: "difference",
          inputs: ["a", "b"].map((name) => ({
            name,
            ref: { figure, cites: { document: observation, extent: para(0) } },
          })),
          recipe: null,
          threshold: null,
          methodNote: null,
          evidenceOf: [],
          focus: null,
        });
        const { leg } = await t.cited(id, t.cites({ kind: "calculation", calculation: count.id }));
        const as = async (asPublished: boolean) => {
          const { axes } = await t.done("ann", strengthOf, { question: id, version: null, asPublished });
          const said = axes.capture.legs.find((one) => one.leg === leg);
          return said && { ...said, sourceWithheld: undefined, marked: said.sourceWithheld };
        };
        return [await as(false), await as(true)];
      };
      const [team, published] = await read(null);
      assert.equal(team?.state, "counted");
      assert.deepEqual(published, team);
      const relayed = await read("unnamed");
      assert.deepEqual(
        relayed.map((one) => one?.marked),
        [false, true],
      );
    },

  // canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  "an account credited to the team counts only beside another person's, and a withheld source lowers a letter": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const { id } = await t.asked("Who signed the lease?");
    const account = async (who: "ann" | "bo", words: string, relays: unknown = null) => {
      const { observation, address } = await t.done(who, recordObservation, {
        words,
        observedAt: "2026-12-01",
        where: null,
        basis: "I was there.",
        relays,
        draft: null,
        project: null,
      } as never);
      const leg = await t.cited(id, t.cites({ kind: "content", document: observation, address }));
      return { leg, piece: { document: observation, address } };
    };
    const mine = await account("ann", "I saw them sign it.");
    const credits = [{ piece: mine.piece, level: "team" }] as const;
    const testimony = async () => {
      const asked = { question: id, version: null, stands: new Map(), audience: "public", credits } as const;
      const { facts } = value(await chainOf(t.w.reading, await t.w.as("ann"), asked));
      return facts.get(id)?.[0]?.independentOf;
    };
    assert.deepEqual(await testimony(), []);
    await account("ann", "I heard them sign it.");
    // Somebody who isn't named may be anybody.
    await account("bo", "A clerk told me.", "unnamed");
    const document = await t.read(LEASE);
    const paper = await t.cited(id, t.cites({ document, place: null }));
    const { address } = paper.target as Extract<LegTarget, { readonly kind: "content" }>;
    await t.attested(paper);
    assert.deepEqual(await testimony(), []);
    await account("bo", "I saw it signed.");
    assert.deepEqual(await testimony(), [4]);
    // A document that nobody gave is the word of the body that issued it, once that is determined.
    const minutes = "The Board approved the lease.\n";
    const posted = await t.fetched(minutes, "https://port.example.org/minutes");
    await t.cited(id, t.cites({ document: posted, place: null }));
    const capture = sha256(bytesOf(minutes));
    const determine = (outcome: DetermineAuthorityArgs["outcome"]) =>
      t.done("ann", determineAuthority, { capture, document: posted, outcome });
    await determine({ status: "undetermined", otherOrigins: [] });
    assert.deepEqual(await testimony(), [4]);
    await determine({ status: "determined", issuer: "Port of Oakland" });
    assert.deepEqual(await testimony(), [4, 5]);

    const read = async (asPublished: boolean) => {
      const { axes } = await t.done("ann", strengthOf, { question: id, version: null, asPublished });
      return axes.capture.legs.find((one) => one.leg === paper.leg);
    };
    const [team, published] = [await read(false), await read(true)];
    assert.deepEqual([team?.sourceWithheld, published?.sourceWithheld], [false, true]);
    assert.ok(team?.state === "counted" && team.letter === "B");
    // Nobody vouches for who gave it, so the team's word alone stands behind it, and nothing is known to bear it out.
    assert.deepEqual(published?.state === "inert" && published.why, "uncorroborated");
  },

  // canon:xndp3h — Strength is derived, never stated
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "a question just written is read as it is given, and its conclusion says what became of its legs": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const beneath = await t.asked("Was it signed?");
    const { id } = await t.asked("Is the lease good?");
    const leg = await t.cited(id, t.cites({ kind: "inquiry", inquiry: beneath.id }));
    const own = await t.worth(id, "C");
    const before = await t.conclude(id, "First", "It is good.");
    await t.write(id, { state: "open" }, { did: "reopened", said: { reason: "Look again." } });
    await t.write(id, { live: { legs: [], grounds: [] } }, { did: "leg_withdrawn" });
    const ann = await t.w.as("ann");
    const read = await basisRead(t.w.reading, ann, before, "live");
    assert.deepEqual(
      [read.basis.legs.map((one) => one.leg), read.strength.axes.capture.letter],
      [[leg.leg, own.leg], "C"],
    );
    const version = await basisRead(t.w.reading, ann, before, before.versions[0] as HeldVersion);
    assert.deepEqual([version.strength.version, version.strength.structure], ["First", "stated"]);
    assert.deepEqual(await conclusionRead(t.w.reading, ann, before), {
      ...{ ...before.conclusion, conditions: [] },
      support: { state: "counts", legs: [own.leg] },
    });
    await t.write(beneath.id, { state: "deferred" }, { did: "set_aside", said: { reason: "Later." } });
    const { conditions } = await conclusionRead(t.w.reading, ann, before);
    assert.deepEqual(
      conditions.map((one) => [one.leg, one.conditions.map(({ what }) => what)]),
      [[leg.leg, ["set_aside"]]],
    );
    await assert.rejects(async () => conclusionRead(t.w.reading, ann, await t.held(id)), TypeError);
  },

  // canon:37c2ek — A question can serve several projects, each with its own relationship to it
  // canon:m3nb22 — A count is a disclosure
  "the projects that draw on a question are told to whoever may learn of them, and of the others nothing": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const { id } = await t.asked("Is the lease good?");
    t.w.here.hidden.set(MINE, at(t.w.clock.now()) as never);
    for (const [order, project] of [TIPS, MINE, DUES].entries()) {
      t.w.clock.advance(1000);
      const drawing = { draws: true, stands: null, concluded: null };
      const change = { message: `m-${order}`, project, question: id, order: 1, drawing };
      value(receiveDrawings(t.w.inquiries, await t.w.as("scheduler"), [change]));
    }
    const drawing = { stands: null, concluded: null };
    const page = async (who: CallerName, after: string | null = null, limit = 1) =>
      t.done(who, drawingsOf, { question: id, after, limit });
    const first = await page("bo");
    assert.deepEqual(first.items, [{ project: TIPS, drawing }]);
    const second = await page("bo", first.next);
    assert.deepEqual(second, { items: [{ project: DUES, drawing: null }], next: null });
    assert.deepEqual(
      (await page("ann", null, 1000)).items.map((one) => one.project),
      [TIPS, MINE, DUES],
    );
    const other = await t.asked("Who may sign?");
    const elsewhere = await t.ask("bo", drawingsOf, { question: other.id, after: first.next, limit: 1 });
    assert.ok(!elsewhere.ok && elsewhere.code === "position_malformed");
  },
});
