// A document or an observation as a case may tell it: the one answer to what it is, by which fingerprint it is stated,
// which file of it travels, and what of its source, its coverings and its confirmation is told.
import { arrivalsOf, documentFacts, gradeOf } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { heldDocument } from "@civicsmith/intake-review";
import { citedFacts, readText } from "@civicsmith/intake-text";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type { CaseDay, ExtractedUnit } from "@civicsmith/slice-case-facts";
import { writeExtractedText } from "@civicsmith/slice-case-judging";
import { CONTENT_PAGE_MAX, observationsNamed, placeInDocument, readObservation } from "@civicsmith/slice-content";
import { whereStands } from "@civicsmith/slice-publication";
import { type Carried, carry, coveredText, originalSeal, photoSaid, wasPublic } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { type Account, accountsOf, confirmedHere, servedAround } from "./confirmed.ts";
import { whose } from "./credit.ts";
import { goneFor, isLimited } from "./gone.ts";
import { containerOf, copyOf, pinsOf } from "./pins.ts";
import { behindOf, isObservation } from "./reach.ts";
import { coversNow, daysOf, leftOutOf, lookActOf, lookOf, sourceHere } from "./said.ts";
import { isSession, keep, type State, textName } from "./state.ts";
import { accept, unique } from "./values.ts";

export type Material = Extract<C.MaterialHere, { readonly own: Sha256Hex }>;

/** The digest a document or an observation is held under, `null` where it can't be told. */
export function ownDigest(state: State, ctx: CallContext, id: Id<string>): Sha256Hex | null {
  if (isObservation(id)) return observationsNamed(state.given.contents, ctx, [id])[0]?.capture ?? null;
  const facts = citedFacts(state.given.text, id);
  if (facts.ok) return facts.value.capture;
  // One with no text, such as a photo or a register's kept file, is named by the place that is all of it.
  const whole = placeInDocument(state.given.contents, ctx, id, { kind: "document", ref: "document" });
  return whole.ok ? whole.value.capture : null;
}
/** The same of one that is out of use and has no text, of which no place is told: asked of its reviewer's read. */
async function digestHeld(state: State, ctx: CallContext, id: Id<string>): Promise<Sha256Hex | null> {
  const own = ownDigest(state, ctx, id);
  if (own !== null || isObservation(id)) return own;
  const held = await call(state.given.ops, ctx, heldDocument, { document: id });
  return held.ok ? held.value.capture : null;
}

/** Whether no fetch of this team's copy ever brought a document: a member supplied it, or what it was made from. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function isSupplied(state: State, id: Id<string>, seen: readonly string[] = []): boolean {
  if (seen.includes(id)) return true;
  return arrivalsOf(state.given.capturing, id).every(
    ({ came, from }) =>
      came !== "fetched" &&
      came !== "register_part" &&
      came !== "cited" &&
      (from === null || isSupplied(state, from, [...seen, id])),
  );
}
export const isPhoto = (travels: Carried): boolean =>
  travels.as === "photo_copy" || ("is" in travels && travels.is === "photo");
const isOf = (state: State, id: Id<string>, travels: Carried): Material["is"] =>
  isObservation(id)
    ? "observation"
    : isPhoto(travels)
      ? "photo"
      : travels.as !== "register_extract" && isSupplied(state, id)
        ? "member_document"
        : "document";

/** Whether the case states a sealed fingerprint: wherever a copy that leaves something out travels, or would. What can't
 *  be told to leave nothing out, as where nobody looked, no copy could be made or the file is out of use, is sealed. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
const isSealed = (travels: Carried): boolean =>
  !(travels.as === "whole" || travels.as === "register_extract" || (travels.as === "cleaned_copy" && travels.same));

/** The text that travels with a document: its own where it travels whole, its copy's where something is covered, and
 *  none of any other. One that is still being read is unread, since a part of it would stand as all. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export async function textOfCase(
  state: State,
  ctx: CallContext,
  id: Id<string>,
  travels: Carried,
): Promise<string | null | "unread"> {
  if (travels.as === "covered_copy") {
    const text = coveredText(state.given.renditions, ctx, id, travels.copy.digest);
    return text.ok ? writeExtractedText(text.value.units) : "unread";
  }
  if (travels.as !== "whole") return null;
  if (travels.is === "observation") {
    const read = await call(state.given.ops, ctx, readObservation, { observation: id });
    if (!read.ok) return "unread";
    return writeExtractedText([{ extent: { kind: "document", ref: "document" }, text: read.value.words }]);
  }
  const units: ExtractedUnit[] = [];
  let from: null | { readonly after: string } = null;
  for (;;) {
    const page: Awaited<ReturnType<typeof pageOf>> = await pageOf(state, ctx, id, from);
    if (!page.ok) return page.code === "text_not_read" || page.code === "nothing_captured" ? null : "unread";
    if (page.value.stillReading) return "unread";
    // What the file says beside the document's own text is no part of the text a case carries.
    for (const { says, place, text } of page.value.items)
      if (says === "document") units.push({ extent: place as unknown as ExtractedUnit["extent"], text });
    if (page.value.next === null) return units.length === 0 ? null : writeExtractedText(units);
    from = { after: page.value.next };
  }
}
const UNITS_AT_ONCE = 200;
const pageOf = (state: State, ctx: CallContext, document: string, from: null | { readonly after: string }) =>
  call(state.given.ops, ctx, readText, { document, from, limit: UNITS_AT_ONCE });

/** Which copy the text of a covered document was made of, kept as the text is told, since its file is asked for by the
 *  text's digest alone. */
const keepTextCopy = (state: State, project: string, id: string, text: Sha256Hex, copy: Sha256Hex): void => {
  if (textCopy(state, project, id, text) === copy) return;
  state.transact(null, project, (tx) => accept(keep(tx, project, textName(id, text), copy)));
};
export const textCopy = (state: State, project: string, id: string, text: string): Sha256Hex | null =>
  state.kept(project, textName(id, text)) as Sha256Hex | null;

/** Whether an edition already published states a document's own fingerprint, which can't be called back. */
function isPublic(state: State, id: Id<string>, own: Sha256Hex): boolean {
  let after: Parameters<typeof whereStands>[2] = null;
  for (;;) {
    const page = whereStands(state.given.publication, id, after, CONTENT_PAGE_MAX);
    if (page.items.some((one) => "at" in one && one.material === own)) return true;
    if (page.next === null) return false;
    after = page.next;
  }
}

/** What is told of a document before what waits is done. */
type Waited = {
  readonly id: Id<string>;
  readonly travels: Carried | null;
  readonly own: Sha256Hex | null;
  readonly text: Sha256Hex | null | "unread";
  readonly accounts: readonly Account[];
};

/** What each thing asked for may be told as, the days whose hours a case may not tell, and what it rests on. All that
 *  waits is done first; then, in the turn that answers, what is told of each source is asked anew. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export async function materialIn(
  state: State,
  ctx: CallContext,
  reach: C.CaseReach,
  of: readonly Id<string>[] | null,
): Promise<Awaited<ReturnType<typeof C.materialOf>>> {
  const { draft } = reach;
  const asked = of ?? reach.materials.map(({ material }) => material);
  const reached = new Map(reach.materials.map((one) => [one.material as string, one]));
  const isAsked = (id: Id<string>) => isSession(ctx) && reached.get(id)?.seen === true;

  const seen = asked.filter(isAsked);
  // What the copies are made by, as it stood before anything waited: a decision made meanwhile is waited out below, and
  // a mark made on a photo meanwhile is found by the instant the pins are made with.
  const began = state.given.clock.now();
  const lookedAt = () =>
    seen
      .filter((id) => !isObservation(id))
      .map((id) => `${id} ${lookActOf(state, draft, id)} ${JSON.stringify(coversNow(state, draft, id))}`)
      .join("\n");
  const looks = lookedAt();
  const travels = new Map<string, Carried | null>();
  // Each document asked of a member's look: beside those of the case, every archive that one was cut from, and its files.
  const lookedFor = new Set<Id<string>>();
  for (let at = 0; at < seen.length; at += CONTENT_PAGE_MAX) {
    const some = seen.slice(at, at + CONTENT_PAGE_MAX);
    const how = await carry(state.given.renditions, ctx, some, (document) => {
      lookedFor.add(document);
      return coversNow(state, draft, document);
    });
    some.forEach((id, index) => travels.set(id, how[index] ?? null));
  }
  const waited: Waited[] = [];
  for (const id of asked) {
    const how = travels.get(id) ?? null;
    if (how === null) {
      waited.push({ id, travels: null, own: null, text: null, accounts: [] });
      continue;
    }
    const text = await textOfCase(state, ctx, id, how);
    const digest = text === null || text === "unread" ? text : sha256(text);
    if (how.as === "covered_copy" && digest !== null && digest !== "unread")
      keepTextCopy(state, draft.project, id, digest, how.copy.digest);
    waited.push({
      id,
      travels: how,
      own: await digestHeld(state, ctx, id),
      text: digest,
      accounts: isObservation(id) ? [] : await accountsOf(state, ctx, id),
    });
  }

  // Somebody decided anew what is covered in one of these while a copy was made, or it was read otherwise, so that the
  // look counts no more: the copy is of no use now.
  if (lookedAt() !== looks) return materialIn(state, ctx, reach, of);

  // From here nothing waits.
  const days = unique(reach.materials.flatMap(({ material }) => daysOf(state, ctx, material)));
  const vouching = (id: string): readonly Actor[] =>
    reach.contributions.flatMap((one) =>
      "attested" in one.of && isWordFor(state, draft.project, one.of.attested, id) ? [one.by] : [],
    );
  // A document that no finding needs: what may keep it from the case keeps nothing that a finding cites.
  const isUncited = (id: string): boolean => reached.get(id)?.by.every((way) => way === "determination") ?? false;
  const materials = waited.map((one) =>
    tell(
      state,
      ctx,
      draft,
      one,
      isAsked(one.id),
      isUncited(one.id) && isLimited(state, one.id),
      days,
      vouching(one.id),
    ),
  );
  // The archive that travels with a document, and its other files: it may travel only while each reads as it does.
  const beside = (document: Id<string>, container: Sha256Hex | null): readonly Id<string>[] => {
    if (container === null) return [];
    const archive = archiveOf(state, ctx, document, container);
    return [...lookedFor].filter(
      (one) =>
        one !== document && archive !== null && (one === archive || behindOf(state, one, "unpacked").includes(archive)),
    );
  };
  return { materials, days: days as C.DaysKept, pins: pinsOf(state, draft, materials, began, beside, isUncited) };
}
/** The archive of a digest that a document was cut from, `null` where none is. */
export const archiveOf = (state: State, ctx: CallContext, document: Id<string>, digest: string): Id<string> | null =>
  behindOf(state, document, "unpacked").find((one) => ownDigest(state, ctx, one) === digest) ?? null;

const isWordFor = (state: State, project: string, word: string, document: string): boolean =>
  whose(state, project, word)?.document === document;

function tell(
  state: State,
  ctx: CallContext,
  draft: C.DraftHere,
  one: Waited,
  isAsked: boolean,
  limitedUncited: boolean,
  days: readonly CaseDay[],
  vouching: readonly Actor[],
): C.MaterialHere {
  const { id: material, travels, own, text, accounts } = one;
  if (!isAsked || travels === null)
    return { material, is: isSession(ctx) && goneFor(state, ctx, material) ? "gone" : "unseen" };
  const source = sourceHere(state, ctx, draft, material, vouching);
  if (source === null) return { material, is: goneFor(state, ctx, material) ? "gone" : "unseen" };
  if (own === null || text === "unread") return { material, is: "unread", limitedUncited };
  const { capturing, safety, renditions } = state.given;
  const sealed = isSealed(travels);
  const seal = sealed ? originalSeal(renditions, ctx, material) : null;
  if (seal !== null && !seal.ok) return { material, is: "unread", limitedUncited };
  const stated = seal === null ? own : seal.value.fingerprint;

  const [facts] = isObservation(material) ? [null] : documentFacts(capturing, [material]);
  const around = servedAround(state, material);
  const fromAddress = facts?.address != null;
  const grade = isObservation(material) ? null : gradeOf(capturing, ctx, material);
  const {
    stamps: _,
    archive,
    ...confirmed
  } = confirmedHere(
    state,
    ctx,
    draft,
    {
      ...{ material, own, stated, sealed, source, fromAddress },
      cutFromServed: !fromAddress && around.length > 0,
      container: containerOf(travels),
    },
    days,
    accounts,
  );
  const look = isObservation(material) ? null : lookOf(state, draft, material);
  const isOpen = (id: Id<string>): boolean =>
    arrivalsOf(capturing, id).some(({ came, signedIn }) => came === "fetched" && signedIn === false);
  const photo = isObservation(material) ? null : photoSaid(renditions, material).publicBy;
  const use = isObservation(material) ? null : useOf(safety, ctx, material, null);
  return {
    material,
    is: isOf(state, material, travels),
    own,
    stated,
    sealed,
    travels,
    limitedUncited,
    text,
    grade: grade?.ok === true ? grade.value.letter : null,
    source,
    confirmed,
    covers: {
      looked: look === null ? null : { by: look.by, at: look.at },
      publicBy: isObservation(material)
        ? null
        : wasPublic(renditions, material)
          ? { by: "record" }
          : photo?.by === "member"
            ? { by: photo.member, where: photo.where }
            : look === null || look.publicAt === null
              ? null
              : { by: look.by, where: look.publicAt },
      publicElsewhere: (fromAddress && isOpen(material)) || around.some(isOpen) || archive !== null,
      fingerprintPublic: isPublic(state, material, own),
    },
    leftOut: leftOutOf(state, draft, material),
    releases: use?.ok === true && use.value.use === "released" ? use.value.releases : [],
    files: filesOf(material, travels, own, text, confirmed),
  };
}

/** Every file a case would carry of a document: the one that travels, its text, the archive it came in, and the token
 *  of each timestamp shown. An archive's copy is named by its address, and is no file here. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
function filesOf(
  material: Id<string>,
  travels: Carried,
  own: Sha256Hex,
  text: Sha256Hex | null,
  { shown, overArchive }: Pick<C.ConfirmedHere, "shown" | "overArchive">,
): readonly C.FileBehind[] {
  const copy = copyOf(travels);
  const container = containerOf(travels);
  const travel: readonly C.FileBehind[] =
    copy !== null
      ? [{ sha256: copy, material, is: "copy" }]
      : travels.as === "whole"
        ? [{ sha256: own, material, is: "original" }]
        : [];
  return [
    ...travel,
    ...(text === null
      ? []
      : [{ sha256: text, material, is: copy === null ? ("text" as const) : ("copy_text" as const) }]),
    ...(container === null ? [] : [{ sha256: container, material, is: "container" as const }]),
    ...[...shown, ...(overArchive === null ? [] : [overArchive])].flatMap((one) =>
      one.by === "timestamp" ? [{ sha256: one.token, material, is: "attestation" as const }] : [],
    ),
  ];
}
