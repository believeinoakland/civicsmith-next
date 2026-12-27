// Whoever holds an office in one body today, for People.

import type { Staffing } from "@civicsmith/substrate-organisations";
import {
  type Ask,
  layout,
  look,
  type Reading,
  row,
  said,
  state,
  strong,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  basisOf,
  documentsOf,
  dot,
  endsOf,
  entityNamed,
  gradeOf,
  type Named,
  named,
  note,
  period,
  today,
  wentIn,
} from "./parts.ts";

export type HeldPosts = Named<Staffing>;

/** Asks who holds an office in a body today. */
export const askHolders = (organisation: string, now: () => number): Ask<HeldPosts> =>
  named(look(OPS.staffingAt, { organisation, at: today(now) }), ({ staff, undetermined }) => {
    const lines = [...staff, ...undetermined.map(({ line }) => line)];
    return { entities: lines.flatMap(endsOf), documents: lines.flatMap(documentsOf) };
  });

/** Lists them, each with their office and what says so, and apart those of whom the record can't tell. */
export const holdersIn = (reading: Reading<HeldPosts>, language: string): ViewPart => [
  wentIn(reading, ({ given }) => given.removed, language),
  state(
    reading,
    ({ given: { staff, undetermined, truncated }, names }) => {
      const rowOf = (line: Staffing["staff"][number]): View =>
        row({
          key: line.id,
          mark: withIcon("subject"),
          words: [
            strong("entity" in line.from ? entityNamed(names, line.from.entity) : said("screen.subject.no-name")),
            entityNamed(names, line.to.entity),
          ].flatMap((one, nth) => (nth === 0 ? [one] : [dot, one])),
          end: gradeOf(line.assertion),
          beneath: [period(line.valid), basisOf(names, line.basis)],
        });
      return [
        staff.length === 0 ? null : layout("sheet", ...staff.map(rowOf)),
        undetermined.length === 0 ? null : note("screen.people.holding-undetermined"),
        undetermined.length === 0 ? null : layout("sheet", ...undetermined.map(({ line }) => rowOf(line))),
        truncated
          ? note(
              staff.length + undetermined.length === 0 ? "screen.people.holding-none-cut" : "screen.people.holding-cut",
            )
          : null,
      ];
    },
    {
      none: ({ given: { staff, undetermined, truncated } }) => staff.length + undetermined.length === 0 && !truncated,
      empty: note("screen.people.holding-none"),
    },
  ),
];
