// What the record tells a caller who only reads a project, as an administrator does who hasn't joined it: that project's
// own work, and nothing that is limited to it in confidence, in any read, page, count or name; and which of both a limit
// is, by what its type says of itself.
import assert from "node:assert/strict";
import { declareIdKind, type Id, type IdKind, type ObjectTypeName, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, Sight } from "@civicsmith/kernel-ops";
import { bindPackage, type PackageDeclaration } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  agedFlags,
  auditPage,
  bindRecordPackage,
  bundleHistory,
  cascade,
  changesAfter,
  deleteBundle,
  dependentsOf,
  heldAndVisible,
  kindsOfOwnWork,
  limitLetsIn,
  type Promoted,
  promote,
  readBundle,
  registerProjectReader,
  restrictBundles,
} from "../../contract.ts";
import {
  actor,
  bindTerms,
  cites,
  documentOf,
  id,
  inline,
  inTx,
  PROJECT_A,
  PROJECT_B,
  pkg,
  refusedWith,
  typeOf,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const DEED: IdKind<string> = value(declareIdKind("DEED", "sequential", null, false));
const DEEDS: PackageDeclaration<"meaning"> = {
  name: pkg("slice-deeds"),
  scope: "meaning",
  tables: [],
  idKinds: [DEED],
  dependsOn: [],
};
type Limited = { readonly restrictedTo?: readonly Id<string>[]; readonly capturedFrom?: readonly Id<string>[] };

/** The world with terms, which say nothing of their limits, as papers do; and deeds, a project's own work. */
async function started(s: DurableObjectState) {
  const w = await world(s);
  const known = [PROJECT_A, PROJECT_B];
  value(registerProjectReader(w.record, (project) => (known.includes(project) ? { owners: [actor("ann")] } : null)));
  const packages = {
    term: bindTerms(w),
    deed: {
      store: value(bindPackage(w.store, DEEDS)),
      hold: value(bindRecordPackage(w.record, w.stores.meaning, DEEDS, [typeOf("deed", DEED, "own_work")])),
    },
  };
  const write = (
    type: "term" | "deed",
    limited: Limited,
    ctx: CallContext = w.ctx.ann,
    cited: readonly string[] = [],
  ) =>
    inTx(packages[type].store, (tx) =>
      promote(packages[type].hold, tx, ctx, {
        target: { create: type as ObjectTypeName, year: 2026, slug: null, ...limited },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf(type, { references: cited.map((one) => cites(one)) }))],
        resolves: [],
      }),
    );
  return { w, ...packages, write };
}
/** A note that everybody sees, and a deed and a term that cite it, both limited to project A. */
async function both(s: DurableObjectState) {
  const made = await started(s);
  const note = value(writeNote(made.w)) as Promoted;
  const limited = { restrictedTo: [PROJECT_A] };
  const deed = value(made.write("deed", limited, made.w.ctx.ann, [note.bundle])) as Promoted;
  const term = value(made.write("term", limited, made.w.ctx.ann, [note.bundle])) as Promoted;
  return { ...made, note: note.bundle, one: { deed, term } };
}
const remove = (
  w: World,
  { store, hold }: Awaited<ReturnType<typeof started>>["term"],
  { bundle, version }: Promoted,
) =>
  value(
    inTx(store, (tx) => deleteBundle(hold, tx, w.ctx.ann, { bundle, base: version, reason: "It was a duplicate." })),
  );

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:cpep47 — Administrators and the founder see every discoverable project in full
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:m3nb22 — A count is a disclosure
  "who only reads a project sees its own work, and what is limited to it in confidence nowhere, in no page, count or name":
    async (s) => {
      const { w, deed, term, note, one } = await both(s);
      const [deeds, terms] = [one.deed.bundle, one.term.bundle];
      /** What a caller is told of the two: each read of one, then each list of both. */
      const told = async (ctx: CallContext) => ({
        read: [deeds, terms].map((bundle) => readBundle(term.hold, ctx, bundle).ok),
        held: [deeds, terms].map((bundle) => heldAndVisible(w.notes, ctx, bundle).ok),
        history: [deeds, terms].map((bundle) => bundleHistory(term.hold, ctx, bundle, 0, 10).ok),
        citing: value(dependentsOf(w.notes, ctx, note)).map(({ from }) => from),
        changed: changesAfter(term.hold, null, 50, ctx).changes.map(({ bundle }) => bundle),
        pagedTo: (await auditPage(w.record, ctx, async (_: Sha256Hex) => true, [], 0, 2)).next,
      });
      assert.deepEqual(await told(w.ctx.ann), {
        ...{ read: [true, true], held: [true, true], history: [true, true] },
        ...{ citing: [deeds, terms], changed: [deeds, terms], pagedTo: 2 },
      });
      assert.deepEqual(await told(w.ctx.fay), {
        ...{ read: [true, false], held: [true, false], history: [true, false] },
        ...{ citing: [deeds], changed: [deeds], pagedTo: null },
      });
      assert.deepEqual(await told(w.ctx.bo), {
        ...{ read: [false, false], held: [false, false], history: [false, false] },
        ...{ citing: [], changed: [], pagedTo: null },
      });

      const flagged = (ctx: CallContext) =>
        value(inTx(term.store, (tx) => cascade(term.hold, tx, ctx, { cause: "source_status", source: note }))).flagged;
      assert.deepEqual([flagged(w.ctx.fay), flagged(w.ctx.ann)], [[deeds], [deeds, terms]]);
      w.clock.advance(1000);
      const flags = (ctx: CallContext) => agedFlags(term.hold, ctx, 0, 0, 100).flags.map(({ bundle }) => bundle);
      assert.deepEqual([flags(w.ctx.fay), flags(w.ctx.ann)], [[deeds], [deeds, terms]]);

      remove(w, deed, one.deed);
      remove(w, term, one.term);
      assert.deepEqual((await told(w.ctx.ann)).history, [true, true]);
      assert.deepEqual((await told(w.ctx.fay)).history, [true, false]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "what is limited in confidence is limited to projects that its caller joined, and own work to any they see": async (
    s,
  ) => {
    const { w, one, note, term, write } = await both(s);
    refusedWith(write("term", { restrictedTo: [PROJECT_A] }, w.ctx.fay), "restriction_unseen");
    refusedWith(write("term", { restrictedTo: [PROJECT_A, PROJECT_B] }, w.ctx.fay), "restriction_unseen");
    refusedWith(write("term", { capturedFrom: [one.term.bundle] }, w.ctx.fay), "restriction_unseen");
    const shared = value(write("term", { restrictedTo: [PROJECT_A, PROJECT_B] }, w.ctx.scheduler)) as Promoted;
    assert.equal(heldAndVisible(w.notes, w.ctx.fay, shared.bundle).ok, true, "they joined one of its projects");
    // What is taken from it may name each project that it is shown as limited to, the one that they only read included.
    const named = [PROJECT_A, PROJECT_B];
    const taken = value(write("term", { restrictedTo: named, capturedFrom: [shared.bundle] }, w.ctx.fay)) as Promoted;
    assert.deepEqual(value(readBundle(term.hold, w.ctx.fay, taken.bundle)).restrictedTo, named);
    refusedWith(write("term", { restrictedTo: named, capturedFrom: [note] }, w.ctx.fay), "restriction_unseen");
    value(write("term", { restrictedTo: [PROJECT_B] }, w.ctx.fay));
    value(write("deed", { restrictedTo: [PROJECT_A] }, w.ctx.fay));

    const limit = (project: Id<string>) =>
      inTx(w.notesStore, (tx) =>
        restrictBundles(w.notes, tx, w.ctx.fay, {
          ...{ bundles: [note], restrictedTo: [project], projects: [PROJECT_A, PROJECT_B] },
          reason: "It was given to me in confidence.",
        }),
      );
    refusedWith(limit(PROJECT_A), "restriction_unseen");
    refusedWith(limit(PROJECT_B), "restriction_not_allowed");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "a limit is judged alike of a bundle that isn't held, and one of a kind that no type is of is a confidence": async (
    s,
  ) => {
    const { term } = await started(s);
    assert.deepEqual(kindsOfOwnWork(term.hold), ["DEED"]);
    const letsIn = (sight: Sight, to: readonly Id<string>[]) =>
      ["DEED-2026-0009", "TERM-2026-0009", "GONE-2026-0009", "DEED"].map((bundle) =>
        limitLetsIn(term.hold, sight, id(bundle), to),
      );
    const all: Sight = { projects: "all", skeleton: [], administers: false };
    const reads: Sight = {
      projects: [PROJECT_A, PROJECT_B],
      skeleton: [],
      administers: true,
      readsOnly: [PROJECT_A],
    };
    const away: Sight = { projects: [PROJECT_A], skeleton: [], administers: false, keptAway: [PROJECT_B] };
    assert.deepEqual(letsIn(all, [PROJECT_A]), [true, true, true, true]);
    assert.deepEqual(letsIn(reads, [PROJECT_A]), [true, false, false, false]);
    assert.deepEqual(letsIn(reads, [PROJECT_A, PROJECT_B]), [true, true, true, true]);
    assert.deepEqual(letsIn(away, [PROJECT_A]), [true, true, true, true]);
    assert.deepEqual(letsIn(away, [PROJECT_A, PROJECT_B]), [false, false, false, false]);
    assert.deepEqual(letsIn(away, [PROJECT_B]), [false, false, false, false]);
  },
});
