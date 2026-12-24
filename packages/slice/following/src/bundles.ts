// The bundle a follow is held as: written by a member's own act, every version kept, and moved to its stopped state by
// whoever stops it. The front matter holds the record's own fields; what the follow says stands in its one section.
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  type ObjectTypeName,
  sectionOf,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  changeState,
  type GivenFile,
  promote,
  readBundle,
  type StateName,
  type VersionKey,
} from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type { TakenUp } from "@civicsmith/slice-standing-acts";
import type { FollowSettings, FollowSubject, FOLLOW_TEAM_TEXT as TeamText } from "../contract.ts";
import { FOLLOW_BUNDLE, FOLLOW_HEADING } from "./ids.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import type { FollowingState } from "./state.ts";
import { json, plain } from "./values.ts";

/** What a follow's document says: what is followed and how, for whom, whom it stands for and how it came to be. */
export type Said = {
  readonly project: string | null;
  readonly subject: FollowSubject;
  readonly settings: FollowSettings;
  readonly behind: string;
  readonly from: TakenUp | null;
};

const bodyOf = (said: Said): string => `${FOLLOW_HEADING}\n\n${canonicalJson(plain(said) as JsonValue)}\n`;

/** What a follow's document says, or `null` for one that does not read. */
const saidIn = (body: string): Said | null => {
  const line = sectionOf(body, FOLLOW_HEADING)
    ?.split("\n")
    .find((one) => one.startsWith("{"));
  return line === undefined ? null : json<Said>(line);
};

const inline = (text: string): GivenFile => ({ held: "inline", path: "bundle.md", text, sha256: null });
type Fields = Parameters<typeof writeDocument>[0];

const documentText = (state: string, at: Instant, said: Said): string =>
  writeDocument(
    {
      id: `${FOLLOW_BUNDLE.kind.prefix}-0000`,
      object_type: FOLLOW_BUNDLE.name,
      schema: `${FOLLOW_BUNDLE.name}@1`,
      title: FOLLOW_BUNDLE.name,
      current_state: state,
      prior_state: null,
      created: at,
      last_updated: at,
      produced_by: PACKAGE_NAME,
      group: null,
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Fields,
    bodyOf(said),
  );

/** Creates a follow's bundle, standing, and seen only by its project where it has one. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fycvfs — A project's interest in material is a property of the project
export function createBundle(
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  said: Said,
): { readonly follow: string; readonly version: VersionKey } {
  const now = state.now();
  const landed = promote(state.given.record, tx, ctx, {
    target: {
      create: FOLLOW_BUNDLE.name,
      year: new Date(now).getUTCFullYear(),
      slug: null,
      ...(said.project === null ? {} : { restrictedTo: [said.project as Id<string>] }),
    },
    writer: { writer: "authored" },
    files: [inline(documentText("standing", instantAt(now, "second"), said))],
    resolves: [],
  });
  if (!landed.ok) {
    const findings = landed.findings?.map(({ code }) => code).join(" ") ?? "";
    throw new TypeError(`following: the record refused a follow (${landed.code} ${findings})`);
  }
  return {
    follow: landed.value.bundle,
    version: "version" in landed.value ? landed.value.version : landed.value.branch,
  };
}

const viewOf = (state: FollowingState, ctx: CallContext, follow: string): BundleView =>
  must(readBundle(state.given.record, ctx, follow as Id<string>), "the reading of a follow's bundle");

/** Writes what a follow says anew over what it says, `next` given what that is. */
export function reviseBundle(
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  follow: string,
  next: (before: Said) => Said,
): VersionKey {
  const view = viewOf(state, ctx, follow);
  const before = saidIn(view.body);
  if (before === null) throw new TypeError("following: a follow's document does not read");
  const landed = must(
    promote(state.given.record, tx, ctx, {
      target: { bundle: view.id, base: view.version },
      writer: { writer: "authored" },
      files: [inline(writeDocument(view.fields as Fields, bodyOf(next(before))))],
      resolves: [],
    }),
    "the revision of a follow",
  );
  if (landed.landed !== "promoted") throw new TypeError("following: a follow's revision diverged");
  return landed.version;
}

/** The one sentence the record keeps with a change of state; why in a member's words stands in the follow's history. */
const WHY: Readonly<Record<string, string>> = { standing: "Set going by a member.", stopped: "Stopped." };

/** Moves a follow's bundle to another state, answering its new version. */
export function moveBundle(
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  follow: string,
  to: "standing" | "stopped",
): VersionKey {
  const view = viewOf(state, ctx, follow);
  if (view.state === to) return view.version;
  return must(
    changeState(state.given.record, tx, ctx, {
      bundle: view.id,
      base: view.version,
      to: to as StateName,
      reason: WHY[to] ?? "Moved.",
    }),
    "a follow's change of state",
  ).version;
}

// ---- what a search is told ----

/** The entity a subject names, or `null` for none. */
function entityOf(subject: FollowSubject): string | null {
  switch (subject.of) {
    case "body":
      return subject.body;
    case "register":
      return subject.about?.of === "entity" ? subject.about.id : null;
    case "register_query":
      return subject.entity;
    default:
      return null;
  }
}

// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
export const FOLLOW_TEAM_TEXT: typeof TeamText = Object.freeze({
  type: FOLLOW_BUNDLE.name as ObjectTypeName,
  fields: Object.freeze([]) as readonly [],
  awaitsReview: Object.freeze([]) as readonly [],
  read: ({ body }: BundleView) => {
    const said = saidIn(body);
    if (said === null) return null;
    const { subject, from } = said;
    const entity = entityOf(subject);
    // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
    const machineWritten = from?.machine === true;
    return {
      title: null,
      parts:
        subject.of === "register_query"
          ? [{ part: "identifier" as const, text: subject.identifier, machineWritten }]
          : [],
      about: entity === null ? [] : [entity as Id<string>],
      values: {},
    };
  },
});
