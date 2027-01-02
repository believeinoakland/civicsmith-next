// The page of a table of the acts that one duty covers: what it is of and the minute it was worked out by, what was left out
// of it, and each act beside how the duty stood to it. That is told as the table's maker could see it, and nowhere as a word
// on whether the duty was followed; nothing is counted by it, and nobody is ranked.

import { codeWord } from "@civicsmith/edge-words";
import type { Table } from "@civicsmith/substrate-datasets";
import type { Obligation } from "@civicsmith/substrate-obligations";
import {
  act,
  called,
  facts,
  itemClass,
  layout,
  link,
  look,
  moment,
  type Reading,
  said,
  section,
  state,
  table as tableShown,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { cellNamed, columnNamed, type WithCells } from "./acts-cells.ts";
import {
  type ActRow,
  type ActsMore,
  actSaid,
  askPage,
  askStands,
  cellIn,
  emptyWhy,
  lacksSaid,
  type OfDuty,
  type RowsAnswer,
  toAct,
} from "./acts-table.ts";
import type { CalculationView } from "./calculation-page.ts";
import { daysSaid } from "./calculation-tables.ts";
import { focusSent, isOut } from "./joined.ts";
import { OPS } from "./ops.ts";
import { dueDateOf, entityNamed, gapless, named, note, pager, type Turned, tableAt, thisMinute } from "./parts.ts";

/** The columns that are shown of an act, beside the act itself. Who decided isn't among them, since where nobody is named
 *  the table has the office there; nor is the rule, which is the same on every row and stands on the duty's own page. */
const SHOWN: readonly string[] = ["subject", "covered", "state", "relationship", "reason_said", "reason"];

/** What a duty said at the version that the table goes by. It may have been changed since, who owes it too, and how another
 *  office's duty stood is never told of the one that it names now. */
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
const saidThen = ({ versions }: Obligation, { version }: OfDuty): Obligation["fields"] | null =>
  versions.find((one) => one.version === version)?.fields ?? null;

/** What is asked of one: its acts, its duty and who owed it then, and whether it would read the same now. */
export const askDutyActs = ({ key }: Table, frozen: OfDuty, turned: Turned) => ({
  rows: askPage(key, turned, SHOWN),
  duty: named(look(OPS.readObligation, { obligation: frozen.obligation, at: frozen.asOf.slice(0, 10) }), (duty) => {
    const then = saidThen(duty, frozen);
    return then === null ? {} : { entities: [then.obligor] };
  }),
  stands: askStands(key),
});

/** Whether it would read the same for its own minute, and making it again as of now, which is offered either way: a duty that
 *  was not due yet may be by now, and that alone makes no difference for that minute. Of a duty that no event sets off any
 *  more none can be made, and the act would be refused. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
function againSaid(
  view: CalculationView,
  { focus }: Table,
  { obligation, from, to, classBy }: OfDuty,
  stands: Reading<ActsMore["stands"]> | undefined,
  { trigger }: Obligation["fields"],
): View {
  const now =
    stands === undefined || stands.is === "waiting" ? null : stands.is === "read" ? stands.value.now : "untold";
  return together(
    now === "differ" ? note("screen.calculation.acts-duty-differ") : null,
    now === "untold" ? note("screen.calculation.acts-untold") : null,
    ...(trigger.kind !== "event"
      ? []
      : [
          isOut(view.readings.projects, focus) ? note("screen.calculation.acts-again-not-joined") : null,
          layout(
            "acts",
            act(OPS.freezeOccurrences, {
              key: "again",
              label: "screen.calculation.acts-duty-again",
              args: () => ({
                ...{ obligation, asOf: thisMinute(view.now), from, to, classBy },
                focus: focusSent(view.readings.projects, focus),
              }),
              then: ({ written: { table } }) => view.go(tableAt(table.key)),
            }),
          ),
        ]),
  );
}

/** How the duty stood to an act, in its state's own word, with what the duty rests on where that wasn't in force
 *  throughout, or can't be told. */
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
// canon:xpbt1b — What would fall due after its source ended is no longer owed
function stoodSaid(read: WithCells<RowsAnswer>, table: Table, row: ActRow): View {
  const [covered, is] = [cellIn(table, row, "covered"), cellIn(table, row, "state")];
  if (covered === "no") return said("screen.calculation.acts-duty-not-in-force");
  return together(
    is === null ? emptyWhy(table, row, "state") : cellNamed(read, "state", is),
    covered === "ended" ? layout("small", said("screen.calculation.acts-duty-ended")) : null,
    covered === "not_told" ? layout("small", said("screen.calculation.acts-duty-not-told")) : null,
  );
}

function rowsOn(table: Table, read: WithCells<RowsAnswer>): View {
  const cell = (row: ActRow, column: string): View => {
    const value = cellIn(table, row, column);
    return value === null ? emptyWhy(table, row, column) : cellNamed(read, column, value);
  };
  const beneath = (row: ActRow, heading: View, column: string): View =>
    layout("small", heading, called(": "), cell(row, column));
  return tableShown<ActRow>({
    name: "acts",
    rows: read.given.rows.items,
    key: (row) => String(row.row),
    columns: [
      { heading: codeWord("acts-table", "event"), cell: (row) => actSaid(read, table, row) },
      { heading: codeWord("acts-table", "subject"), cell: (row) => cell(row, "subject") },
      { heading: codeWord("acts-table", "state"), cell: (row) => stoodSaid(read, table, row) },
    ],
    panel: (row) =>
      together(
        toAct(table, row),
        beneath(row, said("screen.calculation.acts-duty-ties"), "relationship"),
        // A reason is held of a time the duty asked something, and there was none.
        cellIn(table, row, "covered") === "no" ? null : beneath(row, columnNamed("reason_said", null), "reason_said"),
        cellIn(table, row, "reason") === null ? null : beneath(row, columnNamed("reason", null), "reason"),
      ),
    empty: note("screen.calculation.acts-rows-none"),
  });
}

/** What a table of a duty's acts says: what it is of, and what it lacks, and then its acts. Of what is no duty, as a
 *  prohibition, or what was one and was made that since, nothing is said, since nothing was owed that could have stood. Of
 *  one withdrawn the table stays as it was made: what came after is in no number, so none says that nothing was left out. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
export const dutyActsOn = (
  view: CalculationView,
  table: Table,
  frozen: OfDuty,
  { rows, duty, stands }: Partial<{ readonly [K in keyof ActsMore]: Reading<ActsMore[K]> }>,
): View => {
  if (duty?.is === "refused" && duty.refusal.code === "obligation_unknown")
    return note("screen.calculation.acts-duty-unseen");
  return state(duty ?? { is: "waiting" }, ({ given, names }): ViewPart => {
    const then = saidThen(given, frozen);
    if (then === null) return note("screen.calculation.acts-duty-unseen");
    if (then.modality !== "duty" || given.fields.modality !== "duty") return null;
    const isWithdrawn = given.withdrawn !== null;
    const { outside, undated, canceled } = frozen;
    const lacks = [
      ...(outside === 0 ? [] : [note({ key: "screen.calculation.acts-duty-outside", values: { count: outside } })]),
      ...lacksSaid({ undated, canceled, unlinked: null }),
    ];
    return together(
      section(
        "screen.calculation.acts-of",
        together(
          facts([
            ["screen.calculation.acts-duty", link(dueDateOf(frozen.obligation, null), called(then.performance.act))],
            ["screen.calculation.acts-office", entityNamed(names, then.obligor)],
            ["screen.calculation.acts-days", daysSaid(frozen)],
            ["screen.calculation.acts-duty-as-of", moment(frozen.asOf)],
          ]),
          given.version === frozen.version ? null : note("screen.calculation.acts-duty-changed"),
        ),
      ),
      section(
        "screen.calculation.acts-left-out",
        together(
          isWithdrawn ? note("screen.calculation.acts-duty-withdrawn") : null,
          ...lacks,
          lacks.length > 0 || isWithdrawn ? null : note("screen.calculation.acts-duty-none-left-out"),
          note("screen.calculation.acts-duty-held-only"),
          isWithdrawn ? null : againSaid(view, table, frozen, stands, given.fields),
        ),
      ),
      section(
        "screen.calculation.acts-rows",
        state(rows ?? { is: "waiting" }, (read) => [
          // The reader may see what the maker couldn't, so it isn't said that nothing they can see met it.
          !isWithdrawn && read.given.rows.items.some((row) => cellIn(table, row, "state") === "overdue")
            ? layout("note", itemClass("noticed"), gapless, said("screen.calculation.acts-duty-asks"))
            : null,
          rowsOn(table, read),
          pager("acts", view.memory.turnedActs, read.given.rows.next, (turnedActs) => view.remember({ turnedActs })),
          note("screen.calculation.acts-duty-behind"),
        ]),
      ),
    );
  });
};
