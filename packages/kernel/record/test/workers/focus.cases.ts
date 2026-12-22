// The project a bundle belongs to for a litigation hold: the one it is recorded under, or the one its owner says a
// team-wide bundle names as its focus; and a refusal wherever that cannot be said.
import assert from "node:assert/strict";
import type { Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  deleteBundle,
  type FocusReader,
  focusOf,
  onProject,
  type Promoted,
  promote,
  registerFocusReader,
} from "../../contract.ts";
import {
  bindTerms,
  caseStore,
  documentOf,
  id,
  inline,
  inTx,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  value,
  world,
  writeNote,
} from "./support.ts";

const NOTE = "note" as ObjectTypeName;
const CASE = "case" as ObjectTypeName;
const none: FocusReader = () => ({ ok: true, value: null });

export const Cases = casesObject({
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  "a team-wide type's owner says once, at startup, which project its bundles name": async (s) => {
    const w = await world(s);
    assert.throws(() => registerFocusReader(w.notes, NOTE, null as unknown as FocusReader), TypeError);
    refusedWith(registerFocusReader(w.notes, CASE, none), "type_not_owned");
    refusedWith(registerFocusReader(w.casesHold, CASE, none), "focus_misplaced");
    assert.equal(value(registerFocusReader(w.notes, NOTE, none)), true);
    refusedWith(registerFocusReader(w.notes, NOTE, none), "focus_reader_registered");
    focusOf(w.notes, id("NOTE-2026-0001"));
    assert.throws(() => registerFocusReader(w.notes, NOTE, none), TypeError, "after the record serves");
  },

  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a bundle answers its focus as its owner says it, a deleted one's too, and a refusal where nobody can say": async (
    s,
  ) => {
    const w = await world(s);
    const terms = bindTerms(w);
    let answer: unknown = { ok: true, value: PROJECT_B };
    const asked: Id<string>[] = [];
    value(
      registerFocusReader(terms.hold, "term" as ObjectTypeName, (bundle) => {
        asked.push(bundle);
        if (answer instanceof Error) throw answer;
        return answer as ReturnType<FocusReader>;
      }),
    );
    const term = value(
      inTx(terms.store, (tx) =>
        promote(terms.hold, tx, w.ctx.ann, {
          target: { create: "term" as ObjectTypeName, year: 2026, slug: null, restrictedTo: [PROJECT_A] },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("term"))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    assert.equal(value(focusOf(w.notes, term.bundle)), PROJECT_B, "from another scope, with no sight applied");
    assert.deepEqual(asked, [term.bundle]);
    answer = { ok: true, value: null };
    assert.equal(value(focusOf(terms.hold, term.bundle)), null, "it names none");
    for (const wrong of [
      { ok: false, code: "focus_unknown" },
      { ok: true },
      { ok: true, value: " " },
      undefined,
      PROJECT_B,
      new Error("the owner's tables cannot be read"),
    ]) {
      answer = wrong;
      refusedWith(focusOf(terms.hold, term.bundle), "focus_unknown", String(wrong));
    }
    answer = { ok: true, value: PROJECT_A };
    value(
      inTx(terms.store, (tx) =>
        deleteBundle(terms.hold, tx, w.ctx.ann, { bundle: term.bundle, base: term.version, reason: "A duplicate." }),
      ),
    );
    assert.equal(value(focusOf(terms.hold, term.bundle)), PROJECT_A, "its history is what a purge would clear");
    const note = value(writeNote(w));
    refusedWith(focusOf(w.notes, note.bundle), "focus_unregistered", "its owner registered no reader");
    refusedWith(focusOf(w.notes, id("NOTE-2026-0404")), "bundle_unknown");
  },

  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  "a project's own bundle answers the project it is recorded under, through a hold on that project alone": async (
    s,
  ) => {
    const w = await world(s);
    const kase = value(
      inTx(caseStore(w), (tx) =>
        promote(w.cases, tx, w.ctx.ann, {
          target: { create: CASE, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("case"))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    assert.equal(value(focusOf(w.cases, kase.bundle)), PROJECT_A);
    for (const hold of [w.notes, w.casesHold, onProject(w.casesHold, PROJECT_B)]) {
      refusedWith(focusOf(hold, kase.bundle), "bundle_unknown");
    }
  },
});
