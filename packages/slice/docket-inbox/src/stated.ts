// The form of what a member states of a filing and of a file that was sent, as it comes from outside. Its content is
// judged by whoever owns it: a filing's by `judgeOutline` and `foreseeFiling` of `slice/docket`, a letter by
// `intake/gathering`.
import type { Classification, Criticality } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { FileStated } from "@civicsmith/intake-gathering";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type { FilingStated } from "@civicsmith/slice-docket";
import { type Check, either, flag, number, oneOf, orNull, record, text } from "./values.ts";

/** Every word of a union of codes, so that one left out or made up doesn't compile. */
const words = <W extends string>(all: Readonly<Record<W, true>>): Check => oneOf(Object.keys(all));
type Of<K extends FilingStated["kind"]> = Extract<FilingStated, { readonly kind: K }>;

/** A mark that the text began as a machine's draft; `null` for one that didn't. */
const drafted: Check = (value) => parseDraftMark(value).ok;

const FROM = {
  subject: record({ who: oneOf(["subject"]), name: text }),
  holder: record({ who: oneOf(["holder"]), name: text, grant: number }),
  other: record({ who: oneOf(["other"]), name: text }),
};
/** Whose response an entry lists, in any of its forms. */
export const from: Check = either(FROM.subject, FROM.holder, FROM.other);

const COMMON = { case: text, edition: number, reason: text };
const FROM_OUTSIDE = {
  received: text,
  origin: orNull(text),
  contests: flag,
  namesPrivatePerson: flag,
  where: either(record({ on: oneOf(["record_only", "public"]) }), record({ on: oneOf(["both"]), note: text })),
};
const homeDetails = words<Of<"response">["homeDetails"]>({ none: true, not_to_show: true });
const ADDED = {
  says: text,
  drafted,
  origin: orNull(text),
  printed: orNull(
    record({
      is: words<NonNullable<Of<"outcome">["printed"]>["is"]>({ none: true, covered: true, to_cover: true }),
    }),
  ),
};

const FILINGS: Readonly<Record<FilingStated["kind"], Check>> = {
  response: record({
    ...COMMON,
    ...FROM_OUTSIDE,
    kind: oneOf(["response"]),
    from,
    inPlaceOf: orNull(text),
    homeDetails,
  }),
  statement: record({
    ...COMMON,
    ...FROM_OUTSIDE,
    kind: oneOf(["statement"]),
    from: either(FROM.subject, FROM.holder),
    homeDetails,
  }),
  reaction: record({
    ...COMMON,
    ...FROM_OUTSIDE,
    kind: oneOf(["reaction"]),
    from: FROM.other,
    summary: orNull(record({ words: text, drafted })),
  }),
  outcome: record({
    ...COMMON,
    ...ADDED,
    kind: oneOf(["outcome"]),
    outcome: words<Of<"outcome">["outcome"]>({ success: true, harm_addressed: true, cure: true }),
    on: text,
  }),
  disclosure: record({ ...COMMON, ...ADDED, kind: oneOf(["disclosure"]) }),
};
/** What a filing states, of any kind (`FilingStated`). */
export const filingStated: Check = either(...Object.values(FILINGS));

/** How a member states and weighs a file that was sent. */
export type SentFile = AsData<Pick<FileStated, "evidence" | "letter" | "weighing">>;
export const fileStated: Check = record({
  evidence: words<SentFile["evidence"]>({ recording: true, witness_account: true, document: true }),
  letter: text,
  weighing: record({
    classification: words<Classification>({ fact: true, analysis: true, judgment: true }),
    criticality: words<Criticality>({ crucial: true, supporting: true }),
  }),
});
