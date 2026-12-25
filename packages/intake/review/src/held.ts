// The list of captures still held, from which members work.
import {
  arrivalsOf,
  CAPTURE_PAGE_MAX,
  type DocumentBrought,
  documentsBrought,
  type InformationId,
  madeFrom,
} from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { asideOf } from "./aside.ts";
import { notInABatch } from "./releasing.ts";
import { Repeats } from "./repeats.ts";
import { heldSeen } from "./seen.ts";
import { factsOf, isSeen, positionAt, positionRead, type State } from "./state.ts";
import { accept, limitOf } from "./values.ts";

type Of = Parameters<typeof documentsBrought>[2];
type Which = "held" | "set_aside";

/** One reading of the list: which documents are items of it, and which stand under an archive that is. */
class Listing {
  readonly repeats: Repeats;
  private readonly state: State;
  private readonly ctx: CallContext;
  private readonly of: Of;
  private readonly which: Which;
  private readonly fits = new Map<string, boolean>();
  /** What was read of whose captures these are, from the first on, to tell whether an archive is among them. */
  private readonly walked = new Set<string>();
  private walk: { readonly at: string | null } | null = { at: null };
  constructor(state: State, ctx: CallContext, of: Of, which: Which) {
    this.state = state;
    this.ctx = ctx;
    this.of = of;
    this.which = which;
    this.repeats = new Repeats(state);
  }

  isItem(document: string): boolean {
    const archive = this.archiveOf(document);
    return this.isHeldSo(document) && !(archive !== null && this.isHeldSo(archive) && this.isAsked(archive, document));
  }
  /** How many files that are held so stand under an archive, those of an archive inside it among them. */
  // canon:s4na5x — A file inside a captured archive is part of that archive, not derived from it
  filesUnder(archive: string): number {
    return madeFrom(this.state.given.capturing, archive as InformationId)
      .filter((one) => one.as === "unpacked" && this.isHeldSo(one.document))
      .reduce((sum, one) => sum + 1 + this.filesUnder(one.document), 0);
  }

  /** Whether a document that the call may see is held, or set aside, as the list asks, and is no repeat. */
  private isHeldSo(document: string): boolean {
    const known = this.fits.get(document);
    if (known !== undefined) return known;
    const { state, ctx } = this;
    const fits =
      factsOf(state, [document])[0]?.state === "collected" &&
      isSeen(state, ctx, document) &&
      (asideOf(state, document) !== null) === (this.which === "set_aside") &&
      // canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
      this.repeats.of(ctx, document) === null;
    this.fits.set(document, fits);
    return fits;
  }
  private archiveOf(document: string): InformationId | null {
    const [first] = arrivalsOf(this.state.given.capturing, document as InformationId);
    return first?.came === "unpacked" ? first.from : null;
  }
  /** Whether an archive is among the captures asked for. It came in before each file cut from it, so the walk ends at
   *  the file. */
  private isAsked(archive: string, file: string): boolean {
    if (this.of === null) return true;
    while (this.walk !== null && !this.walked.has(archive) && !this.walked.has(file)) {
      const page = documentsBrought(this.state.given.captureHold, this.ctx, this.of, "collected", this.walk.at, 200);
      if (!page.ok) return false;
      for (const one of page.value.items) this.walked.add(one.document);
      this.walk = page.value.next === null ? null : { at: page.value.next };
    }
    return this.walked.has(archive);
  }
}

// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
export async function heldCapturesRun(
  state: State,
  ctx: CallContext,
  args: { readonly of: Of; readonly which: Which; readonly after: string | null; readonly limit: number },
) {
  const { captureHold: hold } = state.given;
  const list = `held captures\n${args.which}\n${JSON.stringify(args.of)}`;
  const ask = (at: string | null, limit: number) => documentsBrought(hold, ctx, args.of, "collected", at, limit);
  const purpose = ask(null, 1);
  if (!purpose.ok) return purpose;
  const from = positionRead(state, list, args.after);
  if (!from.ok) return from;
  const most = limitOf(args.limit, CAPTURE_PAGE_MAX);
  const listing = new Listing(state, ctx, args.of, args.which);
  const found: DocumentBrought[] = [];
  let next: string | null = null;
  // The page is filled past what is no item, and a position is given only where another item follows.
  for (let at = from.value; ; ) {
    const page = ask(at, CAPTURE_PAGE_MAX);
    if (!page.ok) return page;
    const items = page.value.items.flatMap((one, index) => (listing.isItem(one.document) ? [{ one, index }] : []));
    const taken = items.slice(0, most - found.length);
    found.push(...taken.map(({ one }) => one));
    if (items.length > taken.length) {
      // The page goes on after its last item, or from here where that stood in what was read before.
      const last = taken.at(-1);
      const until = last === undefined ? null : ask(at, last.index + 1);
      const goesOn = until === null ? at : until.ok ? until.value.next : null;
      next = goesOn === null ? null : positionAt(state, list, goesOn);
      break;
    }
    at = page.value.next;
    if (at === null) break;
  }
  const held = heldSeen(
    state,
    ctx,
    found.map((one) => one.document),
    listing.repeats,
  );
  const items = found.flatMap((one, at): C.HeldCapture[] => {
    const shown = held[at];
    if (shown === null || shown === undefined) return [];
    const { by, onBehalfOf, askedFor } = one;
    const filesHeld = listing.filesUnder(one.document);
    return [{ held: shown, by, onBehalfOf, askedFor, notInABatch: notInABatch(state, ctx, shown), filesHeld }];
  });
  return accept({ items, next });
}
