// What the package declares: itself, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { FILING_ID } from "./ids.ts";
import { TABLES } from "./tables.ts";
import { type Check, count, either, exactly, flag, must, orNull, type Parser, parserOf, text, word } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "1.0.0" } as const;

export const DOCKET_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([FILING_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-notice",
      "kernel-work",
      "intake-capture",
      "intake-fetch",
      "intake-file-safety",
      "intake-sources",
      "slice-content",
      "slice-publication",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
type Parsing<A, K extends string> = (input: unknown) => Outcome<A, K>;

type Weighed = {
  /** It can never be undone. */
  readonly forGood?: true;
  /** What is public is not unsaid by taking it back. */
  readonly effectOutside?: true;
  /** Stated for every act that can't be undone, `false` too. */
  readonly asksPassword?: boolean;
  readonly classes?: readonly CallerClass[];
};
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  { forGood, effectOutside, asksPassword, classes = ["interface"] }: Weighed = {},
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes,
      nature: "authored",
      weight: { rung, neverUndone: forGood === true, effectOutside: effectOutside === true },
      asksPassword,
      parse: parse as unknown as Parsing<A, K>,
    }),
    `the op ${name}`,
  );
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null = null,
  classes: readonly CallerClass[] = model === null ? ["interface"] : ["interface", "assistant"],
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes,
      nature: "look",
      parse: parse as unknown as Parsing<A, K>,
      model: model ?? undefined,
    }),
    `the op ${name}`,
  );

// ---- what arguments are made of ----

const draftMark: Check = (value) => parseDraftMark(value).ok;
const subject = exactly({ who: word("subject"), name: text });
const holder = exactly({ who: word("holder"), name: text, grant: count });
const other = exactly({ who: word("other"), name: text });
const from = either(subject, holder, other);

const where = either(exactly({ on: word("record_only", "public") }), exactly({ on: word("both"), note: text }));
const homeDetails = word("none", "own_agreed", "own_unasked", "not_to_show");
const printed = orNull(
  either(exactly({ is: word("none", "covered", "to_cover") }), exactly({ is: word("left_visible"), reason: text })),
);
const stated = { case: text, edition: count, reason: text };
const outside = { received: text, origin: orNull(text), contests: flag, namesPrivatePerson: flag, where };
const states = either(
  exactly({ ...stated, ...outside, kind: word("response"), from, inPlaceOf: orNull(text), homeDetails }),
  exactly({ ...stated, ...outside, kind: word("statement"), from: either(subject, holder), homeDetails }),
  exactly({
    ...stated,
    ...outside,
    kind: word("reaction"),
    from: other,
    summary: orNull(exactly({ words: text, drafted: draftMark })),
  }),
  exactly({
    ...stated,
    kind: word("outcome"),
    outcome: word("success", "harm_addressed", "cure"),
    on: text,
    says: text,
    drafted: draftMark,
    origin: orNull(text),
    printed,
  }),
  exactly({
    ...stated,
    kind: word("disclosure"),
    says: text,
    drafted: draftMark,
    origin: orNull(text),
    printed,
  }),
  exactly({ ...stated, kind: word("court_order"), received: text, origin: orNull(text), printed }),
);
/** Whether a package of the meaning scope states a filing in its whole shape. */
export const isStated = (value: unknown): value is C.FilingStated => states(value);

const came = orNull(either(word("not_told"), exactly({ of: text, at: text })));
const heldRests = orNull(exactly({ document: text, came }));
/** Whether it names in its whole shape what of the record a filing rests on. */
export const isRestsHeld = (value: unknown): value is C.RestsHeld => heldRests(value);
const rests = either(
  heldRests,
  exactly({
    item: text,
    stated: exactly({
      evidence: word("recording", "witness_account", "document"),
      letter: word("B", "C"),
      weighing: exactly({
        classification: word("fact", "analysis", "judgment"),
        criticality: word("crucial", "supporting"),
      }),
    }),
  }),
);
const handed = either(
  exactly({ file: (value) => value instanceof Uint8Array, name: orNull(text), mediaType: orNull(text) }),
  exactly({ text }),
);

const args = <O>(fields: Readonly<Record<string, Check>>): Parser<ArgsOf<O>> => parserOf(exactly(fields));

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  docketDoor: args<typeof C.docketDoor>({ case: text }),
  sendToDocket: args<typeof C.sendToDocket>({
    case: text,
    edition: count,
    as: word("subject", "holder", "other"),
    name: text,
    handed,
    contact: orNull(text),
  }),
  setClaimAside: args<typeof C.setClaimAside>({
    item: text,
    because: word("not_from_them", "no_response", "sent_before"),
    reason: text,
  }),
  fileToDocket: args<typeof C.fileToDocket>({ states, rests }),
  arrivalsToName: args<typeof C.arrivalsToName>({ document: text }),
};

// ---- the ops ----

const OUTSIDE: readonly CallerClass[] = ["stranger", "interface"];
export const docketDoor: typeof C.docketDoor = look("docket_door", PARSE.docketDoor, null, OUTSIDE);
export const sendToDocket: typeof C.sendToDocket = act("send_to_docket", PARSE.sendToDocket, "reasoned", {
  classes: OUTSIDE,
});
export const setClaimAside: typeof C.setClaimAside = act("set_claim_aside", PARSE.setClaimAside, "reasoned");

export const fileToDocket: typeof C.fileToDocket = act("file_to_docket", PARSE.fileToDocket, "reasoned");
export const arrivalsToName: typeof C.arrivalsToName = look("arrivals_to_name", PARSE.arrivalsToName);
