// Whether a document may go now, and what then goes of it. What can only be waited for is worked out first
// (`weighDocument`): which copy of it would go, and whether anything of a person was found in one of which nothing goes.
// All else is judged in the turn in which it is asked (`mayGo`), by what bars it (`bars.ts`).
import { arrivalsOf, arrivalsUntold, type InformationId } from "@civicsmith/intake-capture";
import { addressTold } from "@civicsmith/intake-sources";
import { instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type HeldFile, readBundle } from "@civicsmith/kernel-record";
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
import { documentBars } from "./bars.ts";
import { captureTold } from "./capture.ts";
import { printsOf } from "./contacts.ts";
import { copyOf } from "./copies.ts";
import { type Going, kindOf } from "./kind.ts";
import { textsIn } from "./sold.ts";
import { goesAsCarried, Known, State, Weighed } from "./state.ts";

// ---- weighing ----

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

export const weighDocument: typeof C.weighDocument = async (documents, ctx, asked, states) => {
  const state = State.of(documents);
  const { document, as } = asked;
  const since = instantAt(state.given.clock.now(), "millisecond");
  const copies = new Map<string, Carried | null>();
  if (goesAsCarried(as)) copies.set(document, await copyOf(state, ctx, document));
  const seals = states && as === "reaction" && (await leavesOut(state, ctx, document));
  const copy = copies.get(document) ?? null;
  // The secret is drawn here, so that judging it later writes nothing.
  if (states && (seals || (copy !== null && copyStated(copy) !== null && !isItself(copy))))
    originalSeal(state.given.renditions, ctx, document);
  const goingOf = states ? fileGoing(state, ctx, asked, copy) : null;
  const [prints, kind] = await Promise.all([
    printsOf(state, ctx, [asked], new Map()),
    goingOf === null ? null : kindOf(state, ctx, document, goingOf),
  ]);
  return new Weighed(document, copies, seals, since, prints, kind).handle();
};

export const knownNow: typeof C.knownNow = (documents, weighed, asked) => {
  const { copies, prints } = Weighed.of(weighed);
  return new Known(copies, textsIn(State.of(documents), copies, [asked]), prints).handle();
};

// ---- judging ----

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
function lapsed(state: State, { copies, since }: Weighed, document: InformationId): boolean {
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

/** The file that would go of a document: its own, or the copy made of it; `null` where none does, or can now. */
function fileGoing(
  state: State,
  ctx: CallContext,
  { document, as }: C.DocumentAsked,
  carried: Carried | null,
): Going | null {
  const file = as === "reaction" ? null : captureOf(state, ctx, document);
  if (file === null) return null;
  if (!goesAsCarried(as) || isItself(carried)) return { copy: null, bytes: file.bytes };
  const instead = carried === null ? null : copyStated(carried);
  return instead?.copy == null ? null : { copy: instead.copy.copy, bytes: instead.bytes };
}

/** An address as an entry states it of a document of which it leaves something out, and that the record doesn't show to
 *  have been public: of a link that opens the whole to whoever is given it, the site alone. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
function withoutLink(address: string): string {
  const site = privateSite(address);
  return site === null ? address : `${site} (a private link, which isn't given here)`;
}
/** What goes of a document that nothing bars, as its entry states it; `null` where that can't be told after all. `said`
 *  is who said beside it that anybody can get it. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:yq4kcs — Only the submitter redacts its own material
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
function goes(
  documents: C.DocketDocuments,
  ctx: CallContext,
  { copies, seals, kind }: Weighed,
  { document, as }: C.DocumentAsked,
  stated: string | null,
  said: C.PublicBySaid | null,
): C.DocumentGoes | null {
  const state = State.of(documents);
  const { renditions } = state.given;
  const file = captureOf(state, ctx, document);
  const address = addressTold(state.given.sources, ctx, document);
  if (file === null || (stated === null && address === null)) return null;
  const carries = as !== "reaction";
  const carried = goesAsCarried(as) ? (copies.get(document) ?? null) : null;
  const instead = carried === null ? null : copyStated(carried);
  if (goesAsCarried(as) && instead === null && carried?.as !== "whole") return null;
  const another = instead !== null && !isItself(carried);
  const sealed = another || (!carries && (seals || sealedInPublic(state, document, file.sha256)));
  const seal = sealed ? originalSeal(renditions, ctx, document) : null;
  if (seal !== null && !seal.ok) return null;
  // The record goes before any member's word, and a photo's own mark before what is said beside it.
  const known = goesAsCarried(as) ? photoSaid(renditions, document).publicBy : null;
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
    ...captureTold(documents, ctx, document),
    carried: carries,
    // canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
    ...(carries && kind !== null && kind !== "not_now" ? { kind } : {}),
    // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
    ...(goesAsCarried(as) && publicBy !== null ? { original: publicBy.where } : {}),
  };
  if (!carries) return { brings: document, captured, file: null };
  const { sha256, bytes } = instead?.copy ? { sha256: instead.copy.copy, bytes: instead.bytes } : file;
  return { brings: document, captured, file: { sha256, bytes, ...cameHow(state, document), publicBy } };
}

// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const mayGo: typeof C.mayGo = (documents, ctx, given, asked, said, by) => {
  const state = State.of(documents);
  const weighed = Weighed.of(given);
  const { document } = asked;
  const bars = documentBars(documents, ctx, asked, said, knownNow(documents, given, asked));
  const unlawful = unlawfulOver(state.given.docket, document);
  // Out of use and gone are said as such, and no other copy would go then.
  const isOut = bars.includes("document_not_in_use") || bars.includes("document_gone");
  const isAnother = weighed.document !== document;
  // That it couldn't be read just now is said where nothing else stands in the way, and never passes for not being told.
  const isUnread = weighed.kind === "not_now" && bars.length === 0;
  const [first, ...rest]: readonly C.DocumentWhy[] = [
    ...bars.map((bar) => ({ bar })),
    ...(isUnread ? [{ bar: "kind_not_read" } as const] : []),
    ...(unlawful === null ? [] : [{ unlawful }]),
    ...(isAnother || (!isOut && lapsed(state, weighed, document)) ? [{ weighAgain: true } as const] : []),
  ];
  if (first !== undefined) return { may: false, why: [first, ...rest] };
  const printed = said?.printed ?? null;
  const publicBy = by !== null && printed?.is === "public" ? { member: by, where: printed.where } : null;
  const what = goes(documents, ctx, weighed, asked, said?.origin ?? null, publicBy);
  // What can't be told of a document stands in its way.
  return what === null ? { may: false, why: [{ bar: "document_gone" }] } : { may: true, ...what };
};
