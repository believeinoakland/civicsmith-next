// What capture writes to the record: a document's bundle, whose own words say nothing of what it is.
import { type Id, type Instant, type Sha256Hex, writeDocument } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type GivenFile, type MechanicalOperation, promote, type Writer } from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { INFORMATION } from "./declare.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

/** Which bundle file is the capture: the stored file is named from its digest. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
const pathOf = (capture: Sha256Hex): string => `captured/${capture}`;

// canon:9gqj2n — The invariant set: clocks, history, writes, authority and writers
/** How a write is made: a member's own call is their act, and any other names the operation it is. */
export const writerOf = (ctx: CallContext, operation: MechanicalOperation): Writer =>
  ctx.class === "interface" ? { writer: "authored" } : { writer: "mechanical", operation };

/** Creates a document's bundle at `collected`, limited to the projects given, or as the document it is cut or made from
 *  is, whether or not the call sees every project of that one. */
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function createBundle(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  file: { readonly capture: Sha256Hex; readonly bytes: number } | null,
  limited: { readonly to: readonly Id<string>[] } | { readonly as: Id<string> } | null,
): { readonly document: C.InformationId; readonly at: Instant } {
  const now = state.instant();
  const text = writeDocument(
    {
      id: null,
      object_type: INFORMATION.name,
      schema: `${INFORMATION.name}@1`,
      title: "Information",
      current_state: "collected",
      prior_state: null,
      created: now,
      last_updated: now,
      produced_by: null,
      group: null,
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: null,
      visuals: null,
    },
    "",
  );
  const files: GivenFile[] = [{ held: "inline", path: "bundle.md", text, sha256: null }];
  const path = file === null ? null : pathOf(file.capture);
  if (file !== null && path !== null) files.push({ held: "large", path, sha256: file.capture, bytes: file.bytes });
  const landed = must(
    promote(state.given.record, tx, ctx, {
      target: {
        create: INFORMATION.name,
        year: Number(now.slice(0, 4)),
        slug: null,
        ...(limited === null ? {} : "to" in limited ? { restrictedTo: limited.to } : { capturedFrom: [limited.as] }),
      },
      writer: writerOf(ctx, state.filing),
      files,
      resolves: [],
      ...(path === null ? {} : { capture: path }),
    }),
    "a document's creation",
  );
  if (landed.landed !== "promoted") throw new TypeError("capture: a creation was kept as a branch");
  return { document: landed.bundle as C.InformationId, at: landed.at };
}
