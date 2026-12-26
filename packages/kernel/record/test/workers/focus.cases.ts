// The projects a bundle belongs to for a litigation hold: the one it is recorded under, or those its owner says of a
// team-wide bundle; and a refusal wherever that cannot be said.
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
  registerEveryProjectReader,
  registerFocusReader,
  registerProjectReader,
  releaseRestriction,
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
const none: FocusReader = () => ({ ok: true, value: [] });

export const Cases = casesObject({
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a bundle answers its projects as its owner says them, a deleted one's too, and a refusal where nobody can say":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      let answer: unknown = { ok: true, value: [PROJECT_B, PROJECT_A, PROJECT_B] };
      const asked: unknown[] = [];
      value(
        registerFocusReader(terms.hold, "term" as ObjectTypeName, (bundle, restrictedTo) => {
          asked.push([bundle, restrictedTo]);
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
      assert.deepEqual(
        value(focusOf(w.notes, term.bundle)),
        [PROJECT_B, PROJECT_A],
        "from another scope, with no sight applied, each once",
      );
      assert.deepEqual(asked, [[term.bundle, [PROJECT_A]]], "its owner is shown what it was restricted to");
      answer = { ok: true, value: [] };
      assert.deepEqual(value(focusOf(terms.hold, term.bundle)), [], "it belongs to none");
      for (const wrong of [
        { ok: false, code: "focus_unknown" },
        { ok: true },
        { ok: true, value: null },
        { ok: true, value: PROJECT_B },
        { ok: true, value: [PROJECT_B, " "] },
        undefined,
        PROJECT_B,
        new Error("the owner's tables cannot be read"),
      ]) {
        answer = wrong;
        refusedWith(focusOf(terms.hold, term.bundle), "focus_unknown", String(wrong));
      }
      answer = { ok: true, value: [PROJECT_A] };
      value(
        inTx(terms.store, (tx) =>
          deleteBundle(terms.hold, tx, w.ctx.ann, { bundle: term.bundle, base: term.version, reason: "A duplicate." }),
        ),
      );
      assert.deepEqual(value(focusOf(terms.hold, term.bundle)), [PROJECT_A], "its history is what a purge would clear");
      const note = value(writeNote(w));
      refusedWith(focusOf(w.notes, note.bundle), "focus_unregistered", "its owner registered no reader");
      refusedWith(focusOf(w.notes, id("NOTE-2026-0404")), "bundle_unknown");
    },

  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  "an owner is shown what a bundle was restricted to after its release and its deletion, and nothing for one never restricted":
    async (s) => {
      const w = await world(s);
      const terms = bindTerms(w);
      value(registerProjectReader(w.record, () => ({ owners: [w.ctx.ann.caller] })));
      value(
        registerFocusReader(terms.hold, "term" as ObjectTypeName, (_bundle, restrictedTo) => ({
          ok: true,
          value: restrictedTo ?? [],
        })),
      );
      const write = (restriction: { readonly restrictedTo?: readonly Id<string>[] }) =>
        value(
          inTx(terms.store, (tx) =>
            promote(terms.hold, tx, w.ctx.ann, {
              target: { create: "term" as ObjectTypeName, year: 2026, slug: null, ...restriction },
              writer: { writer: "authored" },
              files: [inline("bundle.md", documentOf("term"))],
              resolves: [],
            }),
          ),
        ) as Promoted;
      const [open, limited] = [write({}), write({ restrictedTo: [PROJECT_A] })];
      assert.deepEqual(value(focusOf(terms.hold, open.bundle)), []);
      value(
        inTx(terms.store, (tx) =>
          releaseRestriction(terms.hold, tx, w.ctx.ann, { bundle: limited.bundle, reason: "It was published." }),
        ),
      );
      assert.deepEqual(value(focusOf(terms.hold, limited.bundle)), [PROJECT_A]);
      value(
        inTx(terms.store, (tx) =>
          deleteBundle(terms.hold, tx, w.ctx.ann, { bundle: limited.bundle, base: limited.version, reason: "Twice." }),
        ),
      );
      assert.deepEqual(value(focusOf(terms.hold, limited.bundle)), [PROJECT_A]);
    },

  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a project's own bundle answers its project to every team-wide package, a deleted one too; a hold on another project finds nothing, and where the projects can't be read nobody can say":
    async (s) => {
      const w = await world(s, { everyProject: false });
      let canRead = true;
      value(
        registerEveryProjectReader(w.record, () => {
          if (!canRead) throw new Error("the projects cannot be read");
          return [PROJECT_A, PROJECT_B];
        }),
      );
      const terms = bindTerms(w);
      const kase = value(
        inTx(caseStore(w, PROJECT_B), (tx) =>
          promote(onProject(w.casesHold, PROJECT_B), tx, w.ctx.bo, {
            target: { create: CASE, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("case"))],
            resolves: [],
          }),
        ),
      ) as Promoted;
      const own = onProject(w.casesHold, PROJECT_B);
      const answered = () => {
        for (const hold of [own, terms.hold]) assert.deepEqual(value(focusOf(hold, kase.bundle)), [PROJECT_B]);
        for (const hold of [w.casesHold, w.cases]) refusedWith(focusOf(hold, kase.bundle), "bundle_unknown");
      };
      answered();
      value(
        inTx(caseStore(w, PROJECT_B), (tx) =>
          deleteBundle(own, tx, w.ctx.bo, { bundle: kase.bundle, base: kase.version, reason: "A duplicate." }),
        ),
      );
      answered();
      refusedWith(focusOf(terms.hold, id("CASE-2026-0404")), "bundle_unknown");
      canRead = false;
      refusedWith(focusOf(terms.hold, kase.bundle), "focus_unknown");
    },
});
