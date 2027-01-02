// A follow as the record holds it: a document whose body is what the member wrote, as JSON, and which is written with the
// follow's row in one transaction. The versions a member's changes leave are the record's; what a list, a reading or a
// judgment asks of a follow is read from the row.
import {
  canonicalJson,
  type FrontMatterFields,
  type Id,
  type JsonValue,
  parseObjectTypeName,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleType,
  type BundleView,
  changeState,
  declareBundleType,
  type Promotion,
  promote,
  readBundle,
  type StateName,
  type VersionKey,
} from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type { FollowId, FollowSettings, FollowSubject } from "@civicsmith/slice-follow-readings";
import type { TakenUp } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { FOLLOW_ID, subject as isSubject, PACKAGE_NAME } from "./declare.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

const TYPE = must(parseObjectTypeName("follow"), "a follow's type");
/** What the record's own log says a change of state was for. A member's reason stands in this package's table, from
 *  which it can be expunged. */
const WHY = { standing: "It was set going.", stopped: "It was stopped." } as const;

export const FOLLOW_BUNDLE: BundleType = must(
  declareBundleType(
    TYPE,
    FOLLOW_ID,
    [
      {
        version: 1,
        headings: [],
        machine: {
          states: ["stopped", "standing"],
          legacyStates: [],
          transitions: [
            { from: "stopped", to: "standing", binds: true },
            { from: "standing", to: "stopped", binds: false },
          ],
          retired: [],
          lowest: "stopped",
        },
      },
    ],
    "own_work",
  ),
  "the bundle type of a follow",
);

/** What the record holds of a follow. */
export type Written = {
  readonly subject: FollowSubject;
  readonly settings: FollowSettings;
  readonly from: TakenUp | null;
};

const promoted = (state: State, tx: Transaction, ctx: CallContext, target: Promotion["target"], text: string) => {
  const landed = must(
    promote(state.given.record, tx, ctx, {
      target,
      writer: { writer: "authored" },
      files: [{ held: "inline", path: "bundle.md", text, sha256: null }],
      resolves: [],
    }),
    "the record of a follow",
  );
  if (landed.landed !== "promoted") throw new TypeError("following: a follow's record diverged inside one transaction");
  return landed;
};
const bodyOf = (written: Written): string => `${canonicalJson(written as unknown as JsonValue)}\n`;

export function createRecord(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  written: Written,
  project: Id<string> | null,
): { readonly follow: FollowId; readonly version: VersionKey } {
  const text = writeDocument(
    {
      id: "",
      object_type: TYPE,
      schema: `${TYPE}@1`,
      title: "",
      current_state: "standing",
      prior_state: null,
      created: "",
      last_updated: "",
      produced_by: PACKAGE_NAME,
      group: "",
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    },
    bodyOf(written),
  );
  const { bundle, version } = promoted(
    state,
    tx,
    ctx,
    {
      create: TYPE,
      year: new Date(state.given.clock.now()).getUTCFullYear(),
      slug: null,
      ...(project === null ? {} : { restrictedTo: [project] }),
    },
    text,
  );
  return { follow: bundle as FollowId, version };
}

/** The follow's record as the call sees it, whose version a member's change names; `null` for one it may not see. */
export function recordOf(state: State, ctx: CallContext, follow: Id<string>): BundleView | null {
  const read = readBundle(state.given.record, ctx, follow);
  return read.ok ? read.value : null;
}
const live = (state: State, ctx: CallContext, follow: Id<string>): BundleView =>
  recordOf(state, ctx, follow) ?? must({ ok: false, code: "bundle_unknown" }, "a follow's own record");

/** Writes what a follow says from now on in place of what it said. */
export function reviseRecord(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  follow: Id<string>,
  written: Written,
): VersionKey {
  const view = live(state, ctx, follow);
  const text = writeDocument(view.fields as Parameters<typeof writeDocument>[0] & FrontMatterFields, bodyOf(written));
  return promoted(state, tx, ctx, { bundle: follow, base: view.version }, text).version;
}

/** Has the record say that a follow stands or was stopped, where it says otherwise. */
export function standingInRecord(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  follow: Id<string>,
  to: "standing" | "stopped",
): void {
  const view = live(state, ctx, follow);
  if (view.state === to) return;
  must(
    changeState(state.given.record, tx, ctx, {
      bundle: follow,
      base: view.version,
      to: to as StateName,
      reason: WHY[to],
    }),
    "the state of a follow's record",
  );
}

function writtenIn(view: BundleView): Written | null {
  try {
    const written = JSON.parse(view.body) as Written;
    return isSubject(written.subject) ? written : null;
  } catch {
    return null;
  }
}

/** The entity a subject is about. A standard is none, and isn't found by its id among entities. */
const entityIn = (subject: FollowSubject): string | null => {
  if (subject.of === "body") return subject.body;
  if (subject.of === "register_query") return subject.entity;
  return subject.of === "register" && subject.about !== null && subject.about.of !== "standard"
    ? subject.about.id
    : null;
};
export const FOLLOW_TEAM_TEXT: typeof C.FOLLOW_TEAM_TEXT = Object.freeze({
  type: TYPE,
  fields: [] as const,
  awaitsReview: [] as const,
  read: (follow: BundleView) => {
    const written = writtenIn(follow);
    if (written === null) return null;
    const { subject, from } = written;
    const about = entityIn(subject);
    const machineWritten = from?.machine === true;
    return {
      title: null,
      parts:
        subject.of === "register_query"
          ? [{ part: "identifier" as const, text: subject.identifier, machineWritten }]
          : [],
      about: about === null ? [] : [about as Id<string>],
      values: {},
    };
  },
});
