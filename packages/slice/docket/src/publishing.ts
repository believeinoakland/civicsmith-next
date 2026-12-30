// Whether something may be published now, for the package that places entries: the one judge of it. What can only be
// waited for is worked out first (`weigh`): which copy of a document would go, and whether anything of a person was found
// in one of which nothing goes. All else is judged in the turn in which it is asked (`mayPublish`), by what bars a
// filing (`bars.ts`).
import { arrivalsOf, arrivalsUntold, documentFacts, type InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, type HeldFile, readBundle } from "@civicsmith/kernel-record";
import { type EntryCapture, unlawfulOver } from "@civicsmith/slice-public-docket";
import { whereStands } from "@civicsmith/slice-publication";
import {
  type Carried,
  carriageLapsed,
  originalSeal,
  photoSaid,
  printedDetails,
  privateSite,
  wasPublic,
} from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import {
  archivedAt,
  barsOf,
  type Copies,
  copyOf,
  documentBars,
  goesAsCarried,
  gradeNow,
  isWholeIn,
  type Judged,
  type Known,
  originMissing,
  printedBar,
  receiptFor,
  textsIn,
} from "./bars.ts";
import { filingSeen, type Held, holdsDocument, publicSaid, statedTo } from "./held.ts";
import { unknownFiling } from "./judge.ts";
import { mustBeListed } from "./stands.ts";
import { State } from "./state.ts";
import { accept, placeRefused, refuse, textRefused } from "./values.ts";
import { withdrawalOf, withdrawnOnce } from "./withdrawal.ts";

// ---- weighing ----

/** What was weighed, and all of it that only waiting could tell: what a filing stated and rested on, and the day its
 *  sender withdrew it; how each document would travel; whether a case would state the document by a sealed fingerprint
 *  alone, as far as its own contents tell; and the instant before any of it was asked. */
type OfWeighed = {
  readonly what: C.ToPublish;
  readonly filing: { readonly stated: string; readonly day: string | null } | null;
  readonly copies: Copies;
  readonly seals: boolean;
  readonly since: Instant;
};
class Weighed {
  readonly of: OfWeighed;
  constructor(of: OfWeighed) {
    this.of = of;
  }
}

/** Whether a copy of a document is the very file that was captured. */
const isItself = (carried: Carried | null): boolean =>
  carried?.as === "whole" || (carried?.as === "cleaned_copy" && carried.same);

/** Whether a copy of a document would leave something out, so that its own fingerprint is stated nowhere: of every photo,
 *  of what held something to clean, and where something of a person reads in one that wasn't public, or it can't be told that nothing does. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
async function leavesOut(state: State, ctx: CallContext, document: InformationId): Promise<boolean> {
  const { renditions } = state.given;
  if (!isItself(await copyOf(state, ctx, document))) return true;
  if (wasPublic(renditions, document)) return false;
  const told = await printedDetails(renditions, ctx, document);
  if (!told.ok) return true;
  const { details, readsStreets, unread, unheaded } = told.value;
  const isUntold = unheaded.length > 0 || unread.some(({ machineRead }) => !machineRead);
  return details.length > 0 || !readsStreets || isUntold;
}

/** What a filing states and rests on, as it changes with every restating. */
const statedNow = ({ stated: { act, document } }: Held): string => `${act}/${document}`;

/** The document to be published, and as what kind of filing it is judged; `null` for a document where none goes; and the
 *  one that what is published is judged by, though a receipt shows nothing of it. */
type Going = {
  readonly held: Held | null;
  readonly kind: C.FilingKind;
  readonly document: InformationId | null;
  readonly judgedBy: InformationId | null;
};
function going(state: State, ctx: CallContext, what: C.ToPublish): Going | null {
  // What an owner brings is a disclosure.
  if ("document" in what)
    return holdsDocument(state, ctx, what.document)
      ? { held: null, kind: "disclosure", document: what.document, judgedBy: what.document }
      : null;
  const held = filingSeen(state, ctx, what.filing);
  if (held === null) return null;
  const { document } = held.stated;
  const [goes, by] = [what.as === "whole" ? document : null, what.as === "withdrawn" ? null : document];
  return { held, kind: held.kind, document: goes, judgedBy: by };
}

export const weigh: typeof C.weigh = async (docket, ctx, what) => {
  const state = State.of(docket);
  const since = state.instant();
  const copies = new Map<string, Carried | null>();
  const sealing = new Map<string, boolean>();
  // A filing may rest on another document once that was waited for.
  for (;;) {
    const its = going(state, ctx, what);
    if (its === null)
      return "document" in what
        ? refuse("document_unknown", { items: [what.document as Id<string>] })
        : unknownFiling(what.filing);
    const { held, kind, document, judgedBy } = its;
    if (judgedBy !== null && goesAsCarried(kind) && !copies.has(judgedBy)) {
      copies.set(judgedBy, await copyOf(state, ctx, judgedBy));
      continue;
    }
    if (document !== null && kind === "reaction" && !sealing.has(document)) {
      sealing.set(document, await leavesOut(state, ctx, document));
      continue;
    }
    const seals = document !== null && sealing.get(document) === true;
    const copy = document === null ? null : (copies.get(document) ?? null);
    // The secret is drawn here, so that judging it later writes nothing.
    if (document !== null && (seals || (copy !== null && copyStated(copy) !== null && !isItself(copy))))
      originalSeal(state.given.renditions, ctx, document);
    const filing = held === null ? null : { stated: statedNow(held), day: withdrawalOf(state, ctx, held)?.day ?? null };
    return accept(new Weighed({ what, filing, copies, seals, since }) as unknown as C.WeighedToPublish);
  }
};

// ---- judging ----

type May = Extract<C.MayPublish, { readonly may: true }>;
type Goes = Pick<May, "brings" | "captured" | "file">;
const NOTHING_GOES: Goes = { brings: null, captured: null, file: null };
const AGAIN: C.PublishBar = { weighAgain: true };
const barred = (bars: readonly C.PlacingBar[]): readonly C.PublishBar[] => bars.map((bar) => ({ bar }));

/** What a receipt, which shows nothing of a document, is held back by. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
const RECEIPT_BARS: ReadonlySet<C.PlacingBar> = new Set([
  "document_limited",
  "document_gone",
  "source_protected",
  "sender_withdrew",
  "expunged",
]);

/** The copy that an entry carries in the place of a captured file, by its digest and size; `null` where none does. */
function copyStated(carried: Carried): { readonly copy: EntryCapture["copy"]; readonly bytes: number } | null {
  if (carried.as === "photo_copy") {
    const { digest, pixels, covered, bytes } = carried.copy;
    return { copy: { as: "photo_copy", copy: digest, pixels, covered }, bytes };
  }
  if (carried.as !== "cleaned_copy") return null;
  return { copy: { as: "cleaned_copy", copy: carried.copy, nothingToClean: carried.same }, bytes: carried.bytes };
}
/** Whether the copy weighed is no longer the one that would go. Of one that couldn't go then, what barred it stands. */
function lapsed(state: State, { copies, since }: OfWeighed, document: InformationId): boolean {
  const carried = copies.get(document) ?? null;
  if (carried === null) return false;
  const copy = copyStated(carried)?.copy?.copy ?? null;
  if (copy === null && carried.as !== "whole") return false;
  return carriageLapsed(state.given.renditions, [{ document, copy, container: null }], since).length > 0;
}

/** What a document came by, over all that it was cut or copied from, and the limited ones its bytes came in untold: whether it was ever fetched signed in, or that
 *  can't be told; and whether no fetch ever brought it, so that a member supplied it, or that can't be told, as where
 *  what it was made from is gone. No sight is applied, since both are of the file itself. */
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
function cameHow(state: State, document: InformationId): { readonly signedIn: boolean; readonly supplied: boolean } {
  const { capturing } = state.given;
  const passed = new Set<string>();
  let [signedIn, supplied] = [false, true];
  for (const waiting: InformationId[] = [document]; ; ) {
    const one = waiting.pop();
    if (one === undefined) return { signedIn, supplied };
    if (passed.has(one)) continue;
    passed.add(one);
    const arrivals = arrivalsOf(capturing, one);
    if (arrivals.length === 0) signedIn = true;
    waiting.push(...arrivalsUntold(capturing, one));
    for (const { came, from, signedIn: its } of arrivals) {
      // One that is of a source alone brought no file.
      if (came !== "cited" && its !== false) signedIn = true;
      if (came === "fetched") supplied = false;
      if (from !== null) waiting.push(from);
    }
  }
}

/** Whether an edition or an entry states a document by another fingerprint than its own: the team published a copy. */
function sealedInPublic(state: State, document: InformationId, sha256: string): boolean {
  for (let after: Parameters<typeof whereStands>[2] = null; ; ) {
    const page = whereStands(state.given.publication, document, after, 200);
    if (page.items.some(({ material }) => material !== sha256)) return true;
    if (page.next === null) return false;
    after = page.next;
  }
}

/** The file that a document was captured as. */
function captureOf(state: State, ctx: CallContext, document: InformationId): HeldFile | null {
  const view = readBundle(state.given.record, ctx, document);
  if (!view.ok) return null;
  const { files, capture } = view.value;
  return files.find(({ path }) => path === capture) ?? null;
}

/** An address as an entry states it of a document of which it leaves something out, and that the record doesn't show to
 *  have been public: of a link that opens the whole to whoever is given it, the site alone. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
function withoutLink(address: string): string {
  const site = privateSite(address);
  return site === null ? address : `${site} (a private link, which isn't given here)`;
}
/** What goes of a document that nothing bars, as its entry states it; `null` where that can't be told after all. `said`
 *  is who said beside it that anybody can get it, by the filing or as the owner who brings it. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:yq4kcs — Only the submitter redacts its own material
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
function goes(
  state: State,
  ctx: CallContext,
  { copies, seals }: OfWeighed,
  kind: C.FilingKind,
  document: InformationId,
  stated: string | null,
  said: C.PublicBySaid | null,
): Goes | null {
  const { capturing, renditions } = state.given;
  const file = captureOf(state, ctx, document);
  const address = documentFacts(capturing, [document])[0]?.address ?? null;
  if (file === null || (stated === null && address === null)) return null;
  const carries = kind !== "reaction";
  const carried = goesAsCarried(kind) ? (copies.get(document) ?? null) : null;
  const instead = carried === null ? null : copyStated(carried);
  if (goesAsCarried(kind) && instead === null && carried?.as !== "whole") return null;
  const another = instead !== null && !isItself(carried);
  const sealed = another || (!carries && (seals || sealedInPublic(state, document, file.sha256)));
  const seal = sealed ? originalSeal(renditions, ctx, document) : null;
  if (seal !== null && !seal.ok) return null;
  // The record goes before any member's word, and a photo's own mark before the filing.
  const known = carries && goesAsCarried(kind) ? photoSaid(renditions, document).publicBy : null;
  const publicBy = known === null ? said : known.by === "member" ? { member: known.member, where: known.where } : null;
  // That anybody can get it elsewhere opens no private link, but for the one that a member says is open to anybody.
  const isSaidOpen = publicBy !== null && "address" in publicBy.where && publicBy.where.address === address;
  const isOpen = isSaidOpen || wasPublic(renditions, document);
  const origin = stated ?? (sealed && !isOpen ? withoutLink(address ?? "") : (address ?? ""));
  const captured: EntryCapture = {
    sha256: seal === null ? file.sha256 : seal.value.fingerprint,
    sealed,
    copy: instead?.copy ?? null,
    origin,
    grade: gradeNow(state, ctx, document),
    archived: archivedAt(state, ctx, document),
    carried: carries,
  };
  if (!carries) return { brings: document, captured, file: null };
  const { sha256, bytes } = instead?.copy ? { sha256: instead.copy.copy, bytes: instead.bytes } : file;
  return { brings: document, captured, file: { sha256, bytes, ...cameHow(state, document), publicBy } };
}

/** The answer: everything that stands in the way, or what goes. */
function answer(why: readonly C.PublishBar[], what: () => Goes | null, more: Partial<May> = {}): C.MayPublish {
  const [first, ...rest] = why;
  if (first !== undefined) return { may: false, why: [first, ...rest] };
  const its = what();
  // What can't be told of a document stands in its way.
  if (its === null) return { may: false, why: [{ bar: "document_gone" }] };
  return { may: true, senderUntold: false, withdrawnOnce: false, withdrawn: null, ...its, ...more };
}

// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
function mayTellWithdrawn(state: State, ctx: CallContext, { filing }: OfWeighed, held: Held | null): C.MayPublish {
  const its = held !== null && mustBeListed(held.kind, held.stated.who) ? withdrawalOf(state, ctx, held) : null;
  const day = its?.owes === "response_withdrawn" ? its.day : null;
  if (day === null) return answer([{ bar: "not_withdrawn" }], () => null);
  return answer(day === filing?.day ? [] : [AGAIN], () => NOTHING_GOES, { withdrawn: day });
}

/** What a document's bytes, and the copy weighed of it, have against it, beside what bars a filing on it. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
function againstDocument(
  state: State,
  weighed: OfWeighed,
  document: InformationId,
  bars: readonly C.PlacingBar[],
  changed: boolean,
): readonly C.PublishBar[] {
  const unlawful = unlawfulOver(state.given.docket, document);
  // Out of use and gone are said as such, and no other copy would go then.
  const isOut = bars.includes("document_not_in_use") || bars.includes("document_gone");
  const again = changed || (!isOut && lapsed(state, weighed, document));
  return [...barred(bars), ...(unlawful === null ? [] : [{ unlawful }]), ...(again ? [AGAIN] : [])];
}

/** What was weighed, as `weigh` made it. */
function weighedOf(given: C.WeighedToPublish): OfWeighed {
  if (!(given instanceof Weighed)) throw new TypeError("docket: what may be published is judged of what was weighed");
  return given.of;
}
/** What is known now of the document that something weighed is judged by. */
const knownOf = (state: State, ctx: CallContext, { copies }: OfWeighed, on: Judged): Known => ({
  copies,
  texts: textsIn(state, ctx, copies, [on]),
});

export const receiptFits: typeof C.receiptFits = (docket, ctx, given) => {
  const state = State.of(docket);
  const weighed = weighedOf(given);
  const held = "filing" in weighed.what ? filingSeen(state, ctx, weighed.what.filing) : null;
  const says = held === null ? null : statedTo(state, ctx, held);
  if (held === null || says === null) return false;
  const { document } = held.stated;
  const isHeld = document !== null && bundleHeld(state.given.record, document);
  return receiptFor(says, isHeld ? isWholeIn(held, knownOf(state, ctx, weighed, held)) : false);
};

export const mayPublish: typeof C.mayPublish = (docket, ctx, given) => {
  const state = State.of(docket);
  const weighed = weighedOf(given);
  const { what, copies } = weighed;
  if ("document" in what) {
    const { document } = what;
    if (!holdsDocument(state, ctx, document)) return answer([{ bar: "document_gone" }], () => null);
    const origin = what.origin === null || textRefused("origin", what.origin) !== null ? null : what.origin;
    const says = placeRefused(what.printed) === null ? what.printed : null;
    const printed = printedBar(state, document, says, copies);
    const said = says?.is === "public" ? { member: what.by, where: says.where } : null;
    const own = { case: what.case, document };
    const bars = [
      ...documentBars(state, ctx, own, document, knownOf(state, ctx, weighed, own)),
      ...(printed === null ? [] : [printed]),
      ...(originMissing(state, document, origin) ? (["origin_missing"] as const) : []),
    ];
    const why = againstDocument(state, weighed, document, bars, false);
    return answer(why, () => goes(state, ctx, weighed, "disclosure", document, origin, said));
  }

  const held = filingSeen(state, ctx, what.filing);
  if (what.as === "withdrawn") return mayTellWithdrawn(state, ctx, weighed, held);
  // One that the call sees no more is as one that isn't held.
  if (held === null) return answer([{ bar: "document_gone" }], () => null);
  const changed = statedNow(held) !== weighed.filing?.stated;
  const told = {
    senderUntold: withdrawalOf(state, ctx, held)?.untold ?? false,
    withdrawnOnce: withdrawnOnce(state, ctx, held),
  };
  const all = barsOf(state, ctx, held, knownOf(state, ctx, weighed, held));
  if (what.as === "receipt") {
    const bars = barred(all.filter((bar) => RECEIPT_BARS.has(bar)));
    return answer(changed ? [...bars, AGAIN] : bars, () => NOTHING_GOES, told);
  }
  const { document } = held.stated;
  if (document === null) return answer(changed ? [...barred(all), AGAIN] : barred(all), () => NOTHING_GOES);
  const says = statedTo(state, ctx, held);
  return answer(
    againstDocument(state, weighed, document, all, changed),
    () =>
      says === null
        ? null
        : goes(state, ctx, weighed, held.kind, document, says.origin, publicSaid(state, ctx, held, says)),
    told,
  );
};

export const registerSoldTexts: typeof C.registerSoldTexts = (docket, reads) => {
  const state = State.of(docket);
  if (state.soldText !== null) return refuse("sold_texts_registered");
  state.soldText = reads;
  return accept(true);
};
