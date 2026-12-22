// The bundle a document is held as: made at `collected`, linked by the system's own act, and moved on by a member's.
import { type Id, type Instant, instantAt, type Outcome, writeDocument } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  type Edge,
  type GivenFile,
  type ProjectsUnreadable,
  type Promoted,
  promote,
  type RestrictionMalformed,
  type RestrictionNotProject,
  type RestrictionUnseen,
  readBundle,
  type Writer,
} from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type { InformationId } from "../contract.ts";
import { INFORMATION } from "./ids.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { type CaptureState, idOf } from "./state.ts";

/** The path of a document's one large file: the capture, whatever its size. */
export const CAPTURE_PATH = "capture";

type Fields = Parameters<typeof writeDocument>[0];

/** A document's front matter: the core fields alone. What was said of it, its name and its address are in capture's
 *  own tables, where an address cut back can be taken out of them. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
const documentText = (at: Instant): string =>
  writeDocument(
    {
      id: "INFO-0000",
      object_type: INFORMATION.name,
      schema: `${INFORMATION.name}@1`,
      title: "information",
      current_state: "collected",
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
    "",
  );

const inline = (text: string): GivenFile => ({ held: "inline", path: "bundle.md", text, sha256: null });

type Limits = RestrictionMalformed | RestrictionUnseen | RestrictionNotProject | ProjectsUnreadable;
const LIMITS: readonly string[] = [
  "restriction_malformed",
  "restriction_unseen",
  "restriction_not_project",
  "projects_unreadable",
] satisfies readonly Limits[];

/** Who writes, as the record is told: a member's own call authors, and anything else is mechanical, which lands at the
 *  lowest state and no higher. */
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
const writerOf = (state: CaptureState, ctx: CallContext): Writer =>
  ctx.class === "interface" ? { writer: "authored" } : { writer: "mechanical", operation: state.registered.filed };

/** Creates a document's bundle, limited to the projects named and to every project the documents it was captured from
 *  are; or refuses the limits. */
// canon:he108p — No intake path writes the live record directly
export function createDocument(
  state: CaptureState,
  tx: Transaction,
  ctx: CallContext,
  made: {
    readonly capture: { readonly sha256: string; readonly bytes: number } | null;
    readonly limitedTo: readonly Id<string>[] | null;
    readonly from: Id<string> | null;
  },
): Outcome<InformationId, Limits, { readonly why?: string }> {
  const now = instantAt(state.now(), "second");
  const landed = promote(state.given.record, tx, ctx, {
    target: {
      create: INFORMATION.name,
      year: new Date(state.now()).getUTCFullYear(),
      slug: null,
      ...(made.limitedTo === null ? {} : { restrictedTo: made.limitedTo }),
      ...(made.from === null ? {} : { capturedFrom: [made.from] }),
    },
    writer: writerOf(state, ctx),
    files: [
      inline(documentText(now)),
      ...(made.capture === null
        ? []
        : [{ held: "large", path: CAPTURE_PATH, ...made.capture } as Extract<GivenFile, { held: "large" }>]),
    ],
    resolves: [],
    ...(made.capture === null ? {} : { capture: CAPTURE_PATH }),
  });
  if (!landed.ok) {
    if (LIMITS.includes(landed.code)) return refuse(landed.code as Limits);
    const findings = landed.findings?.map(({ code }) => code).join(" ") ?? "";
    throw new TypeError(`capture: the record refused a document (${landed.code} ${findings})`);
  }
  return accept(idOf<"INFO">(landed.value.bundle));
}

/** Writes a document's edges anew, by the system or by the member whose act it is. */
export function writeEdges(
  state: CaptureState,
  tx: Transaction,
  ctx: CallContext,
  view: BundleView,
  edges: readonly Edge[],
  writer: Writer,
): void {
  const references = edges.map(({ kind, target, status, note }) => ({ kind: String(kind), target, status, note }));
  const text = writeDocument({ ...view.fields, references } as unknown as Fields, view.body);
  const landed = promote(state.given.record, tx, ctx, {
    target: { bundle: view.id, base: view.version },
    writer,
    files: [inline(text)],
    resolves: [],
  });
  if (!landed.ok || landed.value.landed !== "promoted")
    throw new TypeError(`capture: the record refused a document's edges (${landed.ok ? "diverged" : landed.code})`);
}

export const viewOf = (state: CaptureState, ctx: CallContext, document: string): BundleView | null => {
  const view = readBundle(state.given.record, ctx, document as Id<string>);
  return view.ok ? view.value : null;
};

export type { Promoted };
