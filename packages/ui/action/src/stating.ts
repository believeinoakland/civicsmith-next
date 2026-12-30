// Civicsmith's own statement of what the evidence shows of a rule, wherever an action carries it or may: drawn whole, as it
// was given, and never as a word of its own; and choosing which of them an action carries.

import { codeWord } from "@civicsmith/edge-words";
import type { StatementStands } from "@civicsmith/slice-action";
import type { AcceptedCase } from "@civicsmith/slice-action-keeping";
import {
  type Ask,
  called,
  expunged,
  gap,
  layout,
  loading,
  look,
  paragraph,
  press,
  type Reading,
  type RemovedFrom,
  row,
  said,
  strong,
  tag,
  thing,
  together,
  turnedAway,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { isUnread, joined, note, small, space, valueOf } from "./parts.ts";

type Judged = Answer<"readDetermination">["determination"];
type Rule = Judged["norms"][number];
/** One of Civicsmith's statements, by the determination, the rule and the portion of it that it is of. */
export type Carried = NonNullable<Taken<"createAction">["states"]>[number];
/** What is read of the determinations whose statements are shown, each under its own id. */
export type StatedReads = { readonly [determination: `stated:${string}`]: Answer<"readDetermination"> };
type Read = { readonly [K in keyof StatedReads]?: Reading<StatedReads[K]> };

/** Asks for the determinations whose statements are to be shown. */
export const askStated = (
  determinations: readonly string[],
): { readonly [K in keyof StatedReads]: Ask<StatedReads[K]> } =>
  Object.fromEntries(
    [...new Set(determinations)].map((determination) => [
      `stated:${determination}`,
      look(OPS.readDetermination, { determination }),
    ]),
  );
export const statedIn = (readings: Read, determination: string): Reading<Judged> | undefined => {
  const reading = readings[`stated:${determination}`];
  return reading?.is === "read" ? { is: "read", value: reading.value.determination } : reading;
};

const portionOf = ({ portion }: { readonly portion: unknown }): string => (portion === null ? "" : String(portion));
/** One statement told from every other. */
export const carriedKey = (one: {
  readonly determination: unknown;
  readonly norm: unknown;
  readonly portion: unknown;
}) => `${one.determination} ${one.norm} ${portionOf(one)}`;

/** What Civicsmith states of a rule, whole. Without a statement no outcome is told: it is withheld from the reader, or there
 *  is none. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
function ruleSaid({ says, withheld }: Pick<Rule, "says" | "withheld">): View {
  if (says !== null) return layout("box", strong(said("screen.matter.states")), paragraph(called(says)));
  return withheld ? gap("withheld") : note(said(codeWord("action", "not_stated")));
}
const notRead = (reading: Reading<unknown> | undefined): View =>
  isUnread(reading) ? turnedAway(said("screen.matter.says-unread")) : loading;

/** What Civicsmith states now of the one rule that a statement is of. */
export function statementSaid(
  reading: Reading<Judged> | undefined,
  of: { readonly norm: unknown; readonly portion: unknown },
) {
  const judged = valueOf(reading);
  if (judged === null) return notRead(reading);
  const one = judged.norms.find((rule) => String(rule.norm) === String(of.norm) && portionOf(rule) === portionOf(of));
  return one === undefined ? note(said(codeWord("action", "not_stated"))) : ruleSaid(one);
}

const STANDING = { live: null, undetermined: "attention", superseded: "plain" } as const;
/** How a determination stands, where that is otherwise than live. */
export const standingSaid = ({ standing: { is } }: Pick<Judged, "standing">): View | null =>
  STANDING[is] === null ? null : tag(codeWord("determinations", is), { as: STANDING[is] });
/** What went of when the act was and who took part, of whether its rules applied, and of what was done. */
export const goneFrom = ({ act, norms }: Judged): readonly RemovedFrom[] => [
  ...act.removed,
  ...norms.flatMap((one) => [
    ...(one.inForce?.removed ?? []),
    ...(one.binds?.removed ?? []),
    ...one.rows.flatMap(({ removed }) => removed),
  ]),
];

const STANDS = { stands: "good", moved: "attention", gone: "attention" } as const satisfies Record<
  StatementStands,
  string
>;
/** The statements that an action carries, each as Civicsmith states it now, and whether that is still what it gave as it was
 *  put on the action. */
export function carriedSaid(
  states: Answer<"readAction">["action"]["states"],
  read: (determination: string) => Reading<Judged> | undefined,
): View {
  return layout(
    "stack",
    ...states.map((one) =>
      row({
        key: carriedKey(one),
        words: one.stands === null ? gap("withheld") : statementSaid(read(String(one.determination)), one),
        beneath:
          one.stands === null
            ? null
            : together(
                tag(codeWord("action", one.stands), { as: STANDS[one.stands] }),
                one.stands === "moved" ? small(said("screen.action.states-moved")) : null,
              ),
      }),
    ),
  );
}

type Placed = Answer<"readOutgoing">["text"]["statements"][number];
/** Another team's case by whose it is, which it is and its edition, with what that team says it has at stake. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export const caseOfTeam = ({ team, case: id, edition, stake }: AcceptedCase): View =>
  together(
    called(`${team}, `),
    said({ key: "screen.action.case-edition", values: { case: String(id), edition } }),
    called(". "),
    typeof stake === "object"
      ? together(said("screen.letter.their-stake"), space, written(stake.says))
      : said(stake === "none_declared" ? "screen.letter.their-no-stake" : "screen.letter.no-stake-read"),
  );

/** One of Civicsmith's statements as a letter has it, how it stands, and what it was worked out from; beside it, where that is otherwise, what Civicsmith
 *  states now, of a letter that was sent too; and the case that states it. */
// canon:eaw7h9 — Where Civicsmith's statement in a letter already sent has changed since, the letter's page shows both, and nobody has to write again
export function placedSaid(one: Placed, documents: (id: string) => View): View {
  const { determination, says, stands, now, statedBy, from, withheld } = one;
  const name = said("screen.start-action.a-determination");
  return layout(
    "stack",
    layout("box", strong(said("screen.matter.states")), says === null ? expunged : paragraph(called(says))),
    stands === null ? null : small(said(codeWord("filings.statement-placed.stands", stands))),
    now === null || now === says ? null : layout("box", strong(said("screen.send.states-now")), paragraph(called(now))),
    statedBy === null
      ? null
      : small(
          "accepted" in statedBy
            ? together(said("screen.send.stated-by-team"), called(" "), caseOfTeam(statedBy.accepted))
            : said("screen.send.stated-by-own"),
        ),
    withheld
      ? gap("withheld")
      : small(
          joined([
            thing({ kind: "determination", id: String(determination), name, card: [name] }),
            ...from.map((id) => documents(String(id))),
          ]),
        ),
  );
}

/** Choosing which statements an action carries, of the determinations it rests on: each stands whole beside its own press.
 *  None is chosen beforehand, and nothing here words or gives an outcome. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
export function statesToCarry({
  of,
  carried,
  keep,
  read,
}: {
  /** The determinations it rests on. */
  readonly of: readonly string[];
  readonly carried: readonly Carried[];
  readonly keep: (states: readonly Carried[]) => void;
  readonly read: (determination: string) => Reading<Judged> | undefined;
}): View {
  if (of.length === 0) return note(said("screen.start-action.states-none"));
  const isOn = (key: string): boolean => carried.some((one) => carriedKey(one) === key);
  const rows = (determination: string): View => {
    const judged = valueOf(read(determination));
    if (judged === null) return notRead(read(determination));
    return together(
      standingSaid(judged),
      ...judged.norms.map((rule) => {
        const one: Carried = {
          determination,
          norm: String(rule.norm),
          portion: rule.portion === null ? null : String(rule.portion),
        };
        const key = carriedKey(one);
        return row({
          key,
          words: ruleSaid(rule),
          // Beneath it and not beside, where a narrow screen would leave the statement half its width.
          says: isOn(key)
            ? layout(
                "acts",
                press({
                  key: `state-off-${key}`,
                  label: "screen.start-action.state-off",
                  means: "screen.start-action.state-off-means",
                  tone: "quiet",
                  does: () => keep(carried.filter((other) => carriedKey(other) !== key)),
                }),
              )
            : rule.says === null || judged.standing.is !== "live"
              ? null
              : layout(
                  "acts",
                  press({
                    key: `state-on-${key}`,
                    label: "screen.start-action.state-on",
                    means: "screen.start-action.state-on-means",
                    does: () => keep([...carried, one]),
                  }),
                ),
        });
      }),
    );
  };
  return layout("stack", note(said("screen.start-action.states-says")), ...of.map(rows));
}
