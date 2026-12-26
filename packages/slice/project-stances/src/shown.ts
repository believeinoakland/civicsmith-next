// A stance and its record as a reader is given them.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Question } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type ActKept, thingsRested } from "./documents.ts";
import type { Eyes } from "./gate.ts";
import { lookAgainAt, lookAgainSaid } from "./look-again.ts";
import type { Reader } from "./reader.ts";
import { type Stance, versionTold } from "./stance-table.ts";
import { standingOf } from "./versions.ts";
import { officeWith, written } from "./words.ts";

type Concluded = Extract<ActKept, { readonly did: "concluded" }>;

// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function falsifierShown(eyes: Eyes, { act, falsifier }: Concluded): C.FalsifierKept {
  if (!("stated" in falsifier)) return falsifier;
  const { words, gone } = written(eyes, act, falsifier.stated);
  return gone === null ? { stated: words } : { stated: null, gone };
}
/** What was answered of an office, kept whole from whoever is kept from anything that a leg it names rests on. One older
 *  than the asking was made with nobody asked. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
function officeShown(reader: Reader, act: Concluded): NonNullable<C.StanceListed["conclusion"]>["againstOffice"] {
  const { againstOffice } = act;
  if (againstOffice === undefined) return "not_asked";
  if (againstOffice === null) return null;
  return reader.keepsNames(thingsRested(act)) === null
    ? officeWith(againstOffice, (says) => written(reader.eyes, act.act, says))
    : "withheld";
}
/** A conclusion, its claim read where it is held, so that none is kept here to outlive an expunging there. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
function conclusionShown(reader: Reader, stance: Stance, act: Concluded): NonNullable<C.StanceListed["conclusion"]> {
  const { state, eyes } = reader;
  const { falsifier, comment, lens } = act;
  return {
    act: act.act,
    by: act.by,
    at: act.at,
    did: "concluded",
    ...versionTold(act.version),
    claim: standingOf(state, eyes.ctx, stance.question, act.version)?.claim ?? null,
    falsifier: falsifierShown(eyes, act),
    falsifierDrafted: "stated" in falsifier ? falsifier.stated.drafted : null,
    againstOffice: officeShown(reader, act),
    comment: comment === null ? null : written(eyes, act.act, comment),
    lens,
  };
}

/** The version a project stands on, and whether it is still accepted and the same. */
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
function standsShown({ state, eyes }: Reader, { stands, stoodBy, question }: Stance): C.StandsOn | null {
  if (stands === null || stoodBy === null) return null;
  return {
    ...versionTold(stands),
    by: stoodBy.by,
    at: stoodBy.at,
    why: stoodBy.did === "stood_on" ? written(eyes, stoodBy.act, stoodBy.why) : null,
    holds: standingOf(state, eyes.ctx, question, stands)?.state === "accepted",
  };
}

/** A stance as it is listed, over what of it is to be looked at again. */
export function listedWith(reader: Reader, stance: Stance, question: Question, look: C.LookAgain): C.StanceListed {
  const { aside, concluded, drawn } = stance;
  return {
    stance: stance.bundle,
    act: stance.last.act,
    question: stance.question,
    words: question.words,
    questionState: question.state,
    state: stance.state,
    stands: standsShown(reader, stance),
    conclusion: concluded === null ? null : conclusionShown(reader, stance, concluded),
    aside: aside === null ? null : { by: aside.by, at: aside.at, why: written(reader.eyes, aside.act, aside.why) },
    lookAgain: lookAgainSaid(look),
    by: drawn.by,
    at: drawn.at,
  };
}
export const listed = async (reader: Reader, stance: Stance, question: Question): Promise<C.StanceListed> =>
  listedWith(reader, stance, question, await lookAgainAt(reader, stance, question));

/** One act on a stance as its record tells it. An expunging and a look at a flag are none of its entries: the first is
 *  told by the words that are gone, and the second is the flag's. */
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export function entryShown(reader: Reader, stance: Stance, act: ActKept): C.StanceEntry | null {
  const { eyes } = reader;
  const whose: { readonly act: C.ActId; readonly by: ActKept["by"]; readonly at: Instant } = {
    act: act.act,
    by: act.by,
    at: act.at,
  };
  switch (act.did) {
    case "concluded":
      return conclusionShown(reader, stance, act);
    case "looked_again":
      return { ...whose, did: act.did, note: written(eyes, act.act, act.note), lens: act.lens };
    case "withdrawn":
      return { ...whose, did: act.did, why: written(eyes, act.act, act.why) };
    case "drawn_on":
      return { ...whose, did: act.did };
    case "set":
      return { ...whose, did: act.did, to: act.to, why: written(eyes, act.act, act.why) };
    case "stood_on":
      return {
        ...whose,
        did: act.did,
        version: act.version === null ? null : versionTold(act.version).version,
        why: written(eyes, act.act, act.why),
      };
    case "applied":
      return { ...whose, did: act.did, statement: act.statement, leg: act.leg, effect: act.effect };
    default:
      return null;
  }
}
