// The offices in an organization: who holds each today, and which records each keeps, for whoever asks for some.

import { codeWord } from "@civicsmith/edge-words";
import type { Line } from "@civicsmith/substrate-organisations";
import { alikeIn, labelSaid, whoSaid, whoWent } from "@civicsmith/ui-apart";
import {
  act,
  type Choice,
  called,
  identifier,
  layout,
  paragraph,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { originSaid } from "./office-origins.ts";
import { OPS } from "./ops.ts";
import {
  basisOf,
  dot,
  entityNamed,
  gapless,
  gradeOf,
  inLine,
  labelIn,
  type Named,
  type Names,
  note,
  only,
  pager,
  period,
  removedSaid,
} from "./parts.ts";
import { type Part, turning, unasked } from "./person-page.ts";
import { addKeeper } from "./person-stating.ts";

const officeOf = (line: Line): string | null => ("entity" in line.from ? line.from.entity : null);
/** Under which key is asked where all of them came from. */
export const ORIGINS = "origins";
export const whoKey = (office: string): string => `who ${office}`;
export const keepsKey = (office: string): string => `keeps ${office}`;
/** The offices whose post is in the organization, each once, as its lines have them. */
export const officesIn = (lines: readonly Line[]): readonly string[] => [
  ...new Set(lines.flatMap((line) => (line.withdrawn === null ? (officeOf(line) ?? []) : []))),
];

/** One statement that an office keeps the records on something, or answers for it. Where that is the organization itself
 *  it stands among how it stands to others too, so its key here says which row it is. */
const keeperRow = (names: Names, office: string, { names: ends, given }: Named<Line>): View =>
  row({
    key: `keeps ${given.id}`,
    mark: withIcon("group"),
    words: [
      strong(entityNamed(names, office)),
      dot,
      said(codeWord("organisations", given.kind)),
      gapless,
      entityNamed(ends, given.to.entity),
    ],
    end: gradeOf(given.assertion),
    beneath: [
      period(given.valid),
      basisOf(ends, given.basis),
      act(OPS.withdrawLine, {
        key: given.id,
        args: ({ reason }) => ({ line: given.id, reason }),
        label: "screen.person.withdraw-statement",
        tone: "quiet",
      }),
    ],
  });

/** What is said of names while what they come with isn't read. */
function noNames(reading: Reading<unknown> | undefined): Names {
  const none = () => (reading === undefined || reading.is === "waiting" ? "waiting" : "unread");
  return { entity: none, document: none, event: none };
}

// canon:27322k — Person
export function officesOn(part: Part): ViewPart {
  const { more, view } = part;
  if (more.offices === undefined) return null;
  const names = more.officeNames?.is === "read" ? more.officeNames.value.names : noNames(more.officeNames);
  return state(more.offices, ({ given: { items, next, removed }, more: asked }) => {
    const offices = officesIn(items);
    const origins = only(asked[ORIGINS], (one) => ("origins" in one ? one.origins : null));
    const kept = offices.flatMap((office) => {
      const reading = asked[keepsKey(office)];
      if (reading?.is !== "read" || !("keeps" in reading.value)) return [];
      const { given, names: ends } = reading.value.keeps;
      return given.items.map((line) => keeperRow(names, office, { given: line, names: ends }));
    });
    const asks = offices.map((office) => asked[keepsKey(office)] ?? unasked);
    const keepsWent = asks.flatMap((one) =>
      one.is === "read" && "keeps" in one.value ? one.value.keeps.given.removed : [],
    );
    const untold = asks.some(({ is }) => is === "refused" || is === "unreached");
    const waiting = asks.some(({ is }) => is === "waiting");
    const cut = asks.some((one) => one.is === "read" && "keeps" in one.value && one.value.keeps.given.next !== null);
    const unnamed = offices.some((office) => names.entity(office) === "unread");
    const named = offices.flatMap((id) => {
      const label = labelIn(names, id);
      return label === null ? [] : [{ id, label, aliases: [] }];
    });
    // Two vacant ones are told apart by their numbers alone.
    // canon:b2hfhj — There is one entity per person across every role and every source
    const alike = new Set(alikeIn(named).map(({ id }) => id));
    const holds = (office: string): ViewPart => {
      const who = asked[whoKey(office)] ?? unasked;
      if (who.is === "read" && "who" in who.value) return whoSaid(who.value.who, labelSaid);
      return said(who.is === "waiting" ? "screen.subject.who-waiting" : "screen.subject.who-unread");
    };
    const choices = named.map(
      ({ id, label }): Choice => ({
        value: id,
        words: alike.has(id) ? inLine(called(label), holds(id), identifier(id)) : called(label),
      }),
    );
    return together(
      section(
        "screen.person.offices",
        together(
          removedSaid(removed, view.liking.language),
          offices.length === 0
            ? note("screen.person.offices-none")
            : layout(
                "sheet",
                ...offices.map((office) => {
                  const who = asked[whoKey(office)] ?? unasked;
                  return row({
                    key: office,
                    mark: withIcon("group"),
                    words: strong(entityNamed(names, office)),
                    beneath: [
                      who.is === "read" && "who" in who.value
                        ? whoSaid(who.value.who)
                        : who.is === "waiting"
                          ? null
                          : said("screen.subject.who-unread"),
                      alike.has(office) ? identifier(office) : null,
                      originSaid(origins, office, more.places),
                      who.is === "read" && "who" in who.value
                        ? removedSaid(whoWent(who.value.who), view.liking.language)
                        : null,
                    ],
                  });
                }),
              ),
          pager("offices", view.memory.turned.offices, next, turning(view, "offices")),
        ),
      ),
      offices.length === 0
        ? null
        : section(
            "screen.person.keeps",
            together(
              paragraph(said("screen.person.keeps-says")),
              removedSaid(keepsWent, view.liking.language),
              kept.length === 0 ? null : layout("sheet", ...kept),
              waiting ? note("screen.shell.loading") : null,
              untold ? note("screen.person.keeps-unread") : null,
              cut ? note("screen.person.keeps-cut") : null,
              kept.length === 0 && !waiting && !untold ? note("screen.person.keeps-none") : null,
              unnamed ? note("screen.person.keeps-unnamed") : null,
              addKeeper(part, choices),
              note("screen.person.keeps-withdraw"),
            ),
          ),
    );
  });
}
