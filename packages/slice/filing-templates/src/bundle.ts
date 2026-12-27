// The bundle of a team's template: what a search may find of it. All of it follows from the rows, so it is written from
// them alone, and a version is made only where something in it changed. It holds a copy of words, since a search reads the
// bundle and nothing else (`TeamText`); so whoever expunges such words writes the bundle anew and has the versions before
// it removed.
import { type FrontMatterFields, type Id, type Slug, sectionOf, writeDocument } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  bundleHistory,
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
import type * as C from "../contract.ts";
import { SCHEMA_VERSION, TYPE } from "./declare.ts";
import { said, templateHeld, templateVersionsHeld } from "./held.ts";
import type { State } from "./state.ts";
import { accept, isObject, must } from "./values.ts";

// ---- what a search finds ----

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
export const FILING_TEMPLATES_TEAM_TEXTS: readonly TeamText[] = Object.freeze([
  {
    ...{ type: TYPE.name, fields: [], awaitsReview: [] },
    read: ({ body }) => ({
      title: textIn(body, TYPE.sections.title)?.words ?? null,
      parts: (["words", "notes"] as const).flatMap((part) => {
        const held = textIn(body, TYPE.sections[part]);
        return held === null ? [] : [{ part, text: held.words, machineWritten: held.machine }];
      }),
      ...{ about: [], values: {} },
    }),
  },
]);

// ---- what the rows say of it ----

type Content = { readonly state: string; readonly sections: Readonly<Record<string, Text | null>> };
const saying = (words: string | null, drafted: DraftMark | null | undefined): Text | null =>
  words === null ? null : { words, machine: (drafted ?? null) !== null };
function contentOf(state: State, id: string): Content {
  const template = templateHeld(state, id);
  const latest = templateVersionsHeld(state, id).at(-1);
  const of = (act: string | undefined, slot: string): Text | null => {
    const held = act === undefined ? null : said(state, act, slot);
    return saying(held?.words ?? null, held?.drafted);
  };
  return {
    state: template?.state ?? TYPE.lowest,
    sections: { title: of(template?.act, "title"), words: of(latest?.act, "words"), notes: of(latest?.act, "notes") },
  };
}
const bodyOf = (sections: Content["sections"]): string =>
  `\n${Object.entries(TYPE.sections)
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

/** Makes a bundle with nothing in it yet, since the record gives the id its rows go by. */
export function makeBundle(state: State, tx: Transaction, ctx: CallContext): C.TemplateId {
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
      },
      writer: { writer: "authored" },
      files: fileOf(fields, bodyOf({})),
      resolves: [],
    }),
    "a new bundle",
  ).bundle as C.TemplateId;
}
/** Writes a bundle as its rows now have it. */
export function followBundle(state: State, tx: Transaction, ctx: CallContext, id: string): void {
  const { record } = state.given;
  const bundle = id as Id<string>;
  const { sections, state: stands } = contentOf(state, id);
  const body = bodyOf(sections);
  const now = view(state, id);
  if (now.body.trim() !== body.trim()) {
    const fields = asFields(now.fields);
    const landed = must(
      promote(record, tx, ctx, {
        target: { bundle, base: now.version },
        writer: { writer: "authored" },
        files: fileOf(fields as Parameters<typeof writeDocument>[0], body),
        resolves: [],
      }),
      "a version of a bundle",
    );
    if (landed.landed !== "promoted")
      throw new TypeError("filing-templates: a bundle has another version than was read");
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

/** Says that a template belongs to no project, so that the hold of none covers it. */
export const focusReader = (state: State) => registerFocusReader(state.given.record, TYPE.name, () => accept([]));
