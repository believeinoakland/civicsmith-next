// The two judgments everything here rests on: whether a document is held, seen and in use; and whether a call sees what
// something was asked for. Both are asked at each reading, under the call that reads, and no answer is ever kept.
import {
  type DocumentNotInUse,
  type DocumentUnknown,
  INFORMATION_ID,
  type InformationId,
  type NothingCaptured,
  type Purpose,
} from "@civicsmith/intake-capture";
import { type FileUse, useOf, useReader } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, type Outcome, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { bytesOf } from "./bytes.ts";
import { type DocumentRow, documentRow } from "./documents.ts";
import { requestOf } from "./requests.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Held = Extract<FileUse, { readonly use: "held" }>;
type Released = Extract<FileUse, { readonly use: "released" }>;
/** Whether a document may be read by a call. `unknown`: it is not held, or the call may not see it, which nothing here
 *  tells apart. `no_capture`: a source cited and never captured. `held`: out of use. `in_use`: released, for this
 *  moment. */
export type Standing =
  | { readonly is: "unknown" }
  | { readonly is: "no_capture"; readonly document: InformationId }
  | ({ readonly is: "held"; readonly document: InformationId } & Omit<Held, "use">)
  | ({ readonly is: "in_use"; readonly document: InformationId } & Pick<Released, "since" | "releases">);

/** The one judge of a document: held where file safety holds it, or where its bytes are known to be altered
 *  (`bytes.ts`). In the scheduler's call `unknown` means that it is gone, since that call sees all. */
export function standing(state: State, ctx: CallContext, asked: string): Standing {
  const id = parseId(INFORMATION_ID, asked);
  if (!id.ok) return { is: "unknown" };
  const document = id.value;
  const use = useOf(state.given.safety, ctx, document, null);
  if (!use.ok) return use.code === "file_unknown" ? { is: "no_capture", document } : { is: "unknown" };
  if (use.value.use === "held") {
    const { use: _, ...held } = use.value;
    return { is: "held", document, ...held };
  }
  const { altered, mended } = bytesOf(state, document);
  if (altered !== null) return { is: "held", document, ...ALTERED, since: altered };
  const { since, releases } = use.value;
  const isLater = mended !== null && Date.parse(mended) > Date.parse(since);
  return { is: "in_use", document, since: isLater ? mended : since, releases };
}
/** How a document is held whose stored bytes this package found to be others than those captured. Bringing in the same
 *  file again may put nothing in their place, so only whoever keeps the team's storage is named. */
const ALTERED = { why: "file_altered", limit: null, next: ["tell_administrator"] } as const satisfies Partial<Held>;
/** Whether a document's rows may be given in a list: held, seen and in use. */
export const inUse = (state: State, ctx: CallContext, document: string): boolean =>
  standing(state, ctx, document).is === "in_use";

/** Whether a document's own file is in use, where there is no call: for a rebuild, the index and a feed's follower. It
 *  applies no sight, so nobody is answered by it. */
export const isReleased = (state: State, document: string, capture: Sha256Hex): boolean =>
  useReader(state.given.safety)(document as Id<string>, [capture]).use === "released" &&
  bytesOf(state, document).altered === null;
/** Whether a document is a public register's kept file, whose rows are held elsewhere. */
export const isRegister = (state: State, document: string): boolean =>
  state.registerFiles?.(document as Id<string>) === true;

// ---- how far its text has come ----

/** Where the text of a document in use stands, of the states of the contract's table. A document refused is `waiting`
 *  from when it is asked for again until its first piece lands. `kindsTold` and `captureAsked` go by the row's own
 *  state instead, for which it stays refused meanwhile; `textOf` says `register_rows` where an op that wants text is
 *  refused `text_not_read`. */
export type Phase = "register" | "waiting" | "reading" | "read" | "not_read";
export function phaseOf(state: State, document: string): Phase {
  if (isRegister(state, document)) return "register";
  const row = documentRow(state, document);
  if (row === null) return "waiting";
  return row.state === "not_read" && requestOf(state, document) !== null ? "waiting" : row.state;
}
/** Whether a document's first reading has ended, or the first after a refusal: until then nothing of it is cited, and
 *  what its kind's reader finds is not told. A reading again under way changes nothing here. It is never told by the
 *  ladder's row or by work owed, neither of which a copy put back has. */
export function firstEnded(state: State, document: string): boolean {
  const phase = phaseOf(state, document);
  return phase === "read" || phase === "not_read";
}

// ---- what an op on one document begins with ----

/** A document a call may read now. */
export type InUse = Extract<Standing, { readonly is: "in_use" }>;
/** The document of an op, in use; or why not, as every op here says it: with why it is held, which the caller may see. */
export function documentInUse(
  state: State,
  ctx: CallContext,
  asked: string,
): Outcome<InUse, DocumentUnknown | DocumentNotInUse | NothingCaptured, OffendingItems> {
  const one = standing(state, ctx, asked);
  if (one.is === "in_use") return accept(one);
  if (one.is === "unknown") return refuse("document_unknown");
  if (one.is === "no_capture") return refuse("nothing_captured");
  return refuse("document_not_in_use", { items: [one.document], heldFor: one.why });
}

/** The text a document's reading holds now: its row, the body its units stand in and the reading they are of. */
export type HeldText = {
  readonly document: InformationId;
  readonly row: DocumentRow;
  readonly body: number;
  readonly reading: C.ReadingId;
};
/** The text held of a document, whether or not it may be read: for what applies no sight, and for the consumers. */
export function textHeld(state: State, document: string): Outcome<HeldText, C.NoText> {
  const phase = phaseOf(state, document);
  if (phase === "register" || phase === "not_read") return refuse("text_not_read");
  const row = documentRow(state, document);
  if (phase === "waiting" || row === null || row.body === null || row.reading === null) return refuse("text_waiting");
  return accept({ document: row.document, row, body: row.body, reading: row.reading });
}
/** The text of a document in use, with the releases that whoever shows it shows beside it; or why there is none. */
export function textInUse(
  state: State,
  ctx: CallContext,
  asked: string,
): Outcome<
  HeldText & { readonly since: Instant; readonly releases: InUse["releases"] },
  DocumentUnknown | DocumentNotInUse | C.NoText,
  OffendingItems
> {
  const document = documentInUse(state, ctx, asked);
  if (!document.ok) return document;
  const held = textHeld(state, document.value.document);
  if (!held.ok) return held;
  return accept({ ...held.value, since: document.value.since, releases: document.value.releases });
}

// ---- who may act, and what something was asked for ----

/** Why a call is no member's own act: ops admit the class, and the package judges the session. */
export const sessionRefused = (ctx: CallContext): "not_a_session" | null =>
  ctx.class !== "interface" || ctx.session === null || ctx.away ? "not_a_session" : null;
/** The same, of an act that asks for contribute. */
export const actRefused = (state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null =>
  sessionRefused(ctx) ?? (state.given.contribute(ctx) ? null : "capability_missing");

/** Whether a call sees all that something was asked for. Where it doesn't, nothing of the asking is given: not who, nor
 *  when. A project is seen only in full, never as a skeleton; and `position` is asked too, since a call that sees every
 *  project would else be told that one nobody made is there. */
export function purposeSeen(state: State, ctx: CallContext, purpose: Purpose): boolean {
  const { question, project } = purpose;
  if (question !== null) {
    const held = heldAndVisible(state.given.record, ctx, question);
    if (!held.ok || held.value.held !== "bundle") return false;
  }
  if (project === null) return true;
  const { projects } = ctx.sight;
  return (projects === "all" || projects.includes(project)) && state.given.position(ctx, project) !== null;
}
/** Whether the caller has joined a project, or owns it: more than seeing it in full. */
export function joined(state: State, ctx: CallContext, project: string): boolean {
  const position = state.given.position(ctx, project as Id<string>);
  return position === "joined" || position === "owner";
}
