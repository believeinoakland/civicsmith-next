// Reading the envelopes every receiving package's ops share: a proposal sent, an acceptance, a setting aside, and what is
// asked of a read of the proposals still open; and the shapes of two of them, as an op tells a model.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type ArgumentShape, type RecordShape, shapes } from "@civicsmith/kernel-ops";
import type {
  Acceptance,
  ArgumentsMalformed,
  OpenProposalsAsked,
  ProposalsAsked,
  Proposed,
  SettingAside,
  WorkRequestId,
} from "../contract.ts";
import { parseWorkProposalId, parseWorkRequestId } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, keysAre } from "./shapes.ts";

// A request left out is refused rather than read as `null`: a route that lost its request would otherwise pass its
// proposal off as one from a run nobody's package asked for.
export function parseProposed<P extends JsonValue>(input: unknown): Outcome<Proposed<P>, ArgumentsMalformed> {
  if (!isObject(input) || !keysAre(input, ["request", "proposal"]) || !isObject(input.proposal))
    return refuse("arguments_malformed");
  let request: WorkRequestId | null = null;
  if (input.request !== null) {
    const read = parseWorkRequestId(input.request);
    if (!read.ok) return refuse("arguments_malformed");
    request = read.value;
  }
  return accept({ request, proposal: input.proposal as unknown as P });
}

export const proposedShape = (proposal: ArgumentShape): RecordShape =>
  shapes.record("The proposal.", {
    request: shapes.orNull(shapes.text("The id of the work request this answers; null where none was asked for.")),
    proposal,
  });

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function parseAcceptance<P extends JsonValue>(input: unknown): Outcome<Acceptance<P>, ArgumentsMalformed> {
  if (!isObject(input) || !keysAre(input, ["proposal", "taken"])) return refuse("arguments_malformed");
  const proposal = parseWorkProposalId(input.proposal);
  const taken = input.taken;
  if (!proposal.ok || !isObject(taken)) return refuse("arguments_malformed");
  if (taken.uptake === "as_proposed" && keysAre(taken, ["uptake"]))
    return accept({ proposal: proposal.value, taken: { uptake: "as_proposed" } });
  if (
    (taken.uptake === "edited" || taken.uptake === "own_words") &&
    keysAre(taken, ["uptake", "content"]) &&
    isObject(taken.content)
  )
    return accept({
      proposal: proposal.value,
      taken: { uptake: taken.uptake, content: taken.content as unknown as P },
    });
  return refuse("arguments_malformed");
}

/** The most characters a reason for setting a proposal aside may have. */
const REASON_MAX = 2000;
// A character that shows: not white space, a control or an invisible mark. A lone half of a surrogate pair is none.
const VISIBLE = /[^\s\p{Cc}\p{Cf}]/u;
const HALF = /\p{Cs}/u;

export function parseSettingAside(input: unknown): Outcome<SettingAside, ArgumentsMalformed> {
  if (!isObject(input) || !keysAre(input, ["proposal", "reason"])) return refuse("arguments_malformed");
  const proposal = parseWorkProposalId(input.proposal);
  if (!proposal.ok) return refuse("arguments_malformed");
  if (input.reason === null) return accept({ proposal: proposal.value, reason: null });
  if (typeof input.reason !== "string") return refuse("arguments_malformed");
  const reason = input.reason.normalize("NFC").trim();
  if (!VISIBLE.test(reason) || HALF.test(reason) || [...reason].length > REASON_MAX)
    return refuse("arguments_malformed");
  return accept({ proposal: proposal.value, reason });
}

/** The most open proposals one read answers. */
const OPEN_MAX = 200;

export function parseOpenProposalsAsked(input: unknown): Outcome<OpenProposalsAsked, ArgumentsMalformed> {
  if (!isObject(input) || !keysAre(input, ["request", "after", "limit"])) return refuse("arguments_malformed");
  const { request, after, limit } = input;
  if (request !== null && !parseWorkRequestId(request).ok) return refuse("arguments_malformed");
  if (after !== null && !parseWorkProposalId(after).ok) return refuse("arguments_malformed");
  if (typeof limit !== "number" || !Number.isInteger(limit) || limit < 1 || limit > OPEN_MAX)
    return refuse("arguments_malformed");
  return accept({ request: request as string | null, after: after as string | null, limit });
}

export const openProposalsShape: RecordShape = shapes.record("Which proposals.", {
  request: shapes.orNull(shapes.text("The id of the work request they answer; null for every open proposal.")),
  after: shapes.orNull(shapes.text("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: OPEN_MAX }),
});

/** The most projects and questions one read is narrowed to. */
const ABOUT_MAX = 200;

export function parseProposalsAsked(input: unknown): Outcome<Required<ProposalsAsked>, ArgumentsMalformed> {
  if (!isObject(input)) return refuse("arguments_malformed");
  const { aside = false, about = null, ...open } = input;
  const read = parseOpenProposalsAsked(open);
  if (!read.ok) return read;
  const isIds = (ids: unknown): ids is readonly string[] =>
    Array.isArray(ids) && ids.length >= 1 && ids.length <= ABOUT_MAX && ids.every((id) => typeof id === "string");
  if (typeof aside !== "boolean" || (about !== null && !isIds(about))) return refuse("arguments_malformed");
  return accept({ ...read.value, aside, about });
}
