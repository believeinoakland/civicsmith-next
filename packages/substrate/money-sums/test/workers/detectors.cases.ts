// Detectors: defined as data and versioned, switched per project, gated, run by the scheduler, read as "Noticed".
import assert from "node:assert/strict";
import type { Page } from "@civicsmith/substrate-entities";
import { actInSet, createSet, withdrawFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type DetectorId,
  defineDetector,
  detectorNoticedBy,
  detectorResults,
  detectors,
  type Noticed,
  recordDetectorGate,
  switchDetector,
} from "../../contract.ts";
import {
  act,
  day,
  document,
  entity,
  fact,
  fireOnce,
  looked,
  onPage,
  PROJECT_A,
  PROJECT_B,
  party,
  refusedWith,
  said,
  value,
  valueOf,
  type World,
  world,
  wrote,
} from "./support.ts";

/** The share of the population's paid amounts that went to each payee, past a stated share. */
const PAYEE_SHARE = {
  method: "bio-calc/1",
  inputs: [
    { name: "facts", kind: "table" },
    { name: "population", kind: "table" },
    { name: "share", kind: "figure" },
  ],
  steps: [
    { op: "sum", as: "part", from: "facts", field: "amount" },
    { op: "sum", as: "whole", from: "population", field: "amount" },
    { op: "ratio", as: "portion", numerator: "part", denominator: "whole" },
    { op: "compare", as: "past", a: "portion", b: "share" },
  ],
  output: "past",
};

/** The same over each payee's own facts alone, so that every payee is noticed, and one withheld without the others. */
const OWN_FACTS = {
  ...PAYEE_SHARE,
  inputs: PAYEE_SHARE.inputs.filter((one) => one.name !== "population"),
  steps: PAYEE_SHARE.steps.map((step) => ("from" in step ? { ...step, from: "facts" } : step)),
};

const definition = (more: Record<string, unknown> = {}) => ({
  detector: null,
  label: "Payee share of paid amounts",
  population: { subject: "pattern", kinds: ["payment"], phases: ["actual"] },
  condition: PAYEE_SHARE,
  parameters: [{ name: "share", value: "0.5", cites: { memberWord: "Half is a lot." } }],
  denominator: "the paid amounts of the population",
  derivation: "each payee's paid amounts over all paid amounts",
  ...more,
});

/** Two payees, one paid three times as much as the other; answers them. */
async function payments(w: World, doc = document(w)) {
  const big = await entity(w, "institution", "Acme Paving");
  const small = await entity(w, "institution", "Beta Supply");
  const a = await fact(w, doc, { figure: "$300", payee: party(big) });
  const b = await fact(w, doc, { figure: "$100", payee: party(small) });
  return { big, small, a, b };
}

const results = (w: World, ctx = w.ctx.ann) =>
  looked(w, detectorResults, { project: PROJECT_A, after: null, limit: 500 }, ctx);

export const Cases = casesObject({
  // canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
  // canon:wj61f9 — Detectors run on their own in every project; a member taking part may switch one off
  "a member defines a detector as data; a change is a new version, the earlier kept": async (s) => {
    const w = await world(s);
    const first = await wrote(w, defineDetector, definition());
    assert.deepEqual(first, { detector: "payee-share-of-paid-amounts", version: 1 });
    const second = await wrote(w, defineDetector, definition({ detector: first.detector, label: "Payee share" }));
    assert.deepEqual(second, { detector: first.detector, version: 2 });
    const again = await wrote(w, defineDetector, definition());
    assert.equal(again.detector, "payee-share-of-paid-amounts-2");
    const listed = await looked(w, detectors, {});
    const held = listed.find((one) => one.id === first.detector);
    assert.deepEqual(
      [
        held?.version,
        held?.label,
        held?.shipped,
        held?.gate,
        held?.by,
        held?.parameters.map((p) => [p.check, p.name, valueOf(p.value)]),
      ],
      [2, "Payee share", false, null, "ann", [[first.detector, "share", "0.5"]]],
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "whoever may not see the document that a detector's parameter cites is answered the detector, and not the passage":
    async (s) => {
      const w = await world(s);
      const cites = { passage: onPage(document(w, true)) };
      await wrote(w, defineDetector, definition({ parameters: [{ name: "share", value: "0.5", cites }] }));
      const cited = async (ctx = w.ctx.ann) =>
        (await looked(w, detectors, {}, ctx)).flatMap((one) => one.parameters.map((of) => of.cites));
      assert.deepEqual([await cited(), await cited(w.ctx.bo)], [[cites], [null]]);
    },

  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "a run stops at its budget among a detector's subjects, and the next firings go on from there to its end": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    // Each payee's result reads every payment, so that these are more than one go of a run takes.
    const paid: string[] = [];
    for (let n = 0; n < 120; n += 1) {
      const payee = party(await entity(w, "institution", `Vendor ${n}`));
      paid.push(await fact(w, doc, { payee }));
    }
    const parameters = [{ name: "share", value: "0.001", cites: { memberWord: "Any share." } }];
    const { detector } = await wrote(w, defineDetector, definition({ parameters }));
    await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);
    const slowly = async () => {
      w.clock.tick = 4000;
      const { next } = await fireOnce(w);
      w.clock.tick = 0;
      return next !== null;
    };
    const shown = async () => new Map((await results(w)).items.map((one) => [one.subject, one]));
    assert.equal(await slowly(), true);
    const partway = await shown();
    assert.ok(partway.size > 0 && partway.size < paid.length, `${partway.size} results`);
    for (let firing = 0; firing < 5 && (await slowly()); firing += 1);
    const done = await shown();
    assert.equal(done.size, paid.length);
    for (const [subject, one] of partway) assert.deepEqual(done.get(subject), one, "found once");

    // A run over other facts, stopped partway, has replaced the results that it came to, and no others.
    await wrote(w, withdrawFact, { fact: paid[0], reason: "a duplicate" });
    assert.equal(await slowly(), true);
    const counted = [...(await shown()).values()].map((one) => one.facts.length);
    assert.deepEqual([...new Set(counted)].sort(), [119, 120]);
    for (let firing = 0; firing < 5 && (await slowly()); firing += 1);
    assert.deepEqual([...new Set([...(await shown()).values()].map((one) => one.facts.length))], [119]);
    assert.equal((await shown()).size, 119);
  },

  // canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
  "two facts of one contract that may be one payment leave it undetermined, though their bases keep them out of one sum":
    async (s) => {
      const w = await world(s);
      const contract = await entity(w, "contract", "Paving contract");
      const population = { subject: "contract", kinds: null, phases: null };
      const { detector } = await wrote(w, defineDetector, definition({ population, condition: OWN_FACTS }));
      await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);
      const a = await fact(w, document(w), { concerns: [contract] });
      const b = await fact(w, document(w), { concerns: [contract], basis: "undetermined" });
      const told = async () => {
        await fireOnce(w);
        const { items, undetermined } = await results(w);
        return [items.map((one) => one.facts), undetermined];
      };
      assert.deepEqual(await told(), [[], 1]);
      await said(w, false, [a, b]);
      assert.deepEqual(await told(), [[[a], [b]], 0]);
    },

  // canon:qqdv3m — A detector's subject is never a person, and no result says "violation", "breach", "conflict" or "suspicious"
  // canon:zz9akh — No hypothesis appears in a money fact, or in a check or detector
  "a definition is refused with no label, a bad population or recipe, an uncited parameter, a person or a hypothesis named":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const hidden = document(w, true);
      const person = await entity(w, "person", "Pat Doe");
      refusedWith(await act(w, defineDetector, definition({ label: " " })), "text_malformed");
      refusedWith(await act(w, defineDetector, definition({ denominator: "" })), "text_malformed");
      refusedWith(await act(w, defineDetector, definition({ label: "Suspicious payments" })), "text_malformed");
      refusedWith(await act(w, defineDetector, definition({ derivation: "a breach of trust" })), "text_malformed");
      refusedWith(await act(w, defineDetector, definition({ denominator: "violations found" })), "text_malformed");
      refusedWith(await act(w, defineDetector, definition({ label: "Conflicted payees" })), "text_malformed");
      refusedWith(await act(w, defineDetector, definition({ detector: "nobody" })), "detector_unknown");
      refusedWith(
        await act(w, defineDetector, definition({ population: { subject: "person", kinds: null, phases: null } })),
        "population_refused",
      );
      refusedWith(
        await act(w, defineDetector, definition({ population: { subject: "fact", kinds: ["loan"], phases: null } })),
        "population_refused",
      );
      refusedWith(
        await act(w, defineDetector, definition({ condition: { ...PAYEE_SHARE, steps: [] } })),
        "recipe_malformed",
      );
      refusedWith(
        await act(w, defineDetector, definition({ condition: { ...PAYEE_SHARE, output: "portion" } })),
        "recipe_malformed",
      );
      refusedWith(await act(w, defineDetector, definition({ parameters: [] })), "recipe_malformed");
      refusedWith(
        await act(w, defineDetector, definition({ parameters: [{ name: "share", value: "0.5", cites: null }] })),
        "arguments_malformed",
      );
      refusedWith(
        await act(
          w,
          defineDetector,
          definition({ parameters: [{ name: "share", value: "half", cites: { memberWord: "x" } }] }),
        ),
        "arguments_malformed",
      );
      refusedWith(
        await act(
          w,
          defineDetector,
          definition({ parameters: [{ name: "share", value: "0.5", cites: { passage: onPage(hidden) } }] }),
          w.ctx.bo,
        ),
        "passage_unknown",
      );
      const naming = {
        ...PAYEE_SHARE,
        steps: [
          { op: "select", as: "theirs", from: "facts", where: [{ field: "payee", test: "eq", value: person }] },
          ...PAYEE_SHARE.steps,
        ],
      };
      refusedWith(await act(w, defineDetector, definition({ condition: naming })), "population_refused");
      w.hypotheses.add("HYP-2026-0001");
      refusedWith(await act(w, defineDetector, definition({ derivation: "HYP-2026-0001" })), "hypothesis_cited");
      refusedWith(await act(w, defineDetector, definition(), w.ctx.sessionless), "not_a_member");
      const unread = await world(s, { hypothesisTest: false });
      refusedWith(await act(unread, defineDetector, definition()), "hypotheses_unreadable");
      void doc;
    },

  // canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
  "a detector is switched per project only by a joined participant holding contribute; the latest switch governs":
    async (s) => {
      const w = await world(s);
      const { detector } = await wrote(w, defineDetector, definition());
      const off = { detector, project: PROJECT_A, on: false };
      refusedWith(await act(w, switchDetector, off), "not_a_contributor");
      w.contributors.add("ann");
      w.contributors.add("ivy");
      w.contributors.add("bo");
      assert.deepEqual(await wrote(w, switchDetector, off), off);
      refusedWith(await act(w, switchDetector, off, w.ctx.invited), "not_a_contributor");
      refusedWith(await act(w, switchDetector, off, w.ctx.bo), "not_a_contributor");
      refusedWith(await act(w, switchDetector, { ...off, detector: "nobody" }), "detector_unknown");
      refusedWith(await act(w, switchDetector, { ...off, project: "a b" }), "arguments_malformed");
    },

  // canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "an administrator who sees a project they never joined does not switch its detectors, and does once they have joined":
    async (s) => {
      const w = await world(s);
      const { detector } = await wrote(w, defineDetector, definition());
      const off = { detector, project: PROJECT_A, on: false };
      w.contributors.add("ada");
      refusedWith(await act(w, switchDetector, off, w.ctx.admin), "not_a_contributor");
      w.positions.set(`ada ${PROJECT_A}`, "owner");
      assert.deepEqual(await wrote(w, switchDetector, off, w.ctx.admin), off);
      const unread = await world(s, { positionReader: false });
      unread.contributors.add("ann");
      const again = await wrote(unread, defineDetector, definition());
      refusedWith(await act(unread, switchDetector, { ...off, detector: again.detector }), "positions_unreadable");
    },

  // canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
  // canon:wt8fms — No detector is shown before its false-alarm rate is measured
  "an administrator records a version's gate on a named gold set; a later measurement governs": async (s) => {
    const w = await world(s);
    const { detector } = await wrote(w, defineDetector, definition());
    const gate = { detector, version: 1, goldSet: "Harbor 2025 payments", falseAlarmRate: 0.3 };
    refusedWith(await act(w, recordDetectorGate, gate), "not_an_administrator");
    assert.deepEqual(await wrote(w, recordDetectorGate, gate, w.ctx.admin), { detector, version: 1 });
    await wrote(w, recordDetectorGate, { ...gate, falseAlarmRate: 0.1 }, w.ctx.admin);
    const held = (await looked(w, detectors, {})).find((one) => one.id === detector);
    assert.deepEqual(held?.gate, { goldSet: "Harbor 2025 payments", falseAlarmRate: 0.1, by: "ada" });
    refusedWith(await act(w, recordDetectorGate, { ...gate, version: 2 }, w.ctx.admin), "detector_unknown");
    refusedWith(await act(w, recordDetectorGate, { ...gate, falseAlarmRate: 1.5 }, w.ctx.admin), "gate_malformed");
    refusedWith(await act(w, recordDetectorGate, { ...gate, goldSet: " " }, w.ctx.admin), "gate_malformed");
  },

  // canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "the scheduler runs the detectors and holds each result once; a project reads them only from a gated version switched on":
    async (s) => {
      const w = await world(s);
      const { big, small, a, b } = await payments(w);
      const { detector } = await wrote(w, defineDetector, definition());
      await fireOnce(w);
      assert.deepEqual(await results(w), { items: [], next: null, undetermined: 0 });
      await wrote(
        w,
        recordDetectorGate,
        { detector, version: 1, goldSet: "Harbor 2025", falseAlarmRate: 0.25 },
        w.ctx.admin,
      );
      assert.deepEqual((await results(w)).items, []);
      await wrote(
        w,
        recordDetectorGate,
        { detector, version: 1, goldSet: "Harbor 2025", falseAlarmRate: 0.2 },
        w.ctx.admin,
      );
      const shown = await results(w);
      assert.equal(shown.items.length, 1);
      const [noticed] = shown.items;
      assert.deepEqual(
        [noticed?.check, noticed?.subject, noticed?.facts, noticed?.level, noticed?.denominator],
        [detector, big, [a, b].sort(), "meaning", "the paid amounts of the population"],
      );
      assert.match(noticed?.derivation ?? "", /^each payee's paid amounts over all paid amounts;ratio=/);
      const first = new Date(w.clock.now()).toISOString();
      assert.deepEqual([noticed?.version, noticed?.found], [1, first]);
      w.clock.advance(60_000);
      await fact(w, document(w), { kind: "gift" });
      await fireOnce(w);
      assert.deepEqual(await results(w), shown);
      w.contributors.add("ann");
      await wrote(w, switchDetector, { detector, project: PROJECT_A, on: false });
      assert.deepEqual((await results(w)).items, []);
      await wrote(w, switchDetector, { detector, project: PROJECT_A, on: true });
      assert.equal((await results(w)).items.length, 1);
      assert.deepEqual((await results(w, w.ctx.bo)).items, []);
      await wrote(w, withdrawFact, { fact: a, reason: "a duplicate" });
      await fireOnce(w);
      assert.deepEqual(
        (await results(w)).items.map((one) => [one.subject, one.facts, one.found]),
        [[small, [b], new Date(w.clock.now()).toISOString()]],
      );
    },

  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "a result held undetermined for want of a fiscal year is noticed once the year is stated, with nothing changed in money, from then":
    async (s) => {
      const w = await world(s, { profile: (town) => ({ ...town, fiscal_year: [] }) });
      const payee = await entity(w, "institution", "Acme Paving");
      const period = { period: null, fiscal: { label: "FY2026", body: null } };
      await fact(w, document(w), { payee: party(payee), period });
      const { detector } = await wrote(w, defineDetector, definition());
      const gate = { detector, version: 1, goldSet: "Harbor 2025", falseAlarmRate: 0 };
      await wrote(w, recordDetectorGate, gate, w.ctx.admin);
      await fireOnce(w);
      assert.deepEqual(await results(w), { items: [], next: null, undetermined: 1 });
      w.reprofile((town) => town);
      w.clock.advance(60_000);
      await fireOnce(w);
      const { items, undetermined } = await results(w);
      assert.deepEqual(
        [items.map((one) => [one.subject, one.found]), undetermined],
        [[[payee, new Date(w.clock.now()).toISOString()]], 0],
      );
    },

  // canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
  "a result that answers otherwise over the same facts is held anew, with the derivation of the last run": async (
    s,
  ) => {
    const w = await world(s);
    const { a, b } = await payments(w);
    const { set } = await wrote(w, createSet, {
      purpose: "trail",
      label: "Paving",
      concerns: null,
      focus: null,
      reason: "To follow it.",
    });
    const include = (one: string) => wrote(w, actInSet, { set, fact: one, act: "include", reason: "It belongs." });
    await include(a);
    const population = { subject: "set", kinds: ["payment"], phases: ["actual"] };
    const { detector } = await wrote(w, defineDetector, definition({ population }));
    await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);
    await fireOnce(w);
    const [first] = (await results(w)).items;
    assert.match(first?.derivation ?? "", /numerator=\{[^}]*"value":"300"/);
    w.clock.advance(60_000);
    await include(b);
    await fireOnce(w);
    const { items } = await results(w);
    assert.deepEqual(
      items.map((one) => [one.facts, one.found]),
      [[first?.facts, new Date(w.clock.now()).toISOString()]],
    );
    assert.match(items[0]?.derivation ?? "", /numerator=\{[^}]*"value":"400"/);
  },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a result reading a fact the call may not see is withheld and not counted, and the page is bounded": async (s) => {
    const w = await world(s);
    const { a, big } = await payments(w, document(w, true));
    const { detector } = await wrote(w, defineDetector, definition());
    await wrote(
      w,
      recordDetectorGate,
      { detector, version: 1, goldSet: "Harbor 2025", falseAlarmRate: 0 },
      w.ctx.admin,
    );
    await fireOnce(w);
    assert.equal((await results(w)).items.length, 1);
    assert.deepEqual((await results(w, w.ctx.admin)).items.length, 1);
    // Another state of one of the figures it read, in a document the member may not see.
    const unseen = await fact(w, document(w, PROJECT_B), { figure: "$300", payee: party(big) }, w.ctx.admin);
    await said(w, true, [a, unseen], w.ctx.admin);
    await fireOnce(w);
    assert.deepEqual(await results(w), { items: [], next: null, undetermined: 0 });
    assert.equal((await results(w, w.ctx.admin)).items.length, 1);
    refusedWith(await act(w, detectorResults, { project: PROJECT_A, after: "x", limit: 10 }), "position_malformed");
    refusedWith(await act(w, detectorResults, { project: PROJECT_A, after: null, limit: 0 }), "arguments_malformed");
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a position among the results tells nothing of those withheld between, and one withheld is refused as never made":
    async (s) => {
      const w = await world(s);
      const payees: string[] = [];
      for (const [name, restricted] of [
        ["Acme Paving", false],
        ["Beta Supply", PROJECT_B],
        ["Civic Works", false],
      ] as const) {
        const payee = await entity(w, "institution", name);
        await fact(w, document(w, restricted), { payee: party(payee) }, w.ctx.admin);
        payees.push(payee);
      }
      const { detector } = await wrote(w, defineDetector, definition({ condition: OWN_FACTS }));
      await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);
      await fireOnce(w);
      const page = (after: string | null, ctx = w.ctx.ann) =>
        looked(w, detectorResults, { project: PROJECT_A, after, limit: 1 }, ctx);
      const [first, withheld] = [await page(null), await page((await page(null, w.ctx.admin)).next, w.ctx.admin)];
      const second = await page(first.next);
      assert.deepEqual(
        [first, second, withheld].map((one) => one.items[0]?.subject),
        [payees[0], payees[2], payees[1]],
      );
      assert.equal(second.next, null);
      assert.match(String(first.next), /^[0-9a-f]{64}$/, "the digest of what the result says, and no number");
      for (const after of [withheld.next, "0".repeat(64), "1"])
        refusedWith(await act(w, detectorResults, { project: PROJECT_A, after, limit: 1 }), "position_malformed");
      const elsewhere = { project: PROJECT_A, after: first.next, limit: 1 };
      refusedWith(await act(w, detectorResults, elsewhere, w.ctx.bo), "position_malformed");
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what one version noticed is paged from the latest found, exactly what the project is answered of it": async (s) => {
    const w = await world(s);
    const gated = async () => {
      const { detector } = await wrote(w, defineDetector, definition({ condition: OWN_FACTS }));
      await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);
      return detector as DetectorId;
    };
    const detector = await gated();
    await gated();
    const paid = async (name: string, restricted: false | typeof PROJECT_B) => {
      const payee = await entity(w, "institution", name);
      await fact(w, document(w, restricted), { payee: party(payee) }, w.ctx.admin);
      return payee;
    };
    const first = await paid("Acme Paving", false);
    await fireOnce(w);
    w.clock.advance(60_000);
    const together = [await paid("Civic Works", false), await paid("Delta Lighting", false)].sort();
    await paid("Beta Supply", PROJECT_B);
    await fireOnce(w);
    const page = (after: string | null, limit = 1, ctx = w.ctx.ann, project = PROJECT_A) =>
      detectorNoticedBy(w.sums, ctx, { project, detector, version: 1, after, limit });
    const read: Noticed[] = [];
    let after: string | null = null;
    do {
      const { items, next }: Page<Noticed> = value(page(after));
      read.push(...items);
      after = next;
    } while (after !== null);
    assert.deepEqual(
      [
        read
          .slice(0, 2)
          .map((one) => one.subject)
          .sort(),
        read[2]?.subject,
      ],
      [together, first],
    );
    const answered = (await results(w)).items.filter((one) => one.check === detector);
    const bySubject = (items: typeof read) => [...items].sort((a, b) => (a.subject < b.subject ? -1 : 1));
    assert.deepEqual(bySubject(read), bySubject(answered));
    // The administrator sees the one withheld from the member, whose position is none to them.
    const whole = value(page(null, 4, w.ctx.admin)).items;
    assert.equal(whole.length, 4);
    const hidden = whole.findIndex((one) => !read.some(({ subject }) => subject === one.subject));
    const position = value(page(null, hidden + 1, w.ctx.admin)).next;
    refusedWith(page(position), "position_malformed");
    w.contributors.add("ann");
    await wrote(w, switchDetector, { detector, project: PROJECT_A, on: false });
    assert.deepEqual(value(page(null)), { items: [], next: null });
  },

  // canon:qqdv3m — A detector's subject is never a person, and no result says "violation", "breach", "conflict" or "suspicious"
  "a payee that is a person is never a subject": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const person = await entity(w, "person", "Pat Doe");
    const vendor = await entity(w, "institution", "Beta Supply");
    await fact(w, doc, { figure: "$900", payee: party(person) });
    await fact(w, doc, { figure: "$100", payee: party(vendor) });
    const { detector } = await wrote(
      w,
      defineDetector,
      definition({ parameters: [{ name: "share", value: "0.05", cites: { memberWord: "x" } }] }),
    );
    await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);
    await fireOnce(w);
    assert.deepEqual(
      (await results(w)).items.map((one) => one.subject),
      [vendor],
    );
  },

  // canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  // canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
  "a population spanning periods is evaluated one period at a time, and an evaluation calc cannot settle is counted apart":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const big = await entity(w, "institution", "Acme Paving");
      const small = await entity(w, "institution", "Beta Supply");
      const march = await fact(w, doc, { figure: "$300", payee: party(big) });
      const marchSmall = await fact(w, doc, { figure: "$100", payee: party(small) });
      const april = await fact(w, doc, { figure: "$300", payee: party(small), period: day("2026-04-01") });
      const aprilBig = await fact(w, doc, { figure: "$100", payee: party(big), period: day("2026-04-01") });
      await fact(w, doc, { figure: "$100-$300", payee: party(big), period: day("2026-05-01") });
      await fact(w, doc, { figure: "$200", payee: party(small), period: day("2026-05-01") });
      const { detector } = await wrote(w, defineDetector, definition());
      await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);
      await fireOnce(w);
      const read = await results(w);
      assert.deepEqual(
        read.items.map((one) => [one.subject, one.facts]).sort(),
        [
          [big, [march, marchSmall].sort()],
          [small, [april, aprilBig].sort()],
        ].sort(),
      );
      assert.equal(read.undetermined, 2);
    },

  // canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
  "a held amount such as 12.345 is bound as the figure held, read exactly, never as text two locales read apart":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const big = await entity(w, "institution", "Acme Paving");
      const small = await entity(w, "institution", "Beta Supply");
      const a = await fact(w, doc, { figure: "$12.345", payee: party(big) });
      const b = await fact(w, doc, { figure: "$1.5", payee: party(small) });
      const { detector } = await wrote(w, defineDetector, definition());
      await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);
      await fireOnce(w);
      const read = await results(w);
      assert.equal(read.undetermined, 0);
      assert.deepEqual(
        read.items.map((one) => [one.subject, one.facts]),
        [[big, [a, b].sort()]],
      );
      assert.match(read.items[0]?.derivation ?? "", /numerator=\{[^}]*"value":"12\.345"/);
      assert.match(read.items[0]?.derivation ?? "", /denominator=\{[^}]*"value":"13\.845"/);
    },
});
