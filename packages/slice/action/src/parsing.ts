// The parsers by which each op's arguments enter: at the door for a request, and in the handler for a call by another
// package. Each checks what a thing is; the act judges what it holds.
import { lawLevels } from "@civicsmith/found-jurisdictions";
import type { Op } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type Check, either, flag, listOf, oneOf, orNull, parser, shape, text, wording } from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
const is = (word: string): Check => oneOf(word);

const addressee: Check = either(
  shape({ is: is("office"), office: text }),
  shape({ is: is("press"), role: text, outlet: text, name: orNull(text) }),
  shape({ is: oneOf("organization", "civic_team"), role: text, of: text }),
  shape({ is: is("audience"), described: wording }),
  shape({ is: is("undetermined"), why: wording }),
);
const rests: Check = listOf(
  shape({
    on: either(
      shape({ determination: text }),
      shape({ success: text }),
      shape({ question: text }),
      shape({ document: text }),
    ),
    as: oneOf("rests_on", "advances"),
  }),
);
const ground: Check = either(
  shape({ ground: is("legal_deadline"), cites: wording, day: text }),
  shape({ ground: is("irreversible_act"), what: wording, when: wording }),
);
/** A ground is given for a claim alone: of an action that claims nothing it would be kept nowhere. */
const claiming =
  (claims: string, by: string): Check =>
  (value) => {
    const given = value as Readonly<Record<string, unknown>>;
    return given[claims] === true || given[by] === null;
  };
const both =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.every((check) => check(value));
const states: Check = both(
  shape({
    project: orNull(text),
    kind: text,
    name: wording,
    asks: orNull(wording),
    to: addressee,
    rests,
    claimsBreach: flag,
    override: orNull(shape({ ground, reason: wording })),
    replyOwed: orNull(flag),
    follows: orNull(shape({ action: text, entry: orNull(text) })),
    forStep: orNull(text),
  }),
  claiming("claimsBreach", "override"),
);

const change: Check = either(
  shape({ set: is("name"), name: wording }),
  shape({ set: is("asks"), asks: orNull(wording) }),
  shape({ set: is("to"), to: addressee }),
  shape({ set: is("copied"), copied: listOf(text) }),
  shape({ set: is("partners"), partners: listOf(shape({ role: text, of: text })) }),
  shape({ set: is("contact"), contact: orNull(text) }),
  shape({
    set: is("press"),
    terms: orNull(
      shape({
        record: oneOf("on_record", "background", "off_record"),
        embargoUntil: orNull(text),
        releaseAt: orNull(text),
      }),
    ),
  }),
  shape({ set: is("seeks"), seeks: listOf(shape({ progression: text, of: text, stage: text })) }),
  shape({ set: is("stake"), stake: orNull(wording) }),
  shape({ set: is("rests"), rests }),
);
/** A level is judged by the act, which has a code of its own for one that is none. */
const reasoned: Check = either(
  shape({ set: is("tier"), tier: oneOf("file_freely", "file_with_caution", "not_without_counsel", "undetermined") }),
  shape({ set: is("laws"), laws: listOf(shape({ level: text, citation: wording, norm: orNull(text) })) }),
  both(shape({ set: is("claims_breach"), claims: flag, ground: orNull(ground) }), claiming("claims", "ground")),
  shape({ set: is("confidential"), confidential: flag }),
  shape({ set: is("reply_owed"), owed: flag }),
);
const move: Check = either(
  shape({
    to: is("resolved"),
    as: oneOf("complied", "denied", "escalated", "withdrawn", "completed"),
    outcome: orNull(wording),
  }),
  shape({ to: oneOf("active", "awaiting", "abandoned") }),
);

export const ACTION_PARSE = {
  suggestOffices: parser<ArgsOf<typeof C.suggestOffices>>(shape({ about: text })),
  actionKinds: parser<ArgsOf<typeof C.actionKinds>>(shape({ office: orNull(text) })),
  createAction: parser<C.ActionAsked>(states),
  changeAction: parser<ArgsOf<typeof C.changeAction>>(shape({ action: text, seen: text, change })),
  changeWithReason: parser<ArgsOf<typeof C.changeWithReason>>(
    shape({ action: text, seen: text, change: reasoned, reason: wording }),
  ),
  moveAction: parser<ArgsOf<typeof C.moveAction>>(shape({ action: text, seen: text, move, reason: wording })),
};
/** What a change within another package's transaction may be, by the same shapes (`changeIn`). */
export const CHANGE_CHECKS = { change, reasoned } as const;
export const isLevel = (level: string): level is C.LawAsked["level"] =>
  (lawLevels as readonly string[]).includes(level);
