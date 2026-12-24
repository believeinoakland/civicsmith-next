// Restricting to named projects what the whole team could see: by whom the owner of its type says, several bundles
// together or none, while nothing outside those projects cites one of them.
import assert from "node:assert/strict";
import { declareIdKind, type Id, type ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { append, bindEveryScope, declareTable, openStore, parseStoreName, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindRecordPackage,
  bundleHistory,
  changesAfter,
  documentOutside,
  focusOf,
  type LimitAsked,
  onProject,
  outsideTogether,
  type Promoted,
  promote,
  RECORD_PACKAGE,
  type Restricting,
  type RestrictionJudge,
  readBundle,
  registerFocusReader,
  registerProjectReader,
  registerReleaseJudge,
  registerRestrictionJudge,
  registerRowKind,
  releaseRestriction,
  restingOutside,
  restrictBundles,
  type StandsOutside,
  standsOutside,
  wholeRestriction,
} from "../../contract.ts";
import {
  actor,
  attribution,
  bindTerms,
  caseStore,
  changesIn,
  cites,
  documentOf,
  type Fields,
  id,
  inline,
  inTx,
  PROJECT_A,
  PROJECT_B,
  pkg,
  refusedWith,
  testClock,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const NOTE = "note" as ObjectTypeName;
const TERM = "term" as ObjectTypeName;
const CASE = "case" as ObjectTypeName;
const WHY = "It was given to me in confidence.";

/** The world with whoever may restrict a note judged so (anyone, unless told otherwise), and both projects read. */
async function started(s: DurableObjectState, judge: RestrictionJudge = () => true) {
  const w = await world(s);
  const terms = bindTerms(w);
  const known = [PROJECT_A, PROJECT_B];
  value(registerProjectReader(w.record, (project) => (known.includes(project) ? { owners: [actor("ann")] } : null)));
  value(registerRestrictionJudge(w.notes, NOTE, judge));
  value(registerReleaseJudge(w.notes, NOTE, () => true));
  value(registerFocusReader(w.notes, NOTE, (_bundle, limits) => ({ ok: true, value: limits ?? [] })));
  return { w, terms };
}

const restrict = (w: World, bundles: readonly Id<string>[], more: Partial<Restricting> = {}, ctx = w.ctx.ann) =>
  inTx(w.notesStore, (tx) =>
    restrictBundles(w.notes, tx, ctx, {
      bundles,
      restrictedTo: [PROJECT_A],
      projects: [PROJECT_A, PROJECT_B],
      reason: WHY,
      ...more,
    }),
  );

const release = (w: World, bundle: Id<string>) =>
  inTx(w.notesStore, (tx) => releaseRestriction(w.notes, tx, w.ctx.ann, { bundle, reason: "They agreed." }));

const note = (w: World, fields: Fields = {}): Id<string> => (value(writeNote(w, { fields })) as Promoted).bundle;

/** A case recorded under a project that cites something. */
const caseIn = (w: World, project: Id<string>, target: Id<string>, status = "confirmed"): Id<string> =>
  (
    value(
      inTx(caseStore(w, project), (tx) =>
        promote(onProject(w.casesHold, project), tx, project === PROJECT_A ? w.ctx.ann : w.ctx.bo, {
          target: { create: CASE, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("case", { references: [cites(target, status)] }))],
          resolves: [],
        }),
      ),
    ) as Promoted
  ).bundle;

/** A term that cites something, restricted to the projects given. */
const termOf = (
  w: World,
  terms: ReturnType<typeof bindTerms>,
  target: Id<string>,
  restrictedTo: readonly Id<string>[],
  ctx: CallContext = w.ctx.ann,
): Id<string> =>
  (
    value(
      inTx(terms.store, (tx) =>
        promote(terms.hold, tx, ctx, {
          target: { create: TERM, year: 2026, slug: null, restrictedTo },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("term", { schema: "term@1", references: [cites(target)] }))],
          resolves: [],
        }),
      ),
    ) as Promoted
  ).bundle;

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a type's owner says who may restrict what is held of it, and a type whose owner says nothing is never restricted since":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      let answer: () => unknown = () => false;
      const judge = ((ctx, bundle) => {
        asked.push([ctx.caller, bundle]);
        return answer();
      }) as RestrictionJudge;
      const asked: unknown[] = [];
      assert.throws(() => registerRestrictionJudge(w.notes, NOTE, null as unknown as RestrictionJudge), TypeError);
      refusedWith(registerRestrictionJudge(w.notes, TERM, judge), "type_not_owned");
      refusedWith(registerRestrictionJudge(w.casesHold, CASE, judge), "restriction_judge_misplaced");
      assert.equal(value(registerRestrictionJudge(w.notes, NOTE, judge)), true);
      refusedWith(registerRestrictionJudge(w.notes, NOTE, judge), "restriction_judge_registered");
      const held = note(w);
      assert.throws(() => registerRestrictionJudge(w.notes, NOTE, judge), TypeError, "after the record serves");
      refusedWith(restrict(w, [held]), "restriction_not_allowed");
      assert.deepEqual(asked, [["ann", held]]);
      for (const said of [1, "yes", null, Promise.resolve(true)]) {
        answer = () => said;
        refusedWith(restrict(w, [held]), "restriction_not_allowed", String(said));
      }
      answer = () => {
        throw new Error("its own tables cannot be read");
      };
      refusedWith(restrict(w, [held]), "restriction_not_allowed");
      answer = () => true;
      asked.length = 0;
      refusedWith(restrict(w, [held], {}, w.ctx.assistant), "restriction_not_allowed", "the assistant");
      assert.deepEqual(asked, [], "only a member's own call is judged");
      const term = value(
        inTx(terms.store, (tx) =>
          promote(terms.hold, tx, w.ctx.ann, {
            target: { create: TERM, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("term", { schema: "term@1" }))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      const given = { bundles: [term.bundle], restrictedTo: [PROJECT_A], projects: [], reason: WHY };
      refusedWith(
        inTx(terms.store, (tx) => restrictBundles(terms.hold, tx, w.ctx.ann, given)),
        "restriction_not_allowed",
      );
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "what is restricted is from then on an id not held to who sees none of its projects, and is released and restricted again":
    async (s) => {
      const { w } = await started(s);
      const held = note(w);
      const seenBy = (ctx: CallContext) => readBundle(w.notes, ctx, held).ok;
      assert.deepEqual([seenBy(w.ctx.ann), seenBy(w.ctx.bo)], [true, true]);
      const { entries } = value(restrict(w, [held]));
      const at = entries[0]?.at;
      const entry = { bundle: held, restrictedTo: [PROJECT_A], by: actor("ann"), at, reason: WHY };
      assert.deepEqual(entries, [entry]);
      assert.deepEqual([seenBy(w.ctx.ann), seenBy(w.ctx.bo), seenBy(w.ctx.scheduler)], [true, false, true]);
      assert.deepEqual(wholeRestriction(w.notes, held), [PROJECT_A]);
      refusedWith(bundleHistory(w.notes, w.ctx.bo, held, 0, 5), "bundle_unknown");
      assert.deepEqual(value(bundleHistory(w.notes, w.ctx.ann, held, 0, 5)).restrictions, [entry]);
      assert.deepEqual(changesAfter(w.notes, null, 9, w.ctx.bo).changes, [], "its earlier changes go with it");
      assert.deepEqual(
        changesIn(w).map(({ change, restrictedTo, writer }) => [change, restrictedTo, writer?.writer]),
        [
          ["created", [PROJECT_A], "authored"],
          ["restricted", [PROJECT_A], "authored"],
        ],
      );
      refusedWith(restrict(w, [held]), "restriction_held");

      value(release(w, held));
      assert.deepEqual([seenBy(w.ctx.bo), wholeRestriction(w.notes, held)], [true, null]);
      value(restrict(w, [held], { restrictedTo: [PROJECT_B] }, w.ctx.bo));
      assert.deepEqual([seenBy(w.ctx.ann), seenBy(w.ctx.bo)], [false, true], "to other projects this time");
      assert.deepEqual(wholeRestriction(w.notes, held), [PROJECT_B]);
      assert.deepEqual(value(focusOf(w.notes, held)), [PROJECT_A, PROJECT_B], "a hold on either covers it");
      value(
        inTx(w.notesStore, (tx) => releaseRestriction(w.notes, tx, w.ctx.bo, { bundle: held, reason: "Now public." })),
      );
      const history = value(bundleHistory(w.notes, w.ctx.scheduler, held, 0, 5));
      assert.deepEqual(
        history.releases.map(({ restrictedTo, by, reason }) => [restrictedTo, by, reason]),
        [
          [[PROJECT_B], "bo", "Now public."],
          [[PROJECT_A], "ann", "They agreed."],
        ],
      );
      assert.deepEqual(
        history.restrictions.map(({ restrictedTo }) => restrictedTo),
        [[PROJECT_B], [PROJECT_A]],
      );
      assert.deepEqual(
        changesIn(w).map(({ change }) => change),
        ["created", "restricted", "released", "restricted", "released"],
      );
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "nothing is restricted that a bundle outside those projects cites, which is named only to who may see it": async (
    s,
  ) => {
    const { w, terms } = await started(s);
    const cited = (bundles: readonly Id<string>[], by: readonly Id<string>[], label: string) =>
      assert.deepEqual(restrict(w, bundles), { ok: false, code: "restriction_cited", citedBy: by }, label);
    const [byTeam, byHidden, byBoth, free] = [note(w), note(w), note(w), note(w)];
    const open = note(w, { references: [cites(byTeam)] });
    cited([byTeam], [open], "a bundle the whole team sees");
    caseIn(w, PROJECT_B, byHidden);
    cited([byHidden], [], "a case of a project Ann does not see: the code alone tells of it");
    const wider = termOf(w, terms, byBoth, [PROJECT_A, PROJECT_B], w.ctx.scheduler);
    cited([byBoth], [wider], "one some of whose readers would lose it");
    termOf(w, terms, free, [PROJECT_B], w.ctx.bo);
    cited([free], [], "one restricted to another project");
    cited([note(w), byTeam], [open], "all are restricted or none");
    assert.deepEqual(
      [byTeam, byHidden, byBoth, free].map((one) => wholeRestriction(w.notes, one)),
      [null, null, null, null],
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:75741y — Severing an edge discharges support, never connection
  "what those projects cite, what is restricted with it and an edge that is severed do not keep it open": async (s) => {
    const { w, terms } = await started(s);
    const held = note(w);
    caseIn(w, PROJECT_A, held);
    caseIn(w, PROJECT_B, held, "severed");
    termOf(w, terms, held, [PROJECT_A]);
    const copy = note(w, { references: [cites(held)] });
    assert.equal(restrict(w, [held]).ok, false);
    const { entries } = value(restrict(w, [held, copy, held]));
    assert.deepEqual(
      entries.map(({ bundle }) => bundle),
      [held, copy],
    );
    refusedWith(readBundle(w.notes, w.ctx.bo, copy), "bundle_unknown");
  },

  "what cannot be restricted as asked is refused and nothing is written": async (s) => {
    const { w, terms } = await started(s);
    const held = note(w);
    const asked = (more: Partial<Restricting>, ctx?: CallContext) => restrict(w, [held], more, ctx);
    refusedWith(asked({ restrictedTo: [] }), "restriction_malformed");
    refusedWith(asked({ restrictedTo: [PROJECT_B] }), "restriction_unseen");
    refusedWith(asked({ restrictedTo: [id("PRJ-2026-0009")] }, w.ctx.scheduler), "restriction_not_project");
    refusedWith(asked({ reason: "Two\nlines" }), "reason_missing");
    refusedWith(restrict(w, [held, id("NOTE-2026-0099")]), "bundle_unknown");
    const term = termOf(w, terms, held, [PROJECT_A]);
    refusedWith(restrict(w, [term]), "bundle_unknown", "held in another scope");
    assert.throws(() => restrict(w, []), TypeError);
    assert.throws(
      () =>
        inTx(caseStore(w), (tx) =>
          restrictBundles(w.cases, tx, w.ctx.ann, {
            bundles: [held],
            restrictedTo: [PROJECT_A],
            projects: [],
            reason: WHY,
          }),
        ),
      TypeError,
    );
    assert.deepEqual([wholeRestriction(w.notes, held), changesIn(w).length], [null, 1]);
  },

  "until a project reader is registered, a restriction by who sees every project is refused": async (s) => {
    const w = await world(s);
    value(registerRestrictionJudge(w.notes, NOTE, () => true));
    refusedWith(restrict(w, [note(w)], {}, w.ctx.scheduler), "projects_unreadable");
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a restriction and a release written before either was numbered stand as they did": async (s) => {
    const early = value(
      openStore(s.storage, value(parseStoreName("oakland-team")), testClock(), {
        fill: (bytes) => crypto.getRandomValues(bytes),
      }),
    );
    const tables = RECORD_PACKAGE.tables.map((table) =>
      table.name !== "restrictions" && table.name !== "releases"
        ? table
        : value(
            declareTable({
              name: table.name,
              mode: table.mode,
              key: ["bundle"],
              purge: table.purge,
              exportClass: table.exportClass,
              bundleColumn: table.bundleColumn,
              migrations: table.migrations.slice(0, 1),
            }),
          ),
    );
    const { corpus } = value(bindEveryScope(early, { ...RECORD_PACKAGE, tables }));
    const [kept, opened] = [id("NOTE-2026-0701"), id("NOTE-2026-0702")];
    const [restrictions, releases] = ["restrictions", "releases"].map((name) =>
      tables.find((table) => table.name === name),
    );
    assert.ok(restrictions && releases);
    value(
      transact(corpus, attribution(), (tx) => {
        for (const bundle of [kept, opened])
          value(append(tx, restrictions, { bundle, project: null, projects: JSON.stringify([PROJECT_A]) }));
        const release = {
          bundle: opened,
          project: null,
          owner_of: "",
          by_actor: "ann",
          at: "2026-12-20T08:00:00.000Z",
        };
        value(append(tx, releases, { ...release, reason: "They agreed." }));
        return { ok: true as const, value: true };
      }),
    );
    const w = await world(s);
    assert.deepEqual([wholeRestriction(w.notes, kept), wholeRestriction(w.notes, opened)], [[PROJECT_A], null]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "how anything stands is its own kind's reader's to say, a bundle's by its sight, and a row's untold with none":
    async (s) => {
      const { w } = await started(s);
      const [EVT, FCT] = ["EVT", "FCT"].map((prefix) => value(declareIdKind(prefix, "sequential", null, false)));
      assert.ok(EVT !== undefined && FCT !== undefined);
      const rows = {
        name: pkg("substrate-events"),
        scope: "meaning" as const,
        tables: [],
        idKinds: [EVT, FCT],
        dependsOn: [],
      };
      const hold = value(bindRecordPackage(w.record, w.stores.meaning, rows, []));
      for (const kind of [EVT, FCT]) value(registerRowKind(hold, kind, () => true));
      const [document, open] = [note(w), note(w)];
      const asked: LimitAsked = { documents: [document], within: [PROJECT_A], projects: [PROJECT_A] };
      const [event, fact] = [id("EVT-2026-0001"), id("FCT-2026-0001")];
      const all = (rows: Parameters<typeof standsOutside>[1]) =>
        [document, open, event, fact].map(standsOutside(w.notes, rows)(asked));
      assert.deepEqual(all({ EVT: () => () => "loses" }), ["goes", "apart", "loses", null]);
      // A reader may ask, of what its rows rest on, the very reader it is part of.
      const joined: Parameters<typeof standsOutside>[1] = {
        EVT: (given) => () => standsOutside(w.notes, joined)(given)(fact),
        FCT: (given) => () => standsOutside(w.notes, joined)(given)(document),
      };
      assert.deepEqual(all(joined), ["goes", "apart", "goes", "goes"]);
      assert.throws(() => all({ ZZZ: () => () => "apart" }), TypeError);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a bundle stands outside by its own sight, in whatever scope it is held": async (s) => {
    const { w, terms } = await started(s);
    const [document, open, released] = [note(w), note(w), note(w)];
    const within = termOf(w, terms, open, [PROJECT_A]);
    const wider = termOf(w, terms, open, [PROJECT_A, PROJECT_B], w.ctx.scheduler);
    const elsewhere = termOf(w, terms, open, [PROJECT_B], w.ctx.bo);
    value(restrict(w, [released]));
    value(release(w, released));
    const [theirs, others] = [caseIn(w, PROJECT_A, open), caseIn(w, PROJECT_B, open)];
    const asked: LimitAsked = { documents: [document], within: [PROJECT_A], projects: [PROJECT_A, PROJECT_B] };
    const stands = documentOutside(w.notes, asked);
    const each = [document, within, theirs, others, open, wider, elsewhere, released, id("NOTE-2026-0099")];
    assert.deepEqual(each.map(stands), [
      "goes",
      "hidden",
      "hidden",
      "apart",
      "apart",
      "apart",
      "apart",
      "apart",
      "apart",
    ]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what is seen by several things together stands as whoever needs them all is left": () => {
    const each: readonly (readonly [readonly StandsOutside[], StandsOutside])[] = [
      [[], "apart"],
      [["apart", "apart"], "apart"],
      [["apart", "loses"], "loses"],
      [["apart", "hidden"], "hidden"],
      [["apart", "goes"], "goes"],
      [["loses", "goes"], "goes"],
      // It rests on a document, and those outside see it no longer: neither `loses` nor `hidden` is true of it.
      [["loses", "hidden"], "goes"],
      [["hidden", "goes"], "goes"],
    ];
    for (const [on, stands] of each) assert.equal(outsideTogether(on), stands, on.join());
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what a package keeps rests outside where it draws on more than the documents, or where a bundle outside cites it":
    async (s) => {
      const { w, terms } = await started(s);
      const FCT = value(declareIdKind("FCT", "sequential", null, false));
      const facts = {
        name: pkg("substrate-facts"),
        scope: "meaning" as const,
        tables: [],
        idKinds: [FCT],
        dependsOn: [],
      };
      const hold = value(bindRecordPackage(w.record, w.stores.meaning, facts, []));
      value(registerRowKind(hold, FCT, () => true));
      const fact = id("FCT-2026-0001");
      const asked = (documents: readonly Id<string>[]): LimitAsked => ({
        documents,
        within: [PROJECT_A],
        projects: [PROJECT_A, PROJECT_B],
      });
      const [document, other] = [note(w), note(w)];
      const resting = (...on: readonly StandsOutside[]) => restingOutside(hold, asked([document]), [{ id: fact, on }]);
      assert.deepEqual(
        [resting("goes", "apart"), resting("goes", "loses"), resting("loses")],
        [[fact], [fact], [fact]],
        "kept on more than the documents",
      );
      assert.deepEqual(
        [resting(), resting("apart"), resting("hidden", "apart"), resting("goes"), resting("goes", "hidden")],
        [[], [], [], [], []],
        "on none of them, or on nothing besides and cited by nothing",
      );

      caseIn(w, PROJECT_A, fact);
      termOf(w, terms, fact, [PROJECT_A]);
      caseIn(w, PROJECT_B, fact, "severed");
      const beside = note(w, { references: [cites(fact)] });
      const both = restingOutside(hold, asked([document, beside]), [{ id: fact, on: ["goes"] }]);
      assert.deepEqual(both, [], "cited from those projects, by an edge severed, and by what is limited with it");

      const theirs = caseIn(w, PROJECT_B, fact);
      const wider = termOf(w, terms, fact, [PROJECT_A, PROJECT_B], w.ctx.scheduler);
      const outside = [beside, theirs, wider].sort();
      assert.deepEqual(resting("goes"), outside);
      assert.deepEqual(resting("goes", "hidden"), outside, "what is hidden already counts for nothing");
      assert.deepEqual(resting("hidden"), []);
      const kept = [
        { id: fact, on: ["goes"] },
        { id: other, on: ["goes", "apart"] },
      ] as const;
      assert.deepEqual(restingOutside(hold, asked([document]), kept), [...outside, other].sort());
      const many = Array.from({ length: 5_000 }, (_, i) => id(`FCT-2026-${10_000 + i}`));
      const amid = [...many, fact, ...many.map((one) => id(`${one}9`))].map((one) => ({
        id: one,
        on: ["goes"] as const,
      }));
      assert.deepEqual(restingOutside(hold, asked([document]), amid), outside, "found amid however many are kept");

      const written = inTx(w.notesStore, (tx) => {
        const fresh = value(
          promote(w.notes, tx, w.ctx.ann, {
            target: { create: NOTE, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("note", { references: [cites(fact)] }))],
            resolves: [],
          }),
        ) as Promoted;
        return { ok: true as const, value: [fresh.bundle, resting("goes")] as const };
      });
      const [fresh, found] = value(written);
      assert.ok(found.includes(fresh), "a citation of the caller's open transaction");
    },
});
