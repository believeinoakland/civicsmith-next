// A set's bundle in the record: it holds the words of the set's standing revision, its state, and an edge to each
// document its statements rest on. The check the gate and the audit run over it, what its files name, and the project it
// is made for as its focus.
import {
  canonicalJson,
  type FrontMatterFields,
  frontMatterCarries,
  type Id,
  type Outcome,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import {
  type CheckSpec,
  type CheckSubject,
  type FileReferencesReader,
  type FocusReader,
  type GivenFile,
  type Promoted,
  promote,
  readBundle,
} from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type { BiasSetId, SetContent, SetFindingCode, SetState, Statement } from "../contract.ts";
import { structureOf } from "./content.ts";
import { BIAS_TYPE } from "./declare.ts";
import { anySet } from "./held.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, json, plain } from "./shapes.ts";
import type { BiasState } from "./state.ts";

/** What the edge kind by which a set cites a document means, as registered with the record. */
export const CITES_MEANING = "a statement of the bias set rests on the target document";

/** The set's own words, and how the files that hold its statements are named. */
const SET_FILE = "set.json";
const STATEMENTS_FILE = /^statements-[1-9][0-9]*\.json$/;
/** How much of a set's statements one file holds before the next begins, in characters: well within what the record
 *  holds inline, whatever the characters. */
const FILE_CHARACTERS = 100_000;

const inline = (path: string, text: string): GivenFile => ({ held: "inline", path, text, sha256: null });

/** The files of a set's words. A file of an earlier version that these words no longer fill is written empty, since a
 *  revision carries forward every file it does not name. */
function filesOf(project: string | null, content: SetContent, before: readonly string[]): readonly GivenFile[] {
  const { statements, ...words } = content;
  const parts: string[][] = [[]];
  let size = 0;
  for (const one of statements) {
    const text = canonicalJson(plain(one));
    if (size > 0 && size + text.length > FILE_CHARACTERS) {
      parts.push([]);
      size = 0;
    }
    parts.at(-1)?.push(text);
    size += text.length;
  }
  const files = parts.map((part, i) => inline(`statements-${i + 1}.json`, `[${part.join(",")}]`));
  const emptied = before
    .filter((path) => STATEMENTS_FILE.test(path) && !files.some((file) => file.path === path))
    .map((path) => inline(path, "[]"));
  return [inline(SET_FILE, canonicalJson(plain({ project, ...words }))), ...files, ...emptied];
}

/** The longest reason the record keeps beside a state, which is one line. The member's whole reason is in the set's own
 *  history. */
const SENTENCE_MAX = 500;
function sentence(reason: string): string {
  const line = inFrontMatter(reason.trim());
  if (line.length <= SENTENCE_MAX) return line;
  // The cut leaves no half of a surrogate pair behind.
  const kept = line.slice(0, SENTENCE_MAX - 2).replace(/\p{Cs}$/u, "");
  return `${kept.trimEnd()}…`;
}

/** A member's words as the bundle's front matter carries them: one line, its apostrophes curled where no spelling
 *  carries it with both straight marks. The set's own words and history keep them as written. */
// canon:0c3kz4 — Front matter
function inFrontMatter(words: string): string {
  const line = words.replace(/\s+/g, " ");
  return frontMatterCarries(line) ? line : line.replaceAll("'", "\u2019");
}

/** Writes a set's bundle: a new one, or the live one revised, at the state given, the one entered with its reason.
 *  Answers the bundle's id, or the record's own refusal. */
// canon:8ja166 — A bias set moves only along its permitted states
// canon:97q32s — A member authors every transition that binds
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export function writeBundle(
  state: BiasState,
  tx: Transaction,
  ctx: CallContext,
  write: {
    readonly set: BiasSetId | null;
    readonly project: string | null;
    readonly content: SetContent;
    readonly standsAt: SetState;
    readonly reason: string | null;
  },
): Outcome<BiasSetId, ForeignCode> {
  const { set, project, content, standsAt, reason } = write;
  const live = set === null ? null : readBundle(state.record, ctx, set);
  if (live !== null && !live.ok) return refuse(live.code as string as ForeignCode);
  const view = live?.value ?? null;
  const at = state.now();
  const documents = [...new Set(content.statements.flatMap((one) => one.citations.map((cited) => cited.document)))];
  const before: FrontMatterFields = view?.fields ?? {
    id: "",
    object_type: BIAS_TYPE,
    schema: `${BIAS_TYPE}@1`,
    title: "",
    current_state: standsAt,
    prior_state: null,
    created: at,
    last_updated: at,
    produced_by: ctx.caller,
    group: "",
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: false,
    visuals: [],
  };
  const from = view?.state ?? standsAt;
  const history = Array.isArray(before.state_history) ? before.state_history : [];
  const fields = {
    ...before,
    title: inFrontMatter(content.title),
    references: documents.map((target) => ({
      kind: String(state.cites),
      target,
      status: "confirmed",
      note: CITES_MEANING,
    })),
    ...(from === standsAt
      ? {}
      : {
          current_state: standsAt,
          prior_state: from,
          state_history: [...history, { at, from, to: standsAt, by: ctx.caller, reason: sentence(reason ?? "") }],
        }),
  };
  const document = writeDocument(fields as unknown as Parameters<typeof writeDocument>[0], view?.body ?? "");
  const made = promote(state.record, tx, ctx, {
    target:
      view === null
        ? {
            create: BIAS_TYPE,
            year: state.year(),
            slug: null,
            ...(project === null ? {} : { restrictedTo: [project as Id<string>] }),
          }
        : { bundle: view.id, base: view.version },
    writer: { writer: "authored" },
    files: [inline("bundle.md", document), ...filesOf(project, content, view?.files.map((file) => file.path) ?? [])],
    resolves: [],
  });
  if (!made.ok) return refuse(made.code as string as ForeignCode);
  if (made.value.landed !== "promoted") throw new TypeError("bias: a write over the live version diverged");
  return accept((made.value as Promoted).bundle as BiasSetId);
}

/** The codes the check may find: those that turn on the content alone. Wording is judged as a set is written and not
 *  here, since the phrases a language holds may grow, and a set must still be retired after they do. */
const CHECKED: readonly SetFindingCode[] = [
  "content_malformed",
  "statements_missing",
  "kind_unknown",
  "effect_refused",
  "subject_malformed",
  "justification_missing",
  "statement_empty",
  "override_refused",
  "lock_refused",
  "pattern_uncited",
  "limits_unstated",
];

/** The content a bundle's files hold, or `null` where they do not hold one. */
function contentIn(subject: CheckSubject): { readonly project: string | null; readonly content: SetContent } | null {
  try {
    const words = json<unknown>(subject.text(SET_FILE));
    if (!isObject(words)) return null;
    const statements = subject.files
      .filter((file) => STATEMENTS_FILE.test(file.path))
      .flatMap((file) => json<readonly Statement[]>(subject.text(file.path)));
    const { project, ...rest } = words;
    return { project: project as string | null, content: { ...rest, statements } as unknown as SetContent };
  } catch {
    return null;
  }
}

/** The check of a set's structure, run over each write by the gate and over each held bundle by the audit. */
// canon:b85yvp — Nothing is refused because a lens exists or changed; only a set's own structure is
export const setFormed: CheckSpec<SetFindingCode> = {
  name: "bias_set_formed",
  invariant: 2,
  appliesTo: [{ type: BIAS_TYPE, version: 1 }],
  scopes: ["meaning"],
  readsAcross: [],
  codes: CHECKED,
  judge: (subject) => {
    const held = contentIn(subject);
    if (held === null) return [{ code: "content_malformed", severity: "error", path: SET_FILE }];
    const standsAt = String(subject.fields.current_state) as SetState;
    // A retired set is as it was left: a draft with nothing in it may be retired.
    if (standsAt === "retired") return [];
    const { project, content } = held;
    const found = structureOf({
      forProject: project !== null,
      standsAt,
      doesNotEnforce: content.doesNotEnforce,
      statements: content.statements,
    });
    return [...new Set(found.map((one) => one.code))].map((code) => ({ code, severity: "error", path: SET_FILE }));
  },
};

/** What a set's files name: the passages its statements cite. Its document and its own words name nothing more. */
export const setFileReferences: FileReferencesReader = (file) => {
  if (!STATEMENTS_FILE.test(file.path)) return [];
  return json<readonly Statement[]>(file.text).flatMap((one) =>
    one.citations.map(({ document, extent }) => ({ document: document as Id<string>, extent: plain(extent) })),
  );
};

/** The project a set was made for, which is also all that its sight is limited to; none for the team's. */
export const setFocus =
  (state: BiasState): FocusReader =>
  (bundle) => {
    const held = anySet(state, bundle);
    return held === null ? refuse("focus_unknown") : accept(held.project === null ? [] : [held.project as Id<string>]);
  };
