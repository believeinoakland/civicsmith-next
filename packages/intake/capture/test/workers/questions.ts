// Questions for capture's own tests. The package that keeps them stands above this one, so they are bundles of a type
// made here under the same name: capture knows a question by nothing but that the record holds it and it is no document.
import { declareIdKind, type Id, parseObjectTypeName, writeDocument } from "@civicsmith/kernel-grammar";
import { CITES, declareBundleType, promote } from "@civicsmith/kernel-record";
import { type PackageDeclaration, transact } from "@civicsmith/kernel-store";
import { at, packageName, value, type Who, type World } from "@civicsmith/world";

const KIND = value(declareIdKind("INQ", "opaque", null, false));
const NAME = value(parseObjectTypeName("inquiry"));
const TYPE = value(
  declareBundleType(NAME, KIND, [
    {
      version: 1,
      headings: [],
      machine: { states: ["open"], legacyStates: [], transitions: [], retired: [], lowest: "open" },
    },
  ]),
);
const PACKAGE: PackageDeclaration<"meaning"> = {
  name: packageName("questions-of-capture-tests"),
  scope: "meaning",
  tables: [],
  idKinds: [KIND],
  dependsOn: [packageName("kernel-record")],
};

/** Has the record know of questions, which it is told as everything starts: called right after the world is made. */
export const holdQuestions = (w: World) => void w.holds(PACKAGE).record([TYPE]);
/** Has a member open a question, which the whole team sees, or only the projects named, and which may cite documents. */
export async function question(
  w: World,
  who: Who,
  limitedTo: readonly Id<string>[] | null = null,
  cites: readonly Id<string>[] = [],
) {
  const own = w.holds(PACKAGE);
  const record = own.record([TYPE]);
  const ctx = await w.as(who);
  const now = at(w.clock.now());
  const blank = {
    id: "",
    produced_by: "",
    group: "",
    prior_state: null,
    references: cites.map((target) => ({ kind: CITES, target, status: "confirmed", note: "It says so" })),
    state_history: [],
    visuals: [],
  };
  const fields = { object_type: NAME, schema: `${NAME}@1`, title: "A question", current_state: "open" };
  const text = writeDocument(
    { ...blank, ...fields, created: now, last_updated: now, annotations_open: 0, reeval_pending: false },
    "",
  );
  const made = transact(
    own.store,
    { producedBy: { component: PACKAGE.name, version: "0.0.0" }, actor: ctx.caller },
    (tx) =>
      promote(record, tx, ctx, {
        target: { create: NAME, year: 2026, slug: null, ...(limitedTo === null ? {} : { restrictedTo: limitedTo }) },
        writer: { writer: "authored" },
        files: [{ held: "inline", path: "bundle.md", text, sha256: null }],
        resolves: [],
      }),
  );
  const landed = value(made);
  return landed.landed === "promoted" ? landed.bundle : Promise.reject(new Error("the question was not opened"));
}
