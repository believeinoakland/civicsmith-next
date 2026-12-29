// The parsers by which each op's arguments enter: at the door for a request, and in the handler for a call by another
// package. Each checks what a thing is; the act judges what it holds.
import { lawLevels } from "@civicsmith/found-jurisdictions";
import type { Op } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import {
  type Check,
  either,
  flag,
  listOf,
  oneOf,
  orNull,
  parser,
  reasonGiven,
  shape,
  text,
  wording,
} from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
const is = (word: string): Check => oneOf(word);

const addressee: Check = either(
  shape({ is: is("office"), office: text }),
  shape({ is: is("press"), role: text, outlet: text, name: orNull(text) }),
  shape({ is: oneOf("organization", "civic_team"), role: text, of: text }),
  shape({ is: is("audience"), described: wording }),
  shape({ is: is("undetermined"), why: reasonGiven }),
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
const stated: Check = listOf(shape({ determination: text, norm: text, portion: orNull(text) }));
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
  shape(
    {
      project: orNull(text),
      kind: text,
      name: wording,
      asks: orNull(wording),
      to: addressee,
      rests,
      claimsBreach: flag,
      override: orNull(shape({ ground, reason: reasonGiven })),
      replyOwed: orNull(flag),
      follows: orNull(shape({ action: text, entry: orNull(text) })),
      forStep: orNull(text),
    },
    { states: stated },
  ),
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
  shape({ set: is("states"), states: stated }),
);
/** A level is judged by the act, which has a code of its own for one that is none. */
const reasoned: Check = either(
  shape({ set: is("tier"), tier: oneOf("file_freely", "file_with_caution", "not_without_counsel", "undetermined") }),
  shape({
    set: is("laws"),
    laws: listOf(either(shape({ law: text }), shape({ level: text, citation: wording, norm: orNull(text) }))),
  }),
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

/** A date-time or an instant, by its form. Whether it names a real moment is the act's to judge. */
const when: Check = either(
  text,
  shape({ value: text, precision: oneOf("day", "minute", "second", "edtf"), zone: text }),
);
const held: Check = either(shape({ document: text }), shape({ account: wording }));
const receipt: Check = shape({ at: when, how: oneOf("received", "served"), means: text, on: orNull(text), held });
const pressure: Check = shape({ kind: oneOf("legal", "retaliation", "discrediting", "other"), note: wording });
const claims: Check = listOf(
  shape({
    claim: text,
    bearing: oneOf("new_evidence", "disputed_without_evidence", "not_addressed"),
    note: orNull(wording),
  }),
);
const sent: Check = shape({
  ...{ action: text, at: when, by: text, held },
  ...{ stage: orNull(oneOf("request", "fee_waiver_request", "reconsideration")), spokenBy: orNull(text) },
  ...{ answers: orNull(text), receipt: orNull(receipt) },
});
const received: Check = shape({
  ...{ action: text, at: when, held, answers: orNull(text), pressure: orNull(pressure) },
  saidBy: either(is("addressee"), shape({ other: text }), shape({ undetermined: wording })),
  came: oneOf("to_us", "found_elsewhere"),
  stage: orNull(
    oneOf(
      ...["acknowledgment", "fee_estimate", "fee_waiver_decision", "extension", "production", "denial"],
      "reconsideration_decision",
    ),
  ),
  decided: orNull(
    shape({
      outcome: oneOf("granted", "denied", "partial", "reversed", "affirmed", "none_stated"),
      ...{ officeSays: orNull(text), status: orNull(text), exemptions: orNull(text), noneExists: flag },
    }),
  ),
  fee: orNull(shape({ amount: text, currency: text, basis: orNull(text), revises: orNull(text) })),
});
const layout: Check = shape({ set: is("layout"), entry: text, claims });

export const ACTION_PARSE = {
  suggestOffices: parser<ArgsOf<typeof C.suggestOffices>>(shape({ about: text })),
  actionKinds: parser<ArgsOf<typeof C.actionKinds>>(shape({ office: orNull(text) })),
  createAction: parser<C.ActionAsked>(states),
  changeAction: parser<ArgsOf<typeof C.changeAction>>(shape({ action: text, seen: text, change })),
  changeWithReason: parser<ArgsOf<typeof C.changeWithReason>>(
    shape({ action: text, seen: text, change: reasoned, reason: reasonGiven }),
  ),
  moveAction: parser<ArgsOf<typeof C.moveAction>>(shape({ action: text, seen: text, move, reason: reasonGiven })),
  recordNoResponse: parser<ArgsOf<typeof C.recordNoResponse>>(
    shape({ action: text, on: text, to: text, note: orNull(wording) }),
  ),
  recordReceipt: parser<ArgsOf<typeof C.recordReceipt>>(shape({ entry: text, receipt })),
  takeBackEntry: parser<ArgsOf<typeof C.takeBackEntry>>(shape({ entry: text, reason: reasonGiven })),
  layOutReply: parser<ArgsOf<typeof C.layOutReply>>(shape({ entry: text, seen: text, claims })),
  sayNotQuotable: parser<ArgsOf<typeof C.sayNotQuotable>>(shape({ entry: text, says: orNull(text) })),
  linkArisen: parser<ArgsOf<typeof C.linkArisen>>(
    shape({ entry: text, arisen: either(shape({ project: text }), shape({ question: text })) }),
  ),
  askFromAction: parser<ArgsOf<typeof C.askFromAction>>(
    shape({ from: shape({ action: text, entry: orNull(text) }), asks: wording, acknowledged: listOf(text) }),
  ),
  markReplyPressure: parser<ArgsOf<typeof C.markReplyPressure>>(shape({ entry: text, pressure: orNull(pressure) })),
  recordPromise: parser<ArgsOf<typeof C.recordPromise>>(
    shape({ action: text, kind: oneOf("embargo", "anonymity", "other"), says: wording }),
  ),
  endPromise: parser<ArgsOf<typeof C.endPromise>>(shape({ promise: text, why: reasonGiven })),
};
/** What an item that joins another package's transaction is given, by the same shapes. */
export const JOINING_PARSE = {
  entryIn: parser<C.SentAsked>(sent),
  receivedIn: parser<C.ReceivedAsked>(received),
  changeIn: parser<Parameters<typeof C.changeIn>[3]>(
    shape({ action: text, seen: text, change: either(change, reasoned, layout), reason: orNull(reasonGiven) }),
  ),
};
export const isLevel = (level: string): level is C.LawAsked["level"] =>
  (lawLevels as readonly string[]).includes(level);
