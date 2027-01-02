// What the package declares: itself, its id kind and its bundle's type, and its ops with the parsers their arguments
// enter by.
import {
  declareIdKind,
  type IdKind,
  type JsonValue,
  type Outcome,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import {
  type ArgumentShape,
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  freeWordsOf,
  openProposalsShape,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  accept,
  either,
  ground,
  listOf,
  must,
  number,
  orNull,
  parser,
  reasonGiven,
  record,
  refuse,
  text,
  word,
  wording,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-counsel-packets");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const PACKET_ID: IdKind<"BRIEF"> = must(
  declareIdKind("BRIEF", "opaque", null, false),
  "the id kind of a packet",
);

/** The one state a packet's bundle is ever in: nothing ends a packet. */
export const PACKET_STATE = "prepared";
export const PACKET_TYPE = must(parseObjectTypeName("counsel_packet"), "the type of a packet");
export const COUNSEL_PACKETS_TYPES: readonly BundleType[] = Object.freeze([
  must(
    declareBundleType(
      PACKET_TYPE,
      PACKET_ID,
      [
        {
          version: 1,
          headings: [],
          machine: {
            states: [PACKET_STATE],
            legacyStates: [],
            transitions: [],
            retired: [],
            lowest: PACKET_STATE,
          },
        },
      ],
      "own_work",
    ),
    "the type of a packet",
  ),
]);

export const COUNSEL_PACKETS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([PACKET_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-work",
      "kernel-notice",
      "slice-question-reading",
      "substrate-time",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. `irreversible` states of one that nothing undoes whether it asks for the
 *  password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  irreversible: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: irreversible !== null, effectOutside: false },
      asksPassword: irreversible?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = model === null ? ["interface"] : ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

// ---- parsers ----

const matters = listOf(either(record({ determination: text }), record({ question: text })));
const finding = either(
  record({ from: word("published"), case: text, edition: number, finding: text }),
  record({ from: word("held"), preparation: text, finding: text }),
  record({ from: word("accepted"), imported: text, edition: number, finding: text }),
);
const asked = parser<C.PacketAsked>(
  record({
    packet: orNull(text),
    seen: orNull(text),
    action: orNull(text),
    project: orNull(text),
    for: word("claim", "defense"),
    about: matters,
    challenged: listOf(record({ statement: wording, findings: listOf(finding) })),
    pressure: listOf(either(record({ entry: text }), record({ filing: text }), record({ pressure: text }))),
    counsel: orNull(record({ name: text, of: text, contact: orNull(text) })),
    theories: listOf(record({ says: wording, remedy: orNull(wording), norms: listOf(text), proposal: orNull(text) })),
    brief: orNull(either(wording, record({ template: text, version: number }))),
    reason: reasonGiven,
  }),
);
const theory = parser<C.TheoryProposal>(
  record({ project: orNull(text), about: matters, says: text, remedy: orNull(text), norms: listOf(text), why: text }),
);

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  // A new packet has no version that the member read.
  assemblePacket: (input: unknown): Outcome<C.PacketAsked, "arguments_malformed"> => {
    const given = asked(input);
    return given.ok && given.value.packet === null && given.value.seen !== null ? refuse("arguments_malformed") : given;
  },
  readPacket: parser<ArgsOf<typeof C.readPacket>>(record({ packet: text, version: orNull(number) })),
  packets: parser<ArgsOf<typeof C.packets>>(
    record({ action: orNull(text), project: orNull(text), after: orNull(text), limit: number }),
  ),
  exportPacket: parser<ArgsOf<typeof C.exportPacket>>(
    record({
      packet: text,
      version: number,
      credit: either(record({ level: word("team", "project") }), record({ level: word("cover", "name"), name: text })),
      told: word("what_leaves_cannot_be_revoked"),
    }),
  ),
  askForTheories: parser<C.TheoriesAsk>(record({ project: orNull(text), about: matters })),
  proposeTheory: (input: unknown): Outcome<ArgsOf<typeof C.proposeTheory>, "arguments_malformed"> => {
    const sent = parseProposed<C.TheoryProposal>(input);
    if (!sent.ok) return sent;
    const proposal = theory(sent.value.proposal);
    return proposal.ok ? accept({ request: sent.value.request, proposal: proposal.value }) : proposal;
  },
  openTheories: parseProposalsAsked,
  setTheoryAside: parseSettingAside,
  expungeFromPackets: parser<ArgsOf<typeof C.expungeFromPackets>>(
    record({ what: listOf(either(record({ act: text }), record({ proposal: text }))), ground, reason: text }),
  ),
};

// ---- the ops ----

const said = shapes.text;
const mattersShape = (description: string): ArgumentShape =>
  shapes.list(
    description,
    shapes.either("One thing it is about.", [
      shapes.record("A determination.", { determination: said("The determination's id.") }),
      shapes.record("A question still open or answered.", { question: said("The question's id.") }),
    ]),
    { least: 1, most: 50 },
  );

export const assemblePacket: typeof C.assemblePacket = act("assemble_packet", PARSE.assemblePacket, "reasoned");
export const readPacket: typeof C.readPacket = look("read_packet", PARSE.readPacket, {
  purpose:
    "Reads one briefing prepared for a lawyer: what it is about, the chronology, exhibits, norms, candidate theories and deadlines. It never says that there is a claim.",
  args: shapes.record("Which packet.", {
    packet: said("The packet's id."),
    version: shapes.orNull(shapes.whole("The version, from 1; null for the latest.", { least: 1 })),
  }),
});
export const packets: typeof C.packets = look("packets", PARSE.packets, {
  purpose: "Lists the briefings prepared for a lawyer, newest first, without what each holds.",
  args: shapes.record("Which packets.", {
    action: shapes.orNull(said("The id of the action they are for, or null for any.")),
    project: shapes.orNull(said("The id of the project they are of, or null for any.")),
    after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
    limit: shapes.whole("How many to answer at most.", { least: 1, most: 200 }),
  }),
});
export const exportPacket: typeof C.exportPacket = look("export_packet", PARSE.exportPacket, null);

export const askForTheories: typeof C.askForTheories = act("ask_for_theories", PARSE.askForTheories, "reversible");
const THEORY_SHAPE = shapes.record("One theory a lawyer might weigh. It is a candidate, and no claim.", {
  project: shapes.orNull(said("The id of the project it is for, or null for none.")),
  about: mattersShape("What it is about."),
  says: said(
    'The theory, in plain words, as something to weigh ("whether ..."), never saying that a rule was broken or followed.',
  ),
  remedy: shapes.orNull(said("The remedy it would seek, or null.")),
  norms: shapes.list("The norms it rests on.", said("A norm's id."), { most: 50 }),
  why: said("Why it might fit what these matters say, without saying that a rule was broken or followed."),
});
export const proposeTheory: typeof C.proposeTheory = must(
  declareOp<ArgsOf<typeof C.proposeTheory>, "one", { readonly proposal: never }, never, ProposeNature>({
    ...base,
    name: "propose_theory",
    classes: ["interface", "assistant"],
    nature: "propose",
    parse: PARSE.proposeTheory as never,
    model: {
      purpose: "Proposes one theory that a lawyer might weigh about some matters. A member decides whether to use it.",
      args: proposedShape(THEORY_SHAPE),
    },
  }),
  "the op propose_theory",
) as never;
export const openTheories: typeof C.openTheories = look("open_theories", PARSE.openTheories, {
  purpose: "Lists the theories proposed for a lawyer's briefing that no member has decided on yet.",
  args: openProposalsShape,
});
export const setTheoryAside: typeof C.setTheoryAside = act("set_theory_aside", PARSE.setTheoryAside, "reversible");
export const expungeFromPackets: typeof C.expungeFromPackets = act(
  "expunge_from_packets",
  PARSE.expungeFromPackets,
  "terminal",
  { asksPassword: true },
);

/** What a theory says, and the remedy it would seek, are the proposal; why is beside it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const THEORY_FREE_WORDS: typeof C.THEORY_FREE_WORDS = freeWordsOf<C.TheoryProposal>({
  says: "whole",
  remedy: "whole",
  why: "beside",
  project: null,
  "about.*.determination": null,
  "about.*.question": null,
  "norms.*": null,
});

/** Accepting a theory makes a member vouch for nothing: it stays a candidate, for a lawyer to weigh. */
export const THEORIES_WORK: typeof C.THEORIES_WORK = must(
  declareWorkKind<C.TheoriesAsk, C.TheoryProposal>("theories_for_counsel", proposeTheory, false),
  "the work of proposing theories",
);
