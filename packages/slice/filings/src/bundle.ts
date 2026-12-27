// The bundles of a text and of a team's template: what a search may find of each, and, of a text, an edge to each thing
// its latest version cites that every reader of it may see, so that whatever moves that flags the text. All of it
// follows from the rows, so it is written from them alone, and a version is made only where something in it changed. It
// holds a copy of words, since a search reads the bundle and nothing else (`TeamText`); so whoever expunges such words
// writes the bundle anew and has the versions before it removed. A passage of a document that fills a blank is left out,
// and found in its document: it goes once that is expunged, when no member acts here, and only a member's own act writes
// a version of a bundle that a member wrote.
import {
  canonicalJson,
  type FrontMatterFields,
  type Id,
  type JsonValue,
  type Slug,
  sectionOf,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  bundleHistory,
  CITES,
  changeState,
  expungeHistory,
  promote,
  readBundle,
  registerFocusReader,
  type StateName,
  type VersionKey,
} from "@civicsmith/kernel-record";
import type { ExpungeGround, HoldAnswer, Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { TeamText } from "@civicsmith/slice-find";
import { type Kept, SCHEMA_VERSION, TYPES } from "./declare.ts";
import { marksHeld, said, templateHeld, templateVersionsHeld, textHeld, versionsHeld, wordsSearched } from "./held.ts";
import { openToReaders } from "./sight.ts";
import type { State } from "./state.ts";
import { accept, asJson, isObject, must, refuse } from "./values.ts";

// ---- the texts ----

/** What a section holds, on one line of JSON, so that nothing a member wrote reads as a heading or as a line's end. */
type Text = { readonly words: string; readonly machine: boolean };
const lineOf = (text: Text | null): string =>
  JSON.stringify(text).replace(
    /[\u0085\u2028\u2029]/g,
    (one) => `\\u${one.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
function textIn(body: string, heading: Parameters<typeof sectionOf>[1]): Text | null {
  const line = sectionOf(body, heading)?.split("\n")[1]?.trim() ?? "";
  if (line === "" || line === "null") return null;
  const held: unknown = JSON.parse(line);
  return isObject(held) && typeof held.words === "string"
    ? { words: held.words, machine: held.machine === true }
    : null;
}
const teamText = (kept: Kept): TeamText => {
  const { name, sections } = TYPES[kept];
  return {
    ...{ type: name, fields: [], awaitsReview: [] },
    read: ({ body }) => ({
      title: "title" in sections ? (textIn(body, sections.title)?.words ?? null) : null,
      parts: Object.entries(sections).flatMap(([part, heading]) => {
        const held = part === "title" ? null : textIn(body, heading);
        return held === null ? [] : [{ part, text: held.words, machineWritten: held.machine }];
      }),
      ...{ about: [], values: {} },
    }),
  };
};
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const FILINGS_TEAM_TEXTS: readonly TeamText[] = Object.freeze([teamText("text"), teamText("template")]);

// ---- what the rows say of it ----

type Edge = { readonly kind: string; readonly target: Id<string>; readonly status: "confirmed"; readonly note: string };
type Content = {
  readonly state: string;
  readonly sections: Readonly<Record<string, Text | null>>;
  readonly edges: readonly Edge[];
};
const saying = (words: string | null, drafted: DraftMark | null | undefined): Text | null =>
  words === null ? null : { words, machine: (drafted ?? null) !== null };
/** What of a version its bundle names by an edge: each thing it cites that every reader of the text may see. */
// canon:m3nb22 — A count is a disclosure
function edgesOf(state: State, text: string, project: Id<string> | null): readonly Edge[] {
  const latest = versionsHeld(state, text).at(-1);
  if (latest === undefined) return [];
  const things = new Set(marksHeld(state, latest).flatMap(({ cites }) => cites.map(({ thing }) => thing)));
  return [...things]
    .filter((thing) => openToReaders(state, project, thing))
    .sort()
    .map((target) => ({ kind: CITES, target, status: "confirmed", note: "" }));
}
function contentOf(state: State, kept: Kept, id: string): Content {
  if (kept === "text") {
    const latest = versionsHeld(state, id).at(-1);
    const words = latest === undefined ? null : wordsSearched(state, latest);
    const drafted = latest === undefined ? null : said(state, latest.act, "words")?.drafted;
    return {
      ...{ state: TYPES.text.lowest, sections: { words: saying(words, drafted) } },
      edges: edgesOf(state, id, textHeld(state, id)?.project ?? null),
    };
  }
  const template = templateHeld(state, id);
  const latest = templateVersionsHeld(state, id).at(-1);
  const of = (act: string | undefined, slot: string): Text | null => {
    const held = act === undefined ? null : said(state, act, slot);
    return saying(held?.words ?? null, held?.drafted);
  };
  return {
    state: template?.state ?? TYPES.template.lowest,
    sections: { title: of(template?.act, "title"), words: of(latest?.act, "words"), notes: of(latest?.act, "notes") },
    edges: [],
  };
}
const bodyOf = (kept: Kept, sections: Content["sections"]): string =>
  `\n${Object.entries(TYPES[kept].sections)
    .map(([part, heading]) => `${heading}\n${lineOf(sections[part] ?? null)}\n`)
    .join("\n")}`;

// ---- writing it ----

type Files = Parameters<typeof promote>[3]["files"];
const fileOf = (fields: Parameters<typeof writeDocument>[0], body: string): Files => [
  { held: "inline", path: "bundle.md", sha256: null, text: writeDocument(fields, body) },
];
const view = (state: State, id: string): BundleView =>
  must(readBundle(state.given.record, state.given.whole(), id as Id<string>), "a bundle");
const asFields = (value: unknown): FrontMatterFields => value as FrontMatterFields;

/** Makes a bundle with nothing in it yet but its project's limit, since the record gives the id its rows go by. */
export function makeBundle(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  kept: Kept,
  project: Id<string> | null,
): Id<string> {
  const { name, lowest } = TYPES[kept];
  const at = state.instant();
  const visuals: readonly never[] = [];
  const fields = {
    ...{ id: "", object_type: name, schema: `${name}@${SCHEMA_VERSION}`, title: name, current_state: lowest },
    ...{ prior_state: null, created: at, last_updated: at, group: "", references: [], state_history: [] },
    ...{
      produced_by: { mode: "authored", capability_tier: "none" },
      annotations_open: 0,
      reeval_pending: null,
      visuals,
    },
  };
  return must(
    promote(state.given.record, tx, ctx, {
      target: {
        ...{ create: name, year: new Date(state.given.clock.now()).getUTCFullYear(), slug: null as Slug | null },
        ...(project === null ? {} : { restrictedTo: [project] }),
      },
      writer: { writer: "authored" },
      files: fileOf(fields, bodyOf(kept, {})),
      resolves: [],
    }),
    "a new bundle",
  ).bundle;
}
/** Writes a bundle as its rows now have it. */
export function followBundle(state: State, tx: Transaction, ctx: CallContext, kept: Kept, id: string): void {
  const { record } = state.given;
  const bundle = id as Id<string>;
  const { edges, sections, state: stands } = contentOf(state, kept, id);
  const body = bodyOf(kept, sections);
  const now = view(state, id);
  const held = {
    edges: now.edges.map(({ kind, target, status, note }) => ({ kind, target, status, note })),
    body: now.body.trim(),
  };
  if (canonicalJson(asJson(held)) !== canonicalJson({ edges, body: body.trim() } as unknown as JsonValue)) {
    const fields = asFields({ ...now.fields, references: edges });
    const landed = must(
      promote(record, tx, ctx, {
        target: { bundle, base: now.version },
        writer: { writer: "authored" },
        files: fileOf(fields as Parameters<typeof writeDocument>[0], body),
        resolves: [],
      }),
      "a version of a bundle",
    );
    if (landed.landed !== "promoted") throw new TypeError("filings: a bundle has another version than was read");
  }
  if (now.state !== stands)
    must(
      changeState(record, tx, ctx, {
        ...{ bundle, base: view(state, id).version, to: stands as unknown as StateName },
        // A code, never a member's words: the record's history of states can only grow.
        reason: stands,
      }),
      "a bundle's move",
    );
}
/** Removes every version of a bundle but the live one, which holds none of the words any more. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetVersions(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  id: string,
  ground: ExpungeGround,
  hold: HoldAnswer,
): void {
  const { record, whole } = state.given;
  const bundle = id as Id<string>;
  const live = view(state, id).version;
  const versions: VersionKey[] = [];
  for (let after = 0; ; ) {
    const page = must(bundleHistory(record, whole(), bundle, after, 200), "a bundle's versions");
    const gone = new Set(page.expunged.map((one) => one.version));
    versions.push(...page.revisions.map((one) => one.version).filter((one) => one !== live && !gone.has(one)));
    if (page.revisions.length === 0 || page.next === after) break;
    after = page.next;
  }
  if (versions.length > 0)
    must(expungeHistory(record, tx, ctx, { bundle, versions, ground, hold }), "earlier versions");
}

/** Says of each bundle which project it belongs to, so that a hold on that one covers it: a text to its action's, a
 *  template to none. */
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const focusReaders = (
  state: State,
): readonly (() => { readonly ok: true } | { readonly ok: false; readonly code: string })[] => [
  () =>
    registerFocusReader(state.given.record, TYPES.text.name, (bundle) => {
      const text = textHeld(state, bundle);
      if (text === null) return refuse("focus_unknown");
      return accept(text.project === null ? [] : [text.project]);
    }),
  () => registerFocusReader(state.given.record, TYPES.template.name, () => accept([])),
];
