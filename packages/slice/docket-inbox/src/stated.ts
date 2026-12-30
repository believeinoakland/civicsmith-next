// The form of what a member states of a filing, of a file that was sent and of an expunging, and of what is suggested, as
// it comes from outside. Its content is judged by whoever owns it: a filing's by `judgeOutline` and `foreseeFiling` of `slice/docket`, a letter by
// `intake/gathering`.
import type { Classification, Criticality } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { FileStated } from "@civicsmith/intake-gathering";
import { type ArgumentShape, shapes } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { parseDraftMark } from "@civicsmith/kernel-work";
import { type CameNamed, DOCKET_TEXT_MAX, type FilingStated } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import { type Check, either, flag, number, oneOf, orNull, record, said, text } from "./values.ts";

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
    either(
      record({
        is: words<Exclude<NonNullable<Of<"outcome">["printed"]>["is"], "public">>({
          none: true,
          covered: true,
          to_cover: true,
          private_list: true,
        }),
      }),
      record({ is: oneOf(["public"]), where: either(record({ address: text }), record({ office: text })) }),
    ),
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

/** Which arrival a response came by, as a member names it, or `null`. */
export const cameNamed: Check = orNull(
  either(record({ of: text, at: text }), oneOf(["not_told"] satisfies Extract<CameNamed, string>[])),
);

/** The ground of an expunging. Whether it names an order or a demand that says something is the store's to judge. */
const GROUNDS: Readonly<Record<ExpungeGround["ground"], Check>> = {
  unlawful_to_hold: record({ ground: oneOf(["unlawful_to_hold"]) }),
  confidential: record({ ground: oneOf(["confidential"]) }),
  court_order: record({ ground: oneOf(["court_order"]), order: text }),
  lawful_demand: record({ ground: oneOf(["lawful_demand"]), demandKind: text, demand: text }),
};
export const groundStated: Check = either(...Object.values(GROUNDS));

// ---- what is suggested ----

const nothing: Check = (value) => value === null;
const suggestedAs = (kind: C.ResponseSuggestion["kind"], who: Check, summary: Check): Check =>
  record({ case: text, edition: number, document: text, kind: oneOf([kind]), from: who, why: text, summary });
/** A suggestion that a member could file: a statement is the subject's or a holder's, a reaction anyone else's, and a
 *  reaction alone has a summary, as `FilingStated` has them. */
export const suggestion: Check = either(
  suggestedAs("response", from, nothing),
  suggestedAs("statement", either(FROM.subject, FROM.holder), nothing),
  suggestedAs("reaction", FROM.other, orNull(text)),
);

const NAMED = {
  subject: shapes.record("The subject the case names.", {
    who: shapes.word("Who.", ["subject"]),
    name: said("The name, exactly as the edition names them."),
  }),
  holder: shapes.record("Somebody the team gave the subject's rights.", {
    who: shapes.word("Who.", ["holder"]),
    name: said("The name, as the grant of standing has it."),
    grant: shapes.whole("The number of the docket entry that gave them standing.", { least: 1 }),
  }),
  other: shapes.record("Anyone else.", {
    who: shapes.word("Who.", ["other"]),
    name: said("The name they give, or what they are known by."),
  }),
};
const told = (kind: C.ResponseSuggestion["kind"], what: string, who: ArgumentShape, summary: ArgumentShape) =>
  shapes.record(what, {
    case: said("The published case's id."),
    edition: shapes.whole("The number of the edition it answers.", { least: 1 }),
    document: said("The id of the document of the record that it is."),
    kind: shapes.word("What it is.", [kind]),
    from: who,
    why: said(`Why you take it to be one, in at most ${DOCKET_TEXT_MAX.reason} characters.`),
    summary,
  });
const NONE: ArgumentShape = { type: "null" };
/** `suggestion`, as a model is told it. */
export const SUGGESTED: ArgumentShape = shapes.either("What the document is taken to be.", [
  told(
    "response",
    "Something its author sent to the team about the case.",
    shapes.either("Who it is from.", [NAMED.subject, NAMED.holder, NAMED.other]),
    NONE,
  ),
  told(
    "statement",
    "Something the subject, or a holder of the subject's rights, said in public elsewhere.",
    shapes.either("Who it is from.", [NAMED.subject, NAMED.holder]),
    NONE,
  ),
  told(
    "reaction",
    "Something anyone else said elsewhere.",
    NAMED.other,
    shapes.orNull(said(`A summary you drafted, in at most ${DOCKET_TEXT_MAX.summary} characters, or null.`)),
  ),
]);
