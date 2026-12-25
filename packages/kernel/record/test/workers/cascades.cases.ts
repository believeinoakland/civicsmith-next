// The feed of cascades set off in a scope, and their replay in another scope, which the commit that set them off could
// not reach.
import assert from "node:assert/strict";
import type { Id, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import {
  askHold,
  bindPackage,
  type HoldAnswer,
  type PackageDeclaration,
  type PackageStore,
  parseStoreName,
  purge,
  registerHoldCheck,
  type Transaction,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addressAnnotation,
  agedFlags,
  annotate,
  bindRecordPackage,
  type CascadeSetOff,
  cascade,
  cascadesSetOff,
  changeState,
  deleteBundle,
  expungeHistory,
  onProject,
  type Promoted,
  positionRead,
  positionShown,
  promote,
  type RecordHold,
  readBundle,
  recordReevaluation,
  releaseRestriction,
  replayCascade,
  type StateName,
} from "../../contract.ts";
import {
  bindTerms,
  caseStore,
  changesIn,
  cites,
  documentOf,
  inline,
  inTx,
  PROJECT_A,
  PROJECT_B,
  pkg,
  refusedWith,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

/** A bundle of the type given citing the source, written through the hold as the caller who sees every project. */
function citing(w: World, store: PackageStore, hold: RecordHold, type: string, source: string, status = "confirmed") {
  return value(
    inTx(store, (tx) =>
      promote(hold, tx, w.ctx.operator, {
        target: { create: type as ObjectTypeName, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf(type, { references: [cites(source, status)] }))],
        resolves: [],
      }),
    ),
  ) as Promoted;
}

const feedOf = (w: World, scope: CascadeSetOff["scope"] = "corpus") =>
  value(cascadesSetOff(w.notes, w.ctx.scheduler, scope, null, 100)).cascades;

/** Replays each cascade given, one transaction each, and returns what each flagged. */
const replay = (w: World, store: PackageStore, hold: RecordHold, cascades: readonly CascadeSetOff[]) =>
  cascades.map((one) => value(inTx(store, (tx) => replayCascade(hold, tx, w.ctx.scheduler, one))).flagged);

const flagsOf = (w: World, hold: RecordHold) => {
  w.clock.advance(1);
  return agedFlags(hold, w.ctx.scheduler, 0, 0, 100).flags;
};

const setOff = (w: World, source: Id<string>) =>
  value(inTx(w.notesStore, (tx) => cascade(w.notes, tx, w.ctx.ann, { cause: "source_status", source })));

const remove = (w: World, landed: Promoted) =>
  value(
    inTx(w.notesStore, (tx) =>
      deleteBundle(w.notes, tx, w.ctx.ann, { bundle: landed.bundle, base: landed.version, reason: "A duplicate." }),
    ),
  );

export const Cases = casesObject({
  // canon:3w8gyg — A write commits in the scope that owns the record, with an outbox row saying what changed
  // canon:aef3q8 — What sets off a cascade
  "every cascade set off in a team-wide scope is in its feed, by page, whether or not it flagged anything": async (
    s,
  ) => {
    const w = await world(s);
    const [status, annotated, retired, deleted] = [1, 2, 3, 4].map(() => value(writeNote(w)) as Promoted);
    if (!status || !annotated || !retired || !deleted) assert.fail("four notes");
    assert.deepEqual(setOff(w, status.bundle).flagged, []);
    const note = value(inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, annotated.bundle, "Is this so?")));
    w.clock.advance(5);
    value(
      inTx(w.notesStore, (tx) => addressAnnotation(w.notes, tx, w.ctx.ann, note.id, "It was not; corrected.", true)),
    );
    value(
      inTx(w.notesStore, (tx) =>
        changeState(w.notes, tx, w.ctx.ann, {
          bundle: retired.bundle,
          base: retired.version,
          to: "retired" as StateName,
          reason: "It is withdrawn.",
        }),
      ),
    );
    remove(w, deleted);
    const feed = feedOf(w);
    assert.deepEqual(
      feed.map(({ scope, event, at }) => [scope, event.cause, event.source, at]),
      [
        ["corpus", "source_status", status.bundle, "2026-12-21T09:30:00.250Z"],
        ["corpus", "substantive_annotation", annotated.bundle, "2026-12-21T09:30:00.255Z"],
        ["corpus", "source_status", retired.bundle, "2026-12-21T09:30:00.255Z"],
        ["corpus", "gated_deletion", deleted.bundle, "2026-12-21T09:30:00.255Z"],
      ],
    );
    const paged: CascadeSetOff[] = [];
    let page = value(cascadesSetOff(w.notes, w.ctx.scheduler, "corpus", null, 3));
    while (page.cascades.length > 0) {
      paged.push(...page.cascades);
      page = value(cascadesSetOff(w.notes, w.ctx.scheduler, "corpus", page.next, 3));
    }
    assert.deepEqual([paged, page.next], [feed, feed.at(-1)?.position ?? null]);
    for (const { position } of feed) assert.ok(position > 1000, "no count of the changes before it");
    assert.deepEqual(value(cascadesSetOff(w.notes, w.ctx.scheduler, "corpus", null, 0)), { cascades: [], next: null });
    assert.deepEqual(feedOf(w, "meaning"), [], "a scope in which no package is bound");
  },

  // canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
  // canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
  "a source the caller sees in another team-wide scope flags what cites it where the hold is; one they do not see is refused":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      const edition = value(writeNote(w)) as Promoted;
      const secret = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
      const citer = citing(w, terms.store, terms.hold, "term", edition.bundle);
      const beside = value(writeNote(w, { fields: { references: [cites(edition.bundle)] } })) as Promoted;
      const onSecret = citing(w, terms.store, terms.hold, "term", secret.bundle);
      const kase = citing(w, caseStore(w), w.cases, "case", edition.bundle);
      const from = (store: PackageStore, hold: RecordHold, source: Id<string>, ctx = w.ctx.bo) =>
        inTx(store, (tx) => cascade(hold, tx, ctx, { cause: "upstream_retraction", source }));
      assert.deepEqual(value(from(terms.store, terms.hold, edition.bundle)), {
        flagged: [citer.bundle],
        unreached: [beside.bundle],
        projectsRead: [],
      });
      const [flag] = flagsOf(w, terms.hold);
      assert.deepEqual(flag?.event, { cause: "upstream_retraction", source: edition.bundle });
      const feed = feedOf(w, "meaning");
      assert.deepEqual([feed.map(({ event }) => event.source), feedOf(w)], [[edition.bundle], []]);
      assert.deepEqual(replay(w, w.notesStore, w.notes, feed), [[beside.bundle]]);
      refusedWith(from(terms.store, terms.hold, secret.bundle), "bundle_unknown", "out of bo's sight");
      refusedWith(from(terms.store, terms.hold, kase.bundle, w.ctx.ann), "bundle_unknown", "in a project's scope");
      assert.equal(feedOf(w, "meaning").length, 1, "a refused cascade is in no feed");
      assert.deepEqual(value(from(terms.store, terms.hold, secret.bundle, w.ctx.ann)).flagged, [onSecret.bundle]);
      assert.deepEqual(value(from(caseStore(w), w.cases, edition.bundle, w.ctx.ann)).flagged, [kase.bundle]);
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "through a hold on a project the caller does not see, a source they do see is refused and nothing is flagged": async (
    s,
  ) => {
    const w = await world(s);
    const edition = value(writeNote(w)) as Promoted;
    const kase = citing(w, caseStore(w), w.cases, "case", edition.bundle);
    const from = (ctx: World["ctx"]["bo"]) =>
      inTx(caseStore(w), (tx) => cascade(w.cases, tx, ctx, { cause: "source_status", source: edition.bundle }));
    const refused = from(w.ctx.bo);
    refusedWith(refused, "bundle_unknown", "a team-wide note bo sees, through project A, which bo does not");
    assert.ok(!JSON.stringify(refused).includes(PROJECT_A), "the refusal names no project");
    assert.deepEqual(flagsOf(w, w.cases), []);
    assert.deepEqual(value(from(w.ctx.ann)), { flagged: [kase.bundle], unreached: [], projectsRead: [PROJECT_A] });
  },

  // canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
  // canon:aef3q8 — What sets off a cascade
  "a cascade set off again is a new event: it flags once more what was re-evaluated since, and stands in a feed of its own":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      const source = value(writeNote(w)) as Promoted;
      const beside = value(writeNote(w, { fields: { references: [cites(source.bundle)] } })) as Promoted;
      const term = citing(w, terms.store, terms.hold, "term", source.bundle);
      setOff(w, source.bundle);
      assert.deepEqual(replay(w, terms.store, terms.hold, feedOf(w)), [[term.bundle]]);
      value(
        inTx(terms.store, (tx) =>
          recordReevaluation(terms.hold, tx, w.ctx.ann, term.bundle, term.version, "It still holds."),
        ),
      );
      assert.deepEqual(replay(w, terms.store, terms.hold, feedOf(w)), [[]], "replayed, it is the event known already");
      assert.deepEqual(flagsOf(w, terms.hold), []);
      const again = () =>
        value(
          inTx(terms.store, (tx) =>
            cascade(terms.hold, tx, w.ctx.ann, { cause: "source_status", source: source.bundle }),
          ),
        );
      assert.deepEqual(again(), { flagged: [term.bundle], unreached: [beside.bundle], projectsRead: [] });
      w.clock.advance(1);
      assert.deepEqual(again().flagged, [term.bundle], "one still flagged is answered, and gains the event");
      assert.equal(flagsOf(w, terms.hold)[0]?.later.length, 1);
      assert.deepEqual([feedOf(w).length, feedOf(w, "meaning").length], [1, 2]);
      assert.deepEqual(replay(w, w.notesStore, w.notes, feedOf(w, "meaning")), [[beside.bundle], [beside.bundle]]);
    },

  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  "a member away reads as their session does, and a write of any kind under their context throws and changes nothing":
    async (s) => {
      const w = await world(s);
      const landed = value(writeNote(w)) as Promoted;
      const { bundle, version: base } = landed;
      const pending = value(inTx(w.notesStore, (tx) => annotate(w.notes, tx, w.ctx.bo, bundle, "Is this so?")));
      const away = w.ctx.away;
      assert.deepEqual(readBundle(w.notes, away, bundle), readBundle(w.notes, w.ctx.ann, bundle));
      setOff(w, value(writeNote(w)).bundle);
      const [one] = feedOf(w);
      if (one === undefined) assert.fail("the cascade is fed");
      const before = changesIn(w);
      const reason = "Nobody asked.";
      const files = [inline("bundle.md", documentOf("note"))];
      const writes: Readonly<Record<string, (tx: Transaction) => Outcome<unknown, string, object>>> = {
        promote: (tx) =>
          promote(w.notes, tx, away, {
            target: { create: "note" as ObjectTypeName, year: 2026, slug: null },
            writer: { writer: "authored" },
            files,
            resolves: [],
          }),
        changeState: (tx) => changeState(w.notes, tx, away, { bundle, base, to: "retired" as StateName, reason }),
        deleteBundle: (tx) => deleteBundle(w.notes, tx, away, { bundle, base, reason }),
        annotate: (tx) => annotate(w.notes, tx, away, bundle, "And this?"),
        addressAnnotation: (tx) => addressAnnotation(w.notes, tx, away, pending.id, reason, false),
        releaseRestriction: (tx) => releaseRestriction(w.notes, tx, away, { bundle, reason }),
        cascade: (tx) => cascade(w.notes, tx, away, { cause: "source_status", source: bundle }),
        replayCascade: (tx) => replayCascade(w.notes, tx, away, one),
        recordReevaluation: (tx) => recordReevaluation(w.notes, tx, away, bundle, base, reason),
        // Refused before what the hold's check answered is read, so none is asked.
        expungeHistory: (tx) =>
          expungeHistory(w.notes, tx, away, {
            bundle,
            versions: [base],
            ground: { ground: "unlawful_to_hold" },
            hold: undefined as unknown as HoldAnswer,
          }),
      };
      for (const [name, act] of Object.entries(writes)) assert.throws(() => inTx(w.notesStore, act), /away/, name);
      assert.deepEqual(changesIn(w), before);
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "the feed and a replay are only for a call that sees every project, and a project's cascades are in no feed": async (
    s,
  ) => {
    const w = await world(s);
    const source = value(writeNote(w)) as Promoted;
    setOff(w, source.bundle);
    const [one] = feedOf(w);
    if (one === undefined) assert.fail("the cascade is fed");
    refusedWith(cascadesSetOff(w.notes, w.ctx.ann, "corpus", null, 10), "cascades_unsighted");
    refusedWith(
      inTx(caseStore(w), (tx) => replayCascade(w.cases, tx, w.ctx.ann, one)),
      "cascades_unsighted",
    );
    const kase = citing(w, caseStore(w), w.cases, "case", source.bundle);
    value(inTx(caseStore(w), (tx) => cascade(w.cases, tx, w.ctx.ann, { cause: "source_status", source: kase.bundle })));
    for (const scope of ["head", "corpus", "meaning", "published"] as const) {
      assert.equal(feedOf(w, scope).length, scope === "corpus" ? 1 : 0, scope);
    }
    assert.throws(
      () => cascadesSetOff(w.notes, w.ctx.scheduler, "project" as CascadeSetOff["scope"], null, 10),
      TypeError,
    );
  },

  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:byg757 — A cascade goes one hop
  // canon:75741y — Severing an edge discharges support, never connection
  // canon:tnxf4b — The removal of cited material is never silent
  "a replay flags what rests on the source in the hold's scope, each project's apart, though the source is gone":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      const b = onProject(w.casesHold, PROJECT_B);
      const source = value(writeNote(w)) as Promoted;
      const term = citing(w, terms.store, terms.hold, "term", source.bundle);
      const far = citing(w, terms.store, terms.hold, "term", term.bundle);
      const inA = citing(w, caseStore(w), w.cases, "case", source.bundle);
      const severed = citing(w, caseStore(w), w.cases, "case", source.bundle, "severed");
      const inB = citing(w, caseStore(w, PROJECT_B), b, "case", source.bundle);
      assert.deepEqual(remove(w, source).unreached, [inA.bundle, severed.bundle, term.bundle].sort());
      const feed = feedOf(w);
      w.clock.advance(1000);
      assert.deepEqual(replay(w, terms.store, terms.hold, feed), [[term.bundle]]);
      assert.deepEqual(replay(w, caseStore(w), w.cases, feed), [[inA.bundle, severed.bundle].sort()]);
      assert.deepEqual(
        flagsOf(w, terms.hold).map((flag) => [flag.bundle, flag.setAt, flag.event, flag.later]),
        [[term.bundle, "2026-12-21T09:30:01.250Z", { cause: "gated_deletion", source: source.bundle }, []]],
      );
      assert.ok(!flagsOf(w, terms.hold).some((flag) => flag.bundle === far.bundle));
      assert.deepEqual(flagsOf(w, b), [], "another project's replay is its own");
      assert.deepEqual(replay(w, caseStore(w, PROJECT_B), b, feed), [[inB.bundle]]);
      assert.deepEqual([feedOf(w).length, feedOf(w, "meaning")], [1, []], "a replay is in no feed");
    },

  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "two cascades of one cause and source in one instant are two events, where they are set off and where replayed":
    async (s) => {
      const w = await world(s);
      const source = value(writeNote(w)) as Promoted;
      const citer = value(writeNote(w, { fields: { references: [cites(source.bundle)] } })) as Promoted;
      const inA = citing(w, caseStore(w), w.cases, "case", source.bundle);
      for (let n = 0; n < 2; n += 1) setOff(w, source.bundle);
      assert.equal(changesIn(w).filter(({ change }) => change === "flagged").length, 2);
      assert.deepEqual(replay(w, caseStore(w), w.cases, feedOf(w)), [[inA.bundle], [inA.bundle]]);
      assert.deepEqual(replay(w, caseStore(w), w.cases, feedOf(w)), [[], []]);
      const later = [w.notes, w.cases].map((hold) => flagsOf(w, hold).map((flag) => [flag.bundle, flag.later.length]));
      assert.deepEqual(later, [[[citer.bundle, 1]], [[inA.bundle, 1]]]);
      const { bundle, version } = citer;
      setOff(w, source.bundle);
      value(inTx(w.notesStore, (tx) => recordReevaluation(w.notes, tx, w.ctx.ann, bundle, version, "It still holds.")));
      setOff(w, source.bundle);
      const [again] = flagsOf(w, w.notes);
      assert.deepEqual(
        [again?.bundle, again?.later],
        [bundle, []],
        "what was answered in that instant is not told again",
      );
    },

  // canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "a replay repeated flags nothing again, nor what was created since, nor anything where it was set off": async (s) => {
    const w = await world(s);
    const terms = bindTerms(w);
    const source = value(writeNote(w)) as Promoted;
    const beside = value(writeNote(w, { fields: { references: [cites(source.bundle)] } })) as Promoted;
    const term = citing(w, terms.store, terms.hold, "term", source.bundle);
    assert.deepEqual(setOff(w, source.bundle).flagged, [beside.bundle]);
    w.clock.advance(1);
    const after = citing(w, terms.store, terms.hold, "term", source.bundle);
    const [first] = feedOf(w);
    if (first === undefined) assert.fail("the cascade is fed");
    assert.deepEqual(replay(w, terms.store, terms.hold, [first, first]), [[term.bundle], []]);
    value(
      inTx(terms.store, (tx) =>
        recordReevaluation(terms.hold, tx, w.ctx.ann, term.bundle, term.version, "It still holds."),
      ),
    );
    assert.deepEqual(replay(w, terms.store, terms.hold, [first]), [[]], "re-evaluated since");
    assert.deepEqual(flagsOf(w, terms.hold), []);
    assert.deepEqual(replay(w, w.notesStore, w.notes, [first]), [[]], "where it was set off");
    setOff(w, source.bundle);
    w.clock.advance(1);
    setOff(w, source.bundle);
    const [, second, third] = feedOf(w);
    if (second === undefined || third === undefined) assert.fail("each cascade is fed");
    assert.deepEqual(replay(w, terms.store, terms.hold, [second, third]), [
      [term.bundle, after.bundle].sort(),
      [term.bundle, after.bundle].sort(),
    ]);
    const flags = flagsOf(w, terms.hold);
    assert.deepEqual(
      flags.map((flag) => flag.later.map((one) => one.event)),
      flags.map(() => [third.event]),
      "two of one cause and source, replayed in one instant, are both read",
    );
  },

  // canon:aef3q8 — What sets off a cascade
  // canon:tnxf4b — The removal of cited material is never silent
  "a replay flags what cited the source when the cascade was set off, or may have, and not what was revised to since":
    async (s) => {
      const w = await world(s);
      const { store, hold } = bindTerms(w);
      const source = value(writeNote(w)) as Promoted;
      const write = (references: readonly ReturnType<typeof cites>[], from: Promoted | null, base = from?.version) =>
        value(
          inTx(store, (tx) =>
            promote(hold, tx, w.ctx.ann, {
              target:
                from === null || base === undefined
                  ? { create: "term" as ObjectTypeName, year: 2026, slug: null }
                  : { bundle: from.bundle, base },
              writer: { writer: "authored" },
              files: [inline("bundle.md", documentOf("term", { references }))],
              resolves: [],
            }),
          ),
        );
      const cited = [cites(source.bundle)];
      const later = write([], null) as Promoted;
      const revised = write(cited, null) as Promoted;
      const lost = write([], null) as Promoted;
      const branched = write([], null) as Promoted;
      const live = write([], branched) as Promoted;
      assert.equal(write(cited, branched).landed, "diverged", "a kept branch cites it, and was never live");
      w.clock.advance(1000);
      setOff(w, source.bundle);
      w.clock.advance(1000);
      for (const [from, base] of [
        [later, later.version],
        [revised, revised.version],
        [lost, lost.version],
        [branched, live.version],
      ] as const) {
        assert.equal(write(cited, from, base).landed, "promoted");
      }
      value(
        await askHold(store, { form: "bundle", bundle: lost.bundle }, (answer) =>
          inTx(store, (tx) =>
            expungeHistory(hold, tx, w.ctx.ann, {
              bundle: lost.bundle,
              versions: [lost.version],
              ground: { ground: "unlawful_to_hold" },
              hold: answer,
            }),
          ),
        ),
      );
      assert.deepEqual(replay(w, store, hold, feedOf(w)), [[revised.bundle, lost.bundle].sort()]);
    },

  // canon:cqpe2q — A cascade flags every direct dependent
  "a retirement in a team-wide scope is replayed to what cites the retired bundle in a project its caller may not see":
    async (s) => {
      const w = await world(s);
      const source = value(writeNote(w)) as Promoted;
      const kase = citing(w, caseStore(w), w.cases, "case", source.bundle);
      value(
        inTx(w.notesStore, (tx) =>
          changeState(w.notes, tx, w.ctx.bo, {
            bundle: source.bundle,
            base: source.version,
            to: "retired" as StateName,
            reason: "It is withdrawn.",
          }),
        ),
      );
      assert.deepEqual(replay(w, caseStore(w), w.cases, feedOf(w)), [[kase.bundle]]);
      assert.deepEqual(
        flagsOf(w, w.cases).map((flag) => [flag.bundle, flag.event]),
        [[kase.bundle, { cause: "source_status", source: source.bundle }]],
      );
    },

  // canon:dcw5xt — An id carries no count and is never issued again
  // canon:m3nb22 — A count is a disclosure
  "a package's own list shows each row's order as a position only that package reads back": async (s) => {
    const w = await world(s);
    const lists: PackageDeclaration<"corpus"> = {
      name: pkg("slice-other"),
      scope: "corpus",
      tables: [],
      idKinds: [],
      dependsOn: [],
    };
    value(bindPackage(w.store, lists));
    const other = value(bindRecordPackage(w.record, w.stores.corpus, lists, []));
    assert.equal(positionShown(w.notes, 1), null, "the scope has recorded nothing");
    assert.equal(positionRead(w.notes, 1), null);
    value(writeNote(w));
    const shown = [1, 2, 3].map((order) => positionShown(w.notes, order) ?? assert.fail("a key is held"));
    assert.deepEqual(
      shown.map((position) => positionRead(w.notes, position)),
      [1, 2, 3],
    );
    assert.deepEqual(
      [1, 2, 3].map((order) => positionShown(w.notes, order)),
      shown,
      "the same at every call",
    );
    for (const position of shown) assert.ok(position > 1000);
    assert.notEqual(positionShown(other, 1), shown[0], "each package's own");
    for (const order of [-1, 0.5, 2 ** 52]) assert.throws(() => positionShown(w.notes, order), TypeError);
    for (const position of [-1, 0.5, 2 ** 52]) assert.equal(positionRead(w.notes, position), null);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "only a cascade the feed holds is replayed; one outlives a purge of its source, and none is given its position again":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      value(registerHoldCheck(w.store, async () => false));
      const name = value(parseStoreName("oakland-team"));
      const source = value(writeNote(w)) as Promoted;
      const term = citing(w, terms.store, terms.hold, "term", source.bundle);
      setOff(w, source.bundle);
      const [one] = feedOf(w);
      if (one === undefined) assert.fail("the cascade is fed");
      const forged = (over: Partial<CascadeSetOff>) =>
        inTx(terms.store, (tx) => replayCascade(terms.hold, tx, w.ctx.scheduler, { ...one, ...over }));
      refusedWith(forged({ event: { ...one.event, source: term.bundle } }), "cascade_unknown");
      refusedWith(forged({ event: { ...one.event, cause: "date_moved" } }), "cascade_unknown");
      refusedWith(forged({ position: 99 as CascadeSetOff["position"] }), "cascade_unknown");
      refusedWith(forged({ scope: "head" }), "cascade_unknown", "a scope no package is bound in");
      value(await purge(w.store, name, { form: "bundle", bundle: source.bundle }));
      assert.deepEqual(replay(w, terms.store, terms.hold, feedOf(w)), [[term.bundle]]);
      value(await purge(w.store, name, { form: "whole" }));
      refusedWith(forged({}), "cascade_unknown", "a purge of the whole store clears the feed");
      const again = value(writeNote(w)) as Promoted;
      setOff(w, again.bundle);
      const next = value(cascadesSetOff(w.notes, w.ctx.scheduler, "corpus", one.position, 10)).cascades;
      assert.deepEqual(
        next.map((cascade) => cascade.event.source),
        [again.bundle],
        "a reader that kept its place misses no later one",
      );
    },
});
