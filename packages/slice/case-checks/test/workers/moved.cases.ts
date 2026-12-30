// What moved under a prepared case, told at once and to no caller: every cause of the table of checks, each by the thing
// that brings it, a change undone included; and the last look at a case, before it is recorded and before it is public.

import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { adoptBiasSet, createBiasSet, moveBiasSet } from "@civicsmith/slice-bias";
import type { MovedCause } from "@civicsmith/slice-case-check-forms";
import { checkHomeDetails, chooseCredit, homeDetails } from "@civicsmith/slice-case-evidence";
import { expungeFromQuestion } from "@civicsmith/slice-citing";
import { recordObservation } from "@civicsmith/slice-content";
import { concludeCandidate, takeUpCandidate } from "@civicsmith/slice-contradiction-acts";
import { tieSubjects } from "@civicsmith/slice-inquiry";
import { declareBar } from "@civicsmith/slice-project-stances";
import { drawCaseId } from "@civicsmith/slice-publication";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { removeRow } from "@civicsmith/slice-registers";
import { commentOnDraft, expungeFromDraft } from "@civicsmith/slice-review-copies";
import { createEntity } from "@civicsmith/substrate-entities";
import { holdPortion } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, value, type World } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { capture } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { accepted } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import {
  calculated,
  column,
  composed,
  drafted,
  finding,
  judged,
  kept,
  LICENSES_AT,
  normIn,
  normOf,
  rowFrom,
  sheet,
  standard,
  wants,
  worded,
  written,
} from "./support.ts";
import { checksOf, slotsOf, world } from "./world.ts";

const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";
/** A case prepared over a passage, a standard and a calculation. */
async function prepared(w: World) {
  const { document, bytes } = await capture(w, "https://port.example.gov/minutes", MINUTES);
  const { document: code, norm } = await normOf(w, {});
  const paid = await sheet(w, "paid.csv", [column("vendor")], ["V-000500", "V-501"], true);
  const steps = [{ as: "count", op: "count", from: "paid" }];
  const calculation = await calculated(w, {
    inputs: [{ name: "paid", ref: paid.ref }],
    recipe: { method: "bio-calc/2", inputs: [{ name: "paid", kind: "table" }], steps, output: "count" },
  });
  const question = await finding(w, [
    { document, place: paragraph(0) },
    { target: { kind: "standard", norm, portion: null } } as never,
    { target: { kind: "calculation", calculation } } as never,
  ]);
  const draft = await drafted(w, [question], [document, code, paid.document]);
  await w.pass(SECOND);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const made = await composed(w, draft, { as }, "ann", worded(question));
  assert.deepEqual(wants(made), []);
  await w.pass(SECOND);
  return { document, bytes, norm, code, calculation, question, draft, made, of: kept(made) };
}
type Prepared = Awaited<ReturnType<typeof prepared>>;
type Step = (w: World, on: Prepared) => Promise<unknown> | unknown;
const reason = "It has to be.";
const place = (w: World) => w.here.projects.get(TIPS) ?? assert.fail("no project");

/** What brings each cause about. Another team's work taken back, which a package beneath would have to bring, and an input
 *  of a calculation that reads otherwise are not here; a row of a register has a case of its own, and what is held
 *  against a claim, which only a look with a context asks, stands in `left-out.cases.ts`. */
const BRINGS: Readonly<
  Record<
    Exclude<MovedCause, "acceptance_lapsed" | "register_changed" | "calculation_changed" | "left_out_changed">,
    Step
  >
> = {
  finding_moved: async (w, { question }) => {
    const { entity } = await w.done("ann", createEntity, { kind: "office", label: "Harbor Board", aliases: [] });
    await w.done("ann", tieSubjects, { question, tie: [{ entity }], untie: [], reason, acknowledged: [] } as never);
  },
  bar_changed: (w) => {
    const bar = { capture: "B", connection: null };
    return w.done("ann", declareBar, { project: TIPS, bar, reason, was: null } as never);
  },
  copy_lapsed: async (w, { document, draft }) => {
    const on = { project: TIPS, draft, document };
    const { shown } = await w.done("ann", homeDetails, on);
    await w.done("ann", checkHomeDetails, { ...on, shown, notPersonal: [], marked: [], lists: false, publicAt: null });
  },
  credit_changed: async (w, { draft }) => {
    const on = { project: TIPS, draft, for: "publishing" } as const;
    await w.done("ann", chooseCredit, { on, credit: { level: "project" }, reason });
  },
  lens_changed: async (w) => {
    const { entity } = await w.done("ann", createEntity, { kind: "office", label: "Pier Office", aliases: [] });
    const statement = {
      ...{ id: null, kind: "scrutiny", effect: null, subject: entity, text: "It is read twice.", citations: [] },
      ...{ justification: "It erred before.", overrides: null, locked: false, measure: null },
      drafted: { text: null, justification: null },
    };
    const content = {
      ...{ title: "How we read it", opening: null, statements: [statement], source: null },
      ...{ doesNotEnforce: "Nothing is refused by it.", drafted: { title: null, opening: null, doesNotEnforce: null } },
    };
    const set = await w.done("ann", createBiasSet, { project: null, standsAt: "proposed", content } as never);
    const at = { set: set.set, revision: set.revision };
    await w.done("ann", moveBiasSet, { ...at, to: "adopted", reason });
    await w.done("ann", adoptBiasSet, { ...at, project: null, reason });
  },
  stake_changed: (w) => {
    slotsOf(w).stake = { stake: "We rent a berth there." as never, since: "2026-01-01T00:00:00.000Z" as never };
  },
  conflict_moved: async (w, { question, document }) => {
    const other = await finding(w, [document], {}, "It was put to a vote");
    const claim = (one: string) => ({ claim: { question: one, version: "first" } });
    await conflict(w, claim(question), claim(other));
  },
  standard_changed: (w, { norm, code }) =>
    w.done("ann", holdPortion, {
      norm,
      path: "1.01.2",
      passage: { document: code, extent: paragraph(1) },
      requires: [],
    } as never),
  actions_changed: (w) => {
    slotsOf(w).moved.outward += 1;
  },
  determination_changed: (w) => {
    slotsOf(w).moved.determined += 1;
  },
  edition_overtaken: async (w, { question, document, bytes }) => {
    await published(w, { project: TIPS, question, papers: [{ document, bytes }] });
  },
  material_deleted: async (w, { question, document, bytes }) => {
    const first = await published(w, { project: TIPS, question, papers: [{ document, bytes }] });
    const deletion = {
      ...{ kind: "document_deletion", shelf: "listed", material: sha256(bytes) },
      ...{ ground: { is: "unlawful_to_hold" }, reason: "It names a child." },
    } as const;
    await placed(w, first, deletion as never, null);
  },
  material_removed: (w, { document }) =>
    w.done("ann", expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason }),
  counsel_matter: (w) => {
    place(w).counsel = true;
  },
  preparer_changed: (w) => {
    place(w).owners.delete("ann");
    place(w).owners.add("bo");
  },
  source_lapsed: (w) => w.here,
  check_fails: (w) => w.here,
};
const moved = (w: World, of: C.CaseKept, after: C.MovedMark | null = null) => C.whatMoved(checksOf(w), of, after);

/** Runs steps in one world each over its own look: what each brings, told from the mark of the look before. */
async function walked(w: World, steps: readonly (keyof typeof BRINGS)[]) {
  const on = await prepared(w);
  const first = moved(w, on.of);
  assert.deepEqual([first.causes, first.untold], [[], false]);
  const told: Record<string, readonly string[]> = {};
  let { mark } = first;
  let before = new Set<string>();
  for (const step of steps) {
    await w.pass(SECOND);
    await BRINGS[step](w, on);
    await w.settle();
    const look = moved(w, on.of, mark);
    told[step] = look.causes.filter((cause) => !before.has(cause));
    ({ mark } = look);
    // What a mark or a state tells is told until it is undone; what a feed told, once.
    before = new Set(moved(w, on.of, mark).causes);
  }
  return { on, told };
}

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "each thing done to what a case states is told as its cause, and nothing is where nothing was done": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const steps = [
      ...(["stake_changed", "actions_changed", "determination_changed", "bar_changed", "credit_changed"] as const),
      ...(["copy_lapsed", "lens_changed", "standard_changed", "conflict_moved"] as const),
      ...(["finding_moved"] as const),
    ];
    const { on, told } = await walked(w, steps);
    for (const step of steps) assert.ok(told[step]?.includes(step), `${step}: ${told[step]?.join(", ")}`);
    // From as it was prepared every one is told still, though the feeds were read past.
    const all = moved(w, on.of).causes;
    for (const step of steps) assert.ok(all.includes(step), step);
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  "a prepared case that carries a document whole is void once a standard that is sold is declared from it, and not by one declared elsewhere":
    async (state, env) => {
      const w = world(state, env);
      const { of, document, made } = await prepared(w);
      const { document: other } = await capture(w, "https://institute.example/pc-9", "Pier Code 9.");
      await normIn(w, other, standard(), 1);
      await w.pass(SECOND);
      const before = moved(w, of);
      assert.deepEqual([before.causes, before.untold], [[], false]);
      await normIn(w, document, { ...standard(), citation: "PC 7-2021" }, 2);
      await w.pass(SECOND);
      assert.deepEqual(moved(w, of, before.mark).causes, ["standard_changed"]);
      const stated = made.document?.materials.find((one) => one.document === document)?.sha256;
      assert.deepEqual(
        (await judged(w, of)).faults.flatMap(({ check, material }) =>
          check === "standard_misstated" ? [material] : [],
        ),
        [stated],
      );
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a conflict on what stood in a letter's old file is told of the finding whose leg cites it there": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    lettersOf(w);
    const { of, question, document: letter } = await prepared(w);
    const { document } = await capture(w, "https://port.example.gov/other", "It was put to a vote.");
    const sides = (of.pins as unknown as { readonly sides: readonly { readonly side: string }[] }).sides;
    const held = sides.map(({ side }) => JSON.parse(side) as readonly string[]);
    const [, , address] = held.find(([kind, one]) => kind === "passage" && one === letter) ?? assert.fail("no side");
    const { mark } = moved(w, of);
    const side = { passage: { document: letter, address } };
    const candidate = await conflict(w, side as never, { passage: await passage(w, document, 0) } as never);
    const took = { candidate, around: "a", words: "Was it approved?", drafted: null, project: null } as const;
    const taken = await w.done("ann", takeUpCandidate, { ...took, about: [], acknowledged: [], limited: false });
    const asked = { question: taken.question };
    await accepted(w, taken.question, "Both are well supported.");
    const { seen } = await w.done("ann", readQuestion, asked);
    await w.done("ann", concludeCandidate, {
      ...{ ...asked, seen, version: "first", falsifier: { none: true }, drafted: null },
      ...{ againstOffice: { against: false }, turnedOut: { kind: "irreconcilable" } },
    } as never);
    await w.settle();
    await passageGone(w, letter);
    const told = moved(w, of, mark);
    assert.ok(told.causes.includes("conflict_moved"), told.causes.join(", "));
    assert.deepEqual(told.findings, [question]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "what was served at the address of a standard that is sold is held to its passages and called no standard, once what held that is expunged too":
    async (state, env) => {
      const w = world(state, env);
      const at = "https://institute.example/pc-7";
      const { document } = await capture(w, at, MINUTES);
      await w.pass(SECOND);
      const { document: code } = await capture(w, at, "Pier Code 7.\n\nEvery pier is inspected.\n\nFinal.");
      await normIn(w, code, standard());
      const question = await finding(w, [{ document, place: paragraph(0) }]);
      const draft = await drafted(w, [question], [document]);
      const travels = async () => {
        await w.pass(SECOND);
        const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
        const made = await composed(w, draft, { as }, "ann", worded(question));
        const [one] = made.document?.materials ?? assert.fail(wants(made).join(", "));
        assert.ok(one?.travels.as === "passages_only", one?.travels.as);
        assert.deepEqual([one.travels.citedAs, one.travels.access, one.text], [one.sha256, "undetermined", null]);
        return kept(made);
      };
      const of = await travels();
      await w.pass(SECOND);
      await w.done("ann", expungeDocument, { document: code, ground: { ground: "confidential" }, reason });
      await w.settle();
      assert.deepEqual(moved(w, of).causes, [], "it is held to them as it was");
      await travels();
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a prepared case is void once a standard that is sold comes in again from the address of a document it carries whole":
    async (state, env) => {
      const w = world(state, env);
      const { of, made } = await prepared(w);
      const { document: code, bytes } = await capture(w, "https://institute.example/pc-9", "Pier Code 9.");
      await normIn(w, code, standard(), 1);
      await w.pass(SECOND);
      const before = moved(w, of);
      assert.deepEqual([before.causes, before.untold], [[], false]);
      await capture(w, "https://port.example.gov/minutes", new TextDecoder().decode(bytes));
      await w.pass(SECOND);
      assert.deepEqual(moved(w, of, before.mark).causes, ["standard_changed"]);
      const { faults } = C.judgeCaseNow(checksOf(w), await w.as("ann"), of, null);
      assert.ok(faults.some(({ check }) => check === "standard_misstated"));
      assert.equal(made.document?.materials.length, 3);
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "another case with its finding, a deletion, a removal and a change of who may prepare it are told as their causes":
    async (state, env) => {
      const w = world(state, env);
      const steps = ["edition_overtaken", "material_deleted", "counsel_matter", "preparer_changed"] as const;
      const { on, told } = await walked(w, steps);
      for (const step of steps) assert.ok(told[step]?.includes(step), `${step}: ${told[step]?.join(", ")}`);
      const { findings } = moved(w, on.of);
      assert.deepEqual(findings, [on.question]);
      await w.pass(SECOND);
      place(w).owners.add("ann");
      await BRINGS.material_removed(w, on);
      assert.ok(moved(w, on.of).causes.includes("material_removed"));
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "what a package above can't tell of is told as untold and as no cause, until judging the case settles it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { made, of } = await prepared(w);
    slotsOf(w).moved.outward = Number.NaN;
    const look = moved(w, of);
    assert.deepEqual([look.causes, look.untold], [[], true]);
    slotsOf(w).moved.outward = 0;
    const settled = await judged(w, of);
    // Judged again it is as it was composed: a case of supporting findings alone, which that check refuses.
    assert.deepEqual([settled.faults, settled.wants], [(await judged(w, made)).faults, []]);
    const after = moved(w, of, look.mark);
    assert.deepEqual([after.causes, after.untold], [[], false]);
    // A check that can't be made is told as one, and not as one that found something.
    Object.defineProperty(place(w), "counsel", {
      get: () => {
        throw new Error("it can't be read");
      },
    });
    const { faults } = await judged(w, of);
    assert.deepEqual(
      faults.filter(({ unmade }) => unmade).map(({ check }) => check),
      ["counsel_matter"],
    );
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a case is void once a person it names is known, or it is a member's own matter, and not by what was so before it":
    async (state, env) => {
      const w = world(state, env);
      await BRINGS.lens_changed(w, undefined as never);
      await w.pass(SECOND);
      const { of } = await prepared(w);
      const causes = (one: C.CaseKept = of) => {
        const look = moved(w, one);
        return [look.causes, look.untold, look.expunged];
      };
      assert.deepEqual(causes(), [[], false, false]);
      // From a position that is held no more the feed of declared biases begins again.
      const pins = of.pins as unknown as { readonly heads: { readonly feeds: object } };
      const heads = { ...pins.heads, feeds: { ...pins.heads.feeds, lens: "a position purged since" } };
      assert.deepEqual(causes({ ...of, pins: { ...pins, heads } as never }), [[], false, false]);

      place(w).ownMatter = true;
      assert.deepEqual(causes(), [["check_fails"], false, false]);
      place(w).ownMatter = false;
      slotsOf(w).gone = true;
      assert.deepEqual(causes(), [[], false, true]);
      slotsOf(w).gone = false;
      await w.done("ann", createEntity, { kind: "person", label: "Harbor Board", aliases: [] });
      assert.deepEqual(causes(), [["check_fails"], false, false]);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "another version of its question removed for good is nothing to a case, and the version it states is gone": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    const question = await finding(w, [{ document, place: paragraph(0) }]);
    await accepted(w, question, "A claim that nobody stands on", "second");
    const draft = await drafted(w, [question], [document]);
    await w.pass(SECOND);
    const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
    const of = kept(await composed(w, draft, { as }, "ann", worded(question)));
    let { mark } = moved(w, of);
    const without = async (version: string) => {
      const { seen } = await w.done("ann", readQuestion, { question });
      const places = [{ at: "version", version }];
      const ground = { ground: "unlawful_to_hold" };
      await w.done("ann", expungeFromQuestion, { question, seen, places, ground, reason } as never);
      await w.settle();
      const look = moved(w, of, mark);
      ({ mark } = look);
      return [look.causes.includes("material_removed"), look.expunged];
    };
    assert.deepEqual(await without("second"), [false, false]);
    assert.deepEqual(await without("first"), [true, true]);
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a document deleted from the edition before voids no next edition that does without it": async (state, env) => {
    const w = world(state, env);
    const { document, bytes } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    const other = await capture(w, "https://port.example.gov/agenda", "Item 7. The lease.");
    const question = await finding(w, [{ document, place: paragraph(0) }]);
    const papers = [
      { document, bytes },
      { document: other.document, bytes: other.bytes },
    ] as const;
    const first = await published(w, { project: TIPS, question, papers });
    await w.pass(SECOND);
    const draft = await drafted(w, [question], [document], { of: first.case });
    await w.pass(SECOND);
    const words = { ...worded(question), what_changed: worded(question).says };
    const made = await composed(w, draft, { as: { case: first.case, edition: 2 } as never }, "ann", words);
    const of = kept(made);
    assert.deepEqual(moved(w, of).causes, []);
    const deletion = {
      ...{ kind: "document_deletion", shelf: "listed", material: sha256(other.bytes) },
      ...{ ground: { is: "unlawful_to_hold" }, reason: "It names a child." },
    } as const;
    await placed(w, first, deletion as never, null);
    assert.deepEqual(moved(w, of).causes, []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  "a reader's comment and a register's row removed for good are told as gone, and end a case made from its draft's words":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const { document: file } = await capture(w, LICENSES_AT, "7|Harbor Tugs|10.00\n8|Quay Cranes|20.00\n");
      const row = await rowFrom(w, file);
      const target = { kind: "content", document: row.document, address: row.address };
      const question = await finding(w, [{ document, place: paragraph(0) }, { target } as never]);
      const draft = await drafted(w, [question], [document]);
      const on = { project: TIPS, draft };
      const { comment } = await w.done("bo", commentOnDraft, { ...on, on: null, text: "Ask Vera Holt." });
      await written(w, draft, { ...worded(question), comments: [comment] });
      await w.pass(SECOND);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const made = await composed(w, draft, { as });
      const of = kept(made);
      // What a sentence cites is known by whatever order its fields come back in.
      assert.equal(made.document?.account[0]?.cites.length, 1);
      assert.match(of.text, /Vera Holt/);
      await w.pass(SECOND);
      const first = moved(w, of);
      assert.deepEqual([first.causes, first.untold, first.expunged], [[], false, false]);

      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeFromDraft, { ...on, places: [{ at: "comment", comment }], ground, reason });
      const second = moved(w, of, first.mark);
      assert.deepEqual([second.causes, second.untold, second.expunged], [["material_removed"], false, true]);
      const { faults } = await judged(w, of);
      assert.deepEqual(
        faults.filter(({ check }) => check === "material_not_in_use").map(({ unmade }) => unmade),
        [false],
      );
      await w.done("ann", removeRow, { row: row.row, ground, reason });
      await w.settle();
      const third = moved(w, of, second.mark);
      assert.ok(third.causes.includes("register_changed"));
      assert.deepEqual([third.untold, third.expunged], [false, true]);
    },

  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a case is void once a fact it calls material, or an office's address in its words, is taken back in its draft":
    async (state, env) => {
      const w = world(state, env);
      const { document, draft, question } = await prepared(w);
      const cites = [{ to: "finding", question }];
      const race = { key: null, fact: "Race", why: "The rule is of it.", cites };
      const says = { offices: ["1221 Oak Street"], person_facts: [race] };
      await written(w, draft, says);
      const account = [{ text: "Its office is at 1221 Oak Street.", cites, as: "fact", framedBy: null }];
      const of = kept(await composed(w, draft, {}, "ann", { ...worded(question), account }));
      const voids = () => moved(w, of).causes;
      assert.deepEqual(voids(), []);
      await written(w, draft, { offices: null });
      assert.deepEqual(voids(), ["check_fails"]);
      await written(w, draft, { offices: says.offices, person_facts: null });
      assert.deepEqual(voids(), ["check_fails"]);

      const { observation } = await w.done("ann", recordObservation, {
        words: "He went in at 1221 Oak Street.",
        ...{ observedAt: "2026-12-01", where: null, basis: "I stood there.", relays: null, project: null, draft: null },
      } as never);
      const seen = await finding(w, [document, observation]);
      const another = await drafted(w, [seen], [document]);
      await written(w, another, { offices: says.offices });
      // Whoever observed it chooses how the case names them.
      const on = { project: TIPS, draft: another, for: { observation } } as const;
      await w.done("ann", chooseCredit, { on, credit: { level: "team" }, reason });
      await w.pass(SECOND);
      const its = kept(await composed(w, another, {}, "ann", worded(seen)));
      assert.deepEqual(moved(w, its).causes, []);
      await written(w, another, { offices: null });
      assert.deepEqual(moved(w, its).causes, ["check_fails"]);
    },

  // canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the last look finds nothing in a case as it was composed, and each thing moved since as the fault of its check":
    async (state, env) => {
      const w = world(state, env);
      const { made, of, draft, question } = await prepared(w);
      const now = async (one: C.CaseComposed | C.CaseKept, who = "ann") =>
        C.judgeCaseNow(checksOf(w), await w.as(who), one, null);
      // The case fails a check of its own, that no finding is relied on, as judging it tells.
      const own = (await judged(w, made)).faults;
      assert.deepEqual(
        own.map(({ check }) => check),
        ["no_relied_on_finding"],
      );
      for (const one of [made, of]) {
        const { faults, moved: look } = await now(one);
        assert.deepEqual([faults, look.causes, look.untold], [own, [], false]);
      }
      // What may be shown of a source only whoever prepared the case can be told.
      assert.equal((await now(of, "bo")).moved.untold, true);
      await BRINGS.stake_changed(w, undefined as never);
      await BRINGS.credit_changed(w, { draft } as Prepared);
      for (const one of [made, of])
        assert.deepEqual((await now(one)).faults.map(({ check, told }) => [check, told]).sort(), [
          ["no_relied_on_finding", "readers"],
          ["person_without_basis", "owners"],
          ["stake_misstated", "readers"],
        ]);
      assert.deepEqual(C.seenOfCase(checksOf(w), await w.as("bo"), of.pins), {
        findings: [question],
        beneath: [],
        unseen: false,
      });
    },
});
