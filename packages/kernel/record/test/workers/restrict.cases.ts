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
  citedOutside,
  declareMechanicalOperation,
  deleteBundle,
  dependentsOf,
  focusOf,
  onProject,
  type Promoted,
  type Promotion,
  promote,
  RECORD_PACKAGE,
  type Restricting,
  type RestrictionJudge,
  readBundle,
  registerEdgeKind,
  registerFocusReader,
  registerProjectReader,
  registerReleaseJudge,
  registerRestrictionJudge,
  registerRowKind,
  releaseRestriction,
  restrictBundles,
  seenOutside,
  type VersionKey,
  type Widening,
  wholeRestriction,
  widenRestriction,
  withdrawEdges,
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
const accepted = { ok: true, value: true };

/** The world with whoever may restrict a note, and release one, judged so (anyone, unless told otherwise), and both
 *  projects read. */
async function started(s: DurableObjectState, judge: RestrictionJudge = () => true, releases = () => true) {
  const w = await world(s);
  const terms = bindTerms(w);
  const known = [PROJECT_A, PROJECT_B];
  value(registerProjectReader(w.record, (project) => (known.includes(project) ? { owners: [actor("ann")] } : null)));
  value(registerRestrictionJudge(w.notes, NOTE, judge));
  value(registerReleaseJudge(w.notes, NOTE, releases));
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

const widen = (w: World, bundle: Id<string>, more: Partial<Widening> = {}, ctx = w.ctx.ann) =>
  inTx(w.notesStore, (tx) =>
    widenRestriction(w.notes, tx, ctx, { bundle, projects: [PROJECT_B], reason: "They asked for it.", ...more }),
  );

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
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  "an owner withdraws the links the system wrote, from what the caller can't see too and untold, and never a member's own":
    async (s) => {
      const { w } = await started(s);
      const kind = value(registerEdgeKind(w.notes, "links_to", "The page links to it."));
      const operation = value(declareMechanicalOperation(w.notes, "link", ["references"]));
      const linked = (target: Id<string>, writer: Promotion["writer"]) =>
        (
          value(
            writeNote(w, {
              restrictedTo: [PROJECT_A],
              writer,
              fields: { references: [{ kind, target, status: "confirmed", note: "" }] },
            }),
          ) as Promoted
        ).bundle;
      const [byMachine, byMember] = [note(w), note(w)];
      const page = linked(byMachine, { writer: "mechanical", operation });
      const own = linked(byMember, { writer: "authored" });
      const limit = (bundle: Id<string>) => restrict(w, [bundle], { restrictedTo: [PROJECT_B] }, w.ctx.bo);
      const withdraw = (to: Id<string>) =>
        inTx(w.notesStore, (tx) => withdrawEdges(w.notes, tx, w.ctx.bo, { kind, to, operation }));
      refusedWith(limit(byMachine), "restriction_cited");

      const told = changesAfter(w.notes, null, 9, w.ctx.bo);
      assert.deepEqual([withdraw(byMachine), withdraw(byMember)], [accepted, accepted], "answered alike");
      assert.deepEqual(changesAfter(w.notes, null, 9, w.ctx.bo), told);
      value(limit(byMachine));

      assert.deepEqual(value(readBundle(w.notes, w.ctx.ann, page)).edges, []);
      const [latest] = value(bundleHistory(w.notes, w.ctx.ann, page, 0, 5)).revisions;
      assert.deepEqual([latest?.writer, latest?.by], [{ writer: "mechanical", operation }, "bo"]);
      assert.equal(value(readBundle(w.notes, w.ctx.ann, own)).edges.length, 1);
      refusedWith(limit(byMember), "restriction_cited");
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a link the system wrote is withdrawn where a member severed an earlier one, and from beside a member's own": async (
    s,
  ) => {
    const { w } = await started(s);
    const kind = value(registerEdgeKind(w.notes, "links_to", "The page links to it."));
    const operation = value(declareMechanicalOperation(w.notes, "link", ["references"]));
    const target = note(w);
    const edge = (status: string, words = "") => ({ kind, target, status, note: words });
    const write = (writer: Promotion["writer"], references: ReturnType<typeof edge>[], held?: Promoted) =>
      value(
        writeNote(w, {
          writer,
          fields: { references },
          ...(held === undefined ? {} : { target: { bundle: held.bundle, base: held.version } }),
        }),
      ) as Promoted;
    const member = { writer: "authored" } as const;
    const system = { writer: "mechanical", operation } as const;
    const severed = write(member, [edge("severed", "Not this one.")], write(member, [edge("confirmed")]));
    const anew = write(system, [edge("confirmed")], severed);
    const own = edge("confirmed", "I checked it.");
    const both = write(member, [edge("confirmed"), own], write(system, [edge("confirmed")]));

    const withdrawn = { kind, to: target, operation };
    assert.deepEqual(
      inTx(w.notesStore, (tx) => withdrawEdges(w.notes, tx, w.ctx.bo, withdrawn)),
      accepted,
    );
    assert.deepEqual(value(readBundle(w.notes, w.ctx.ann, anew.bundle)).edges, []);
    assert.deepEqual(value(readBundle(w.notes, w.ctx.ann, both.bundle)).edges, [own]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
      assert.equal(value(registerRestrictionJudge(w.notes, NOTE, judge)), true);
      const held = note(w);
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

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "what is restricted is from then on an id not held to who sees none of its projects, and is released and restricted again":
    async (s) => {
      const { w } = await started(s);
      const held = note(w);
      const seenBy = (ctx: CallContext) => readBundle(w.notes, ctx, held).ok;
      assert.deepEqual([seenBy(w.ctx.ann), seenBy(w.ctx.bo)], [true, true]);
      const { entries } = value(restrict(w, [held]));
      const at = entries[0]?.at;
      const entry = { bundle: held, widened: false, restrictedTo: [PROJECT_A], by: actor("ann"), at, reason: WHY };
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

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:m3nb22 — A count is a disclosure
  "a widened bundle is seen by the projects added too, and tells nobody of a project they do not see, released since or not":
    async (s) => {
      const { w } = await started(s);
      const target = note(w);
      const held = note(w, { references: [cites(target)] });
      value(restrict(w, [held]));
      w.clock.advance(1_000);
      const { entry } = value(widen(w, held, { projects: [PROJECT_B, PROJECT_A] }));
      assert.deepEqual(entry.restrictedTo, [], "Ann is told of no project she does not see");
      const restrictions = (ctx: CallContext) =>
        value(bundleHistory(w.notes, ctx, held, 0, 5)).restrictions.map((one) => [one.widened, one.restrictedTo]);
      const told = (ctx: CallContext) =>
        changesAfter(w.notes, null, 20, ctx)
          .changes.filter(({ bundle }) => bundle === held)
          .map(({ change, restrictedTo }) => [change, restrictedTo]);

      assert.deepEqual(wholeRestriction(w.notes, held), [PROJECT_A, PROJECT_B]);
      assert.deepEqual([w.ctx.ann, w.ctx.bo].map(restrictions), [[[false, [PROJECT_A]]], [[true, [PROJECT_B]]]]);
      assert.deepEqual(restrictions(w.ctx.scheduler), [
        [true, [PROJECT_B]],
        [false, [PROJECT_A]],
      ]);
      // Each change once, with the limits as they stand now.
      assert.deepEqual(told(w.ctx.ann), [
        ["created", [PROJECT_A]],
        ["restricted", [PROJECT_A]],
      ]);
      assert.deepEqual(
        told(w.ctx.bo).map(([change]) => change),
        ["created", "restricted", "widened"],
      );
      const both = [PROJECT_A, PROJECT_B];
      assert.deepEqual(
        changesIn(w)
          .filter(({ bundle }) => bundle === held)
          .map(({ change, restrictedTo, writer }) => [change, restrictedTo, writer?.writer]),
        ["created", "restricted", "widened"].map((change) => [change, both, "authored"]),
      );
      refusedWith(readBundle(w.notes, w.ctx.run, held), "bundle_unknown", "kept from AI where one of them is");
      assert.deepEqual(value(focusOf(w.notes, held)), both, "a hold on either covers it");
      const citing = (ctx: CallContext) => value(dependentsOf(w.notes, ctx, target)).map(({ from }) => from);
      assert.deepEqual([w.ctx.ann, w.ctx.bo, w.ctx.scheduler].map(citing), [[held], [held], [held]]);
      const cited = restrict(w, [target]);
      refusedWith(cited, "restriction_cited", "it is read by those of the project added");
      assert.deepEqual("citedBy" in cited && cited.citedBy, [], "nor told by this that there is one");

      value(release(w, held));
      assert.deepEqual([wholeRestriction(w.notes, held), readBundle(w.notes, w.ctx.bo, held).ok], [null, true]);
      assert.deepEqual(value(bundleHistory(w.notes, w.ctx.scheduler, held, 0, 5)).releases[0]?.restrictedTo, both);
      assert.deepEqual(
        told(w.ctx.ann).map(([change]) => change),
        ["created", "restricted", "released"],
        "nor of a project it was once widened to",
      );
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a restriction is widened by whom the release judge lets, or as far as all that the bundle was made of is seen":
    async (s) => {
      let lets = false;
      const { w, terms } = await started(
        s,
        () => true,
        () => lets,
      );
      const [held, open] = [note(w), note(w)];
      refusedWith(widen(w, open), "release_unrestricted");
      value(restrict(w, [held]));
      refusedWith(widen(w, held), "release_not_owner");
      lets = true;
      refusedWith(widen(w, held, {}, w.ctx.bo), "bundle_unknown", "who does not see it");
      refusedWith(widen(w, held, {}, w.ctx.scheduler), "release_not_owner", "no member's own call");
      refusedWith(widen(w, held, { projects: [] }), "restriction_malformed");
      refusedWith(widen(w, held, { projects: [id("PRJ-2026-0009")] }), "restriction_not_project");
      refusedWith(widen(w, held, { reason: "" }), "reason_missing");
      refusedWith(widen(w, held, { projects: [PROJECT_A] }), "restriction_covers");

      const made = termOf(w, terms, open, [PROJECT_A]);
      const follow = (follows: readonly Id<string>[]) =>
        inTx(terms.store, (tx) =>
          widenRestriction(terms.hold, tx, w.ctx.scheduler, {
            bundle: made,
            projects: [PROJECT_B],
            reason: "What it was made of was shared.",
            follows,
          }),
        );
      refusedWith(follow([open, held]), "release_not_owner", "one of the two is not seen there");
      refusedWith(follow([open, id("NOTE-2026-0099")]), "release_not_owner", "nor one that is not held");
      assert.throws(() => follow([]), TypeError);
      value(widen(w, held));
      assert.equal(value(follow([open, held])).entry.by, "scheduler");
      assert.equal(readBundle(w.notes, w.ctx.bo, made).ok, true);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
    termOf(w, terms, byBoth, [PROJECT_A, PROJECT_B], w.ctx.scheduler);
    cited([byBoth], [], "one some of whose readers would lose it, which Ann is shown as limited to her project alone");
    termOf(w, terms, free, [PROJECT_B], w.ctx.bo);
    cited([free], [], "one restricted to another project");
    cited([note(w), byTeam], [open], "all are restricted or none");
    assert.deepEqual(
      [byTeam, byHidden, byBoth, free].map((one) => wholeRestriction(w.notes, one)),
      [null, null, null, null],
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a bundle is seen from outside named projects by its own sight, in whatever scope it is held": async (s) => {
    const { w, terms } = await started(s);
    const [open, released] = [note(w), note(w)];
    const within = termOf(w, terms, open, [PROJECT_A]);
    const wider = termOf(w, terms, open, [PROJECT_A, PROJECT_B], w.ctx.scheduler);
    const elsewhere = termOf(w, terms, open, [PROJECT_B], w.ctx.bo);
    value(restrict(w, [released]));
    value(release(w, released));
    const [theirs, others] = [caseIn(w, PROJECT_A, open), caseIn(w, PROJECT_B, open)];
    const seen = (bundle: Id<string>) => seenOutside(w.notes, bundle, [PROJECT_A]);
    assert.deepEqual([within, theirs].map(seen), [false, false]);
    const seenStill = [others, open, wider, elsewhere, released, id("NOTE-2026-0099")];
    assert.deepEqual(seenStill.map(seen), [true, true, true, true, true, true]);
    // A gated deletion leaves a bundle's history seen as the bundle was.
    const removal = { bundle: theirs, base: `${theirs}#1` as VersionKey, reason: "A duplicate." };
    value(inTx(caseStore(w), (tx) => deleteBundle(w.cases, tx, w.ctx.ann, removal)));
    assert.equal(seen(theirs), false);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:75741y — Severing an edge discharges support, never connection
  "what cites given ids from outside a restriction is named once and in order, by edges that are not severed": async (
    s,
  ) => {
    const { w, terms } = await started(s);
    const FCT = value(declareIdKind("FCT", "sequential", null, false));
    const facts = {
      name: pkg("substrate-facts"),
      scope: "meaning" as const,
      tables: [],
      idKinds: [FCT],
      dependsOn: [],
    };
    value(registerRowKind(value(bindRecordPackage(w.record, w.stores.meaning, facts, [])), FCT, () => true));
    const [fact, other] = [id("FCT-2026-0001"), id("FCT-2026-0002")];
    const cited = (ids: readonly Id<string>[], bundles: readonly Id<string>[] = []) =>
      citedOutside(w.notes, ids, { bundles, restrictedTo: [PROJECT_A], projects: [PROJECT_A, PROJECT_B] });
    assert.deepEqual(cited([fact]), []);
    caseIn(w, PROJECT_A, fact);
    termOf(w, terms, fact, [PROJECT_A]);
    caseIn(w, PROJECT_B, fact, "severed");
    const beside = note(w, { references: [cites(fact), cites(other)] });
    assert.deepEqual(cited([fact], [beside]), [], "from those projects, by an edge severed, and restricted with it");

    const theirs = caseIn(w, PROJECT_B, fact);
    const wider = termOf(w, terms, fact, [PROJECT_A, PROJECT_B], w.ctx.scheduler);
    const outside = [beside, theirs, wider].sort();
    assert.deepEqual(cited([fact, other]), outside);
    const many = Array.from({ length: 5_000 }, (_, i) => id(`FCT-2026-${10_000 + i}`));
    const amid = [...many, fact, ...many.map((one) => id(`${one}9`))];
    assert.deepEqual(cited(amid), outside, "found amid however many are asked about");

    const written = inTx(w.notesStore, (tx) => {
      const fresh = value(
        promote(w.notes, tx, w.ctx.ann, {
          target: { create: NOTE, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { references: [cites(fact)] }))],
          resolves: [],
        }),
      ) as Promoted;
      return { ok: true as const, value: [fresh.bundle, cited([fact])] as const };
    });
    const [fresh, found] = value(written);
    assert.ok(found.includes(fresh), "a citation of the caller's open transaction");
  },
});
