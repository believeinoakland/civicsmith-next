// A team-wide bundle whose sight is restricted to named projects (harvest map §6 item 272): a confidential policy's
// norm bundle in the meaning scope, seen only by a caller who sees one of its projects, and to any other answered
// exactly as an id not held and counted nowhere: through every read, its history and dependents, the change feed, the
// flags and citations a write names, the gate and its checks, judging, replays and the audit; released to the team
// only by an owner of one of its projects, with a reason, for good.
import assert from "node:assert/strict";
import type { Id, ObjectTypeName, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, PackageStore } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  agedFlags,
  annotate,
  annotationsOf,
  auditPage,
  bundleHistory,
  type Change,
  cascade,
  changeState,
  changesAfter,
  classifyDivergence,
  type Diverged,
  deleteBundle,
  dependentsOf,
  type FeedPosition,
  type Finding,
  flagOn,
  judge,
  onProject,
  type ProjectReader,
  type Promoted,
  type Promotion,
  promote,
  type RecordHold,
  type ReleaseJudge,
  readBundle,
  readFile,
  registerAuditCheck,
  registerCheck,
  registerProjectReader,
  registerReleaseJudge,
  releaseRestriction,
  type StateName,
  type VersionKey,
} from "../../contract.ts";
import {
  actor,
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
  refusedWith,
  value,
  type World,
  world,
} from "./support.ts";

const TERM = "term" as ObjectTypeName;
const NOTE = "note" as ObjectTypeName;
const CASE = "case" as ObjectTypeName;

type Terms = { readonly store: PackageStore; readonly hold: RecordHold };

/** The projects as the test's project reader reads them: ann owns A, carol owns B. */
const OWNERS: Readonly<Record<string, readonly Actor[]>> = {
  [PROJECT_A]: [actor("ann")],
  [PROJECT_B]: [actor("carol")],
};
const projects: ProjectReader = (project) => {
  const owners = OWNERS[project];
  return owners === undefined ? null : { owners };
};

/** The world with the terms bound and, unless asked otherwise, the project reader registered, as at startup. */
async function started(s: DurableObjectState, options: { readonly reader?: boolean } = {}) {
  const w = await world(s);
  const terms = bindTerms(w);
  if (options.reader !== false) value(registerProjectReader(w.record, projects));
  return { w, terms };
}

/** A term's creation, restricted to the projects given (none when absent). */
function creation(restrictedTo?: readonly Id<string>[], fields: Fields = {}): Promotion {
  return {
    target:
      restrictedTo === undefined
        ? { create: TERM, year: 2026, slug: null }
        : { create: TERM, year: 2026, slug: null, restrictedTo },
    writer: { writer: "authored" },
    files: [inline("bundle.md", documentOf("term", { schema: "term@1", ...fields }))],
    resolves: [],
  };
}

/** A term's creation as captured from the bundles given, restricted to the projects given. */
const from = (capturedFrom: readonly Id<string>[], restrictedTo?: readonly Id<string>[]): Promotion => {
  const plain = creation(restrictedTo);
  return { ...plain, target: { ...plain.target, capturedFrom } as Promotion["target"] };
};

/** A term created by the caller given (ann when none). */
function term(
  w: World,
  terms: Terms,
  restrictedTo?: readonly Id<string>[],
  fields: Fields = {},
  ctx: CallContext = w.ctx.ann,
) {
  return inTx(terms.store, (tx) => promote(terms.hold, tx, ctx, creation(restrictedTo, fields)));
}

const landed = (outcome: ReturnType<typeof term>): Promoted => value(outcome) as Promoted;

function note(w: World, fields: Fields = {}): Promoted {
  return value(
    inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("note", fields))],
        resolves: [],
      }),
    ),
  ) as Promoted;
}

function revise(w: World, terms: Terms, bundle: Id<string>, base: VersionKey, ctx: CallContext, fields: Fields = {}) {
  return inTx(terms.store, (tx) =>
    promote(terms.hold, tx, ctx, {
      target: { bundle, base },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf("term", { schema: "term@1", id: bundle, title: "Revised", ...fields }))],
      resolves: [],
    }),
  );
}

function retire(terms: Terms, ctx: CallContext, bundle: Promoted) {
  return inTx(terms.store, (tx) =>
    changeState(terms.hold, tx, ctx, {
      bundle: bundle.bundle,
      base: bundle.version,
      to: "retired" as StateName,
      reason: "No longer used.",
    }),
  );
}

const codes = (findings: readonly Finding[]) => findings.map((finding) => finding.code).sort();
const outcomeOf = (outcome: {
  readonly ok: boolean;
  readonly code?: string;
  readonly findings?: readonly Finding[];
}) => (outcome.ok ? "ok" : `${outcome.code}:${codes(outcome.findings ?? []).join(",")}`);

export const Cases = casesObject({
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "a bundle captured from others is limited to every project they are, one its creator does not see among them, untold":
    async (s) => {
      const { w, terms } = await started(s);
      const written = (promotion: Promotion, ctx = w.ctx.ann) =>
        inTx(terms.store, (tx) => promote(terms.hold, tx, ctx, promotion));
      const both = landed(term(w, terms, [PROJECT_A, PROJECT_B], {}, w.ctx.scheduler)).bundle;
      const open = landed(term(w, terms)).bundle;
      const limits = (promotion: Promotion) => {
        const made = landed(written(promotion));
        assert.ok(!JSON.stringify(made).includes(PROJECT_B));
        assert.deepEqual(value(readBundle(terms.hold, w.ctx.ann, made.bundle)).restrictedTo, [PROJECT_A]);
        refusedWith(readBundle(terms.hold, w.ctx.run, made.bundle), "bundle_unknown", "B keeps its material from AI");
        return value(readBundle(terms.hold, w.ctx.scheduler, made.bundle)).restrictedTo;
      };
      assert.deepEqual(limits(from([both], [PROJECT_A])), [PROJECT_A, PROJECT_B]);
      assert.deepEqual(limits(from([both, open])), [PROJECT_A, PROJECT_B], "though it asks for none");
      const free = landed(written(from([open]))).bundle;
      assert.equal(value(readBundle(terms.hold, w.ctx.scheduler, free)).restrictedTo, null);
      const secret = landed(term(w, terms, [PROJECT_A])).bundle;
      refusedWith(written(from([secret]), w.ctx.bo), "restriction_unseen");
      refusedWith(written(from([id("TRM-2026-9999")]), w.ctx.bo), "restriction_unseen", "as one not held");
      refusedWith(written(from("TRM" as never)), "restriction_malformed");
      refusedWith(written(from([7 as never])), "restriction_malformed");
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a team-wide bundle restricted to named projects is read only by a caller who sees one of them, and shows each only the projects it sees":
    async (s) => {
      const { w, terms } = await started(s);
      const open = landed(term(w, terms));
      const secret = landed(term(w, terms, [PROJECT_A]));
      const both = landed(term(w, terms, [PROJECT_B, PROJECT_A], {}, w.ctx.scheduler));

      assert.equal(value(readBundle(terms.hold, w.ctx.bo, open.bundle)).restrictedTo, null);
      const seen = value(readBundle(terms.hold, w.ctx.ann, secret.bundle));
      assert.deepEqual(seen.restrictedTo, [PROJECT_A]);
      assert.equal(seen.project, null, "still team-wide, recorded under no project");
      assert.deepEqual(value(readBundle(terms.hold, w.ctx.scheduler, secret.bundle)).restrictedTo, [PROJECT_A]);
      refusedWith(
        readBundle(terms.hold, w.ctx.bo, secret.bundle),
        "bundle_unknown",
        "a skeleton of the project is not sight",
      );
      assert.deepEqual(value(readBundle(terms.hold, w.ctx.bo, both.bundle)).restrictedTo, [PROJECT_B], "bo sees B");
      assert.deepEqual(value(readBundle(terms.hold, w.ctx.ann, both.bundle)).restrictedTo, [PROJECT_A], "ann sees A");
      assert.deepEqual(value(readBundle(terms.hold, w.ctx.scheduler, both.bundle)).restrictedTo, [
        PROJECT_B,
        PROJECT_A,
      ]);

      assert.equal(value(readFile(terms.hold, w.ctx.ann, secret.bundle, "bundle.md")).file.path, "bundle.md");
      refusedWith(readFile(terms.hold, w.ctx.bo, secret.bundle, "bundle.md"), "bundle_unknown");
      assert.deepEqual(value(annotationsOf(terms.hold, w.ctx.ann, secret.bundle)), []);
      refusedWith(annotationsOf(terms.hold, w.ctx.bo, secret.bundle), "bundle_unknown");
      assert.equal(value(bundleHistory(terms.hold, w.ctx.ann, secret.bundle, 0, 10)).revisions.length, 1);
      refusedWith(bundleHistory(terms.hold, w.ctx.bo, secret.bundle, 0, 10), "bundle_unknown");
    },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "a bundle limited to a project whose material is kept from the caller is an id not held to it, whatever else it is limited to":
    async (s) => {
      const { w, terms } = await started(s);
      const [ann, run] = [w.ctx.ann, w.ctx.run];
      const cited = landed(term(w, terms));
      const fields = { references: [cites(cited.bundle)] };
      const own = landed(term(w, terms, [PROJECT_A], fields));
      const both = landed(term(w, terms, [PROJECT_A, PROJECT_B], fields, w.ctx.scheduler));
      const answers = (ctx: CallContext) => ({
        read: [cited, own, both].map(({ bundle }) => readBundle(terms.hold, ctx, bundle).ok),
        history: bundleHistory(terms.hold, ctx, both.bundle, 0, 10).ok,
        dependents: value(dependentsOf(terms.hold, ctx, cited.bundle)).map(({ from }) => from),
        changes: changesAfter(terms.hold, null, 10, ctx).changes.map(({ bundle }) => bundle),
      });
      const sorted = (ids: readonly string[]) => [...ids].sort();
      const [member, assistant] = [answers(ann), answers(run)];
      assert.deepEqual(
        [member.read, assistant.read],
        [
          [true, true, true],
          [true, true, false],
        ],
      );
      assert.deepEqual([member.history, assistant.history], [true, false]);
      assert.deepEqual(sorted(member.dependents), sorted([own.bundle, both.bundle]));
      assert.deepEqual(assistant.dependents, [own.bundle]);
      assert.deepEqual(member.changes, [cited.bundle, own.bundle, both.bundle]);
      assert.deepEqual(assistant.changes, [cited.bundle, own.bundle]);
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a restriction is kept: a revision keeps it, a replayed creation may carry it, and its history after a gated deletion is seen as the bundle was":
    async (s) => {
      const { w, terms } = await started(s);
      const secret = landed(term(w, terms, [PROJECT_A]));
      const revised = landed(revise(w, terms, secret.bundle, secret.version, w.ctx.ann));
      const view = value(readBundle(terms.hold, w.ctx.ann, secret.bundle));
      assert.equal(view.version, revised.version);
      assert.deepEqual(view.restrictedTo, [PROJECT_A]);
      refusedWith(readBundle(terms.hold, w.ctx.bo, secret.bundle), "bundle_unknown");

      const replayed = landed(
        inTx(terms.store, (tx) =>
          promote(terms.hold, tx, w.ctx.scheduler, {
            target: { replay: TERM, id: id("TERM-2020-0007"), restrictedTo: [PROJECT_A] },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("term", { schema: "term@1", id: "TERM-2020-0007" }))],
            resolves: [],
          }),
        ),
      );
      assert.deepEqual(value(readBundle(terms.hold, w.ctx.ann, replayed.bundle)).restrictedTo, [PROJECT_A]);
      refusedWith(readBundle(terms.hold, w.ctx.bo, replayed.bundle), "bundle_unknown");

      value(
        inTx(terms.store, (tx) =>
          deleteBundle(terms.hold, tx, w.ctx.ann, {
            bundle: secret.bundle,
            base: revised.version,
            reason: "Withdrawn by its source.",
          }),
        ),
      );
      refusedWith(readBundle(terms.hold, w.ctx.ann, secret.bundle), "bundle_unknown", "deleted");
      const history = value(bundleHistory(terms.hold, w.ctx.ann, secret.bundle, 0, 10));
      assert.equal(history.deletion?.reason, "Withdrawn by its source.");
      assert.equal(history.revisions.length, 2);
      assert.deepEqual([history.releases, history.restrictions], [[], []]);
      refusedWith(bundleHistory(terms.hold, w.ctx.bo, secret.bundle, 0, 10), "bundle_unknown");
      assert.equal(value(bundleHistory(terms.hold, w.ctx.operator, secret.bundle, 0, 10)).revisions.length, 2);
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a caller who may not see a restricted bundle can write nothing to it, as if it were not held": async (s) => {
    const { w, terms } = await started(s);
    const secret = landed(term(w, terms, [PROJECT_A]));
    refusedWith(revise(w, terms, secret.bundle, secret.version, w.ctx.bo), "bundle_unknown", "a revision");
    refusedWith(
      inTx(terms.store, (tx) => annotate(terms.hold, tx, w.ctx.bo, secret.bundle, "Is this current?")),
      "bundle_unknown",
      "an annotation",
    );
    refusedWith(retire(terms, w.ctx.bo, secret), "bundle_unknown", "a state change");
    refusedWith(
      inTx(terms.store, (tx) =>
        deleteBundle(terms.hold, tx, w.ctx.bo, { bundle: secret.bundle, base: secret.version, reason: "Gone." }),
      ),
      "bundle_unknown",
      "a gated deletion",
    );
    refusedWith(
      inTx(terms.store, (tx) => cascade(terms.hold, tx, w.ctx.bo, { cause: "source_status", source: secret.bundle })),
      "bundle_unknown",
      "a cascade from it",
    );
    refusedWith(
      inTx(terms.store, (tx) =>
        releaseRestriction(terms.hold, tx, w.ctx.bo, { bundle: secret.bundle, reason: "Now public." }),
      ),
      "bundle_unknown",
      "a release",
    );
    refusedWith(
      judge(terms.hold, w.ctx.bo, {
        target: { bundle: secret.bundle, base: secret.version },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("term", { schema: "term@1", id: secret.bundle }))],
        resolves: [],
      }),
      "bundle_unknown",
      "judging a revision",
    );
    landed(revise(w, terms, secret.bundle, secret.version, w.ctx.ann));
    const branch = value(revise(w, terms, secret.bundle, secret.version, w.ctx.ann)) as Diverged;
    assert.equal(branch.landed, "diverged");
    assert.equal(
      value(classifyDivergence(terms.hold, w.ctx.ann, secret.bundle, branch.branch)).divergence,
      "overlapping",
    );
    refusedWith(classifyDivergence(terms.hold, w.ctx.bo, secret.bundle, branch.branch), "bundle_unknown");
    assert.equal(value(readBundle(terms.hold, w.ctx.ann, secret.bundle)).openAnnotations, 0, "nothing was written");
  },

  // canon:aj9ta0 — Every edge's target resolves
  // canon:1zq178 — A retired object is not citable by any path
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "to a writer who may not see it, a restricted bundle is an id not held: citing it, live, retired or deleted, is refused as an unknown id is, in promote and judge alike, and a check reads nothing of it":
    async (s) => {
      const { w, terms } = await started(s);
      value(
        registerCheck(terms.hold, {
          name: "reads_its_targets",
          invariant: 14,
          appliesTo: "every",
          scopes: ["meaning"],
          readsAcross: [],
          codes: ["target_read"],
          judge: (subject, read) =>
            subject.edges
              .filter((edge) => read(edge.target) !== null)
              .map(() => ({ code: "target_read", severity: "warning" as const, path: null })),
        }),
      );
      const secret = landed(term(w, terms, [PROJECT_A]));
      const retired = landed(term(w, terms, [PROJECT_A]));
      value(retire(terms, w.ctx.ann, retired));
      const removed = landed(term(w, terms, [PROJECT_A]));
      value(
        inTx(terms.store, (tx) =>
          deleteBundle(terms.hold, tx, w.ctx.ann, { bundle: removed.bundle, base: removed.version, reason: "Gone." }),
        ),
      );
      const citing = (target: string) => creation(undefined, { references: [cites(target)] });
      const unknown = "TERM-2026-0099";
      const asUnknown = outcomeOf(inTx(terms.store, (tx) => promote(terms.hold, tx, w.ctx.bo, citing(unknown))));
      assert.equal(asUnknown, "checks_failed:edge_target_unresolved");
      for (const target of [secret.bundle, retired.bundle, removed.bundle]) {
        const promoted = inTx(terms.store, (tx) => promote(terms.hold, tx, w.ctx.bo, citing(target)));
        assert.equal(outcomeOf(promoted), asUnknown, `bo citing ${target}`);
        assert.deepEqual(
          codes(value(judge(terms.hold, w.ctx.bo, citing(target)))),
          codes(value(judge(terms.hold, w.ctx.bo, citing(unknown)))),
          `bo judging a citation of ${target}`,
        );
      }
      // To a writer who sees it, it is cited as any bundle is, and the check reads it.
      assert.deepEqual(codes(value(judge(terms.hold, w.ctx.ann, citing(secret.bundle)))), ["target_read"]);
      assert.deepEqual(codes(value(judge(terms.hold, w.ctx.ann, citing(retired.bundle)))), [
        "edge_target_retired",
        "target_read",
      ]);
    },

  // canon:aj9ta0 — Every edge's target resolves
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a writer who may not see what a bundle cites may still revise it with that citation carried, and adds none of their own":
    async (s) => {
      const { w, terms } = await started(s);
      const [secret, other] = [landed(term(w, terms, [PROJECT_A])), landed(term(w, terms, [PROJECT_A]))];
      const open = landed(term(w, terms, undefined, { references: [cites(secret.bundle)] }));
      const carried = value(
        revise(w, terms, open.bundle, open.version, w.ctx.bo, {
          references: [cites(secret.bundle)],
          title: "Reworded",
        }),
      ) as Promoted;
      assert.equal(carried.landed, "promoted");
      const added = revise(w, terms, open.bundle, carried.version, w.ctx.bo, {
        references: [cites(secret.bundle), cites(other.bundle)],
      });
      assert.equal(outcomeOf(added), "checks_failed:edge_target_unresolved");
    },

  // canon:5mzwff — A replayed creation carries the past's bytes verbatim
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a replay is refused alike to a caller who does not see every project, whether or not its id is held": async (s) => {
    const { w, terms } = await started(s);
    const secret = landed(term(w, terms, [PROJECT_A]));
    const replaying = (replayed: string): Promotion => ({
      target: { replay: TERM, id: id(replayed) },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf("term", { schema: "term@1", id: replayed }))],
      resolves: [],
    });
    for (const replayed of [secret.bundle, "TERM-2026-0050"]) {
      for (const ctx of [w.ctx.bo, w.ctx.ann]) {
        refusedWith(
          inTx(terms.store, (tx) => promote(terms.hold, tx, ctx, replaying(replayed))),
          "replay_unsighted",
          `${ctx.caller} replaying ${replayed}`,
        );
        refusedWith(judge(terms.hold, ctx, replaying(replayed)), "replay_unsighted", `${ctx.caller} judging it`);
      }
    }
    refusedWith(
      inTx(terms.store, (tx) => promote(terms.hold, tx, w.ctx.scheduler, replaying(secret.bundle))),
      "id_held",
      "to a caller who sees every project, a held id is held",
    );
    const fresh = inTx(terms.store, (tx) => promote(terms.hold, tx, w.ctx.scheduler, replaying("TERM-2026-0050")));
    assert.equal(landed(fresh).bundle, "TERM-2026-0050");
  },

  // canon:qa6me6 — An edge is written on the object that depends on its target
  // canon:tnxf4b — The removal of cited material is never silent
  "a restricted dependent is named, among dependents and flags, only to a caller who may see it, and is flagged all the same":
    async (s) => {
      const { w, terms } = await started(s);
      const source = note(w);
      const shared = landed(term(w, terms));
      const citer = landed(term(w, terms, [PROJECT_A], { references: [cites(source.bundle), cites(shared.bundle)] }));

      const from = (edges: readonly { readonly from: Id<string> }[]) => edges.map((edge) => edge.from);
      assert.deepEqual(from(value(dependentsOf(w.notes, w.ctx.ann, source.bundle))), [citer.bundle]);
      assert.deepEqual(from(value(dependentsOf(w.notes, w.ctx.bo, source.bundle))), []);
      assert.deepEqual(from(value(dependentsOf(terms.hold, w.ctx.ann, shared.bundle))), [citer.bundle]);
      assert.deepEqual(from(value(dependentsOf(terms.hold, w.ctx.bo, shared.bundle))), []);

      // In the same scope: flagged, and named only to a caller who may see it.
      const flaggedFor = (ctx: CallContext) =>
        value(
          inTx(terms.store, (tx) => cascade(terms.hold, tx, ctx, { cause: "source_status", source: shared.bundle })),
        ).flagged;
      assert.deepEqual(flaggedFor(w.ctx.bo), []);
      assert.deepEqual(flaggedFor(w.ctx.ann), [citer.bundle]);
      w.clock.advance(1000);
      const flags = (ctx: CallContext) => agedFlags(terms.hold, ctx, 0, 0, 100).flags.map((flag) => flag.bundle);
      assert.deepEqual(flags(w.ctx.scheduler), [citer.bundle], "flagged by bo's cascade too");
      assert.deepEqual(flags(w.ctx.bo), []);
      assert.deepEqual(flags(w.ctx.ann), [citer.bundle]);
      assert.deepEqual(value(flagOn(terms.hold, w.ctx.ann, citer.bundle))?.event.source, shared.bundle);
      assert.equal(value(flagOn(terms.hold, w.ctx.ann, shared.bundle)), null);
      refusedWith(flagOn(terms.hold, w.ctx.bo, citer.bundle), "bundle_unknown");

      // In another scope: named as unreached only to a caller who may see it.
      const removed = value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.bo, { bundle: source.bundle, base: source.version, reason: "A duplicate." }),
        ),
      );
      assert.deepEqual([removed.flagged, removed.unreached], [[], []]);
    },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a retirement is refused only for citers the caller sees; one whose every live citer it may not see lands, and flags them":
    async (s) => {
      const { w, terms } = await started(s);
      const shared = landed(term(w, terms));
      const viaPromote = landed(term(w, terms));
      const citer = landed(
        term(w, terms, [PROJECT_A], { references: [cites(shared.bundle), cites(viaPromote.bundle)] }),
      );
      const refusedAnn = retire(terms, w.ctx.ann, shared);
      assert.deepEqual(refusedAnn.ok ? null : [refusedAnn.code, refusedAnn.citedBy], [
        "retirement_cited",
        [citer.bundle],
      ]);

      // bo sees no citer: as for a bundle cited by nothing, the retirement lands.
      value(retire(terms, w.ctx.bo, shared));
      assert.equal(value(readBundle(terms.hold, w.ctx.bo, shared.bundle)).state, "retired");
      // And through `promote`, a revision entering the retired state.
      const retiredByRevision = value(
        revise(w, terms, viaPromote.bundle, viaPromote.version, w.ctx.bo, {
          current_state: "retired",
          prior_state: "draft",
          state_history: [{ from: "draft", to: "retired", reason: "No longer used." }],
        }),
      ) as Promoted;
      assert.equal(retiredByRevision.landed, "promoted");
      assert.equal(value(readBundle(terms.hold, w.ctx.bo, viaPromote.bundle)).state, "retired");

      // The citer bo may not see is flagged, by the first retirement, and is named to bo nowhere.
      w.clock.advance(1000);
      const flags = (ctx: CallContext) =>
        agedFlags(terms.hold, ctx, 0, 0, 100).flags.map((flag) => [flag.bundle, flag.event]);
      assert.deepEqual(flags(w.ctx.ann), [[citer.bundle, { cause: "source_status", source: shared.bundle }]]);
      assert.deepEqual(flags(w.ctx.bo), []);
      assert.deepEqual(
        changesAfter(terms.hold, null, 50, w.ctx.bo).changes.filter((change) => change.bundle === citer.bundle),
        [],
      );
      assert.deepEqual(
        changesIn(w, { scope: "meaning" })
          .filter((change) => change.bundle === citer.bundle)
          .map((change) => change.change),
        ["created", "flagged", "flagged"],
        "each retirement reached it",
      );
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "a gated deletion names a restricted dependent in another scope to a caller who may see it": async (s) => {
    const { w, terms } = await started(s);
    const source = note(w);
    const citer = landed(term(w, terms, [PROJECT_A], { references: [cites(source.bundle)] }));
    const removed = value(
      inTx(w.notesStore, (tx) =>
        deleteBundle(w.notes, tx, w.ctx.ann, { bundle: source.bundle, base: source.version, reason: "A duplicate." }),
      ),
    );
    assert.deepEqual([removed.flagged, removed.unreached], [[], [citer.bundle]]);
  },

  // canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "the change feed read under a context is filled with what it may see, under positions that tell nothing of the rest; the projection read carries every change with its restriction":
    async (s) => {
      const { w, terms } = await started(s);
      const open = landed(term(w, terms));
      const secret = landed(term(w, terms, [PROJECT_A]));
      const both = landed(term(w, terms, [PROJECT_A, PROJECT_B], {}, w.ctx.scheduler));
      const after = landed(term(w, terms));
      const pairs = (changes: readonly Change[]) => changes.map((change) => [change.bundle, change.restrictedTo]);

      const all = changesIn(w, { scope: "meaning" });
      assert.deepEqual(pairs(all), [
        [open.bundle, null],
        [secret.bundle, [PROJECT_A]],
        [both.bundle, [PROJECT_A, PROJECT_B]],
        [after.bundle, null],
      ]);
      assert.deepEqual(
        all.map((change) => change.position),
        [1, 2, 3, 4],
      );
      assert.deepEqual(pairs(changesAfter(terms.hold, null, 10, w.ctx.bo).changes), [
        [open.bundle, null],
        [both.bundle, [PROJECT_B]],
        [after.bundle, null],
      ]);
      assert.deepEqual(pairs(changesAfter(terms.hold, null, 10, w.ctx.ann).changes), [
        [open.bundle, null],
        [secret.bundle, [PROJECT_A]],
        [both.bundle, [PROJECT_A]],
        [after.bundle, null],
      ]);

      // Paged one at a time, bo is given a change on every page, in order, and its positions are not the feed's order.
      const pages: Change[] = [];
      let next: FeedPosition | null = null;
      for (let i = 0; i < 5; i++) {
        const page = changesAfter(terms.hold, next, 1, w.ctx.bo);
        if (page.changes.length === 0) {
          assert.equal(page.next, next, "an empty page gives back the position it was given");
          break;
        }
        assert.equal(page.changes.length, 1);
        pages.push(...page.changes);
        next = page.next;
      }
      assert.deepEqual(
        pages.map((change) => change.bundle),
        [open.bundle, both.bundle, after.bundle],
      );
      const shown = pages.map((change) => change.position);
      assert.notDeepEqual(shown, [1, 3, 4], "not the feed's order, whose gap would count the change bo may not see");
      assert.equal(new Set(shown).size, 3);
      assert.ok(shown.every((position) => Number.isSafeInteger(position) && position >= 0));
    },

  // canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "the change feed is read under a context; only the projection read, named so, reads without one": async (s) => {
    const { w, terms } = await started(s);
    landed(term(w, terms, [PROJECT_A]));
    assert.throws(
      // @ts-expect-error the context is required
      () => changesAfter(terms.hold, null, 10),
      TypeError,
    );
    assert.equal(changesIn(w, { scope: "meaning" }).length, 1);
  },

  // canon:92rbqw — A flag older than the policy age is a surfaced finding
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "aged flags are paged over what the caller may see, so no page is short or empty for a flag it may not see": async (
    s,
  ) => {
    const { w, terms } = await started(s);
    const shared = landed(term(w, terms));
    const hidden = landed(term(w, terms, [PROJECT_A], { references: [cites(shared.bundle)] }));
    const open = landed(term(w, terms, undefined, { references: [cites(shared.bundle)] }));
    value(
      inTx(terms.store, (tx) => cascade(terms.hold, tx, w.ctx.ann, { cause: "source_status", source: shared.bundle })),
    );
    w.clock.advance(1000);
    const first = agedFlags(terms.hold, w.ctx.bo, 0, 0, 1);
    assert.deepEqual(
      first.flags.map((flag) => flag.bundle),
      [open.bundle],
      "the first page holds bo's one flag",
    );
    assert.equal(first.next, 1);
    assert.deepEqual(agedFlags(terms.hold, w.ctx.bo, 0, first.next, 1), { flags: [], next: 1 });
    assert.deepEqual(
      agedFlags(terms.hold, w.ctx.ann, 0, 0, 10).flags.map((flag) => flag.bundle),
      [hidden.bundle, open.bundle],
    );
  },

  // canon:cne6jn — What the audit finds on the record reaches members as a Noticed item
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "the audit reads under a context: its findings are on bundles the context may see, each restriction as it is shown them":
    async (s) => {
      const { w, terms } = await started(s);
      value(
        registerAuditCheck(terms.hold, {
          name: "every_term",
          invariant: 12,
          appliesTo: "every",
          scopes: ["meaning"],
          readsAcross: [],
          codes: ["seen"],
          judge: async () => [{ code: "seen", severity: "warning", path: null }],
        }),
      );
      const open = landed(term(w, terms));
      const secret = landed(term(w, terms, [PROJECT_A, PROJECT_B], {}, w.ctx.scheduler));
      const hidden = landed(term(w, terms, [PROJECT_A]));
      const found = async (ctx: CallContext) => {
        const page = await auditPage(w.record, ctx, async (_: Sha256Hex) => true, [], 0, 50);
        return page.findings
          .filter((one) => one.finding.code === "seen")
          .map((one) => [one.bundle, one.restrictedTo])
          .sort();
      };
      assert.deepEqual(
        await found(w.ctx.scheduler),
        [
          [open.bundle, null],
          [secret.bundle, [PROJECT_A, PROJECT_B]],
          [hidden.bundle, [PROJECT_A]],
        ].sort(),
      );
      assert.deepEqual(
        await found(w.ctx.ann),
        [
          [open.bundle, null],
          [secret.bundle, [PROJECT_A]],
          [hidden.bundle, [PROJECT_A]],
        ].sort(),
      );
      assert.deepEqual(
        await found(w.ctx.bo),
        [
          [open.bundle, null],
          [secret.bundle, [PROJECT_B]],
        ].sort(),
      );
      const paged = await auditPage(w.record, w.ctx.bo, async (_: Sha256Hex) => true, [], 0, 2);
      assert.equal(paged.next, null, "bo's page of two holds every bundle it may see");
    },

  // canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a restriction is asked only of a team-wide creation, naming at least one project its creator sees, each once; judging refuses it alike; a refusal writes nothing":
    async (s) => {
      const { w, terms } = await started(s);
      refusedWith(
        inTx(caseStore(w), (tx) =>
          promote(onProject(w.casesHold, PROJECT_A), tx, w.ctx.ann, {
            target: { create: CASE, year: 2026, slug: null, restrictedTo: [PROJECT_A] },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("case", { schema: "case@1" }))],
            resolves: [],
          }),
        ),
        "restriction_misplaced",
      );
      const malformed: [string, unknown][] = [
        ["no project", []],
        ["a project twice", [PROJECT_A, PROJECT_A]],
        ["an empty id", [""]],
        ["an id with surrounding space", [` ${PROJECT_A}`]],
        ["an id that is no string", [7]],
        ["no list", PROJECT_A],
        ["null", null],
      ];
      for (const [why, restrictedTo] of malformed) {
        refusedWith(term(w, terms, restrictedTo as never), "restriction_malformed", why);
        refusedWith(judge(terms.hold, w.ctx.ann, creation(restrictedTo as never)), "restriction_malformed", why);
      }
      const unseen: [string, readonly Id<string>[], CallContext][] = [
        ["a project bo sees only as a skeleton", [PROJECT_A], w.ctx.bo],
        ["one seen and one not", [PROJECT_B, PROJECT_A], w.ctx.bo],
        ["an id that is no project", [id("not-a-project")], w.ctx.ann],
        ["a project's id in another case", [id("prj-2026-0001")], w.ctx.ann],
      ];
      for (const [why, restrictedTo, ctx] of unseen) {
        refusedWith(term(w, terms, restrictedTo, {}, ctx), "restriction_unseen", why);
        refusedWith(judge(terms.hold, ctx, creation(restrictedTo)), "restriction_unseen", why);
      }
      refusedWith(
        term(w, terms, [PROJECT_A, id("PRJ-2026-0009")], {}, w.ctx.scheduler),
        "restriction_not_project",
        "the project reader names no such project",
      );
      assert.deepEqual(changesIn(w, { scope: "meaning" }), [], "nothing was written");
      // The first creation after them takes the first id: no refusal spent one.
      assert.equal(landed(term(w, terms, [PROJECT_A])).bundle, "TERM-2026-0001");
      assert.equal(landed(term(w, terms, [PROJECT_B], {}, w.ctx.bo)).bundle, "TERM-2026-0002");
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "until a project reader is registered, a restricted creation by a caller who sees every project, and a release, are refused":
    async (s) => {
      const { w, terms } = await started(s, { reader: false });
      refusedWith(term(w, terms, [PROJECT_A], {}, w.ctx.scheduler), "projects_unreadable");
      refusedWith(judge(terms.hold, w.ctx.scheduler, creation([PROJECT_A])), "projects_unreadable");
      const secret = landed(term(w, terms, [PROJECT_A]));
      assert.equal(secret.bundle, "TERM-2026-0001", "ann's sight is its own check");
      refusedWith(
        inTx(terms.store, (tx) =>
          releaseRestriction(terms.hold, tx, w.ctx.ann, { bundle: secret.bundle, reason: "Now public." }),
        ),
        "projects_unreadable",
      );
      assert.throws(() => registerProjectReader(w.record, projects), TypeError, "registered only at startup");
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "an owner of one of its projects releases a restricted bundle to the team, with a reason, for good": async (s) => {
    const { w, terms } = await started(s);
    const secret = landed(term(w, terms, [PROJECT_A]));
    const both = landed(term(w, terms, [PROJECT_A, PROJECT_B], {}, w.ctx.scheduler));
    const release = (ctx: CallContext, bundle = secret.bundle, reason = "Published in the council's minutes.") =>
      inTx(terms.store, (tx) => releaseRestriction(terms.hold, tx, ctx, { bundle, reason }));

    refusedWith(release(w.ctx.bo, both.bundle), "release_not_owner", "bo sees B, which carol owns");
    refusedWith(release(w.ctx.assistant), "release_not_owner", "an assistant acting for the owner");
    refusedWith(release(w.ctx.scheduler), "release_not_owner", "the scheduler");
    refusedWith(release(w.ctx.ann, secret.bundle, "  "), "reason_missing");
    refusedWith(release(w.ctx.ann, secret.bundle, "Half of a pair: \ud83c"), "reason_missing");
    refusedWith(release(w.ctx.ann, landed(term(w, terms)).bundle), "release_unrestricted");
    refusedWith(readBundle(terms.hold, w.ctx.bo, secret.bundle), "bundle_unknown", "before the release");

    const released = value(release(w.ctx.ann));
    assert.deepEqual(
      { ...released.entry, at: null },
      {
        bundle: secret.bundle,
        restrictedTo: [PROJECT_A],
        ownerOf: PROJECT_A,
        by: actor("ann"),
        at: null,
        reason: "Published in the council's minutes.",
      },
    );
    refusedWith(release(w.ctx.ann), "release_unrestricted", "a release is made once");

    // Seen now as every team-wide bundle is, its earlier changes included, by a caller who sees none of its projects.
    assert.equal(value(readBundle(terms.hold, w.ctx.bo, secret.bundle)).restrictedTo, null);
    assert.deepEqual(
      changesAfter(terms.hold, null, 10, w.ctx.bo)
        .changes.filter((change) => change.bundle === secret.bundle)
        .map((change) => [change.change, change.restrictedTo]),
      [
        ["created", null],
        ["released", null],
      ],
    );
    const history = value(bundleHistory(terms.hold, w.ctx.bo, secret.bundle, 0, 10));
    assert.deepEqual(
      history.releases.map(({ ownerOf, restrictedTo, reason }) => [ownerOf, restrictedTo, reason]),
      [[PROJECT_A, [], "Published in the council's minutes."]],
      "the release is recorded, naming to each reader only the projects it sees",
    );
    // A later revision keeps it released, and nothing restores the restriction.
    const live = value(readBundle(terms.hold, w.ctx.ann, secret.bundle));
    landed(revise(w, terms, secret.bundle, live.version, w.ctx.ann));
    assert.equal(value(readBundle(terms.hold, w.ctx.bo, secret.bundle)).restrictedTo, null);
    assert.equal(value(bundleHistory(terms.hold, w.ctx.scheduler, secret.bundle, 0, 10)).releases[0]?.by, "ann");
    assert.deepEqual(value(readBundle(terms.hold, w.ctx.bo, both.bundle)).restrictedTo, [PROJECT_B], "others kept");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a type's owner says who releases its bundles, in place of the projects' owners, and a judge that fails lets nobody":
    async (s) => {
      const { w, terms } = await started(s);
      const asked: unknown[] = [];
      let answer: () => unknown = () => false;
      const judged: ReleaseJudge = (ctx, bundle, restrictedTo) => {
        asked.push([ctx.caller, bundle, restrictedTo]);
        return answer() as boolean;
      };
      assert.throws(() => registerReleaseJudge(terms.hold, TERM, null as unknown as ReleaseJudge), TypeError);
      refusedWith(registerReleaseJudge(terms.hold, NOTE, judged), "type_not_owned");
      refusedWith(registerReleaseJudge(w.casesHold, CASE, judged), "release_judge_misplaced");
      assert.equal(value(registerReleaseJudge(terms.hold, TERM, judged)), true);
      refusedWith(registerReleaseJudge(terms.hold, TERM, judged), "release_judge_registered");
      const both = landed(term(w, terms, [PROJECT_A, PROJECT_B], {}, w.ctx.scheduler));
      assert.throws(() => registerReleaseJudge(terms.hold, TERM, judged), TypeError, "after the record serves");
      const release = (ctx: CallContext) =>
        inTx(terms.store, (tx) =>
          releaseRestriction(terms.hold, tx, ctx, { bundle: both.bundle, reason: "The source agreed." }),
        );
      refusedWith(release(w.ctx.ann), "release_not_owner", "an owner of A, whom the judge does not let");
      assert.deepEqual(asked, [["ann", both.bundle, [PROJECT_A, PROJECT_B]]], "every project, though Ann sees A alone");
      for (const said of [1, "yes", null, Promise.resolve(true)]) {
        answer = () => said;
        refusedWith(release(w.ctx.bo), "release_not_owner", String(said));
      }
      answer = () => {
        throw new Error("its own tables cannot be read");
      };
      refusedWith(release(w.ctx.bo), "release_not_owner");
      answer = () => true;
      asked.length = 0;
      for (const ctx of [w.ctx.assistant, w.ctx.scheduler]) refusedWith(release(ctx), "release_not_owner", ctx.class);
      assert.deepEqual(asked, [], "only a member's own call is judged");
      const { entry } = value(release(w.ctx.bo));
      assert.deepEqual([entry.by, entry.ownerOf], ["bo", null], "Bo owns neither project");
      const history = value(bundleHistory(terms.hold, w.ctx.ann, both.bundle, 0, 10));
      assert.deepEqual([history.releases[0]?.by, history.releases[0]?.ownerOf], ["bo", null]);
    },

  // canon:ta5ckm — A check is fed identical input wherever it runs
  "a check is told that a bundle's sight is limited, as it is created, revised, judged and audited, until it is released":
    async (s) => {
      const { w, terms } = await started(s);
      const seen: boolean[] = [];
      value(
        registerCheck(terms.hold, {
          name: "notes_the_limit",
          invariant: 14,
          appliesTo: "every",
          scopes: ["meaning"],
          readsAcross: [],
          codes: ["never"],
          judge: (subject) => {
            seen.push(subject.limited);
            return [];
          },
        }),
      );
      const told = (work: () => unknown) => {
        seen.length = 0;
        work();
        return [...seen];
      };
      const audited = async () => {
        seen.length = 0;
        await auditPage(w.record, w.ctx.scheduler, async () => true, [], 0, 50);
        return [...seen];
      };
      let secret = landed(term(w, terms, [PROJECT_A]));
      assert.deepEqual(
        told(() => judge(terms.hold, w.ctx.ann, creation([PROJECT_A]))),
        [true],
      );
      assert.deepEqual(
        told(() => judge(terms.hold, w.ctx.ann, creation())),
        [false],
      );
      assert.deepEqual(
        told(() => {
          secret = landed(revise(w, terms, secret.bundle, secret.version, w.ctx.ann));
        }),
        [true],
      );
      assert.deepEqual(await audited(), [true]);
      value(
        inTx(terms.store, (tx) =>
          releaseRestriction(terms.hold, tx, w.ctx.ann, { bundle: secret.bundle, reason: "Now public." }),
        ),
      );
      assert.deepEqual(await audited(), [false]);
      assert.deepEqual(
        told(() => value(retire(terms, w.ctx.bo, secret))),
        [false],
      );
    },
});
