// What capture writes to the record: a document's bundle, whose own words say nothing of what it is.
import { type Id, type Instant, type Sha256Hex, writeDocument } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  changeState,
  cutEdgeNotes,
  type Edge,
  type GivenFile,
  type MechanicalOperation,
  promote,
  readBundle,
  type StateName,
  type Writer,
  withdrawEdges,
} from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { INFORMATION } from "./declare.ts";
import { Hold, heldRow, nextOf, runIn, type State } from "./state.ts";
import { COURSE } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Which bundle file is the capture: the stored file is named from its digest. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
export const pathOf = (capture: Sha256Hex): string => `captured/${capture}`;

// canon:9gqj2n — The invariant set: clocks, history, writes, authority and writers
/** How a write is made: a member's own call is their act, and any other names the operation it is. */
export const writerOf = (ctx: CallContext, operation: MechanicalOperation): Writer =>
  ctx.class === "interface" ? { writer: "authored" } : { writer: "mechanical", operation };

/** Creates a document's bundle at `collected`, limited to the projects given, or as the document it is cut or made from
 *  is, whether or not the call sees every project of that one. */
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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

// ---- a document's bundle, once it is held ----

type CoreFields = Parameters<typeof writeDocument>[0];
/** A held bundle's fields, which hold every core one. */
const core = (fields: BundleView["fields"]): CoreFields => fields as CoreFields;
/** The bundle as its next write starts from it, for a call that sees the document. */
function bundleOf(state: State, ctx: CallContext, document: string): BundleView {
  return must(readBundle(state.given.record, ctx, document as Id<string>), "a document's bundle");
}

// canon:d44hbf — An information item's states
// canon:p8n46s — Verifying a captured item is a named member's act
// canon:gse9ge — Retirement is refused while a live edge cites the item
export const moveDocument: typeof C.moveDocument = (hold, open, ctx, document, to, reason) => {
  const state = Hold.of(hold);
  heldRow(state, document);
  const tx = state.join(open);
  const { version } = bundleOf(state, ctx, document);
  const moved = changeState(state.given.record, tx, ctx, {
    bundle: document,
    base: version,
    to: to as string as StateName,
    reason,
  });
  if (!moved.ok && moved.code === "retirement_cited") return refuse(moved.code, { items: moved.citedBy ?? [] });
  const { at } = must(moved, `a document's entering ${to}`);
  runIn(
    tx,
    sql`INSERT INTO ${COURSE} (n, document, did, at, by_actor, reason) VALUES (${nextOf(tx, COURSE)}, ${document}, ${to === "verified" ? "released" : "retired"}, ${at}, ${ctx.caller}, ${reason})`,
  );
  return accept({ at });
};

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const withdrawLinks: typeof C.withdrawLinks = (hold, open, ctx, kind, to) => {
  const state = Hold.of(hold);
  const withdrawn = { kind, to, operation: state.linking };
  must(withdrawEdges(state.given.record, state.join(open), ctx, withdrawn), "the withdrawal of links to a document");
};

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutEdgeWords: typeof C.cutEdgeWords = (hold, open, ctx, kind, document, shorter, answer) => {
  const state = Hold.of(hold);
  const cut = { kind, bundle: document, shorter, hold: answer };
  must(cutEdgeNotes(state.given.record, state.join(open), ctx, cut), "the cut of an edge's words");
};

// canon:xaka4d — The references of every document are held as edges between documents
export const setDocumentEdge: typeof C.setDocumentEdge = (hold, open, ctx, document, kind, to, stands, words) => {
  const state = Hold.of(hold);
  heldRow(state, document);
  const { version, edges, fields, body, files } = bundleOf(state, ctx, document);
  const isIt = (edge: Edge): boolean => edge.kind === kind && edge.target === to;
  if (edges.some((edge) => isIt(edge) && edge.status !== "severed") === stands) return;
  const references: Edge[] = edges.filter((edge) => !isIt(edge));
  // One that the system withdraws is no longer named. A member's own withdrawal keeps their words, on the severed edge.
  if (stands) references.push({ kind, target: to, status: "confirmed", note: words ?? "" });
  else if (words !== null) references.push({ kind, target: to, status: "severed", note: words });
  const text = writeDocument({ ...core(fields), references: references.map((edge) => ({ ...edge })) }, body);
  const landed = promote(state.given.record, state.join(open), ctx, {
    target: { bundle: document, base: version },
    writer: words === null ? { writer: "mechanical", operation: state.linking } : { writer: "authored" },
    files: files.map((file) =>
      file.held === "inline"
        ? { held: "inline", path: file.path, text, sha256: null }
        : { held: "large", path: file.path, sha256: file.sha256, bytes: file.bytes },
    ),
    resolves: [],
  });
  if (must(landed, "a document's edge").landed !== "promoted")
    throw new TypeError("capture: an edge was kept as a branch");
};
