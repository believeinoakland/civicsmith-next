// What changed between two captures of one address. `found/recognisers`' `assessChange` is the one judge, layer by layer:
// it is given the two files where they are web pages, and for any other kind their digests alone; and its layer of
// meaning the two documents' own readings, made anew here by one reader, so that nothing left out of what is kept is
// taken for unchanged.
import type { View } from "@civicsmith/found-jurisdictions";
import { assessChange, type ContentType, contentRegistry, stackRegistry } from "@civicsmith/found-recognisers";
import type { Chain, Step } from "@civicsmith/found-text-chain";
import {
  type DocumentNotInUse,
  type DocumentUnknown,
  documentFacts,
  documentsAt,
  type NothingCaptured,
} from "@civicsmith/intake-capture";
import { objectForUse, readForUse } from "@civicsmith/intake-file-safety";
import {
  citedFacts,
  keptFrom,
  type ReadingUnderWay,
  type TextHeld,
  type TextWaiting,
  textsHeld,
} from "@civicsmith/intake-text";
import type { Id, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { FilesUnavailable } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { FileNotHad, PAGE_BYTES } from "./kinds.ts";
import {
  type Beside,
  type Both,
  type Facts,
  GENERIC,
  isPartial,
  kindOfBoth,
  lacksText,
  readBoth,
  type Said,
  type Side,
  Telling,
  unreadable,
} from "./meaning.ts";
import { type State, textStands } from "./state.ts";
import { accept, asJson, refuse } from "./values.ts";

type Codes =
  | DocumentUnknown
  | DocumentNotInUse
  | NothingCaptured
  | TextWaiting
  | ReadingUnderWay
  | C.AddressesDiffer
  | FilesUnavailable;
type Refusal = Outcome<never, Codes, OffendingItems>;

const ofOne = (document: string, code: Codes, heldFor?: string): Refusal =>
  refuse(code, { items: [document as Id<string>], ...(heldFor === undefined ? {} : { heldFor }) });

/** Whether both were captured at one address, by whatever arrival: an address that was cut back names no one document. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function isOfOneAddress(state: State, before: Facts, after: Facts): boolean {
  if (before.addressCut || after.addressCut) return false;
  if (before.address !== null && before.address === after.address) return true;
  const holds = (address: string | null, other: Facts): boolean =>
    address !== null && documentsAt(state.given.capturing, address).includes(other.document);
  return holds(before.address, after) || holds(after.address, before);
}

/** A document's digest: as its text was read from, else as its file is stored under. */
async function digestOf(
  state: State,
  ctx: CallContext,
  document: Id<string>,
): Promise<Outcome<Sha256Hex, Codes, OffendingItems>> {
  const cited = citedFacts(state.given.text, document);
  if (cited.ok) return accept(cited.value.capture);
  const file = await objectForUse(state.given.safety, ctx, document, null);
  if (file.ok) return accept(file.value.digest as string as Sha256Hex);
  if (file.code === "file_not_in_use") return ofOne(document, "document_not_in_use", file.why);
  if (file.code === "document_unknown") return refuse("document_unknown");
  return ofOne(document, file.code === "file_unknown" ? "nothing_captured" : "files_unavailable");
}

async function sideOf(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  facts: Facts,
): Promise<Outcome<Side, Codes, OffendingItems>> {
  const digest = await digestOf(state, ctx, document);
  if (!digest.ok) return digest;
  const [held] = textsHeld(state.given.text, ctx, [document]);
  const base = { document, facts, digest: digest.value, text: null, awaits: null };
  if (held === "register_rows") return accept(base);
  if (held === "waiting") return accept({ ...base, awaits: "text_waiting" });
  if (typeof held === "string" || held === null || held === undefined) {
    const stands = textStands(state, ctx, document);
    return stands.ok ? accept(base) : ofOne(document, stands.code as Codes, stands.heldFor);
  }
  if (held.stands === "landing") return accept({ ...base, awaits: "reading_under_way" });
  return accept({ ...base, text: held });
}

/** Whether the reading a side was found with is the one held. */
function isStillHeld(state: State, ctx: CallContext, { document, text }: Side): boolean {
  const [held] = textsHeld(state.given.text, ctx, [document]);
  return typeof held === "object" && held?.stands === "read" && held.reading.reading === text?.reading.reading;
}

// ---- whose readers ----

/** What read a document's text: the build of this program, and each engine or conversion in its chain. */
function readersOf({ text, document }: Side, state: State): string {
  const cited = citedFacts(state.given.text, document);
  const chain: Chain | readonly Step[] = (cited.ok ? cited.value.chain : null) ?? [];
  const steps = chain
    .filter(({ step }) => step !== "attested")
    .map(({ step, engine, version, container }) =>
      [step, engine, version, container].map((one) => one ?? "").join(" "),
    );
  return JSON.stringify([text?.reading.build ?? null, ...new Set(steps.sort())]);
}

// ---- the answer ----

/** The bytes a web page is compared by, `null` where they are over what is read of one, or are lost. */
async function pageBytes(
  state: State,
  ctx: CallContext,
  { document }: Side,
): Promise<Outcome<Uint8Array | null, Codes, OffendingItems>> {
  const got = await readForUse(state.given.safety, ctx, document, null, { offset: 0, length: PAGE_BYTES });
  if (got.ok) return accept(got.value.size > got.value.bytes.length ? null : got.value.bytes);
  if (got.code === "files_unavailable") return ofOne(document, "files_unavailable");
  if (got.code === "document_unknown") return refuse("document_unknown");
  if (got.code === "file_not_in_use") return ofOne(document, "document_not_in_use", got.why);
  return accept(null);
}
const isPage = ({ text }: Side): boolean => text?.reading.profile.format.format === "html";

export async function comparingRun(
  state: State,
  ctx: CallContext,
  asked: { readonly before: string; readonly after: string },
  tries = 3,
): Promise<Outcome<C.ChangeShown, Codes, OffendingItems>> {
  const documents = [asked.before as Id<string>, asked.after as Id<string>] as const;
  const [first, second] = textsHeld(state.given.text, ctx, documents);
  if (!first || !second) return refuse("document_unknown");
  for (const [n, held] of [first, second].entries())
    if (held === "no_capture") return ofOne(documents[n] ?? "", "nothing_captured");
  const [was, now] = documentFacts(state.given.capturing, documents);
  if (!was || !now) return refuse("document_unknown");
  if (!isOfOneAddress(state, was, now)) return refuse("addresses_differ");
  const [one, other] = [
    await sideOf(state, ctx, documents[0], was),
    await sideOf(state, ctx, documents[1], now),
  ] as const;
  if (!one.ok) return one;
  if (!other.ok) return other;
  const sides: Both<Side> = { before: one.value, after: other.value };
  const { before, after } = sides;
  const isSameBytes = before.digest === after.digest;
  if (!isSameBytes)
    for (const side of [before, after]) if (side.awaits !== null) return ofOne(side.document, side.awaits);

  // The files are read where their markup tells furniture from substance; any other file's bytes differ or don't.
  const encoded = ({ digest }: Side) => Array.from(digest, (one) => one.charCodeAt(0));
  let files: Both<Uint8Array | readonly number[]> = { before: encoded(before), after: encoded(after) };
  let byMarkup = false;
  if (isPage(before) && isPage(after)) {
    const [page, later] = [await pageBytes(state, ctx, before), await pageBytes(state, ctx, after)];
    if (!page.ok) return page;
    if (!later.ok) return later;
    if (page.value !== null && later.value !== null) {
      files = { before: page.value, after: later.value };
      byMarkup = true;
    }
  }

  const view = state.given.view();
  const judged = (kind: ContentType): Assessed => {
    const types = contentRegistry();
    types.register(kind);
    return assessChange(
      files.before,
      files.after,
      {
        view,
        contentType: byMarkup ? "text/html" : "application/octet-stream",
        // The address of a file that is no page tells nothing of how a page was built.
        locator: byMarkup ? was.address : null,
        beforeAt: was.entered,
        afterAt: now.entered,
        now: state.instant(),
      },
      { stacks: stackRegistry(), types },
    );
  };
  // Most pairs are settled by their bytes, which costs less than reading the two.
  const byBytes = judged(unreadable(sides));
  const isUnsettled = byBytes.stoppedAt === "meaning";
  const isReadable = isUnsettled && [before, after].every(({ text }) => text?.stands === "read");
  // What was found of the two may be of another reading than the one held now, since files were waited for.
  const moved = isReadable ? [before, after].find((side) => !isStillHeld(state, ctx, side)) : undefined;
  if (moved !== undefined)
    return tries > 1 ? comparingRun(state, ctx, asked, tries - 1) : ofOne(moved.document, "reading_under_way");
  const readersDiffer = isReadable && readersOf(before, state) !== readersOf(after, state);
  let both: Awaited<ReturnType<typeof readBoth>> | null = null;
  try {
    if (isReadable)
      both = await readBoth(state, ctx, view, sides as Both<Side & { readonly text: TextHeld }>, byMarkup);
  } catch (failure) {
    if (!(failure instanceof FileNotHad)) throw failure;
    return ofOne(failure.document, "files_unavailable");
  }
  const assessed = both === null ? byBytes : judged(kindOfBoth(both, view));
  const shown = shownOf(assessed, { sides, both, byMarkup, view, readersDiffer });
  // The comparison reads both whole, whoever asks: only what is told of it is without the words.
  const keptIn = keptFrom(state.given.text, ctx);
  return accept(documents.every((one) => keptIn(one) === null) ? shown : withoutWords(shown));
}

/** What a trail says of what was not read or not told, which holds no word of either text. */
const UNREAD: readonly string[] = ["textMissing", "wordsDiffer", "picturesDiffer"];
/** A comparison as it is told to a call from which words of either text are kept: that something changed and what kind of
 *  change it is, and nothing in the documents' words. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const withoutWords = (shown: C.ChangeShown): C.ChangeShown => ({
  ...shown,
  changes: shown.changes.map((one) => ({ ...one, detail: {} })),
  connections: [],
  confirmed: shown.confirmed === null ? null : { ...shown.confirmed, detail: {} },
  trail: shown.trail.map((one) => ({
    ...one,
    detail: Object.fromEntries(Object.entries(one.detail).filter(([name]) => UNREAD.includes(name))),
  })),
  membersOnly: true,
});

type Assessed = ReturnType<typeof assessChange>;
type Around = {
  readonly sides: Both<Side>;
  readonly both: (Both<Said> & { readonly beside: Beside }) | null;
  readonly byMarkup: boolean;
  readonly view: View;
  readonly readersDiffer: boolean;
};
/** Where the two digests stand in what was judged by them, in place of the digests of those. */
function digestsShown(detail: Readonly<Record<string, unknown>>, { sides, byMarkup }: Around) {
  if (byMarkup) return detail;
  const { before, after } = sides;
  if ("hash" in detail) return { ...detail, hash: after.digest };
  if (!("before" in detail)) return detail;
  return { ...detail, before: before.digest.slice(0, 12), after: after.digest.slice(0, 12) };
}

function shownOf(assessed: Assessed, around: Around): C.ChangeShown {
  const { both, sides, view, readersDiffer } = around;
  const type = assessed.contentType === undefined || assessed.contentType === GENERIC.key ? null : assessed.contentType;
  const telling = new Telling(view, type, both);
  const beside = both?.beside ?? null;
  const confirmedOf = (): C.ChangeShown["confirmed"] => {
    const { confirmation } = assessed;
    if (!confirmation) return null;
    const { kind, ...rest } = confirmation;
    if (kind === "type_confirmed")
      return { kind, detail: { ...(asJson(confirmation.detail) as object), at: confirmation.at } };
    return { kind, detail: asJson(digestsShown(rest, around)) };
  };
  const shown: C.ChangeShown = {
    verdict: assessed.verdict,
    meaningful: assessed.meaningful,
    significance: assessed.significance ?? null,
    changes: assessed.changes.map(({ type: kind, significance, ...detail }) => ({
      type: kind,
      significance,
      detail: asJson(detail) as Readonly<Record<string, JsonValue>>,
    })),
    connections: assessed.connections,
    confirmed: confirmedOf(),
    type,
    pages: beside?.pages ?? null,
    why: assessed.why,
    typeWhy: assessed.typeWhy ?? null,
    stoppedAt: assessed.stoppedAt,
    trail: assessed.trail.map(({ layer, note, ...detail }) => ({
      layer,
      note,
      detail: telling.facts({
        ...(note === "bytes_differ" ? digestsShown(detail, around) : detail),
        ...("type" in detail ? { type } : {}),
      }),
    })),
    readersDiffer,
  };
  return beside === null ? shown : settled(shown, beside, sides);
}

/** An answer whose trail ends in what its verdict doesn't say: that text of either is missing, where a change is told all
 *  the same; and that words outside the entries of a list differ, where no entry does. */
// canon:r63ywg — Every result of a change check carries a trail saying where the reasoning stopped
function withTold(shown: C.ChangeShown, { sameWords }: Beside, lacks: boolean): C.ChangeShown {
  const isUntold = shown.verdict === "routine" && shown.changes.length === 0 && !sameWords;
  const told = { ...(lacks ? { textMissing: true } : {}), ...(isUntold ? { wordsDiffer: true } : {}) };
  const last = shown.trail.at(-1);
  if (last === undefined || Object.keys(told).length === 0) return shown;
  return { ...shown, trail: [...shown.trail.slice(0, -1), { ...last, detail: { ...last.detail, ...told } }] };
}
/** The verdict in view of what of either was not read. */
// canon:5etp4n — The failure asymmetry governs every default: when uncertain, be noisy
function settled(shown: C.ChangeShown, beside: Beside, { before, after }: Both<Side>): C.ChangeShown {
  const isNone = shown.verdict === "routine" && shown.changes.length === 0;
  const alike: C.ChangeShown =
    beside.alike && isNone
      ? {
          ...shown,
          verdict: "unchanged",
          // Where nothing of a kind judged it, the two were found to read alike, and why is that no kind could say.
          why: shown.confirmed !== null ? shown.why : shown.type === null ? "type_undecided" : "reader_undecided",
          typeWhy: shown.confirmed === null ? null : shown.typeWhy,
          confirmed: shown.confirmed ?? {
            kind: "same_substance",
            detail: { at: after.facts.entered, ...(beside.machineRead ? { machineRead: true } : {}) },
          },
        }
      : shown;
  const textMissing =
    (alike.verdict === "unchanged" && [before, after].some(isPartial)) ||
    (alike.verdict === "routine" && [before, after].some(lacksText));
  const picturesDiffer = beside.picturesDiffer && (alike.verdict === "unchanged" || alike.verdict === "routine");
  if (!textMissing && !picturesDiffer) return withTold(alike, beside, [before, after].some(lacksText));
  const detail = { ...(textMissing ? { textMissing } : {}), ...(picturesDiffer ? { picturesDiffer } : {}) };
  return {
    ...alike,
    verdict: "undetermined",
    meaningful: null,
    significance: null,
    why: "reader_undecided",
    stoppedAt: "meaning",
    trail: [...alike.trail, { layer: "meaning", note: "reader_undecided", detail }],
  };
}
