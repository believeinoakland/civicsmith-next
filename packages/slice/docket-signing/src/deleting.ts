// A deletion for cause: what an owner is told before it, worked out from what is published and held, and the act, which
// is refused where that has changed since they were told.

import type { InformationId } from "@civicsmith/intake-capture";
import type { NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { askHold } from "@civicsmith/kernel-store";
import { type CaseDocument, capturesOf, documentsOfRule, listsOf } from "@civicsmith/slice-case-document";
import { docketEntryAt } from "@civicsmith/slice-public-docket";
import { caseFileOf, editionAsSigned, type FilePlace, placesCarrying } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type AlsoJudged, placeAtOnce } from "./placing.ts";
import { type Composed, compose, gather, isToGatherAgain } from "./prepare.ts";
import { type Carrying, carryingNow, copyOf, holdersNow, takenFrom } from "./removed.ts";
import { isSession, type State } from "./state.ts";
import { accept, must, refuse, type Told } from "./values.ts";

type Findings = readonly Id<"INQ">[];

// ---- what goes from an edition ----

/** The files of an edition that go with a document it states by one of these fingerprints, or with an archive of one of
 *  these digests: its original or its copy, its text, the archive it came in, and what was made from it for a
 *  calculation. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
function filesGoing(state: State, at: { readonly case: Id<"CASE">; readonly edition: number }, materials: Materials) {
  const { document } = must(editionAsSigned(state.given.publication, at), "an edition a deletion concerns");
  const going = new Set<Sha256Hex>(materials);
  for (const { sha256: stated, text, travels } of document.materials) {
    if (!materials.has(stated)) continue;
    if (text !== null) going.add(text);
    if ("copy" in travels) going.add(travels.copy);
    if (travels.as === "whole" && travels.container !== null) going.add(travels.container);
  }
  for (const one of document.calculations) {
    const made = one.inputs.filter(({ readFrom }) => readFrom.some((from) => materials.has(from)));
    for (const { sha256: input } of made) if (input !== null) going.add(input);
    if (one.recipe === null && made.length > 0) going.add(one.workbook.copy);
  }
  const { manifest, deleted } = must(caseFileOf(state.given.publication, at), "the case file of an edition");
  const gone = new Set(deleted.map(({ path }) => path));
  const files = manifest.files.filter((one) => going.has(one.sha256) && !gone.has(one.path));
  return { document, files: new Set(files.map((one) => one.sha256)) };
}
type Materials = ReadonlySet<Sha256Hex>;

/** The findings of an edition's chain that rest on a document, by a leg of their own or through another finding. */
function findingsOn(document: CaseDocument, materials: Materials): Findings {
  const lists = listsOf(document);
  const resting = new Set<string>();
  let before = -1;
  while (before !== resting.size) {
    before = resting.size;
    for (const { inquiry, legs } of document.chain) {
      const isResting = legs.some(
        (leg) =>
          capturesOf(lists, leg).some((capture) => materials.has(capture)) ||
          (leg.target.kind === "inquiry" && resting.has(leg.target.inquiry)),
      );
      if (isResting) resting.add(inquiry);
    }
  }
  return document.chain.map((one) => one.inquiry).filter((one) => resting.has(one));
}
/** Whether anything in a value names a document by one of these fingerprints. */
const names = (value: unknown, materials: Materials): boolean =>
  typeof value === "string"
    ? materials.has(value as Sha256Hex)
    : typeof value === "object" && value !== null && Object.values(value).some((one) => names(one, materials));
/** The parts of a case that are read by their own shape; every other is only looked through. */
type Telling = {
  readonly materials: readonly Pick<CaseDocument["materials"][number], "sha256" | "title" | "travels">[];
  readonly determinations: readonly Pick<CaseDocument["determinations"][number], "rules">[];
};
/** What an edition's signed text still tells of a document by these fingerprints, as far as a program can tell. Every
 *  quote and every cite in it names its document so, whichever part it stands in; the document's own entry in the list
 *  names it in any case, and holds words of it where it is a register's row. Words that somebody wrote of it and that
 *  cite nothing can't be told, so where nothing is found that is what is said. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:8ghvb1 — Undetermined is a first-class answer
export function staysOf(document: Telling, materials: Materials) {
  const entries = document.materials.filter((one) => materials.has(one.sha256));
  const isReadable =
    names({ ...document, materials: [] }, materials) ||
    entries.some(({ travels }) => travels.as === "register_extract");
  const resting = document.determinations
    .flatMap(({ rules: all = [] }) => all)
    .filter((rule) => [...documentsOfRule(rule)].some((one) => materials.has(one)))
    .map(({ citedAs, portion }) => [JSON.stringify([citedAs, portion]), { citedAs, portion }] as const);
  return {
    ownWords: isReadable ? ("readable" as const) : ("untold" as const),
    titled: entries.some(({ title }) => title !== null),
    rules: [...new Map(resting).values()],
  };
}

// ---- what an owner is told ----

type Going = {
  readonly document: C.DeletionTold["document"];
  /** Each place's files that go, by the place without its path. */
  readonly from: ReadonlyMap<string, ReadonlySet<Sha256Hex>>;
};
const holderOf = ({ case: of, isEntry, number }: Omit<Carrying, "path">): string =>
  `${of} ${isEntry ? "entry" : "edition"} ${number}`;

/** What goes, as the entry composed would have it: a document from each edition that has it, or the copy of one entry. */
function going(state: State, { asked, entry, told }: Composed): Going {
  const { what } = asked as C.DeletionAsked;
  if ("copyOf" in what) {
    const place = { case: entry.case, isEntry: true, number: what.copyOf };
    const file = must(
      docketEntryAt(state.given.publicDocket, entry.case, what.copyOf),
      "the entry whose copy a deletion takes",
    );
    return { document: null, from: new Map([[holderOf(place), new Set(copyOf(file))]]) };
  }
  const named = what.material as Sha256Hex;
  const { otherForms } = told;
  const from = new Map<string, ReadonlySet<Sha256Hex>>();
  const editions = told.stamps.map((at) => {
    const forms = otherForms.filter((one) => one.editions.some(({ edition }) => edition === at.edition));
    const materials = new Set([named, ...forms.map((one) => one.material)]);
    const { document, files } = filesGoing(state, at, materials);
    from.set(holderOf({ case: at.case, isEntry: false, number: at.edition }), files);
    const stated = document.materials.map((one) => one.sha256).filter((one) => materials.has(one));
    const carried = [...materials].filter((one) => files.has(one));
    const material = [named, ...forms.map((one) => one.material)].find((one) => stated.includes(one)) ?? carried[0];
    const findings = findingsOn(document, materials);
    return { edition: at.edition, material: material ?? named, findings, ...staysOf(document, materials) };
  });
  return { document: { from: editions, otherForms, neverWhole: true }, from };
}

/** What a published place carries, as it is told: its file and where it is; none where it carries nothing now. */
function fileAt(state: State, { case: of, isEntry, number, path }: Carrying): readonly [Sha256Hex, FilePlace][] {
  if (isEntry) {
    const at = { docket: { case: of, entry: number }, as: "captured_copy" } as const;
    return copyOf(must(docketEntryAt(state.given.publicDocket, of, number), "an entry that carries a copy")).map(
      (file) => [file, at],
    );
  }
  const at = { case: of, edition: number };
  const { manifest } = must(caseFileOf(state.given.publication, at), "the case file of an edition");
  return manifest.files.filter((one) => one.path === path).map((one) => [one.sha256, { at, path }]);
}
/** Whether a place is one that this deletion takes the file from. */
function isGoing(from: Going["from"], file: Sha256Hex, at: FilePlace): boolean {
  const place =
    "docket" in at
      ? { case: at.docket.case, isEntry: true, number: at.docket.entry }
      : { case: at.at.case, isEntry: false, number: at.at.edition };
  return from.get(holderOf(place))?.has(file) === true;
}

/** What an owner is told before a deletion, but for the mark by which it is given back. What only the record knows of
 *  who else holds the material is found where the caller may see the document that says so. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function toldOf(
  state: State,
  ctx: CallContext,
  composed: Composed,
  underHold: boolean | null,
): Omit<C.DeletionTold, "seen"> {
  const { document, from } = going(state, composed);
  const taken = takenFrom(state, composed.entry);
  const isSeen = (one: Id<string>): boolean => heldAndVisible(state.given.record, ctx, one).ok;
  const holders = holdersNow(state, taken, isSeen).map((one) => one.document);
  const everywhere = { files: taken.files, documents: [...new Set([...taken.documents, ...holders])] };

  const stays = new Map<Sha256Hex, { readonly at: Map<string, FilePlace>; cause: boolean }>();
  const stay = (file: Sha256Hex, at: FilePlace, cause: boolean): void => {
    if (isGoing(from, file, at)) return;
    const one = stays.get(file) ?? { at: new Map<string, FilePlace>(), cause: false };
    one.at.set(JSON.stringify(at), at);
    one.cause ||= cause;
    stays.set(file, one);
  };
  const goes = [...new Set([...from.values()].flatMap((files) => [...files]))];
  for (const { file, at } of placesCarrying(state.given.publication, goes))
    for (const one of at) if (!("deletedBy" in one || "fingerprintOnly" in one)) stay(file, one, false);
  const others = carryingNow(state, everywhere, isSeen).flatMap((one) => fileAt(state, one));
  for (const [file, at] of others) stay(file, at, true);
  return {
    document,
    goes: goes.filter((one) => !stays.has(one)).length,
    stays: [...stays]
      .map(([file, { at, cause }]) => ({ file, at: [...at].sort(byFirst).map(([, one]) => one), cause }))
      .sort((a, b) => (a.file < b.file ? -1 : 1)) as unknown as C.DeletionTold["stays"],
    held: [...holders].sort() as readonly InformationId[],
    underHold,
    elsewhere: true,
    host: true,
  };
}
const byFirst = ([a]: readonly [string, unknown], [b]: readonly [string, unknown]): number => (a < b ? -1 : 1);

/** Whether a litigation hold stands in the team. The act waits for none, and the published record tells whoever placed
 *  any. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const holdStands = (state: State): Promise<boolean | null> =>
  askHold(state.given.store, { form: "whole" }, ({ stands }) => stands);

/** The mark of what was told of one deletion, under the package's own secret, so that nobody makes one up. */
const seenOf = (state: State, { asked, entry }: Composed, told: Omit<C.DeletionTold, "seen">): C.DeletionSeen =>
  sha256(
    `${state.secret()}\n${JSON.stringify([entry.case, (asked as C.DeletionAsked).what, told])}`,
  ) as unknown as C.DeletionSeen;

export async function beforeDeletionRun(
  state: State,
  ctx: CallContext,
  asked: C.DeletionAsked,
): Promise<{ readonly ok: true; readonly value: C.DeletionTold } | Told<C.PrepareRefused | NotAnOwner | NotASession>> {
  if (!isSession(ctx)) return refuse("not_a_session");
  type Refused = Told<C.PrepareRefused | NotAnOwner>;
  const gathered = await gather(state, ctx, ctx.caller, asked);
  if (!gathered.ok) return gathered as Refused;
  const underHold = await holdStands(state);
  const composed = compose(state, ctx, ctx.caller, gathered.value, null);
  if (isToGatherAgain(composed)) throw new TypeError("docket-signing: a deletion brings nothing to be weighed");
  if (!composed.ok) return composed as Refused;
  const told = toldOf(state, ctx, composed.value, underHold);
  return accept({ ...told, seen: seenOf(state, composed.value, told) });
}

// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function deleteRun(
  state: State,
  ctx: CallContext,
  { seen, ...signed }: C.Signed<C.DeletionAsked> & { readonly seen: string },
) {
  const underHold = await holdStands(state);
  const also: AlsoJudged = (composed) =>
    seenOf(state, composed, toldOf(state, ctx, composed, underHold)) === seen ? null : refuse("deletion_moved");
  return placeAtOnce(state, ctx, signed, also);
}
