// The lines the record holds about somebody or something: positions, career, memberships and interests, whoever held an
// office, and what one organization is to another; each dated, cited and graded, and withdrawn where it is.

import { codeWord } from "@civicsmith/edge-words";
import type { Line } from "@civicsmith/substrate-organisations";
import {
  act,
  called,
  fold,
  layout,
  moment,
  origin,
  type Phrase,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { editionSays, statedBy } from "./edition-says.ts";
import { OPS } from "./ops.ts";
import {
  basisOf,
  dot,
  entityNamed,
  gapless,
  gradeOf,
  type IconName,
  inLine,
  latestFirst,
  type Names,
  note,
  pager,
  period,
  sortOf,
  wentIn,
  wordFor,
} from "./parts.ts";
import { type Part, turning } from "./person-page.ts";

const ICONS: Readonly<Partial<Record<Line["kind"], IconName>>> = {
  owns_interest_in: "money",
  funds: "money",
  contracts_with: "money",
  educated_at: "case",
  credentialed_by: "case",
};

/** What a line says, read from the thing the page is about: "Holds Director of Public Works", or, of a line that comes
 *  from something else, "Public Works · Part of this". */
export function lineSaid(names: Names, line: Line, self: string): View {
  const kind = said(codeWord("organisations", line.kind));
  const from = "entity" in line.from ? line.from.entity : null;
  if (from === self) {
    const other = entityNamed(names, line.to.entity);
    // A post is told by its own name, as the source words it, and then by the office.
    if (line.kind === "holds") return line.title === null ? strong(other) : inLine(strong(called(line.title)), other);
    return together(kind, gapless, strong(other), line.title === null ? null : together(dot, called(line.title)));
  }
  const other = from === null ? said("screen.subject.no-name") : entityNamed(names, from);
  if (line.kind === "holds") return inLine(strong(other), line.title === null ? null : called(line.title));
  return together(strong(other), dot, kind, gapless, said("screen.person.this"));
}

/** Who withdrew it, when and why. */
const withdrawnBy = (names: Names, { withdrawn }: Pick<Line, "withdrawn">): ViewPart =>
  withdrawn === null
    ? null
    : together(
        said({ key: "screen.person.withdrawn-by", values: { member: withdrawn.by } }),
        gapless,
        moment(withdrawn.at),
        withdrawn.reason === null
          ? together(dot, said("screen.person.withdrawn-by-source"))
          : together(called(": "), written(withdrawn.reason)),
      );

/** Which party or kind a line that has several is of, such as the supplier of a contract. */
const roleSaid = (role: string): View =>
  said(wordFor("screen.person", `role-${role}`) ?? "screen.person.role-unworded");

/** What a line has as a part of something, by which whoever's part it is comes under the rules of that; `null` of any
 *  other line. */
export const partIn = ({ kind, from, withdrawn }: Line): string | null =>
  kind === "part_of" && withdrawn === null && "entity" in from ? from.entity : null;
/** A line as a row, with what it rests on, how it is graded, and the act that withdraws it, after what `first` has to be
 *  read before. */
// canon:j2dt1n — A line is an evidentiary claim about the world, dated, cited and given a two-part grade
export const lineRow = (names: Names, line: Line, self: string, first: ViewPart = null): View =>
  row({
    key: line.id,
    mark: withIcon(ICONS[line.kind] ?? "group"),
    words: lineSaid(names, line, self),
    end: gradeOf(line.assertion),
    beneath: [
      period(line.valid),
      line.capacity === null ? null : said(codeWord("organisations", line.capacity)),
      line.role === null ? null : roleSaid(line.role),
      basisOf(names, line.basis),
      // How each end was matched is the grade's other part, and is told where a document names the two.
      line.ends === null || "testimony" in line.basis
        ? null
        : together(said("screen.subject.ends-matched"), gapless, gradeOf(line.ends.weaker)),
      line.machineWritten ? origin({ by: "machine" }) : null,
      first,
      line.withdrawn !== null
        ? withdrawnBy(names, line)
        : act(OPS.withdrawLine, {
            key: line.id,
            args: ({ reason }) => ({ line: line.id, reason }),
            label: "screen.person.withdraw-statement",
            tone: "quiet",
          }),
    ],
  });

type Group = { readonly title: Phrase; readonly none: Phrase; readonly has: (line: Line) => boolean };
const fromSelf = (line: Line, self: string): boolean => "entity" in line.from && line.from.entity === self;

/** The sections a page has, by what it is about. */
const groupsFor = ({ id, kind }: Part["entity"]): readonly Group[] => {
  const holds = (line: Line): boolean => line.kind === "holds";
  switch (sortOf(kind)) {
    case "person":
      return [
        { title: "screen.person.positions", none: "screen.person.positions-none", has: holds },
        { title: "screen.person.career", none: "screen.person.career-none", has: (line) => !holds(line) },
      ];
    case "office":
      return [
        { title: "screen.person.holders", none: "screen.person.holders-none", has: holds },
        { title: "screen.person.lines", none: "screen.person.lines-none", has: (line) => !holds(line) },
      ];
    case "organization":
      return [
        {
          title: "screen.person.lines",
          none: "screen.person.lines-none",
          // Its offices have a section of their own.
          has: (line) => line.kind !== "post_in" || fromSelf(line, id),
        },
      ];
    default:
      return [{ title: "screen.person.lines", none: "screen.person.lines-none", has: () => true }];
  }
};

/** Those sections. What stands in the last of them beneath its lines is given, by the section's place among them. */
// canon:27322k — Person
// canon:rtc5ed — The member sees their positions over time, from council seats and appointment records, each dated and cited
export function linesOn({ entity, more, view }: Part, beneath: ViewPart): View {
  const groups = groupsFor(entity);
  return together(
    ...groups.map(({ title, none, has }, nth) =>
      section(
        title,
        together(
          wentIn(more.lines, ({ given }) => given.removed, view.liking.language),
          state(more.lines, ({ given: { items, next }, names }) => {
            const mine = latestFirst(items.filter(has));
            const standing = mine.filter(({ withdrawn }) => withdrawn === null);
            const gone = mine.filter(({ withdrawn }) => withdrawn !== null);
            const whole = next === null && view.memory.turned.lines.length === 0;
            return together(
              standing.length === 0
                ? note(whole ? none : "screen.person.none-on-page")
                : layout(
                    "sheet",
                    ...standing.map((line) => {
                      const part = partIn(line);
                      const first = part === null ? null : editionSays(statedBy(more.stated, part), line.id);
                      return lineRow(names, line, entity.id, first);
                    }),
                  ),
              gone.length === 0
                ? null
                : fold(
                    `withdrawn-${nth}`,
                    { key: "screen.person.withdrawn", values: { count: gone.length } },
                    layout("sheet", ...gone.map((line) => lineRow(names, line, entity.id))),
                  ),
              nth === groups.length - 1 ? pager("lines", view.memory.turned.lines, next, turning(view, "lines")) : null,
            );
          }),
          nth === groups.length - 1 ? beneath : null,
        ),
      ),
    ),
  );
}
