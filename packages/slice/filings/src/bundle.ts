// The bundle of a text: what a search may find of it, and an edge to each thing its latest version cites that every
// reader of it may see, so that whatever moves that flags the text. All of it follows from the rows, so it is written
// from them alone, and a version is made only where something in it changed. It holds a copy of words, since a search
// reads the bundle and nothing else (`TeamText`); so whoever expunges such words writes the bundle anew and has the
// versions before it removed. A passage of a document that fills a blank is left out, and found in its document: it goes
// once that is expunged, when no member acts here, and only a member's own act writes a version of a bundle that a member
// wrote.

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
  expungeHistory,
  promote,
  readBundle,
  registerFocusReader,
  type VersionKey,
} from "@civicsmith/kernel-record";
import type { ExpungeGround, HoldAnswer, Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { openToReaders } from "@civicsmith/slice-filing-facts";
import type { TeamText } from "@civicsmith/slice-find";
import { SCHEMA_VERSION, TYPE } from "./declare.ts";
import { marksHeld, said, textHeld, versionsHeld, wordsSearched } from "./held.ts";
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
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const FILINGS_TEAM_TEXTS: readonly TeamText[] = Object.freeze([
  {
    ...{ type: TYPE.name, fields: [], awaitsReview: [] },
    read: ({ body }) => {
      const held = textIn(body, TYPE.sections.words);
      return {
        title: null,
        parts: held === null ? [] : [{ part: "words", text: held.words, machineWritten: held.machine }],
        ...{ about: [], values: {} },
      };
    },
  },
]);

// ---- what the rows say of it ----

type Edge = { readonly kind: string; readonly target: Id<string>; readonly status: "confirmed"; readonly note: string };
type Content = { readonly words: Text | null; readonly edges: readonly Edge[] };
const saying = (words: string | null, drafted: DraftMark | null | undefined): Text | null =>
  words === null ? null : { words, machine: (drafted ?? null) !== null };
/** What of a version its bundle names by an edge: each thing it cites that every reader of the text may see. */
// canon:m3nb22 — A count is a disclosure
function edgesOf(state: State, text: string, project: Id<string> | null): readonly Edge[] {
  const latest = versionsHeld(state, text).at(-1);
  if (latest === undefined) return [];
  const things = new Set(marksHeld(state, latest).flatMap(({ cites }) => cites.map(({ thing }) => thing)));
  return [...things]
    .filter((thing) => openToReaders(state.facts, project, thing))
    .sort()
    .map((target) => ({ kind: CITES, target, status: "confirmed", note: "" }));
}
function contentOf(state: State, id: string): Content {
  const latest = versionsHeld(state, id).at(-1);
  const words = latest === undefined ? null : wordsSearched(state, latest);
  const drafted = latest === undefined ? null : said(state, latest.act, "words")?.drafted;
  return { words: saying(words, drafted), edges: edgesOf(state, id, textHeld(state, id)?.project ?? null) };
}
const bodyOf = (words: Text | null): string => `\n${TYPE.sections.words}\n${lineOf(words)}\n`;

// ---- writing it ----

type Files = Parameters<typeof promote>[3]["files"];
const fileOf = (fields: Parameters<typeof writeDocument>[0], body: string): Files => [
  { held: "inline", path: "bundle.md", sha256: null, text: writeDocument(fields, body) },
];
const view = (state: State, id: string): BundleView =>
  must(readBundle(state.given.record, state.given.whole(), id as Id<string>), "a bundle");
const asFields = (value: unknown): FrontMatterFields => value as FrontMatterFields;

/** Makes a bundle with nothing in it yet but its project's limit, since the record gives the id its rows go by. */
export function makeBundle(state: State, tx: Transaction, ctx: CallContext, project: Id<string> | null): Id<string> {
  const { name, lowest } = TYPE;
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
      files: fileOf(fields, bodyOf(null)),
      resolves: [],
    }),
    "a new bundle",
  ).bundle;
}
/** Writes a bundle as its rows now have it. */
export function followBundle(state: State, tx: Transaction, ctx: CallContext, id: string): void {
  const { record } = state.given;
  const bundle = id as Id<string>;
  const { edges, words } = contentOf(state, id);
  const body = bodyOf(words);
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

/** Says of each text which project it belongs to, its action's, so that a hold on that one covers it. */
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const focusReader = (state: State) =>
  registerFocusReader(state.given.record, TYPE.name, (bundle) => {
    const text = textHeld(state, bundle);
    if (text === null) return refuse("focus_unknown");
    return accept(text.project === null ? [] : [text.project]);
  });
