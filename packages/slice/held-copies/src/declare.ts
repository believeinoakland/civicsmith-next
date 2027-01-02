// What the package declares: itself, and its ops with the parsers their arguments enter by. All are for a member's own
// session: no AI is told that copies are taken out.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Rung } from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { ground, must, parser, text } from "./values.ts";

export const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-held-copies");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** Opaque: an id tells nothing, not even how many there are. */
export const TAKING_ID: IdKind<"LTAKE"> = must(
  declareIdKind("LTAKE", "opaque", null, false),
  "the id kind of a taking of locked copies",
);

export const HELD_COPIES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([TAKING_ID]),
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record", "kernel-notice"]
      .concat("slice-action", "slice-litigation-holds", "slice-project-stances")
      .map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

/** What an op takes. */
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false, classes: ["interface"] } as const;
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  asksPassword?: true,
  neverUndone = false,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      nature: "authored",
      weight: { rung, neverUndone, effectOutside: false },
      asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const look = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

const aPart = (value: unknown): boolean => Number.isSafeInteger(value) && Number(value) >= 1;
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  ask: parser<ArgsOf<typeof C.askForLockedCopies>>({ hold: text, reason: text }),
  agree: parser<ArgsOf<typeof C.agreeToLockedCopies>>({ taking: text, lock: text }),
  stop: parser<ArgsOf<typeof C.stopLockedCopies>>({ taking: text }),
  takings: parser<ArgsOf<typeof C.takingsOf>>({ hold: text }),
  open: parser<ArgsOf<typeof C.openTakings>>({}),
  file: parser<{ readonly taking: string; readonly part: number }>({
    taking: text,
    part: aPart,
  }),
  make: parser<ArgsOf<typeof C.makeMyLawyersFile>>({ file: text, lock: text }),
  stopOwn: parser<ArgsOf<typeof C.stopMyLawyersFile>>({ file: text }),
  stopTold: parser<ArgsOf<typeof C.stopToldFile>>({ file: text }),
  ownPart: parser<{ readonly file: string; readonly part: number }>({ file: text, part: aPart }),
  expunge: parser<ArgsOf<typeof C.expungeFromTaking>>({ taking: text, ground }),
};

export const askForLockedCopies: typeof C.askForLockedCopies = act("ask_for_locked_copies", PARSE.ask, "reasoned");
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const agreeToLockedCopies: typeof C.agreeToLockedCopies = act(
  "agree_to_locked_copies",
  PARSE.agree,
  "terminal",
  true,
);
export const stopLockedCopies: typeof C.stopLockedCopies = act("stop_locked_copies", PARSE.stop, "reversible");
export const takingsOf: typeof C.takingsOf = look("locked_copies_taken", PARSE.takings);
export const openTakings: typeof C.openTakings = look("locked_copies_under_way", PARSE.open);
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const makeMyLawyersFile: typeof C.makeMyLawyersFile = act("make_my_lawyers_file", PARSE.make, "terminal", true);
export const stopMyLawyersFile: typeof C.stopMyLawyersFile = act("stop_my_lawyers_file", PARSE.stopOwn, "reversible");
export const myLawyersFiles: typeof C.myLawyersFiles = look("my_lawyers_files", PARSE.open);
export const toldFiles: typeof C.toldFiles = look("told_lawyers_files", PARSE.open);
export const stopToldFile: typeof C.stopToldFile = act("stop_told_lawyers_file", PARSE.stopTold, "reversible");
export const expungeFromTaking: typeof C.expungeFromTaking = act(
  "expunge_from_taking",
  PARSE.expunge,
  "terminal",
  true,
  true,
);
