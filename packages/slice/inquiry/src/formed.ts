// The checks of a question's document, run over each write by the gate and over each held bundle by the audit: that its
// basis reads whole, that no version it held has changed, and that it comes to rest on itself through nothing.
import type { FrontMatterFields, Id } from "@civicsmith/kernel-grammar";
import type { CheckSpec, CheckSubject, FileReferencesReader, FocusReader } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { compositionDigest, type QuestionBasis, readQuestionBasis } from "@civicsmith/slice-basis";
import { INQUIRY_TYPES } from "./ids.ts";
import { circleFrom } from "./judge.ts";
import { accept } from "./outcome.ts";
import { EXTRAS_FILE, type Extras } from "./question.ts";
import type { InquiryState } from "./state.ts";
import { ASKED_IN } from "./tables.ts";

type Code = "question_unreadable" | "version_changed" | "rests_on_itself";

function basisIn(id: string, fields: FrontMatterFields): QuestionBasis | null {
  const read = readQuestionBasis(id as Id<"INQ">, fields, "held");
  return read.ok ? read.value : null;
}

/** The file beside the document, `null` for a document written before there was one. */
function extrasIn(subject: CheckSubject): Extras | null | "unreadable" {
  const text = subject.text(EXTRAS_FILE);
  if (text === null) return null;
  try {
    return JSON.parse(text) as Extras;
  } catch {
    return "unreadable";
  }
}

// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export const questionFormed = (state: InquiryState): CheckSpec<Code> => ({
  name: "question_formed",
  invariant: 2,
  appliesTo: INQUIRY_TYPES.map(({ name }) => ({ type: name, version: 1 })),
  scopes: ["meaning"],
  readsAcross: [],
  codes: ["question_unreadable", "version_changed", "rests_on_itself"],
  judge: (subject) => {
    const found = (code: Code) => [{ code, severity: "error" as const, path: null }];
    const basis = basisIn(subject.id, subject.fields);
    const extras = extrasIn(subject);
    if (basis === null || extras === "unreadable") return found("question_unreadable");
    const before = subject.replaces === null ? null : basisIn(subject.id, subject.replaces.fields);
    for (const version of before?.versions ?? []) {
      const now = basis.versions.find((one) => one.name === version.name);
      // One expunged stands emptied under its name, or not at all, and the file says which name is gone.
      if (now === undefined ? (extras?.namesGone.length ?? 0) > 0 : extras?.versions[version.name]?.expunged === true)
        continue;
      if (now === undefined || compositionDigest(now) !== compositionDigest(version)) return found("version_changed");
    }
    const bases = [basis.live, ...basis.versions.filter((one) => extras?.versions[one.name]?.state !== "rejected")];
    const on = new Set(
      bases.flatMap(({ legs }) => legs.flatMap(({ target }) => (target.kind === "inquiry" ? [target.inquiry] : []))),
    );
    return [...on].some((id) => circleFrom(state, subject.id, id) !== null) ? found("rests_on_itself") : [];
  },
});

/** What a question's file names is told by this package alone, leg by leg, so that no other read gives the file. */
export const fileReferences: FileReferencesReader = () => null;

/** The project a question was asked in, so that a hold on the project covers it, and each it was ever limited to. */
export const focusReader =
  (state: InquiryState): FocusReader =>
  (bundle, restrictedTo) => {
    const row = state.row(sql`SELECT project FROM ${ASKED_IN} WHERE question = ${bundle}`);
    const asked = row === null ? [] : [String(row.project) as Id<string>];
    return accept([...new Set([...asked, ...(restrictedTo ?? [])])]);
  };
