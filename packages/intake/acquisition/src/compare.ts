// Two captures of one address compared, worked out as they are asked of and kept nowhere.

import { sha256Hasher } from "@civicsmith/found-formats-container";
import {
  assessChange,
  type ChangeAssessment,
  type ChangeContext,
  profileRecord,
  type TrailEntry,
} from "@civicsmith/found-recognisers";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { HeldDocument } from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { ChangeShown } from "../contract.ts";
import type * as D from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { utf8 } from "./platform.ts";
import { entriesOf } from "./reads.ts";
import { isMembersOwn, ownUnits, recognisersOf } from "./recognise.ts";
import { type ReadingRow, readingRow, workRow } from "./rows.ts";
import { heldOf, open } from "./sight.ts";
import type { AcquisitionState } from "./state.ts";
import { PAGE } from "./tables.ts";
import { CONTENT_CHARS, json } from "./values.ts";

type Refused =
  | "document_unknown"
  | "document_not_in_use"
  | "nothing_captured"
  | "text_waiting"
  | "reading_under_way"
  | "addresses_differ"
  | "files_unavailable";

const asJson = (value: unknown): JsonValue => JSON.parse(JSON.stringify(value ?? null)) as JsonValue;
const factsOf = (value: object): Readonly<Record<string, JsonValue>> =>
  asJson(value) as Readonly<Record<string, JsonValue>>;

/** An assessment as an op answers it. */
function shown(given: ChangeAssessment, pages: readonly number[] | null, readersDiffer: boolean): ChangeShown {
  const { confirmation } = given;
  const told =
    confirmation === null || confirmation === undefined
      ? null
      : (({ kind, ...detail }) => ({ kind, detail: asJson(detail) }))(confirmation);
  return {
    verdict: given.verdict,
    meaningful: given.meaningful,
    significance: given.significance ?? null,
    changes: given.changes.map(({ type, significance, ...detail }) => ({
      type,
      significance,
      detail: factsOf(detail),
    })),
    connections: asJson(given.connections) as unknown as ChangeShown["connections"],
    confirmed: told,
    type: given.contentType ?? null,
    pages,
    why: given.why,
    typeWhy: given.typeWhy ?? null,
    stoppedAt: given.stoppedAt,
    trail: given.trail.map(({ layer, note, ...detail }: TrailEntry) => ({ layer, note, detail: factsOf(detail) })),
    readersDiffer,
  };
}

interface Side {
  readonly held: HeldDocument;
  readonly reading: ReadingRow | null;
}

/** A document's own text, its words in a picture beside it left out: its digest, taken over all of it, and the text
 *  itself, `null` where it is longer than two of them are held at once. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
async function ownText(
  state: AcquisitionState,
  reading: ReadingRow,
): Promise<{ readonly digest: string; readonly text: string | null }> {
  const hasher = sha256Hasher();
  let texts: string[] | null = [];
  let left = CONTENT_CHARS;
  for (const { text } of ownUnits(state, reading.reading)) {
    const own = String(text);
    await hasher.update(utf8(`${own}\n`));
    left -= own.length + 1;
    if (left < 0) texts = null;
    texts?.push(own);
  }
  return { digest: await hasher.finish(), text: texts?.join("\n") ?? null };
}

/** Whether all of a document's own text was read, and there is some: a picture beside it that nobody read is no text of
 *  the document's own. */
const isTextWhole = ({ left }: ReadingRow): boolean => left?.complete === "whole" || left?.onlyPictures === true;

/** The pages whose text differs, by the digest of each; `null` where either has none. */
function pagesDiffering(state: AcquisitionState, before: ReadingRow, after: ReadingRow): readonly number[] | null {
  const digests = (reading: string) =>
    new Map(
      state
        .rows(sql`SELECT page, record FROM ${PAGE} WHERE reading = ${reading}`)
        .map((row) => [Number(row.page), json<{ textSha256: string | null }>(row.record).textSha256]),
    );
  const [a, b] = [digests(before.reading), digests(after.reading)];
  if (a.size === 0 || b.size === 0) return null;
  return [...new Set([...a.keys(), ...b.keys()])].filter((page) => a.get(page) !== b.get(page)).sort((x, y) => x - y);
}

/** The largest web page that is compared by its markup, since two are held at once in the call of whoever asks. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const PAGE_MOST = readBounds.capture.profile_text_bytes.standard;

/** Whether a side is a web page to be compared by its markup. */
const isPage = ({ held, reading }: Side): boolean =>
  reading?.profile?.format.format === "html" && (held.bytes ?? 0) <= PAGE_MOST;

/** What a list read in part is told as: that its substance differs, and never that an entry is gone. */
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
const bySubstance = (given: ChangeAssessment): ChangeAssessment => {
  if (given.why !== "type_assessed" && given.why !== "reader_undecided" && given.why !== "reader_failed") return given;
  const { significance: _, typeWhy: __, confirmation: ___, ...rest } = given;
  return {
    ...rest,
    verdict: "changed",
    meaningful: null,
    changes: [],
    connections: [],
    why: "reader_failed",
    stoppedAt: "meaning",
    trail: [
      ...given.trail.filter(({ layer }) => layer !== "meaning" && layer !== "connections"),
      { layer: "meaning", note: "reader_failed" },
    ],
  };
};

// canon:h3c4k6 — Change between two captures of one address is assessed by one entry point, in layers
// canon:5etp4n — The failure asymmetry governs every default: when uncertain, be noisy
export async function compareCaptures(
  state: AcquisitionState,
  ctx: CallContext,
  { before, after }: D.ArgsOf<typeof D.compareCaptures>,
): Promise<Outcome<ChangeShown, Refused, OffendingItems>> {
  const sides: Side[] = [];
  for (const document of [before, after]) {
    const opened = open(state, ctx, document);
    if (!opened.ok) return opened;
    const held = heldOf(state, ctx, document);
    if (held === null) return refuse("document_unknown");
    sides.push({ held, reading: readingRow(state, opened.value.row?.current ?? null) });
  }
  const [a, b] = sides as [Side, Side];
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  if (a.held.address === null || a.held.address !== b.held.address || a.held.addressCut || b.held.addressCut)
    return refuse("addresses_differ");
  const recognisers = recognisersOf();
  const context: ChangeContext & { readonly memberCapture: boolean } = {
    locator: a.held.address,
    contentType: b.held.mediaType,
    view: state.given.view(),
    beforeAt: a.held.entered,
    afterAt: b.held.entered,
    now: state.instant(),
    // canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
    memberCapture: isMembersOwn(state, a.held.document) && isMembersOwn(state, b.held.document),
  };
  const stack = recognisers.stacks.identify({ ...context, text: "" });
  const profile = profileRecord(stack, context.now);
  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  if (a.held.capture === b.held.capture)
    return accept(
      shown(
        {
          verdict: "identical",
          meaningful: false,
          changes: [],
          connections: [],
          confirmation: { kind: "identical_bytes", hash: String(b.held.capture), at: b.held.entered },
          why: "same_bytes",
          trail: [{ layer: "bytes", note: "identical_bytes" }],
          stoppedAt: "bytes",
          profile,
        },
        [],
        false,
      ),
    );
  for (const { held, reading } of sides) {
    if (reading === null) return refuse("text_waiting");
    if (reading.state === "landing" || workRow(state, held.document, "first") !== null)
      return refuse("reading_under_way");
  }
  const [was, is] = [a.reading, b.reading] as [ReadingRow, ReadingRow];
  const readersDiffer = was.row.build !== is.row.build;
  const differ: TrailEntry = {
    layer: "bytes",
    note: "bytes_differ",
    before: String(a.held.capture).slice(0, 12),
    after: String(b.held.capture).slice(0, 12),
  };
  const byBytes = (why: "reader_missing" | "reader_failed" | "not_compared"): ChangeAssessment => ({
    verdict: "changed",
    meaningful: null,
    changes: [],
    connections: [],
    why,
    trail: [differ, { layer: "meaning", note: why }],
    stoppedAt: "meaning",
    profile,
  });
  if (was.state === "refused" || is.state === "refused") {
    const isUnread = [was, is].some(({ why }) => why?.why === "no-reader");
    return accept(shown(byBytes(isUnread ? "reader_missing" : "reader_failed"), null, readersDiffer));
  }
  const pages = pagesDiffering(state, was, is);
  let assessed: ChangeAssessment;
  if (isPage(a) && isPage(b)) {
    const bytes: Uint8Array[] = [];
    for (const { held } of sides) {
      const read = await readForUse(state.given.safety, ctx, held.document, null, {
        offset: 0,
        length: held.bytes ?? 0,
      });
      if (!read.ok)
        return refuse(
          read.code === "file_not_in_use"
            ? "document_not_in_use"
            : read.code === "document_unknown"
              ? "document_unknown"
              : "files_unavailable",
        );
      bytes.push(read.value.bytes);
    }
    assessed = assessChange(bytes[0] ?? new Uint8Array(), bytes[1] ?? new Uint8Array(), context, recognisers);
  } else {
    // What is no page has no substance but its text, so its text is what is compared; of a page too large for its markup,
    // its text alone settles nothing.
    const texts = [await ownText(state, was), await ownText(state, is)] as const;
    const isSame = texts[0].digest === texts[1].digest;
    const isSettled = was.profile?.format.format !== "html" && is.profile?.format.format !== "html";
    assessed =
      isSame && isSettled
        ? {
            verdict: "unchanged",
            meaningful: false,
            changes: [],
            connections: [],
            confirmation: {
              kind: "same_substance",
              digest: texts[1].digest,
              at: b.held.entered,
            },
            why: "only_machinery",
            trail: [differ, { layer: "noteworthy", note: "only_machinery" }],
            stoppedAt: "noteworthy",
            profile,
          }
        : isSame || texts[0].text === null || texts[1].text === null
          ? byBytes("not_compared")
          : assessChange(utf8(texts[0].text), utf8(texts[1].text), { ...context, charset: "utf-8" }, recognisers);
    // Nothing is told as the same where some of either was never read: the difference may be there.
    // canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
    if (assessed.meaningful === false && !(isTextWhole(was) && isTextWhole(is))) assessed = byBytes("reader_failed");
    assessed = { ...assessed, trail: assessed.trail.map((one) => (one.note === "bytes_differ" ? differ : one)) };
  }
  // canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
  const isInPart = [was, is].some((reading) => entriesOf(reading) === "in_part");
  return accept(shown(isInPart ? bySubstance(assessed) : assessed, pages, readersDiffer));
}
