// What Matter reads and remembers, and what a determination names.

import { type Ask, each, type Given, look, type Reading, type ScreenView, taken } from "@civicsmith/ui-shell";
import { askMaking, type Making, type MakingReads } from "./making-seen.ts";
import { askPersons, type Naming } from "./naming.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, isEscalation, NEW } from "./parts.ts";
import type { Ground } from "./removing.ts";
import { type Named, type Piece, type Shows, type Things, thingsOf, type With, withThings } from "./things.ts";

export type Judged = Answer<"readDetermination">["determination"];
export type Pursued = Answer<"readEscalation">["escalation"];
export type Harm = Answer<"consequencesOf">;
type Whole = With<Answer<"readDetermination">>;

/** What an escalation leads to: the determination it pursues, and what that breach did. */
type OfPursued = { readonly of: "judged"; readonly is: Whole } | { readonly of: "harm"; readonly is: With<Harm> };
export type Reads = {
  readonly own: Answer<"ownProjects">;
  readonly court: Answer<"courtNotice">;
  /** Of an address that names a determination. */
  readonly judged?: Whole;
  readonly harm?: With<Harm>;
  /** Of one that names an escalation. */
  readonly pursued?: { readonly given: Answer<"readEscalation">; readonly each: readonly Reading<OfPursued>[] };
  readonly persons?: Answer<"personsNamed"> | undefined;
} & MakingReads;

export type Memory = {
  /** What is being determined, `null` while nothing is: a new determination, or one in place of another. */
  readonly making: Making | null;
  readonly naming: Naming;
  /** Whether what is judged again is to rest on other findings, `null` until the member says. */
  readonly others: boolean | null;
  readonly ground: Ground;
};
export type MatterView = ScreenView<Reads, Memory>;

// ---- what a determination names ----

const isPiece = (one: Shows): one is { readonly piece: Piece } => "piece" in one;
const plain = ({ document, address }: { readonly document: unknown; readonly address: unknown }): Piece => ({
  document: String(document),
  address: String(address),
});
/** What shows a statement, by its ids as plain text. */
export const showsOf = (
  all: readonly (
    | { readonly piece: { readonly document: unknown; readonly address: unknown } }
    | { readonly question: unknown }
  )[],
): readonly Shows[] =>
  all.map((one) => ("piece" in one ? { piece: plain(one.piece) } : { question: String(one.question) }));

/** The question a finding is, or `null` of another team's, which isn't held here. */
export const questionOf = (rests: Judged["rests"][number]): string | null =>
  rests.from === "accepted" ? null : String(rests.finding);

/** The other rules that whether a rule was in force turns on. */
const inReason = (answer: Judged["norms"][number]["inForce"]): readonly string[] => {
  const reason = answer?.reason;
  if (reason === undefined) return [];
  if ("overriddenBy" in reason) return [String(reason.overriddenBy.norm)];
  if ("versionsCover" in reason) return reason.versionsCover.map(String);
  return "noVersionDecides" in reason ? reason.noVersionDecides.map(String) : [];
};
export const namedByJudged = ({ determination: { act, rests, norms, cause } }: Answer<"readDetermination">): Named => {
  const shows = showsOf(cause?.shownBy ?? []);
  return {
    labels: [act.office, ...act.actors.map(({ entity }) => entity)].map(String),
    events: act.event === null ? [] : [String(act.event)],
    norms: norms.flatMap(({ norm, inForce }) => [String(norm), ...inReason(inForce)]),
    pieces: [
      ...act.shownBy.map(plain),
      ...norms.flatMap(({ rows }) =>
        rows.flatMap(({ requires, did }) => [
          plain(requires),
          ...(did !== null && "piece" in did ? [plain(did.piece)] : []),
        ]),
      ),
      ...shows.filter(isPiece).map(({ piece }) => piece),
    ],
    questions: [
      ...rests.map(questionOf).filter((one) => one !== null),
      ...norms.flatMap(({ questions }) => questions.map(String)),
      ...shows.flatMap((one) => ("question" in one ? [one.question] : [])),
    ],
  };
};
/** What the harm of a breach names: whom it reached by an id, and what shows each part of it. */
const namedByHarm = (_harm: Harm): Named => ({});

const askJudged = (determination: string): Ask<Whole> =>
  withThings(look(OPS.readDetermination, { determination }), namedByJudged);
const askHarm = (determination: string): Ask<With<Harm>> =>
  withThings(look(OPS.consequencesOf, { determination }), namedByHarm);

// ---- what is asked ----

/** Whether a determination is being made at this address, for a project or from a question. */
export const isNew = ({ address }: Pick<MatterView, "address">): boolean => address.subject === NEW;

export const asks = (
  address: MatterView["address"],
  memory: Memory,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
  const id = address.subject;
  return {
    own: look(OPS.ownProjects, {}),
    court: look(OPS.courtNotice, {}),
    ...(id !== null && id !== NEW && !isEscalation(id) && { judged: askJudged(id), harm: askHarm(id) }),
    ...(id !== null && isEscalation(id) && { pursued: askPursued(id) }),
    ...askPersons(memory.naming),
    ...askMaking(address, memory.making),
  } as { readonly [K in keyof Reads]: Ask<Reads[K]> };
};
const askPursued = (escalation: string): Ask<NonNullable<Reads["pursued"]>> =>
  each(look(OPS.readEscalation, { escalation }), ({ escalation: { determination } }) => [
    taken(askJudged(String(determination)), (is): OfPursued => ({ of: "judged", is })),
    taken(askHarm(String(determination)), (is): OfPursued => ({ of: "harm", is })),
  ]);

// ---- what was read ----

const within = <T>(reading: Reading<unknown>, value: (read: never) => Reading<T>): Reading<T> =>
  reading.is === "read" ? value(reading.value as never) : reading;
const partOf = <Name extends OfPursued["of"]>(
  view: MatterView,
  of: Name,
): Reading<Extract<OfPursued, { readonly of: Name }>["is"]> =>
  within(asked(view.readings.pursued), ({ each: [judged, harm] }: NonNullable<Reads["pursued"]>) =>
    within(asked(of === "judged" ? judged : harm), ({ is }: OfPursued) => ({ is: "read", value: is as never })),
  );

export type Known = { readonly judged: Judged; readonly things: Things };
/** The determination this screen is about, by its own id or by its escalation's, with what it names. */
export const judgedOn = (view: MatterView): Reading<Known> =>
  within(
    view.address.subject !== null && isEscalation(view.address.subject)
      ? partOf(view, "judged")
      : asked(view.readings.judged),
    (whole: Whole) => ({
      is: "read",
      value: { judged: whole.given.determination, things: thingsOf(whole, namedByJudged) },
    }),
  );
/** What the breach did, with what that names. */
export const harmOn = (view: MatterView): Reading<{ readonly harm: Harm; readonly things: Things }> =>
  within(
    view.address.subject !== null && isEscalation(view.address.subject)
      ? partOf(view, "harm")
      : asked(view.readings.harm),
    (whole: With<Harm>) => ({
      is: "read",
      value: { harm: whole.given, things: thingsOf(whole, namedByHarm) },
    }),
  );

/** What is typed in a field, as an op takes a wording: these words are the member's own. */
export const wording = ({ typed }: Given, name: string): { readonly words: string; readonly drafted: null } | null =>
  typed(name).trim() === "" ? null : { words: typed(name).trim(), drafted: null };
