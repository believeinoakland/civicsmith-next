// Where else to go: the places a person can turn to with a matter that is their own, as the places the team chose list
// them.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  heading,
  layout,
  link,
  look,
  type Phrase,
  quiet,
  row,
  type Screen,
  said,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { howCurrent, nothingFrom } from "./from-places.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, joined, line } from "./parts.ts";

type Listed = Answer<"placesToTurnTo">;
type TurnTo = Listed["turnTo"][number];
type Reads = { readonly listed: Listed };

/** What each kind is for, in the order the kinds stand. */
const KINDS = {
  legalaid: "screen.elsewhere.legalaid-means",
  selfhelp: "screen.elsewhere.selfhelp-means",
  service: "screen.elsewhere.service-means",
  agency: "screen.elsewhere.agency-means",
  representative: "screen.elsewhere.representative-means",
  tipline: "screen.elsewhere.tipline-means",
} as const satisfies Record<TurnTo["kind"], Phrase>;

const CONTACTS = {
  web: "screen.places.contact-web",
  email: "screen.places.contact-email",
  phone: "screen.places.contact-phone",
  mail: "screen.places.contact-mail",
  address: "screen.places.contact-address",
} as const satisfies Record<TurnTo["contacts"][number]["how"], Phrase>;

const isPage = (value: string): boolean => /^https?:\/\//i.test(value);
/** The site of an address, as people say it. */
const siteOf = (value: string): string => (isPage(value) ? new URL(value).host.replace(/^www\./, "") : value);

type Hours = NonNullable<TurnTo["hours"]>;
/** When a place is open, in its own time: the days that have the same hours together. */
function open({ weekly, bases }: Hours, language: string): View | null {
  const time = (at: string): string =>
    new Intl.DateTimeFormat(language, { timeStyle: "short", timeZone: "UTC" }).format(Date.parse(`2024-01-01T${at}Z`));
  const spans = [...new Set(weekly.map((one) => `${time(one.open)}–${time(one.close)}`))];
  return joined(
    [
      ...spans.map((span) => [
        joined(
          weekly
            .filter((one) => `${time(one.open)}–${time(one.close)}` === span)
            .map(({ day }) => said(codeWord("instance", day))),
        ),
        called(` ${span}`),
      ]),
      howCurrent(bases, language),
    ],
    "; ",
  );
}

const languageNamed = (tag: string, language: string): string =>
  new Intl.DisplayNames([language], { type: "language", fallback: "code" }).of(tag) ?? tag;

/** How to reach one, when it is open, and the languages it works in, as far as its place says. */
const reaching = ({ contacts, hours, languages }: TurnTo, language: string): View | null =>
  line(
    ...contacts.map(({ how, value }) => [
      quiet(said(CONTACTS[how]), called(": ")),
      isPage(value) ? link(value, called(siteOf(value))) : called(value),
    ]),
    hours === null ? null : [quiet(said("screen.places.hours"), called(": ")), open(hours, language)],
    languages.length === 0
      ? null
      : [
          quiet(said("screen.places.languages"), called(": ")),
          called(languages.map((tag) => languageNamed(tag, language)).join(", ")),
        ],
  );

const listed = ({ places, turnTo }: Listed, language: string): View =>
  turnTo.length === 0
    ? section(
        "screen.elsewhere.nothing",
        together(
          nothingFrom(places, "screen.elsewhere.no-place", "screen.places.elsewhere-none"),
          layout("note", said("screen.elsewhere.danger")),
        ),
      )
    : together(
        layout("note", said("screen.elsewhere.listed")),
        ...(Object.keys(KINDS) as (keyof typeof KINDS)[]).map((kind) => {
          const those = turnTo.filter((one) => one.kind === kind);
          return those.length === 0
            ? null
            : section(
                codeWord("instance", kind),
                layout(
                  "sheet",
                  ...those.map((one) =>
                    row({
                      key: one.name,
                      mark: withIcon("group"),
                      words: strong(called(one.name)),
                      beneath: called(one.does),
                      says: reaching(one, language),
                      end: joined(
                        [
                          isPage(one.source)
                            ? link(
                                one.source,
                                said({ key: "screen.elsewhere.from", values: { site: siteOf(one.source) } }),
                              )
                            : said({ key: "screen.elsewhere.from", values: { site: one.source } }),
                          howCurrent(one.bases, language),
                        ],
                        " ",
                      ),
                    }),
                  ),
                ),
                { means: KINDS[kind] },
              );
        }),
      );

// canon:6efjwz — Where else to go
// canon:p7434p — One door, "What happened?", leads a first message to one of six places, and the member decides
export const elsewhere: Screen<Reads, Record<never, never>> = {
  id: "elsewhere",
  at: AT.elsewhere,
  frame: "working",
  title: "screen.places.elsewhere",
  place: "home",
  memory: {},
  asks: () => ({ listed: look(OPS.placesToTurnTo, {}) }),
  draw: ({ readings, liking }) =>
    together(
      heading("screen.elsewhere.purpose", "screen.places.elsewhere", said("screen.elsewhere.says")),
      layout("note", said("screen.elsewhere.keeps-nothing")),
      state(readings.listed, (answer) => listed(answer, liking.language)),
      layout("links", link(`/${AT.home.join("/")}`, said("screen.elsewhere.back"))),
    ),
};
