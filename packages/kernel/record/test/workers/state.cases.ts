// State: a transition legal for the bundle's machine, with its reason, written into the document's front matter;
// binding transitions only by a member's own act; retirement refused while a live edge cites the bundle.
import assert from "node:assert/strict";
import type { ObjectTypeName } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bundleHistory,
  changeState,
  type Promoted,
  promote,
  readBundle,
  registerCheck,
  registerEveryProjectReader,
  type StateName,
  type VersionKey,
} from "../../contract.ts";
import {
  bindTerms,
  changesIn,
  cites,
  citingCase,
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
  writeNote,
} from "./support.ts";

const NOTE = "note" as ObjectTypeName;
const state = (name: string) => name as StateName;

function create(w: World, fields: Fields = {}, ctx = w.ctx.ann): Promoted {
  return value(
    inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, ctx, {
        target: { create: NOTE, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("note", fields))],
        resolves: [],
      }),
    ),
  ) as Promoted;
}

const revise = (w: World, bundle: string, base: VersionKey, fields: Fields, ctx = w.ctx.ann) =>
  inTx(w.notesStore, (tx) =>
    promote(w.notes, tx, ctx, {
      target: { bundle: id(bundle), base },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf("note", fields))],
      resolves: [],
    }),
  );

const retiring = (reason: string): Fields => ({
  current_state: "retired",
  prior_state: "draft",
  state_history: [{ at: "2026-12-21T09:30:00Z", from: "draft", to: "retired", by: "ann", reason }],
});

const move = (w: World, bundle: string, base: VersionKey, to: string, ctx = w.ctx.ann, reason = "It was checked.") =>
  inTx(w.notesStore, (tx) => changeState(w.notes, tx, ctx, { bundle: id(bundle), base, to: state(to), reason }));

export const Cases = casesObject({
  // canon:c9dcdt — State and its transitions are legal for the type
  // canon:mht3h3 — State history is append-only, each entry with its reason
  // canon:wa7b0w — Lifecycle state lives in front matter only
  "a state change writes the current and prior state and a history entry the record fills in": async (s) => {
    const w = await world(s);
    const landed = create(w);
    w.clock.advance(2000);
    const moved = value(move(w, landed.bundle, landed.version, "verified"));
    const view = value(readBundle(w.notes, w.ctx.ann, landed.bundle));
    assert.equal(view.state, "verified");
    assert.equal(view.version, moved.version);
    assert.equal(view.fields.current_state, "verified");
    assert.equal(view.fields.prior_state, "draft");
    assert.deepEqual(view.fields.state_history, [
      { at: "2026-12-21T09:30:02Z", from: "draft", to: "verified", by: "ann", reason: "It was checked." },
    ]);
    const history = value(bundleHistory(w.notes, w.ctx.ann, landed.bundle, 0, 10));
    assert.deepEqual(history.states, [
      { at: "2026-12-21T09:30:02Z", from: "draft", to: "verified", by: "ann", reason: "It was checked." },
    ]);
    assert.deepEqual(
      changesIn(w).map((change) => change.change),
      ["created", "state_changed"],
    );
  },

  // canon:c9dcdt — State and its transitions are legal for the type
  // canon:dg7zgv — The information ladder is one-way
  "a transition the machine does not declare is refused": async (s) => {
    const w = await world(s);
    const landed = create(w);
    const verified = value(move(w, landed.bundle, landed.version, "verified"));
    refusedWith(move(w, landed.bundle, verified.version, "draft"), "transition_illegal");
    refusedWith(move(w, landed.bundle, verified.version, "invented"), "transition_illegal");
  },

  // canon:97q32s — A member authors every transition that binds
  // canon:p8n46s — Verifying a captured item is a named member's act
  "a binding transition is refused to every caller but a member's own session": async (s) => {
    const w = await world(s);
    const landed = create(w);
    for (const ctx of [w.ctx.assistant, w.ctx.scheduler, w.ctx.operator]) {
      refusedWith(move(w, landed.bundle, landed.version, "verified", ctx), "transition_unauthored", ctx.class);
    }
    const retired = value(move(w, landed.bundle, landed.version, "retired", w.ctx.scheduler));
    assert.equal(retired.landed, "promoted", "a transition that does not bind is open to any caller");
  },

  // canon:97q32s — A member authors every transition that binds
  "a revision through promote that moves a binding transition is judged authored or not by the gate": async (s) => {
    const w = await world(s);
    const landed = create(w, {}, w.ctx.scheduler);
    const refused = inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.scheduler, {
        target: { bundle: landed.bundle, base: landed.version },
        writer: { writer: "authored" },
        files: [
          inline(
            "bundle.md",
            documentOf("note", {
              current_state: "verified",
              prior_state: "draft",
              state_history: [{ at: "2026-12-21T09:30:00Z", from: "draft", to: "verified", by: "x", reason: "r" }],
            }),
          ),
        ],
        resolves: [],
      }),
    );
    refusedWith(refused, "checks_failed");
    assert.deepEqual(!refused.ok && refused.findings?.map((finding) => finding.code), ["transition_unauthored"]);
  },

  // canon:97q32s — A member authors every transition that binds
  // canon:p8n46s — Verifying a captured item is a named member's act
  // canon:q7cwva — A promotion's instant is the real time of the write
  "only a member creates a bundle past a binding transition, or adds one to a history, under their own name and instant":
    async (s) => {
      const w = await world(s);
      const said = (to: string): Fields => ({
        current_state: to,
        prior_state: "draft",
        state_history: [{ at: "1999-01-01T00:00:00Z", from: "draft", to, by: "bo", reason: "It was checked." }],
      });
      const entered = [
        { at: "1999-01-01T00:00:00Z", from: "draft", to: "verified", by: "bo", reason: "It was checked." },
        { at: "1999-01-01T00:00:00Z", from: "verified", to: "draft", by: "bo", reason: "It was undone." },
      ];
      const back: Fields = { prior_state: "verified", state_history: entered };
      const codes = (outcome: ReturnType<typeof revise>) => !outcome.ok && outcome.findings?.map(({ code }) => code);
      const draft = create(w, {}, w.ctx.assistant);
      for (const refused of [
        writeNote(w, { ctx: w.ctx.assistant, fields: said("verified") }),
        writeNote(w, { ctx: w.ctx.assistant, fields: back }),
        revise(w, draft.bundle, draft.version, back, w.ctx.assistant),
      ]) {
        assert.deepEqual(codes(refused), ["transition_unauthored"]);
      }
      assert.ok(writeNote(w, { ctx: w.ctx.assistant, fields: said("retired") }).ok, "one that does not bind is open");
      const verified = create(w, said("verified"));
      const [entry] = value(bundleHistory(w.notes, w.ctx.ann, verified.bundle, 0, 1)).states;
      assert.deepEqual([entry?.by, entry?.at], ["ann", "2026-12-21T09:30:00Z"]);
    },

  // canon:mht3h3 — State history is append-only, each entry with its reason
  "a reason is one sentence: not empty and on one line": async (s) => {
    const w = await world(s);
    const landed = create(w);
    for (const reason of ["", "   ", "First line.\nSecond line.", "One line.\u2028Another.", "x".repeat(501)]) {
      refusedWith(move(w, landed.bundle, landed.version, "verified", w.ctx.ann, reason), "reason_missing");
    }
  },

  // canon:mht3h3 — State history is append-only, each entry with its reason
  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "a reason the document cannot carry as it is, is refused, and one with quotation marks or a # is kept exactly":
    async (s) => {
      const w = await world(s);
      const landed = create(w);
      for (const reason of [`"a # b" and 'c # d' # e`, "Half of a pair: \ud83c"]) {
        refusedWith(move(w, landed.bundle, landed.version, "verified", w.ctx.ann, reason), "reason_missing");
      }
      const kept = `The clerk's "final" copy, item # 4: \u{1f3db}`;
      value(move(w, landed.bundle, landed.version, "verified", w.ctx.ann, kept));
      const [entry] = value(bundleHistory(w.notes, w.ctx.ann, landed.bundle, 0, 10)).states;
      assert.equal(entry?.reason, kept);
    },

  // canon:343836 — A write over a stale base is never silently applied
  "a state change over a stale base is refused, naming the live version": async (s) => {
    const w = await world(s);
    const landed = create(w);
    const moved = value(move(w, landed.bundle, landed.version, "verified"));
    const refused = move(w, landed.bundle, landed.version, "retired");
    refusedWith(refused, "base_stale");
    assert.equal(!refused.ok && refused.live, moved.version);
  },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:75741y — Severing an edge discharges support, never connection
  "retirement is refused while a live edge cites the bundle, and allowed once the edge is severed": async (s) => {
    const w = await world(s);
    const cited = create(w);
    const citer = create(w, { references: [cites(cited.bundle)] });
    const refused = move(w, cited.bundle, cited.version, "retired");
    refusedWith(refused, "retirement_cited");
    assert.deepEqual(!refused.ok && refused.citedBy, [citer.bundle]);
    value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.ann, {
          target: { bundle: citer.bundle, base: citer.version },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { references: [cites(cited.bundle, "severed")] }))],
          resolves: [],
        }),
      ),
    );
    assert.equal(value(move(w, cited.bundle, cited.version, "retired")).landed, "promoted");
  },

  // canon:1zq178 — A retired object is not citable by any path
  "a retired bundle is not newly cited": async (s) => {
    const w = await world(s);
    const target = create(w);
    value(move(w, target.bundle, target.version, "retired"));
    const refused = inTx(w.notesStore, (tx) =>
      promote(w.notes, tx, w.ctx.ann, {
        target: { create: NOTE, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("note", { references: [cites(target.bundle)] }))],
        resolves: [],
      }),
    );
    refusedWith(refused, "checks_failed");
    assert.deepEqual(!refused.ok && refused.findings?.map((finding) => finding.code), ["edge_target_retired"]);
  },

  "a state change of a bundle another package owns, or one unknown, is refused": async (s) => {
    const w = await world(s);
    refusedWith(move(w, "NOTE-2026-0009", "NOTE-2026-0009#1" as VersionKey, "verified"), "bundle_unknown");
  },

  // canon:63d8g8 — The checks run against what was written, before anything is presented or promoted
  "a state change the gate finds an error in is refused with its findings": async (s) => {
    const w = await world(s);
    value(
      registerCheck(w.notes, {
        name: "verified_needs_title",
        invariant: 9,
        appliesTo: "every",
        scopes: ["corpus"],
        readsAcross: [],
        codes: ["untitled_verified"],
        judge: (subject) =>
          subject.fields.current_state === "verified" && subject.fields.title === "Untitled"
            ? [{ code: "untitled_verified" as const, severity: "error" as const, path: null }]
            : [],
      }),
    );
    const landed = create(w, { title: "Untitled" });
    const refused = move(w, landed.bundle, landed.version, "verified");
    refusedWith(refused, "checks_failed");
    assert.deepEqual(!refused.ok && refused.findings?.map((finding) => finding.code), ["untitled_verified"]);
  },
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:vvzh0h — A guarantee the store states is enforced by something the store controls
  "retirement through promote is refused by the gate while a live edge cites the bundle": async (s) => {
    const w = await world(s);
    const cited = create(w);
    create(w, { references: [cites(cited.bundle)] });
    const refused = revise(w, cited.bundle, cited.version, retiring("It is withdrawn."));
    refusedWith(refused, "checks_failed");
    assert.deepEqual(!refused.ok && refused.findings?.map((finding) => finding.code), ["retirement_cited"]);
  },

  // canon:mht3h3 — State history is append-only, each entry with its reason
  // canon:ca16ch — The credential that delivers an act decides when the record changes
  // canon:q7cwva — A promotion's instant is the real time of the write
  "a transition through promote needs a history entry with its reason, and the record names its author and instant":
    async (s) => {
      const w = await world(s);
      const landed = create(w);
      const codes = (fields: Fields) => {
        const refused = revise(w, landed.bundle, landed.version, fields);
        refusedWith(refused, "checks_failed");
        return !refused.ok && refused.findings?.map((finding) => finding.code);
      };
      assert.deepEqual(codes({ current_state: "retired", prior_state: "draft" }), ["state_entry_missing"]);
      assert.deepEqual(
        codes({
          current_state: "retired",
          prior_state: "draft",
          state_history: [{ at: "1999-01-01T00:00:00Z", from: "draft", to: "retired", by: "bo" }],
        }),
        ["state_reason_missing"],
      );
      w.clock.advance(3000);
      const moved = value(
        revise(w, landed.bundle, landed.version, {
          current_state: "retired",
          prior_state: "draft",
          state_history: [{ at: "1999-01-01T00:00:00Z", from: "draft", to: "retired", by: "bo", reason: "Gone." }],
        }),
      ) as Promoted;
      assert.deepEqual(value(readBundle(w.notes, w.ctx.ann, landed.bundle)).fields.state_history, [
        { at: "2026-12-21T09:30:03Z", from: "draft", to: "retired", by: "ann", reason: "Gone." },
      ]);
      assert.equal(moved.at, "2026-12-21T09:30:03.250Z");
    },

  // canon:q7cwva — A promotion's instant is the real time of the write
  "a state change's history entry carries the instant its version was written at": async (s) => {
    const w = await world(s);
    const landed = create(w);
    w.clock.advance(1999);
    const moved = value(move(w, landed.bundle, landed.version, "verified"));
    const view = value(readBundle(w.notes, w.ctx.ann, landed.bundle));
    const [entry] = view.fields.state_history as readonly { readonly at: string }[];
    assert.equal(Date.parse(entry?.at ?? ""), Math.floor(Date.parse(moved.at) / 1000) * 1000);
    assert.equal(view.fields.last_updated, entry?.at);
  },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  "retirement is refused while a bundle in another team-wide scope cites it": async (s) => {
    const w = await world(s);
    const terms = bindTerms(w);
    const cited = create(w);
    const term = value(
      inTx(terms.store, (tx) =>
        promote(terms.hold, tx, w.ctx.ann, {
          target: { create: "term" as ObjectTypeName, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("term", { references: [cites(cited.bundle)] }))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    const refused = move(w, cited.bundle, cited.version, "retired");
    refusedWith(refused, "retirement_cited");
    assert.deepEqual(!refused.ok && refused.citedBy, [term.bundle]);
  },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "retirement is refused while a project the caller sees cites the bundle, and says nothing of one it may not see":
    async (s) => {
      const w = await world(s);
      const cited = create(w);
      citingCase(w, PROJECT_A, cited.bundle, "severed");
      const inB = citingCase(w, PROJECT_B, cited.bundle);
      const citedBy = (ctx = w.ctx.ann) => {
        const refused = move(w, cited.bundle, cited.version, "retired", ctx);
        refusedWith(refused, "retirement_cited", ctx.caller);
        return !refused.ok && refused.citedBy;
      };
      assert.deepEqual(citedBy(w.ctx.bo), [inB.bundle]);
      const inA = citingCase(w, PROJECT_A, cited.bundle);
      assert.deepEqual(citedBy(), [inA.bundle], "ann is told of her own project's alone");
      assert.deepEqual(citedBy(w.ctx.scheduler), [inA.bundle, inB.bundle].sort());
      const revised = revise(w, cited.bundle, cited.version, retiring("It is withdrawn."));
      refusedWith(revised, "checks_failed");
      assert.deepEqual(!revised.ok && revised.findings?.map((finding) => finding.code), ["retirement_cited"]);
    },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  "nothing is retired for a caller who sees every project while the projects cannot be read": async (s) => {
    const cannotRead = () => {
      throw new Error("the projects cannot be read");
    };
    const w = await world(s, { everyProject: false });
    value(registerEveryProjectReader(w.record, cannotRead));
    const cited = create(w);
    assert.throws(() => move(w, cited.bundle, cited.version, "retired", w.ctx.scheduler), /cannot be read/);
    assert.equal(value(readBundle(w.notes, w.ctx.ann, cited.bundle)).state, "draft");
  },
});
