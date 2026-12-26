// What a member may determine and what is refused; a determination in another's place; and a look at one again.
import assert from "node:assert/strict";
import { expungeDocument, openToTeam } from "@civicsmith/intake-withholding";
import { RECORD_PACKAGE, readBundle } from "@civicsmith/kernel-record";
import { questionOf } from "@civicsmith/slice-inquiry";
import { recordAdoption, withdrawBinding } from "@civicsmith/substrate-norm-binding";
import { holdPortion, recordKnownThrough } from "@civicsmith/substrate-norms";
import { attest, chooseGoverning, holdEventFound, readEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, MINE, SCHEDULER, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { placed as entered } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { inquiriesOf, opened } from "@civicsmith/world/slice-inquiry";
import {
  type DeterminationAsked,
  determinationOf,
  determine,
  type NormAsked,
  openComparisons,
  proposeComparison,
  type RowAsked,
  reevaluate,
  supersede,
} from "../../contract.ts";
import {
  adopts,
  begun,
  day,
  determined,
  entity,
  event,
  finding,
  looked,
  norm,
  placed,
  says,
  seenBy,
  stating,
} from "./support.ts";
import { determinationsOf, world } from "./world.ts";

const held = async (w: World, id: string, who: Who = "ann") =>
  value(determinationOf(determinationsOf(w), await w.as(who), id));
const codeOf = (answer: { readonly ok: boolean; readonly code?: string }) => (answer.ok ? "accepted" : answer.code);

export const Cases = casesObject({
  // canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
  // canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
  "a determination keeps an outcome for each norm, its cause, and the questions it opens in its project": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, its, breach, found } = await begun(w);
    const other = await norm(w, "LP 202");
    const { norms } = await stating(w, { ...of, norms: [{ ...other, outcome: "unclear" }] });
    const noted = breach.norms.map((one) => ({
      ...one,
      rows: one.rows.map((row) => ({ ...row, note: says("Item 4.") })),
    }));
    const { determination } = await w.done("bo", determine, {
      project: TIPS,
      ...breach,
      findings: [...breach.findings, ...breach.findings],
      norms: [...noted, ...norms],
      cause: { says: says(" Nobody told the clerk. "), shownBy: [{ question: found.question }] },
    });
    const read = await held(w, determination);
    assert.equal(read.by, "bo");
    assert.equal(read.rests.length, 1);
    assert.deepEqual(
      read.norms.map((one) => [one.norm, one.outcome, one.binds?.answer, one.questions.length, one.disagrees]),
      [
        [its.norm, "noncompliant", "binds", 0, true],
        [other.norm, "unclear", "benchmark", 1, false],
      ],
    );
    assert.equal(read.norms[0]?.rows[0]?.note?.words, "Item 4.");
    assert.equal(read.cause?.says.words, "Nobody told the clerk.");
    assert.deepEqual(read.cause?.shownBy, [{ question: found.question }]);
    const question = value(questionOf(inquiriesOf(w), await w.as("bo"), read.norms[1]?.questions[0]));
    assert.deepEqual([question.state, question.words], ["open", "Was there a quorum that day?"]);
  },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
  // canon:nh6ewp — The published form of an obligation-against-act finding
  "what no case could state, or rests on nothing held, is refused by the first thing that is wrong": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, breach, found } = await begun(w);
    const [first] = breach.norms;
    assert.ok(first !== undefined);
    const [row] = first.rows;
    assert.ok(row !== undefined);
    const benchmark = await norm(w, "LP 202");
    const ended = await norm(w, "LP 99", ["2000-01-01", "2010-12-31"]);
    const person = await entity(w, "person", "Ada Quill");
    const undated = await event(w, null);
    const one = (given: Partial<NormAsked>) => ({ norms: [{ ...first, ...given }] });
    const cause = { says: says("Haste."), shownBy: [{ question: found.question }] };
    const unanswered = await opened(w, "Who chaired it?");
    type Given = Partial<Omit<DeterminationAsked, "project">>;
    const refused: readonly (readonly [string, Given])[] = [
      ["event_unknown", { act: { ...breach.act, event: "EVT-nothing" } }],
      ["entity_unknown", { act: { ...breach.act, office: "ENT-nothing" } }],
      ["not_an_office", { act: { ...breach.act, office: person } }],
      ["act_unshown", { act: { ...breach.act, shownBy: [] } }],
      ["content_unknown", { act: { ...breach.act, shownBy: [{ ...row.requires, address: "nothing" }] } }],
      ["findings_missing", { findings: [] }],
      ["finding_unknown", { findings: [{ ...of.findings[0], finding: unanswered } as never] }],
      ["norms_malformed", { norms: [] }],
      ["norms_malformed", { norms: [first, first] }],
      ["norm_unknown", one({ norm: "STD-nothing" })],
      ["portion_unknown", one({ portion: "3 (b)" })],
      ["norm_not_in_force", one({ norm: ended.norm, outcome: "compliant" })],
      ["norm_not_binding", one({ norm: benchmark.norm })],
      ["norm_binding_undetermined", { act: { ...breach.act, event: undated } }],
      ["portion_not_in_text", one({ rows: [{ ...row, requires: breach.act.shownBy[0] ?? row.requires }] })],
      ["calculation_unknown", one({ rows: [{ ...row, did: { calculation: "CALC-nothing" } }] })],
      ["text_malformed", one({ rows: [{ ...row, note: says("  ") }] })],
      ["rows_missing", one({ rows: [] })],
      ["rows_missing", one({ rows: [{ ...row, did: null }] })],
      ["questions_missing", one({ outcome: "unclear" })],
      ["question_not_open", one({ outcome: "unclear", questions: [{ question: found.question }] })],
      ["arguments_malformed", one({ questions: [{ question: unanswered }] })],
      ["cause_unshown", { cause: { ...cause, shownBy: [] } }],
      ["question_unknown", { cause: { ...cause, shownBy: [{ question: unanswered }] } }],
      ["cause_of_no_breach", { cause, ...one({ outcome: "compliant" }) }],
      ["comparison_unknown", { comparison: "nothing" }],
      ["too_many", one({ rows: Array.from({ length: 201 }, () => row) })],
    ];
    const got: string[] = [];
    for (const [, given] of refused)
      got.push(await w.refused("ann", determine, { project: TIPS, ...breach, ...given }));
    assert.deepEqual(
      got,
      refused.map(([code]) => code),
    );
    assert.equal(await w.refused("dee", determine, { project: TIPS, ...breach }), "not_a_participant");
    assert.equal(await w.refused("bo", determine, { project: MINE, ...breach }), "project_absent");
    // An act with no date binds nobody, and what is unclear may be said of it all the same.
    const unclear = one({ outcome: "unclear", questions: [{ question: unanswered }] });
    const made = await w.ask("ann", determine, {
      project: TIPS,
      ...breach,
      ...unclear,
      act: { ...breach.act, event: undated },
    });
    assert.equal(codeOf(made), "accepted");
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:rq3rct — Measuring conduct against a norm
  "a standard whose text is kept inside the team is judged in a member's own call, whole and by a portion": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, office, breach } = await begun(w);
    const its = await norm(w, "Harbour Code 1", undefined, null, null, "standard");
    const passages = { passage: { document: its.document, extent: paragraph(0) }, requires: [] };
    await w.done("ann", holdPortion, { norm: its.norm, path: "3 (b)", ...passages });
    const { act, norms: whole } = await stating(w, { ...of, norms: [{ ...its, outcome: "noncompliant" }] });
    const [minutes] = act.shownBy;
    assert.ok(minutes !== undefined);
    type Rows = Pick<NormAsked, "norm" | "portion" | "rows">;
    const askedOf = (given: Partial<RowAsked>) =>
      [null, "3 (b)"].flatMap((portion) =>
        whole.map((one) => ({ ...one, portion, rows: one.rows.map((row) => ({ ...row, ...given })) })),
      );
    const comparing = (norms: readonly Rows[]) => ({
      request: null,
      proposal: {
        project: TIPS,
        event: of.event,
        office,
        norms: norms.map(({ norm: one, portion, rows }) => ({ norm: one, portion, rows })),
        unanswered: [],
      },
    });
    const [within, astray] = [askedOf({ reading: "diverges" }), askedOf({ requires: minutes })];
    const assistant = aiIn(TIPS);

    // Nothing binds the office to it yet. One that names where in the text a row points is shown to a member alone.
    await w.done("ann", proposeComparison, comparing(within));
    const compared = async (who: Who) =>
      (await w.done(who, openComparisons, { request: null, after: null, limit: 9 })).map(({ proposal }) =>
        proposal.norms.map(({ rows }) => rows[0]?.reading),
      );
    assert.deepEqual(await compared("ann"), [["below_benchmark", "below_benchmark"]]);
    assert.deepEqual(await compared(assistant), []);

    const withdraw = await adopts(w, its, office);
    const asked = { project: TIPS, ...breach, act, norms: within };
    for (const one of astray)
      assert.equal(await w.refused("ann", determine, { ...asked, norms: [one] }), "portion_not_in_text");
    const { determination } = await w.done("ann", determine, asked);
    const read = async (who: Who, id: string = determination) => {
      const { norms, withheld } = await held(w, id, who);
      const said = norms.map((one) => [one.portion, one.inForce?.answer ?? null, one.binds?.answer, one.rows.length]);
      return [said, withheld];
    };
    const both = [
      [null, "in_force", "binds", 1],
      ["3 (b)", "in_force", "binds", 1],
    ];
    assert.deepEqual(await read("ann"), [both, false]);
    assert.deepEqual(await read(SCHEDULER), [both, false]);
    // Where in the text a row points is kept from the assistant, and so is whether the portion was in force.
    const kept = [
      [null, "in_force", "binds", 0],
      ["3 (b)", null, "binds", 0],
    ];
    assert.deepEqual(await read(assistant), [kept, true]);

    // No other caller judges it, and whether a passage lies in the text isn't told: one in it is refused as one that isn't.
    assert.equal(await w.refused(assistant, determine, asked), "assistant_fenced");
    assert.equal(await w.refused(SCHEDULER, determine, asked), "class_refused");
    const answers = async (norms: readonly Rows[]) => {
      const codes: string[] = [];
      for (const one of norms) codes.push(await w.refused(assistant, proposeComparison, comparing([one])));
      return codes;
    };
    assert.deepEqual(await answers(within), ["portion_not_in_text", "portion_unknown"]);
    assert.deepEqual(await answers(astray), await answers(within));

    // An act with no date asks the portion nothing, so nothing of that is withheld.
    const said = async (who: Who, id: string) =>
      (await held(w, id, who)).norms.map(({ inForce, binds }) => [inForce, binds]);
    const ask = { ask: { words: "On what day?", drafted: null }, acknowledged: [] };
    const unclear = within.map((one) => ({ ...one, outcome: "unclear" as const, questions: [ask] }));
    const undated = await event(w, null);
    const dayless = await w.done("ann", determine, { ...asked, act: { ...act, event: undated }, norms: unclear });
    const nothing = [
      { answer: "undetermined", reason: { eventUndated: undated }, version: null },
      { answer: "undetermined", why: "date_undetermined", restsOn: [] },
    ];
    for (const who of ["ann", assistant]) assert.deepEqual(await said(who, dayless.determination), [nothing, nothing]);

    // In force only by a record made from the text itself: to the assistant that is withheld, and not undetermined.
    const code = await norm(w, "Harbour Code 2", ["2000-01-01", null], null, null, "standard");
    await w.done("ann", recordKnownThrough, {
      norm: code.norm,
      through: "2025-01-01",
      source: { document: code.document, extent: paragraph(0) },
      reason: "The code says so.",
    });
    const known = await determined(w, { ...of, norms: [{ ...code, outcome: "compliant" }] });
    assert.deepEqual(await read("ann", known), [[[null, "in_force", "benchmark", 1]], false]);
    const [[[, force]], withheld] = (await read(assistant, known)) as [[[null, string | null]], boolean];
    assert.deepEqual([force, withheld], [null, true]);

    // What a member noted on a row of a kept text is in the page alone, and in nothing that a search reads; and so is it
    // once a text that was free comes to be kept.
    const free = await norm(w, "LP 402");
    // Another member, who doesn't see it, brings in the same bytes, which are then held as two documents.
    await limit(w, free.document, [TIPS]);
    const { document: twin } = await bring(w, "LP 402: a lease is put to a vote.", {}, "bo");
    await w.done("ann", openToTeam, { documents: [free.document], reason: "It is public now." } as never);
    assert.notEqual(twin, free.document);
    const { act: itsAct, norms: rowed } = await stating(w, {
      ...of,
      norms: [
        { ...its, outcome: "noncompliant" },
        { ...free, outcome: "compliant" },
      ],
    });
    const noted = rowed.map((one, n) => ({
      ...one,
      rows: one.rows.map((row) => ({ ...row, note: says(n === 0 ? "On the code." : "On the policy.") })),
    }));
    const { determination: notes } = await w.done("ann", determine, { ...asked, act: itsAct, norms: noted });
    const searched = async (who: Who) => {
      const { body } = value(readBundle(w.reader, await w.as(who), notes));
      return ["On the code.", "On the policy."].map((words) => body.includes(words));
    };
    const onPage = async (who: Who) =>
      (await held(w, notes, who)).norms.flatMap(({ rows }) => rows.map(({ note }) => note?.words));
    assert.deepEqual([await searched(assistant), await onPage(assistant)], [[false, true], ["On the policy."]]);
    await w.settle();
    assert.deepEqual(await searched("ann"), [false, true]);
    // The code is declared from the other document of the same bytes.
    await norm(w, "Harbour Code 3", undefined, null, null, "standard", [twin]);
    await w.settle();
    assert.deepEqual(
      [await searched(assistant), await searched("ann")],
      [
        [false, false],
        [false, false],
      ],
    );
    assert.deepEqual(await onPage("ann"), ["On the code.", "On the policy."]);
    assert.deepEqual([await onPage(assistant), (await held(w, notes, assistant)).withheld], [[undefined], true]);

    // Why it is to be looked at again is told where what moved is: that it binds the office no more, or was put back.
    const standing = async (who: Who) => (await held(w, determination, who)).standing;
    const { determination: portion } = await w.done("ann", determine, { ...asked, norms: within.slice(1) });
    const moved = { is: "undetermined", because: ["norm_moved"] };
    await withdraw();
    const causes = async () => {
      for (const who of ["ann", assistant]) {
        assert.deepEqual(await standing(who), moved);
        assert.deepEqual((await held(w, portion, who)).standing, moved);
        assert.deepEqual((await seenBy(w, portion, who)).stirred.includes("norm_reads_otherwise"), true);
      }
    };
    await causes();
    await adopts(w, its, office);
    await causes();

    // What is hidden for any other reason is as none: that it came or went changes nothing that is read, nor whether
    // anything is said to be withheld.
    const open = await norm(w, "LP 401");
    const complies = { ...of, norms: [{ ...open, outcome: "compliant" as const }] };
    const shown = async (who: Who, id: string) => {
      const { seen: _, ...read } = await seenBy(w, id, who);
      return read;
    };
    const plain = await determined(w, complies);
    const before = await shown("bo", plain);
    assert.deepEqual([before.norms[0]?.binds?.answer, before.withheld, before.stirred], ["benchmark", false, []]);
    const resolution = await norm(w, "Resolution 9", undefined, office, DUES);
    const { id: adopted } = await w.done("ann", recordAdoption, {
      norm: open.norm,
      body: null,
      act: { norm: resolution.norm },
      cites: { document: resolution.document, extent: paragraph(0) },
      from: { date: "2020-01-01" },
      detail: null,
      reason: "The board adopted it behind closed doors.",
    });
    const came = await shown("ann", plain);
    assert.deepEqual([came.norms[0]?.binds?.answer, came.stirred], ["binds", ["norm_reads_otherwise"]]);
    assert.deepEqual(await shown("bo", plain), before);
    const since = await determined(w, complies);
    const then = await shown("bo", since);
    await w.done("ann", withdrawBinding, { fact: adopted, reason: "It was read wrong." });
    assert.deepEqual((await shown("ann", since)).stirred, ["norm_reads_otherwise"]);
    assert.deepEqual([await shown("bo", plain), await shown("bo", since)], [before, then]);

    // So with a day that a paper kept from them told: they read the other all along, and nothing moved for them.
    const { document: paper } = await bring(w, "The lease was signed on 5 June 2024.");
    const stated = { document: paper, extent: paragraph(0) };
    const date = { passage: stated, kind: "meeting", value: day("2024-06-05"), method: "read" };
    const { id: signed, attestations: first } = await w.done("ann", holdEventFound, {
      kind: "award",
      status: "scheduled",
      passage: stated,
      date,
      directness: "direct",
      where: null,
      concerns: [],
      within: null,
    } as never);
    const testimony = { basis: "I was there.", date: day("2024-06-03") };
    const { attestations } = await w.done("ann", attest, { event: signed, attestation: { testimony } } as never);
    const [papers] = first;
    const [spoken] = attestations.filter(({ id }) => id !== papers?.id);
    const govern = (one: typeof papers) =>
      w.done("ann", chooseGoverning, { event: signed, attestation: one?.id ?? "", reason: "The clerk knows." });
    await govern(papers);
    await limit(w, paper, [DUES]);
    // The norm binds the office from the day between the two.
    const later = await norm(w, "LP 402");
    await adopts(w, later, office, "2024-06-04");
    const onDay = await determined(w, { ...of, event: signed, norms: [{ ...later, outcome: "compliant" }] });
    const stirs = async (who: Who) => (await seenBy(w, onDay, who)).stirred;
    const was = await shown("bo", onDay);
    await govern(spoken);
    assert.deepEqual(await stirs("ann"), ["norm_reads_otherwise", "event_moved", "flagged"]);
    assert.deepEqual(await shown("bo", onDay), was);
    // Nor once it is as it was: only who could read the day between is told that something was flagged.
    await w.settle();
    await govern(papers);
    assert.deepEqual([await stirs("ann"), await stirs("bo")], [["flagged"], []]);
    // Nor does one who sees two other statements of the day, though the third was purged since. Where the day between is
    // one they could read, they are told it, though another is stated since that they may not see. Of a day that was gone
    // before it was taken in, nobody is told.
    const recalled = { testimony: { basis: "The clerk told me.", date: day("2024-06-02") } };
    const added = async (attestation: unknown) => {
      const known = (await w.done("ann", readEvent, { event: signed })).attestations.map(({ id }) => id);
      const now = await w.done("ann", attest, { event: signed, attestation } as never);
      return now.attestations.find(({ id }) => !known.includes(id));
    };
    const told = await added(recalled);
    await govern(spoken);
    const back = async (by: typeof papers, isTaken: boolean) => {
      const id = await determined(w, { ...of, event: signed, norms: [{ ...later, outcome: "compliant" }] });
      await govern(by);
      if (isTaken) await w.settle();
      await govern(spoken);
      return async () => {
        const reads = [await seenBy(w, id), await seenBy(w, id, "bo")];
        return reads.map(({ stirred, withheld }) => [stirred, withheld]);
      };
    };
    const [flagged, none] = [
      [["flagged"], false],
      [[], false],
    ];
    const folded = await back(told, false);
    assert.deepEqual(await folded(), [none, none]);
    const byWord = await back(told, true);
    assert.deepEqual(await byWord(), [flagged, flagged]);
    const { document: letter } = await bring(w, "The lease was signed on 7 June 2024.");
    const said7 = { document: letter, extent: paragraph(0) };
    const other = await w.done("ann", holdEventFound, {
      kind: "award",
      status: "scheduled",
      passage: said7,
      date: { passage: said7, kind: "meeting", value: day("2024-06-07"), method: "read" },
      directness: "direct",
      where: null,
      concerns: [],
      within: null,
    } as never);
    const by = other.attestations[0]?.by as { readonly datedFact?: string } | undefined;
    await limit(w, letter, [DUES]);
    await added({ datedFact: by?.datedFact, passage: null });
    assert.deepEqual(await byWord(), [flagged, flagged]);
    const byPaper = await back(papers, true);
    await w.settle();
    assert.deepEqual(await byPaper(), [flagged, none]);
    const unlawful = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: paper, ground: unlawful, reason: "It names a child." });
    assert.deepEqual(
      [await byPaper(), await byWord()],
      [
        [flagged, none],
        [flagged, flagged],
      ],
    );

    // Whom it binds is one answer of the whole and of a portion that is held no more.
    const { document } = await bring(w, "The harbour code, in its second part.");
    const parted = await norm(w, "Harbour Code 3", undefined, null, null, "standard", [document]);
    const second = { passage: { document, extent: paragraph(0) }, requires: [] };
    await w.done("ann", holdPortion, { norm: parted.norm, path: "3 (b)", ...second });
    const rows = [{ requires: await passage(w, document, 0), did: null, reading: "diverges" as const, note: null }];
    const [, on] = unclear.map((one) => ({ ...one, norm: parted.norm, rows }));
    assert.ok(on !== undefined);
    const { determination: gone } = await w.done("ann", determine, { ...asked, norms: [{ ...on, portion: null }, on] });
    await w.done("ann", proposeComparison, comparing([on]));
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
    for (const who of ["ann", assistant]) {
      const { norms } = await held(w, gone, who);
      assert.deepEqual(
        norms.map(({ inForce, binds, rows: [one] }) => [inForce?.answer, binds?.answer, one?.reading]),
        [
          ["in_force", "benchmark", "below_benchmark"],
          ["undetermined", "benchmark", "below_benchmark"],
        ],
      );
    }
    assert.deepEqual((await compared("ann")).at(-1), ["below_benchmark"]);
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "a determination refused opens none of the questions it asks": async (state, env) => {
    const w = world(state, env);
    const { breach } = await begun(w);
    const [first] = breach.norms;
    assert.ok(first !== undefined);
    const ask = { ask: says("What did the harbour master know of it?"), acknowledged: [] };
    const norms = [{ ...first, outcome: "unclear", questions: [ask] } as const];
    const cause = { says: says("Haste."), shownBy: [] };
    assert.equal(await w.refused("ann", determine, { project: TIPS, ...breach, norms, cause }), "cause_unshown");
    const kept = () => w.keeps(RECORD_PACKAGE as never, "harbour master").length;
    assert.equal(kept(), 0);
    await w.done("ann", determine, { project: TIPS, ...breach, norms });
    assert.notEqual(kept(), 0);
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "one takes another's place for the same act, once, and the earlier stays readable": async (state, env) => {
    const w = world(state, env);
    const { of, its, breach, office } = await begun(w);
    const id = await determined(w, { ...of, norms: [{ ...its, outcome: "noncompliant" }] });
    const elsewhere = { ...breach, act: { ...breach.act, event: await event(w, day("2024-07-01")) } };
    const why = says("The minutes were corrected.");
    assert.equal(await w.refused("ann", supersede, { determination: id, by: elsewhere, reason: why }), "act_differs");
    const again = await determined(w, { ...of, norms: [{ ...its, outcome: "compliant" }], inPlaceOf: id });
    const third = await determined(w, { ...of, norms: [{ ...its, outcome: "noncompliant" }], inPlaceOf: again });
    const late = await w.ask("bo", supersede, { determination: id, by: breach, reason: why });
    assert.deepEqual(late.ok ? [] : [late.code, late.items], ["determination_superseded", [third]]);
    const [first, second] = [await held(w, id), await held(w, again)];
    assert.deepEqual(first.standing, { is: "superseded", by: again });
    assert.deepEqual([second.supersedes?.determination, second.supersedes?.why.words], [id, "Anew."]);
    assert.deepEqual([first.norms[0]?.determined, first.act.office], ["noncompliant", office]);
  },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  // canon:343836 — A write over a stale base is never silently applied
  "a look settles what was put back and what stirred, and is refused over what the member has not read": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, its, act, withdraw, office } = await begun(w);
    // A thing that bo may not see stands beneath it, and stays when he looks.
    const { document } = await bring(w, "The chair wrote to the tenant before any vote.");
    const did = { piece: await passage(w, document) };
    await limit(w, document, [DUES]);
    const requires = await passage(w, its.document, 0);
    const rows = [{ requires, did, reading: "diverges", note: null }] as const;
    const id = await determined(w, { ...of, norms: [{ ...its, outcome: "noncompliant", rows }] });
    const { seen } = await seenBy(w, id);
    await withdraw();
    const reason = says("It is as we found it.");
    const stale = { determination: id, seen, findings: null, reason };
    assert.equal(await w.refused("ann", reevaluate, stale), "determination_moved");
    assert.equal(codeOf(await looked(w, id)), "norm_not_binding");
    await adopts(w, its, office);
    await placed(w, act, day("2024-06-04"));
    const before = await seenBy(w, id, "bo");
    assert.deepEqual([before.standing.is, before.stirred.includes("flagged")], ["undetermined", true]);
    await w.pass(SECOND);
    const other = await finding(w, "Was the tenant told?");
    const anew = { from: "published", ...(await other.publish()), finding: other.question } as const;
    const answer = await looked(w, id, [...of.findings, anew], "bo");
    assert.ok(answer.ok, JSON.stringify(answer));
    const { standing, stirred, lookedAgain, norms } = answer.value.determination;
    assert.deepEqual([standing, stirred, norms[0]?.outcome], [{ is: "live" }, [], "noncompliant"]);
    assert.deepEqual(
      lookedAgain.map((look) => [look.by, look.why.words]),
      [["bo", "It is as we found it."]],
    );
    const { norms: all, rests } = await held(w, id);
    assert.deepEqual([all[0]?.rows.length, rests.length], [1, 2]);
  },

  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  // canon:zx7qjw — A determination rests on published, held or accepted findings
  "a look keeps a finding whose case has a newer edition, and none that was withdrawn, but for another": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, its, edition, found } = await begun(w);
    const id = await determined(w, { ...of, norms: [{ ...its, outcome: "compliant" }] });
    await found.publish({ of: edition.case });
    // One newly named must be at the newest; the one kept need not.
    assert.equal(codeOf(await looked(w, id)), "accepted");
    assert.equal(codeOf(await looked(w, id, of.findings)), "accepted");
    assert.deepEqual((await seenBy(w, id)).stirred, []);
    const other = await finding(w, "Was the tenant told?");
    const anew = { from: "published", ...(await other.publish()), finding: other.question } as const;
    const withdrawal = { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." } as const;
    await entered(w, edition, withdrawal, null);
    assert.equal((await held(w, id)).standing.is, "undetermined");
    assert.equal(codeOf(await looked(w, id)), "edition_not_standing");
    assert.equal(codeOf(await looked(w, id, [])), "findings_missing");
    const answer = await looked(w, id, [anew]);
    assert.ok(answer.ok, JSON.stringify(answer));
    assert.equal(answer.value.determination.standing.is, "live");
    assert.deepEqual(
      answer.value.determination.rests.map((one) => (one.from === "published" ? one.finding : one.from)),
      [other.question],
    );
  },
});
