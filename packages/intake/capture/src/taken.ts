// What the routes that take a file in have in common: judging it once its bytes are kept, and filing it by one
// transaction that leaves nothing behind when it doesn't land.
import type { Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Filed, type FileRefused, type Filing, file } from "./filing.ts";
import { giveUp, type Kept, kindOf } from "./keep.ts";
import { type FileKind, overLimit } from "./kinds.ts";
import { type PageRead, pageOf } from "./pages.ts";
import { beginParts } from "./parts.ts";
import type { Named, State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

/** What kept bytes show: their kind, within its limit, and what a page names. */
export type Read = { readonly kind: FileKind; readonly page: PageRead | null };
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export async function readKept(
  state: State,
  kept: Kept,
  of: {
    readonly name: string | null;
    readonly mediaType: string | null;
    readonly address: string | null;
    readonly headers?: Readonly<Record<string, string>>;
    /** Its size is judged later, by whoever takes it in. */
    readonly anySize?: boolean;
  },
): Promise<Outcome<Read, C.OverLimit | C.FilesUnavailable>> {
  const kind = await kindOf(state, kept, of.mediaType, of.name);
  if (!kind.ok) return kind;
  const over = of.anySize === true ? null : overLimit(kind.value.sized, kept.bytes);
  if (over !== null) return refuse(over);
  if (!kind.value.page) return accept({ kind: kind.value, page: null });
  const page = await pageOf(state, kept, of);
  return page.ok ? accept({ kind: kind.value, page: page.value }) : page;
}

/** Does the work that is to file kept bytes, and gives them up on every way out of it but that: a refusal, or a throw. */
export async function orGivenUp<R extends Outcome<unknown, string, object>>(
  state: State,
  kept: Kept,
  work: () => Promise<R>,
): Promise<R> {
  let landed = false;
  try {
    const answer = await work();
    landed = answer.ok;
    return answer;
  } finally {
    if (!landed) giveUp(state, kept);
  }
}

/** Files what was read, and writes a page's plan with it: nothing of it is fetched, since nobody asked for the page. */
// canon:v4374t — A shell is recognized and not captured as evidence
// canon:mqs8ht — A failed supporting file is recorded as failed
export function fileRead(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  filing: Omit<Filing, "shell">,
  page: { readonly shell: boolean; readonly begun: PageRead["begun"] | null } | null,
): Outcome<Filed, FileRefused, Named> {
  const filed = file(state, tx, ctx, { ...filing, shell: page?.shell ?? false });
  if (filed.ok && filed.value.confirmed === null && page?.begun)
    beginParts(state, tx, filed.value.document, { begun: page.begun, request: null, served: null });
  return filed;
}
type Defect = "observation_malformed" | "capturer_as_source" | "container_too_deep";
/** A refusal of `file`'s as a route answers it, that has judged before what was stated: one that turns on that, or on an
 *  archive there is none of, is a defect here, and undoes the transaction. */
export function answered(refused: Refused<FileRefused, Named>): Refused<Exclude<FileRefused, Defect>, Named> {
  const { code } = refused;
  if (code === "observation_malformed" || code === "capturer_as_source" || code === "container_too_deep")
    return must<never>(refused, "a file that was judged");
  return refuse(code, refused.items === undefined ? {} : { items: refused.items });
}
