// What stands here as the record has it: an import, or an alert, a bundle of its own whose history tells every change of
// it, by whom and when. What it asks for is in this package's tables alone.
import {
  type FrontMatterFields,
  type Id,
  type ObjectTypeName,
  writeDocument,
  writeSchemaStamp,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type BundleType, changeState, promote, readBundle } from "@civicsmith/kernel-record";
import type { Actor, Transaction } from "@civicsmith/kernel-store";
import type { WatchEnd } from "@civicsmith/slice-operations";
import { PACKAGE_NAME } from "./declare.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

/** What a bundle says of a thing that stands: the member behind it, and its last day. */
type Says = { readonly behind: Actor; readonly until: WatchEnd | null };
const fieldsOf = ({ behind, until }: Says) => ({ behind, until: until?.day ?? null });
const documentOf = (fields: FrontMatterFields, body: string) =>
  [
    {
      held: "inline" as const,
      path: "bundle.md",
      text: writeDocument(fields as Parameters<typeof writeDocument>[0], body),
      sha256: null,
    },
  ] as const;

/** Creates one in the caller's transaction, and answers its id. One for a project is restricted to it from the start. */
// canon:fycvfs — A project's interest in material is a property of the project
// canon:97q32s — A member authors every transition that binds
export function begunIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  type: BundleType,
  as: { readonly to: string; readonly project: string | null; readonly says: Says },
): string {
  const at = state.instant();
  const fields = {
    id: "",
    object_type: type.name as string,
    schema: writeSchemaStamp({ type: type.name as ObjectTypeName, version: 1 }),
    title: type.name as string,
    current_state: as.to,
    prior_state: null,
    created: at,
    last_updated: at,
    produced_by: PACKAGE_NAME as string,
    group: "",
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: false,
    visuals: [],
    ...fieldsOf(as.says),
  };
  const landed = must(
    promote(state.given.record, tx, ctx, {
      target: {
        create: type.name,
        year: new Date(state.given.clock.now()).getUTCFullYear(),
        slug: null,
        ...(as.project === null ? {} : { restrictedTo: [as.project as Id<string>] }),
      },
      writer: { writer: "authored" },
      files: documentOf(fields, ""),
      resolves: [],
    }),
    "a bundle begun",
  );
  if (landed.landed !== "promoted") throw new TypeError("register imports: a bundle begun diverged");
  return landed.bundle;
}
/** Writes what changed of one in the caller's transaction: who is behind it or its last day, where `says` is given, and
 *  its state, where another is. */
export function changedIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  id: string,
  change: { readonly says?: Says; readonly to?: string; readonly reason: string },
): void {
  const { record } = state.given;
  const bundle = id as Id<string>;
  const held = must(readBundle(record, ctx, bundle), "a bundle held");
  let base = held.version;
  if (change.says !== undefined) {
    const landed = must(
      promote(record, tx, ctx, {
        target: { bundle, base },
        writer: { writer: "authored" },
        files: documentOf({ ...held.fields, ...fieldsOf(change.says) }, held.body),
        resolves: [],
      }),
      "a bundle changed",
    );
    if (landed.landed !== "promoted") throw new TypeError("register imports: a bundle changed over another change");
    base = landed.version;
  }
  if (change.to === undefined || change.to === held.state) return;
  must(
    changeState(record, tx, ctx, { bundle, base, to: change.to as typeof held.state, reason: change.reason }),
    "a bundle's state",
  );
}
