// What rests on documents about to be restricted to named projects, and how anything the record can name stands with
// whoever sees none of those projects.
import assert from "node:assert/strict";
import { declareIdKind, type Id, type ObjectTypeName } from "@civicsmith/kernel-grammar";
import {
  bindRecordPackage,
  deleteBundle,
  type Promoted,
  registerReleaseJudge,
  registerRestrictionJudge,
  registerRowKind,
  releaseRestriction,
  restrictBundles,
  type VersionKey,
} from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  documentOutside,
  type LimitAsked,
  outsideTogether,
  restingOutside,
  type StandsOutside,
  standsOutside,
} from "../../contract.ts";
import {
  bindTerms,
  caseIn,
  caseStore,
  cites,
  type Fields,
  id,
  inTx,
  PROJECT_A,
  PROJECT_B,
  pkg,
  termOf,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const NOTE = "note" as ObjectTypeName;

const note = (w: World, fields: Fields = {}): Id<string> => (value(writeNote(w, { fields })) as Promoted).bundle;

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "how anything stands is its own kind's reader's to say, a bundle's by its sight, and a row's untold with none":
    async (s) => {
      const w = await world(s);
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
    const w = await world(s);
    const terms = bindTerms(w);
    value(registerRestrictionJudge(w.notes, NOTE, () => true));
    value(registerReleaseJudge(w.notes, NOTE, () => true));
    const [document, open, released] = [note(w), note(w), note(w)];
    const within = termOf(w, terms, { references: [cites(open)] }, [PROJECT_A]).bundle;
    const wider = termOf(w, terms, { references: [cites(open)] }, [PROJECT_A, PROJECT_B], w.ctx.scheduler).bundle;
    const elsewhere = termOf(w, terms, { references: [cites(open)] }, [PROJECT_B], w.ctx.bo).bundle;
    const reason = "They agreed.";
    value(
      inTx(w.notesStore, (tx) => {
        const projects = [PROJECT_A, PROJECT_B];
        const limited = { bundles: [released], restrictedTo: [PROJECT_A], projects, reason };
        const done = restrictBundles(w.notes, tx, w.ctx.ann, limited);
        return done.ok ? releaseRestriction(w.notes, tx, w.ctx.ann, { bundle: released, reason }) : done;
      }),
    );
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
    // A gated deletion leaves a bundle's history seen as the bundle was.
    const removal = { bundle: theirs, base: `${theirs}#1` as VersionKey, reason: "A duplicate." };
    value(inTx(caseStore(w), (tx) => deleteBundle(w.cases, tx, w.ctx.ann, removal)));
    assert.equal(stands(theirs), "hidden");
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
      const w = await world(s);
      const terms = bindTerms(w);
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
      termOf(w, terms, { references: [cites(fact)] }, [PROJECT_A]);
      caseIn(w, PROJECT_B, fact, "severed");
      const beside = note(w, { references: [cites(fact)] });
      const both = restingOutside(hold, asked([document, beside]), [{ id: fact, on: ["goes"] }]);
      assert.deepEqual(both, [], "cited from those projects, by an edge severed, and by what is limited with it");

      const theirs = caseIn(w, PROJECT_B, fact);
      const wider = termOf(w, terms, { references: [cites(fact)] }, [PROJECT_A, PROJECT_B], w.ctx.scheduler).bundle;
      const outside = [beside, theirs, wider].sort();
      assert.deepEqual(resting("goes"), outside);
      assert.deepEqual(resting("goes", "hidden"), outside, "what is hidden already counts for nothing");
      assert.deepEqual(resting("hidden"), []);
      const kept = [
        { id: fact, on: ["goes"] },
        { id: other, on: ["goes", "apart"] },
      ] as const;
      assert.deepEqual(restingOutside(hold, asked([document]), kept), [...outside, other].sort());
    },
});
