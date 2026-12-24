// What changed between two documents of one address: by their bytes, by a web page's layers, by their words, and by what
// the reader of their kind finds in both, read now by the same readers.
import {
  assessChange,
  bySeverity,
  type Change,
  type ChangeAssessment,
  type ChangeWhy,
  change,
  contentRegistry,
  isMeaningful,
  type Layer,
  stackRegistry,
  type TrailNote,
  worstSignificance,
} from "@civicsmith/found-recognisers";
import { machineReadKinds } from "@civicsmith/found-text-chain";
import {
  type DocumentNotInUse,
  type DocumentUnknown,
  documentsAt,
  heldDocuments,
  type InformationId,
  type NothingCaptured,
} from "@civicsmith/intake-capture";
import type { JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { FilesUnavailable } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { contactsIn } from "../contacts.ts";
import { chainOf, documentRow, readingLong } from "../documents.ts";
import { type ContentRow, contentStanding } from "../names.ts";
import { documentInUse, type HeldText, phaseOf, textHeld } from "../standing.ts";
import type { State } from "../state.ts";
import { accept, isObject, must, plain, refuse } from "../values.ts";
import { FALLBACK } from "./built-in.ts";
import { jurisdictionOf, kindsOf, sourceOf } from "./judging.ts";
import { cleaner, type Facts, type Judged, type Kind } from "./kind.ts";
import { readBy } from "./reading.ts";
import {
  digestsOf,
  type FileRead,
  fileOf,
  markupOf,
  type Origin,
  originOf,
  pageRecords,
  undecodedOn,
} from "./source.ts";

type Refused =
  | DocumentUnknown
  | DocumentNotInUse
  | NothingCaptured
  | C.TextWaiting
  | C.ReadingUnderWay
  | C.AddressesDiffer
  | FilesUnavailable;
type Compared = Outcome<C.ChangeShown, Refused, OffendingItems>;

// ---- the two ----

/** One of the two as it stands now. `text` is `null` for one whose reading was refused whole, or whose rows are held as a
 *  public register's: nothing here reads those. */
type Side = {
  readonly document: InformationId;
  readonly capture: Sha256Hex;
  readonly origin: Origin;
  readonly text: HeldText | null;
  readonly content: ContentRow | null;
};
type Sides = { readonly before: Side; readonly after: Side };

function sidesOf(
  state: State,
  ctx: CallContext,
  asked: readonly [string, string],
): Outcome<Sides, Refused, OffendingItems> {
  const [first, second] = asked.map((one) => documentInUse(state, ctx, one));
  if (first === undefined || second === undefined) return refuse("document_unknown");
  // Whichever is not held, or may not be seen, answers before anything is told of the other.
  for (const one of [first, second]) if (!one.ok && one.code === "document_unknown") return one;
  if (!first.ok) return first;
  if (!second.ok) return second;
  const documents = [first.value.document, second.value.document] as const;
  const held = heldDocuments(state.given.capturing, ctx, documents);
  const [before, after] = held;
  if (!before || !after) return refuse("document_unknown");
  if (before.capture === null || after.capture === null) return refuse("nothing_captured");
  if (!isOneAddress(state, before, after)) return refuse("addresses_differ", { items: documents });

  const isSame = before.capture === after.capture;
  const sides: Side[] = [];
  for (const { document, capture } of [before, after]) {
    const phase = phaseOf(state, document);
    if (!isSame && phase === "waiting") return refuse("text_waiting", { items: [document] });
    if (!isSame && phase === "reading") return refuse("reading_under_way", { items: [document] });
    const row = documentRow(state, document);
    sides.push({
      ...{ document, capture: capture as Sha256Hex, origin: originOf(state, ctx, document) },
      text: phase === "read" ? must(textHeld(state, document), "a text read") : null,
      content: row === null || phase === "register" ? null : contentStanding(state, row),
    });
  }
  return accept({ before: sides[0] as Side, after: sides[1] as Side });
}
type Addressed = { readonly document: InformationId; readonly address: string | null; readonly addressCut: boolean };
/** Whether both came from one address, a second arrival of either counted. One whose address was cut back is of none. */
function isOneAddress({ given: { capturing } }: State, before: Addressed, after: Addressed): boolean {
  if (before.addressCut || after.addressCut || before.address === null || after.address === null) return false;
  if (before.address === after.address) return true;
  return (
    documentsAt(capturing, before.address).includes(after.document) ||
    documentsAt(capturing, after.address).includes(before.document)
  );
}
const isAsItWas = (was: Side, now: Side): boolean =>
  was.capture === now.capture &&
  was.text?.reading === now.text?.reading &&
  was.text?.body === now.text?.body &&
  was.content?.run === now.content?.run;

/** How often two are compared again whose text was read anew meanwhile. */
const TIMES = 3;
/** Compares two documents of one address as they stand, and answers only what is true of one moment: where either went
 *  out of use meanwhile that is said, and where either was read anew they are compared again. */
export async function comparedNow(
  state: State,
  ctx: CallContext,
  asked: { readonly before: string; readonly after: string },
): Promise<Compared> {
  for (let time = 0; time < TIMES; time += 1) {
    const sides = sidesOf(state, ctx, [asked.before, asked.after]);
    if (!sides.ok) return sides;
    const { before, after } = sides.value;
    const answer = await assessed(state, ctx, sides.value);
    const now = sidesOf(state, ctx, [asked.before, asked.after]);
    if (!now.ok) return now;
    if (answer === "unreachable") return refuse("files_unavailable");
    if (answer !== null && isAsItWas(before, now.value.before) && isAsItWas(after, now.value.after))
      return accept(answer);
  }
  return refuse("reading_under_way");
}

// ---- the layers ----

type Step = C.ChangeShown["trail"][number];
const step = (layer: Layer, note: TrailNote, detail: Facts = {}): Step => ({ layer, note, detail });
/** What the layers say, of which `shown` makes the answer. */
type Said = Omit<C.ChangeShown, "pages" | "readersDiffer" | "type" | "significance" | "changes"> & {
  readonly changes: readonly Change[];
  /** Whether what they rest on may be a machine's reading of a picture of a page. */
  readonly machineRead: boolean;
  /** Whether the lines compared may name a person (`Kind`). */
  readonly mayName: boolean;
};
const NOTHING_SAID = {
  mayName: true,
  changes: [],
  connections: [],
  confirmed: null,
  typeWhy: null,
  machineRead: false,
} as const;
const undetermined = (why: ChangeWhy, stoppedAt: Layer, trail: readonly Step[]): Said => ({
  ...{ ...NOTHING_SAID, verdict: "undetermined", meaningful: null, why, stoppedAt, trail },
});

const HTML = "html";
const formatOf = ({ content }: Side) => content?.profile.format.format ?? null;
/** Both answers beside an assessment: a file that can't be got, and `null` for one that is no longer in use. */
async function assessed(state: State, ctx: CallContext, sides: Sides): Promise<C.ChangeShown | "unreachable" | null> {
  const { before, after } = sides;
  const kinds = [before.content?.content?.type ?? null, after.content?.content?.type ?? null];
  const type = kinds[0] === kinds[1] ? (kinds[0] ?? null) : null;
  const done = (said: Said): C.ChangeShown => shown(state, sides, type, said);
  if (before.capture === after.capture) {
    const isShell = await isShellHeld(state, ctx, after);
    return typeof isShell === "boolean" ? done(sameBytes(after, isShell)) : isShell;
  }
  const differ = step("bytes", "bytes_differ", {
    before: before.capture.slice(0, 12),
    after: after.capture.slice(0, 12),
  });
  if (before.text === null || after.text === null)
    return done(undetermined("reader_failed", "bytes", [differ, step("bytes", "not_compared")]));
  const read = { before: { ...before, text: before.text }, after: { ...after, text: after.text } };
  if (formatOf(before) === HTML && formatOf(after) === HTML) {
    const files = [await fileOf(state, ctx, before.document), await fileOf(state, ctx, after.document)] as const;
    const [was, now] = files;
    if (was === null || now === null) return null;
    if (was === "unreachable" || now === "unreachable") return "unreachable";
    // A page too long to be held whole is compared by its words, which were read whole.
    if (!was.isCut && !now.isCut) {
      const said = await pagesAssessed(state, ctx, read, [was, now]);
      return typeof said === "object" && said !== null ? done(said) : said;
    }
  }
  const said = await wordsAssessed(state, ctx, read, [differ]);
  return typeof said === "object" && said !== null ? done(said) : said;
}
type Read = { readonly before: ReadSide; readonly after: ReadSide };
type ReadSide = Side & { readonly text: HeldText };

/** Whether what is held of a page is only the shell that a browser fills. One not read yet is looked at now. */
async function isShellHeld(state: State, ctx: CallContext, one: Side): Promise<boolean | "unreachable" | null> {
  const profile = one.content?.profile;
  if (profile !== undefined) return profile.kind.watching === "unmonitorable";
  if (!/\bhtml\b/i.test(one.origin.mediaType ?? "")) return false;
  const file = await fileOf(state, ctx, one.document);
  if (file === null || file === "unreachable") return file;
  const text = markupOf(file, one.origin.charset);
  if (text === null) return false;
  const { address: locator, headers, mediaType: contentType, charset } = one.origin;
  return stackRegistry().identify({ headers, locator, contentType, charset, text }).shell === true;
}
function sameBytes({ capture, origin }: Side, isShell: boolean): Said {
  if (isShell)
    return {
      ...{ ...NOTHING_SAID, verdict: "unwatchable", meaningful: null, why: "shell_captured", stoppedAt: "stack" },
      trail: [step("stack", "stack_identified")],
    };
  return {
    ...{ ...NOTHING_SAID, verdict: "identical", meaningful: false, why: "same_bytes", stoppedAt: "bytes" },
    confirmed: { kind: "identical_bytes", detail: { hash: capture, at: origin.servedAt } },
    trail: [step("bytes", "identical_bytes", { hash: capture })],
  };
}

/** Whether a document has text missing, a picture nobody read among it. */
const lacksText = ({ text }: ReadSide): boolean => text.row.complete === "partial";

/** Two web pages, by their markup. No kind is asked there, since most are read by a page's own words and not by its
 *  markup: where the substance differs, what of it changed is told as for any other document. */
async function pagesAssessed(
  state: State,
  ctx: CallContext,
  { before, after }: Read,
  [was, now]: readonly [FileRead, FileRead],
): Promise<Said | "unreachable" | null> {
  const types = contentRegistry();
  if (FALLBACK !== null) types.register(FALLBACK);
  const { address, headers, mediaType, charset, servedAt } = after.origin;
  let told: ChangeAssessment;
  try {
    told = assessChange(
      was.bytes,
      now.bytes,
      {
        ...{ locator: address, headers, contentType: mediaType, charset, view: state.given.view() },
        ...{ beforeAt: before.origin.servedAt, afterAt: servedAt, now: state.instant() },
      },
      { stacks: stackRegistry(), types },
    );
  } catch {
    return undetermined("not_compared", "stack", [step("stack", "not_compared")]);
  }
  const trail = told.trail.map(({ layer, note, ...detail }) => step(layer, note, detailOf(detail)));
  if (told.typeWhy === "substance_changed_undescribed") {
    const reached = trail.filter(({ layer }) => layer === "stack" || layer === "bytes" || layer === "noteworthy");
    const rests = { machineRead: false, isLacking: lacksText(before) || lacksText(after) };
    return describedNow(state, ctx, { before, after }, reached, rests);
  }
  const { verdict, meaningful, why, stoppedAt, connections, confirmation, typeWhy = null } = told;
  const { kind, ...confirmed } = confirmation ?? { kind: null };
  const said: Said = {
    ...{ verdict, meaningful, why, stoppedAt, trail, typeWhy, changes: told.changes },
    ...{ machineRead: false, mayName: true },
    connections: detailsOf(connections) as unknown as Said["connections"],
    confirmed: kind === null ? null : { kind, detail: detailOf(confirmed) },
  };
  // What is missing of either may differ, so sameness is not told.
  const isSame = verdict === "unchanged" || verdict === "restyled" || verdict === "routine";
  if (!isSame || (!lacksText(before) && !lacksText(after))) return said;
  return undetermined("not_compared", stoppedAt, [...trail, step(stoppedAt, "not_compared")]);
}
const detailOf = (detail: object): Facts => {
  const held = plain(detail);
  return isObject(held) ? (held as Facts) : {};
};
const detailsOf = (some: readonly object[]): readonly Facts[] => some.map(detailOf);

/** Any two documents, by their words. */
async function wordsAssessed(
  state: State,
  ctx: CallContext,
  { before, after }: Read,
  trail: readonly Step[],
): Promise<Said | "unreachable" | null> {
  const [was, now] = [before, after].map((one) => digestsOf(state, one.text, formatOf(one)));
  if (was === undefined || now === undefined) return null;
  const machineRead = was.machineRead || now.machineRead || [before, after].some((one) => isMachineLayer(state, one));
  if (was.own?.digest !== now.own?.digest || was.own?.of !== now.own?.of) {
    // No reader of a kind is given what an engine read in the pictures of both, so a difference there is told by none.
    const isUntold = was.pictures !== null && now.pictures !== null && was.pictures !== now.pictures;
    const rests = { machineRead, isLacking: isUntold || lacksText(before) || lacksText(after) };
    return describedNow(state, ctx, { before, after }, [...trail, step("noteworthy", "substance_differs")], rests);
  }
  // Alike in its own words is the same document only where nothing is missing of either, and nothing else they hold, as
  // a comment or the words of a picture, differs.
  const isSame = now.own !== null && was.all === now.all && !lacksText(before) && !lacksText(after);
  if (now.own === null || !isSame)
    return undetermined("not_compared", "noteworthy", [...trail, step("noteworthy", "not_compared")]);
  const detail = { digest: now.own.digest, at: after.origin.servedAt };
  return {
    ...{ ...NOTHING_SAID, verdict: "unchanged", meaningful: false, why: "only_machinery", stoppedAt: "noteworthy" },
    ...{ confirmed: { kind: "same_substance", detail }, machineRead },
    trail: [...trail, step("noteworthy", "only_machinery")],
  };
}
/** Whether a document's own layer of text was made by a machine, as a scan's that came with one. */
const isMachineLayer = (state: State, { text }: ReadSide): boolean =>
  (chainOf(state, text.document, text.reading) ?? []).some((one) => machineReadKinds.includes(one.step));

/** Two documents whose substance differs: what of it changed, by the reader of their kind, or that it differs and no
 *  more. A kind is asked only where both are of it and both were read by its reader whole: else what was only not read
 *  would be told as gone. `isLacking`: either may hold a change that the reader of their kind isn't given. */
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
async function describedNow(
  state: State,
  ctx: CallContext,
  { before, after }: Read,
  trail: readonly Step[],
  { machineRead, isLacking }: { readonly machineRead: boolean; readonly isLacking: boolean },
): Promise<Said | "unreachable" | null> {
  const [was, now] = [before.content?.content, after.content?.content];
  const isWhole = [was, now].every((one) => one?.why === null && one.ofPart === false);
  const key = was?.type === now?.type ? (now?.type ?? null) : null;
  if (key === null || !isWhole) return differing(trail, step("content_type", "type_undecided"), machineRead);

  const identified = [...trail, step("content_type", "type_identified", { type: key })];
  const readings: unknown[] = [];
  let kind: Kind | null = null;
  for (const one of [before, after]) {
    const source = await sourceOf(state, ctx, one.text, formatOf(one));
    if (source === null || source === "unreachable") return source;
    kind = kindsOf(source, jurisdictionOf(state)).find(({ type }) => type.key === key) ?? null;
    if (kind === null || kind.judged === null)
      return differing(identified, step("meaning", "reader_missing"), machineRead);
    const reading = await readBy(state, kind, source);
    if (!reading.ok)
      return {
        ...undetermined("reader_failed", "meaning", [...identified, step("meaning", "reader_failed")]),
        machineRead,
      };
    readings.push(reading.reading);
  }
  if (kind === null || kind.judged === null) return null;
  let judged: Judged | null;
  try {
    judged = kind.judged(readings[0], readings[1], { jurisdiction: jurisdictionOf(state), now: state.instant() });
  } catch {
    return {
      ...undetermined("assess_failed", "meaning", [...identified, step("meaning", "assess_failed")]),
      machineRead,
    };
  }
  if (judged === null) {
    const undecided = undetermined("reader_undecided", "meaning", [...identified, step("meaning", "reader_undecided")]);
    return { ...undecided, typeWhy: "rows_unread", machineRead };
  }
  return judgedSaid(judged, identified, isLacking, { machineRead, mayName: kind.mayName });
}
const differing = (trail: readonly Step[], why: Step, machineRead: boolean): Said => {
  const changes = [change("substance_changed")];
  return {
    ...{ ...NOTHING_SAID, verdict: "changed", meaningful: isMeaningful(changes), changes, machineRead },
    ...{ why: "type_assessed", typeWhy: "substance_changed_undescribed", stoppedAt: "meaning" },
    trail: [...trail, why],
  };
};
function judgedSaid(
  judged: Judged,
  trail: readonly Step[],
  isLacking: boolean,
  by: Pick<Said, "machineRead" | "mayName">,
): Said {
  const meaningful = judged.meaningful === false && isLacking ? null : judged.meaningful;
  const undecided = judged.meaningful === null;
  const { changes, confirmed } = judged;
  const assessedAs = step("meaning", undecided ? "reader_undecided" : "type_assessed", {
    ...{ changes: changes.length, meaningful },
  });
  const ends: Step[] = [assessedAs];
  let connections: Said["connections"] = [];
  try {
    connections = detailsOf(judged.connections()) as unknown as Said["connections"];
    if (connections.length > 0)
      ends.push(step("connections", "connections_implied", { connections: connections.length }));
  } catch {
    ends.push(step("connections", "connections_failed"));
  }
  return {
    ...{ meaningful, changes, connections, typeWhy: judged.why, ...by },
    verdict: meaningful === null ? "undetermined" : meaningful ? "changed" : "routine",
    why: meaningful === null ? "reader_undecided" : "type_assessed",
    confirmed: confirmed === null ? null : { kind: "type_confirmed", detail: detailOf(confirmed) },
    stoppedAt: ends.length > 1 ? "connections" : "meaning",
    trail: [...trail, ...ends],
  };
}

// ---- the answer ----

/** The answer: every detail without telephone numbers, streets and the documents' address, a change in those alone told
 *  without its words; what rests on a machine's reading of a page marked so. */
function shown(state: State, sides: Sides, type: string | null, said: Said): C.ChangeShown {
  const { before, after } = sides;
  const { machineRead, mayName, changes, ...rest } = said;
  const clean = cleaner(contactsIn(state), mayName, after.origin.address);
  const mark = machineRead ? { machineRead: true } : {};
  const told = (detail: object): Facts => {
    clean.leftOut();
    const { key, ...others } = detailOf(detail);
    const kept = {
      ...(key === undefined ? {} : { key: typeof key === "string" ? clean.key(key) : key }),
      ...(clean.value(others) as Facts),
    };
    const left = clean.leftOut();
    return { ...kept, ...mark, ...(left.length === 0 ? {} : { leftOut: [...left] }) };
  };
  const { confirmed } = rest;
  return {
    ...rest,
    ...{ type, significance: worstSignificance(changes) },
    changes: bySeverity(changes).map(({ type: is, significance, ...detail }) => ({
      ...{ type: is, significance, detail: told(detail) },
    })),
    connections: clean.value(rest.connections as unknown as JsonValue) as unknown as C.ChangeShown["connections"],
    confirmed: confirmed === null ? null : { ...confirmed, detail: told(confirmed.detail as object) },
    trail: rest.trail.map((one) => ({ ...one, detail: clean.value(one.detail) as Facts })),
    pages: pagesDiffering(state, sides),
    readersDiffer: readersOf(state, before) !== readersOf(state, after),
  };
}
/** The pages whose text differs, by their numbers; `null` where the documents have none, or where a page of either was
 *  not read, or not all of it, so that nobody can say. */
function pagesDiffering(state: State, { before, after }: Sides): readonly number[] | null {
  if (before.text === null || after.text === null) return null;
  const [was, now] = [pageRecords(state, before.text), pageRecords(state, after.text)];
  if (was.length === 0 || now.length === 0) return null;
  const isUnread = [...was, ...now].some((one) => one.unread !== null || one.partlyLegible || undecodedOn(one) > 0);
  if (isUnread) return null;
  const texts = new Map(was.map(({ page, textSha256 }) => [page, textSha256]));
  const differ = now.filter(({ page, textSha256 }) => !texts.has(page) || texts.get(page) !== textSha256);
  const last = now.at(-1)?.page ?? -1;
  const gone = was.filter(({ page }) => page > last);
  return [...differ, ...gone].map(({ page }) => page);
}
/** Who read a document, as one text: each program with its engine, and for this one the version of its readers and not
 *  its build, which changes at every release. */
function readersOf(state: State, { text, content }: Side): string {
  if (text === null) return "";
  const producers = readingLong(state, text.document, text.reading, "producers") ?? [];
  const names = producers.map(({ program, engine, version, build }) =>
    [program, engine, version, program === "main" ? null : build].join(" "),
  );
  return [...new Set(names), content?.madeBy?.units ?? ""].sort().join("\n");
}
