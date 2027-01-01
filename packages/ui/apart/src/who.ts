// Who somebody is today: a person by the posts they hold, an office by who holds it, an organization by what it is part
// of; asked as the reader may see it, and said in words.

import { codeWord } from "@civicsmith/edge-words";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Line } from "@civicsmith/substrate-organisations";
import {
  type Ask,
  called,
  look,
  type RemovedFrom,
  said,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import type { Who, WhoNames, WhoTold } from "../contract.ts";
import { dateOf, dateShown, period } from "./dates.ts";
import { dot, entityNamed, gapless, inLine, named, sortOf, today } from "./names.ts";
import { OPS } from "./ops.ts";

/** The lines that say so. */
const linesIn = (who: Who): readonly Line[] => {
  if (who.of === "person") {
    const { on, posts } = who;
    return on.is === "read" ? posts.items.filter(({ id }) => on.value.lines.some((one) => one.id === id)) : [];
  }
  if (who.of === "organization") return who.at.held.filter((line) => isFrom(line, who.at.entity));
  return who.at.holder === null ? [] : [who.at.line];
};
/** The lines of which it can't be told whether they hold. */
const untoldIn = (who: Who): readonly Line[] => {
  if (who.of === "person") return who.on.is === "waiting" ? [] : unsettledOn(who.day, linesIn(who), who.posts.items);
  if (who.of === "organization")
    return who.at.undetermined.map(({ line }) => line).filter((line) => isFrom(line, who.at.entity));
  return "begun" in who.at ? who.at.begun : [];
};
const isFrom = ({ from }: Line, entity: string): boolean => "entity" in from && from.entity === entity;

export const documentsOf = ({ basis }: Pick<Line, "basis">): readonly string[] =>
  "passage" in basis ? [basis.passage.document] : [];
export const endsOf = ({ from, to }: Pick<Line, "from" | "to">): readonly string[] =>
  "entity" in from ? [from.entity, to.entity] : [to.entity];

/** How many of a person's posts are looked through for those with no stated end. */
const POSTS = 50;
/** The posts of a person that may hold on a day and aren't among those that are told to: begun by then, as far as is
 *  known, and with no end stated. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
const unsettledOn = (day: string, told: readonly Line[], posts: readonly Line[]): readonly Line[] =>
  posts.filter(({ id, valid: { valid } }) => {
    const [from, to] = [dateOf(valid.from), dateOf(valid.to)];
    return to === null && (from === null || from.slice(0, day.length) <= day) && !told.some((one) => one.id === id);
  });

/** Asks who somebody is today, where that can be asked of their kind. */
export function askWho({ id, kind }: Pick<Entity, "id" | "kind">, now: () => number): Ask<WhoTold> | null {
  const at = today(now);
  const lines = (who: Who) => ({
    entities: [...linesIn(who), ...untoldIn(who)].flatMap(endsOf),
    documents: linesIn(who).flatMap(documentsOf),
  });
  switch (sortOf(kind)) {
    case "person":
      return taken(
        named(
          look(OPS.linesOf, {
            entity: id,
            kinds: ["holds"],
            direction: "from",
            withdrawn: false,
            after: null,
            limit: POSTS,
          }),
          ({ items }) => ({ entities: items.flatMap(endsOf), documents: [] }),
          look(OPS.personAt, { person: id, at }),
        ),
        ({ given, beside, names }): WhoTold => ({
          given: { of: "person", posts: given, on: beside, day: at.value },
          names,
        }),
      );
    case "office":
      return named(
        taken(look(OPS.holderAt, { office: id, at }), (it): Who => ({ of: "office", at: it })),
        lines,
      );
    case "organization":
      return named(
        taken(
          look(OPS.structureAt, { entity: id, at, kinds: ["part_of"] }),
          (it): Who => ({
            of: "organization",
            at: it,
          }),
        ),
        lines,
      );
    default:
      return null;
  }
}

/** Since when a line holds, where that is stated. */
function since({ valid }: Line): ViewPart {
  const from = dateOf(valid.valid.from);
  return from === null ? null : together(gapless, said("screen.subject.since"), gapless, dateShown(from));
}
/** Says who somebody is today, what of it can't be told, and nothing where the record has nothing to say of it. `naming`
 *  names whom that is by: in a list to choose from in plain words, where nothing may explain itself. */
// canon:3j471j — People
export function whoSaid(
  { given, names }: WhoTold,
  naming: (names: WhoNames, id: string) => View = entityNamed,
): ViewPart {
  if (given.of === "office" && given.at.holder === null) {
    if (!("begun" in given.at))
      return together(
        said("screen.subject.who-holds"),
        gapless,
        undetermined(said(codeWord("organisations", given.at.undetermined))),
      );
    // canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
    const { begun } = given.at;
    return inLine(
      together(
        said("screen.subject.recorded-holder"),
        gapless,
        ...begun.flatMap((line, nth) => [
          nth === 0 ? null : called(", "),
          "entity" in line.from ? naming(names, line.from.entity) : said("screen.subject.no-name"),
          since(line),
        ]),
      ),
      undetermined(said(begun.length === 1 ? "screen.subject.holder-end-untold" : "screen.subject.holders-end-untold")),
    );
  }
  const cut =
    given.of === "person"
      ? given.posts.next !== null || (given.on.is === "read" && given.on.value.truncated)
      : given.of === "organization" && given.at.truncated;
  const words = linesIn(given).map((line): View => {
    if (given.of === "office")
      return together(
        said("screen.subject.held-by"),
        gapless,
        "entity" in line.from ? naming(names, line.from.entity) : null,
        since(line),
      );
    if (given.of === "organization")
      return together(said(codeWord("organisations", line.kind)), gapless, naming(names, line.to.entity));
    return together(naming(names, line.to.entity), since(line));
  });
  const unsure = untoldIn(given).map((line): View => {
    const other = naming(names, line.to.entity);
    if (given.of === "person") return together(other, dot, period(line.valid));
    return together(
      said(codeWord("organisations", line.kind)),
      gapless,
      other,
      called(", "),
      undetermined(said(codeWord("organisations", "line_undetermined"))),
    );
  });
  const all = [
    ...words,
    ...unsure,
    ...(given.of === "person" && (given.on.is === "refused" || given.on.is === "unreached")
      ? [said("screen.subject.posts-unread")]
      : []),
    ...(cut ? [said("screen.subject.who-cut")] : []),
  ];
  return all.length === 0 ? null : inLine(...all);
}
/** What went with a passage of a letter, of what says who somebody is today. */
export const whoWent = ({ given }: WhoTold): readonly RemovedFrom[] =>
  given.of !== "person"
    ? given.at.removed
    : [...given.posts.removed, ...(given.on.is === "read" ? given.on.value.linesRemoved : [])];
