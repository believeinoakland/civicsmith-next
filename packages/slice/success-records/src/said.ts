// The words this package gives a case in the case's own voice, for what the record holds as a code or as somebody else's
// words. A code that has no words here doesn't compile.
import { contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import type { Did, NormShown } from "@civicsmith/slice-determinations";
import type { BindingBasis, BindingUndetermined } from "@civicsmith/substrate-norm-binding";
import type { EventKind } from "@civicsmith/substrate-time";
import type { State } from "./state.ts";

/** An act, by the kind of its event: the record gives an event no name of its own. */
export const ACT: Readonly<Record<EventKind, string>> = {
  meeting: "A meeting",
  vote: "A vote",
  adoption: "An adoption",
  enactment: "An enactment",
  signing: "A signing",
  award: "An award",
  payment: "A payment",
  transfer: "A transfer",
  filing: "A filing",
  order: "An order",
  hearing: "A hearing",
  issuance: "An issuance",
  publication: "A publication",
  statement: "A statement",
  communication: "A communication",
  appointment: "An appointment",
  departure: "A departure from office",
  inspection: "An inspection",
  discretion: "A use of discretion",
  waiver: "A waiver",
  assessment: "An assessment",
  renewal: "A renewal",
  termination: "A termination",
  expiry: "An expiry",
  other: "An act",
};

type InForce = NonNullable<NormShown["inForce"]>;
/** Why a norm was in force on the day of the act, or why that can't be told. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export function inForceBecause({ reason }: InForce): string {
  if ("covered" in reason) return "the period stated for it covers the day of the act";
  if ("knownThrough" in reason) return "it is recorded as known in force through a day no earlier than the act";
  if ("boundNotStated" in reason)
    return reason.boundNotStated === "start"
      ? "the record doesn't state when it came into force"
      : "the record doesn't state whether or when it ceased to be in force";
  if ("eventUndated" in reason) return "an event that this turns on has no known date";
  if ("versionsCover" in reason) return "more than one version of it covers the day of the act";
  if ("noVersionDecides" in reason) return "no version of it in the record settles that";
  if ("textNotHeld" in reason) return "the record doesn't hold its text";
  if ("pastCurrentThrough" in reason) return "the copy in the record was current only to an earlier day";
  return "the record says that something else applied on the day of the act";
}

const UNTOLD: Readonly<Record<BindingUndetermined, string>> = {
  not_recorded: "nothing in the record says whether it does",
  date_undetermined: "a date that would settle it isn't known",
  adoption_undetermined: "whether it was adopted isn't settled",
  in_force_undetermined: "whether it was in force isn't settled",
};
const basisSaid = (one: BindingBasis): string => {
  if ("issued" in one) return "the office issued it";
  if ("adoption" in one) return "the office adopted it";
  if ("incorporatedBy" in one) return "another norm that applies to the office takes it in";
  if ("imposition" in one) return "it was imposed on the office";
  if ("benchmark" in one) return "the team holds the office to it as a benchmark alone";
  return "nothing in the record makes it binding on the office";
};
/** What makes a norm bind the office or not, or why that can't be told; each ground once. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
export function bindsBecause(binds: NonNullable<NormShown["binds"]>): string {
  if (binds.answer === "undetermined") return UNTOLD[binds.why];
  const said = [...new Set(binds.restsOn.map((one) => basisSaid(one as BindingBasis)))];
  return said.length === 0 ? "the record says so" : said.join("; ");
}

/** Says what pieces hold, each once. The words of one are quoted only where the case carries its document: those of any
 *  other would be published by themselves. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:nh6ewp — The published form of an obligation-against-act finding
export function quoted(
  state: State,
  pieces: readonly PieceNamed[],
  carried: readonly boolean[],
  what: { readonly shown: string; readonly notCarried: string },
): readonly string[] {
  const held = contentNamed(state.given.contents, state.given.whole(), pieces);
  return pieces.map((_, n) => {
    if (carried[n] !== true) return what.notCarried;
    const words = held[n]?.text.words ?? null;
    return words === null || words.trim() === "" ? what.shown : `“${words.trim()}”`;
  });
}
export const ASKED = {
  shown: "What it requires stands in the passage shown here.",
  notCarried: "What it requires stands in a passage that this case does not carry.",
} as const;
export const DONE = {
  shown: "What was done stands in the passage shown here.",
  notCarried: "What was done stands in a passage that this case does not carry.",
} as const;
/** What was done, where a calculation says it. Its result is read where the case states the calculation, and nowhere
 *  else, so that the two can't differ. */
export const COMPUTED = {
  shown: "What was done is measured by the calculation shown here.",
  notCarried: "What was done is measured by a calculation that this case does not carry.",
} as const;
export const isPiece = (did: Did): did is Extract<Did, { readonly piece: unknown }> => "piece" in did;
