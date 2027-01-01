// What a document is connected to: what the record found through somebody both name, what members and the source say, and
// the themes it was placed in.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  act,
  called,
  empty,
  explained,
  field,
  form,
  grade,
  layout,
  moment,
  origin,
  paragraph,
  type Reading,
  type RowParts,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { quoteOf } from "./citing.ts";
import { isMatch, labelsIn, type Match, notLookedFor, subjectNamed } from "./naming.ts";
import { OPS } from "./ops.ts";
import { documentAmong, line, onceEach, placeOf, space, turning, valueOf, WHOLE_DOCUMENT, wentFrom } from "./parts.ts";
import { asDocuments, chosenFor, finder } from "./picking.ts";
import { type DocumentView, type Reads, turnedIn, turner } from "./seen.ts";

type Connection = Reads["drawn"]["given"]["items"][number];
/** The end of a connection that isn't the document it was asked of. */
export const otherEnd = ({ from, to }: Connection, document: string): string => (from === document ? to : from);
const isDocument = (id: string): boolean => id.startsWith("INFO-");
/** Whether the record drew a connection itself; one somebody asserted, and a theme, are listed apart. */
const ELSEWHERE: ReadonlySet<Connection["kind"]> = new Set([
  "asserted_referential",
  "asserted_temporal",
  "source_link",
  "file_member",
  "theme_member",
  "theme_hunch",
]);
export const drawnHere = (all: readonly Connection[]): readonly Connection[] =>
  all.filter(({ kind }) => !ELSEWHERE.has(kind));
/** The documents at the other ends, whose names are asked for. */
export const documentsAt = (all: readonly Connection[], document: string): readonly string[] =>
  [...new Set(all.map((one) => otherEnd(one, document)).filter(isDocument))].slice(0, 25);

type Named = readonly Reading<HeldDocument>[];
const endShown = (id: string, named: Named, view: DocumentView): View =>
  isDocument(id) ? documentAmong(id, named) : subjectNamed(id, labelsIn(view));

const mentionValue = ({ reference }: Pick<Match, "reference">): string =>
  valueOf(reference.passage.extent, reference.text, reference.key);
/** Choosing which mention of somebody the connection rests on, at this document's end. */
function whichMention(view: DocumentView, { id, through }: Connection, document: string): View | null {
  const { names } = view.readings;
  const mentions = names.is === "read" ? names.value.given.filter(isMatch).filter((one) => one.entity === through) : [];
  if (mentions.length < 2 || !view.offers(OPS.chooseMention)) return null;
  const name = `mention-${id}`;
  return form(
    field({
      name,
      label: "screen.document.which-mention",
      takes: {
        one: onceEach(mentions, mentionValue).map(({ reference }) => ({
          value: mentionValue({ reference }),
          words: line(called(quoteOf(reference.text)), placeOf(reference.passage.extent)),
        })),
      },
      choices: "menu",
    }),
    act(OPS.chooseMention, {
      key: id,
      label: "screen.document.choose-mention",
      args: ({ chosen }) => {
        const one = mentions.find((each) => mentionValue(each) === chosen(name));
        return one === undefined
          ? { missing: "screen.document.which-mention-needed" }
          : { connection: id, end: document, reference: one.reference };
      },
    }),
  );
}

/** One connection: what is at its other end, how it is known and who says so. What the program inferred is marked as its
 *  work, with what a member judged of it and whether the document still gives it. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
function connectionRow(view: DocumentView, one: Connection, named: Named, document: string): RowParts {
  const { id, through, basis, at, assertedBy, inferred, judgment } = one;
  const own = assertedBy.by === "member" && assertedBy.member === view.me?.member;
  return {
    key: `connection-${id}`,
    mark: inferred ? origin({ by: "machine" }) : withIcon("connection"),
    words: endShown(otherEnd(one, document), named, view),
    beneath: [
      one.grade.letter === null ? null : grade({ scale: "connection", letter: one.grade.letter, short: true }),
      connectedHow(one, document),
      through === null ? null : subjectNamed(through, labelsIn(view)),
      assertedBy.by === "member"
        ? said({ key: "screen.document.said-by", values: { member: assertedBy.member } })
        : null,
      one.stale === undefined ? null : tag("screen.document.given-no-longer", { as: "attention" }),
      moment(at),
    ],
    says: together(
      basis === null ? null : written(basis),
      judgment === null
        ? null
        : paragraph(
            said({
              key:
                judgment.verdict === "confirmed"
                  ? "screen.document.member-confirmed"
                  : "screen.document.member-rejected",
              values: { member: judgment.by },
            }),
            space,
            written(judgment.reason),
          ),
      whichMention(view, one, document),
    ),
    ...(own && {
      end: act(OPS.withdrawConnection, {
        key: id,
        tone: "quiet",
        args: ({ reason }) => ({ connection: id, reason }),
      }),
    }),
  };
}

/** How the two are connected. Of one in time, which runs from the earlier, it says which this document is. */
const connectedHow = ({ kind, from }: Connection, document: string): View =>
  said(
    kind !== "asserted_temporal"
      ? codeWord("ties", kind)
      : from === document
        ? "screen.document.connect-before"
        : "screen.document.connect-after",
  );
/** Saying oneself that two documents are connected, with why. */
function assertion(view: DocumentView, document: string): View | null {
  if (!view.offers(OPS.assertConnection)) return null;
  const other = chosenFor(view.memory, "connect");
  return layout(
    "stack",
    layout("note", said("screen.document.assert-says")),
    finder(view, {
      name: "connect",
      label: "screen.document.other-document",
      found: view.readings.found,
      offers: asDocuments,
    }),
    form(
      field({
        name: "connect-nature",
        label: "screen.document.connect-nature",
        takes: {
          one: [
            { value: "referential", words: said("screen.document.connect-about") },
            { value: "before", words: said("screen.document.connect-before") },
            { value: "after", words: said("screen.document.connect-after") },
          ],
        },
        choices: "plain",
      }),
      field({
        name: "connect-basis",
        label: "screen.document.connect-basis",
        help: "screen.document.connect-basis-help",
        takes: "lines",
        ownWords: true,
      }),
      act(OPS.assertConnection, {
        label: "screen.document.assert",
        reason: "own",
        args: ({ chosen, typed }) => {
          const [nature, basis] = [chosen("connect-nature"), typed("connect-basis").trim()];
          if (other === null) return { missing: "screen.document.other-document-needed" };
          if (nature === null) return { missing: "screen.document.connect-nature-needed" };
          if (basis === "") return { missing: "screen.document.connect-basis-needed" };
          // One in time runs from the earlier.
          const [from, to] = nature === "after" ? [other.id, document] : [document, other.id];
          return { from, to, nature: nature === "referential" ? "referential" : "temporal", basis };
        },
      }),
    ),
  );
}

// canon:a91wgz — Document
export function connections(view: DocumentView, document: string): View {
  const { readings, memory } = view;
  return section(
    "screen.document.connections",
    together(
      state(readings.drawn, ({ given: { items, next, truncated, removed }, each }) => {
        const [drawn, turned] = [drawnHere(items), turnedIn(memory, "drawn")];
        // A page may hold only what is listed apart, and others follow it.
        // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
        const none = next === null && turned.length === 0 && !truncated;
        const unlooked = none && drawn.length === 0 ? notLookedFor(view) : null;
        return together(
          wentFrom(view, removed),
          drawn.length === 0
            ? empty(none ? "screen.document.connections-none" : "screen.document.none-on-page")
            : layout("sheet", ...drawn.map((one) => row(connectionRow(view, one, each, document)))),
          unlooked === null ? null : layout("small", said(unlooked)),
          truncated ? layout("small", said("screen.document.connections-cut")) : null,
          turning("drawn", turned, next, turner(view, "drawn")),
        );
      }),
      subsection(
        "screen.document.asserted",
        state(readings.asserted, ({ given: { member, source, containment }, each }) => {
          const rows = (all: readonly Connection[]): View =>
            layout("sheet", ...all.map((one) => row(connectionRow(view, one, each, document))));
          const stated = [...member, ...source];
          return together(
            stated.length === 0 ? empty("screen.document.asserted-none") : rows(stated),
            containment.length === 0
              ? null
              : together(layout("note", said("screen.document.belongs-to")), rows(containment)),
          );
        }),
        assertion(view, document),
      ),
    ),
    { means: "screen.document.connections-means" },
  );
}

// ---- themes ----

type ThemeRead = Extract<Reads["placed"]["each"][number], { is: "read" }>["value"];
type Placement = ThemeRead["members"][number];

/** One place of it in a theme: placed there by a member, or proposed, which is a hunch until somebody decides. */
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
function placementRow(view: DocumentView, { theme }: ThemeRead, placed: Placement, index: number): RowParts {
  const { target, standing, byHandle, note, at } = placed;
  const key = `${theme.id}-${standing}-${index}`;
  const hunch = standing === "hunch";
  const args = { theme: theme.id, target };
  return {
    key: `theme-${key}`,
    mark: withIcon(hunch ? "hunch" : "connection"),
    words: line(
      thing({ kind: "theme", id: theme.id, name: called(theme.name), card: [called(theme.name), written(theme.test)] }),
      hunch ? said("screen.document.a-hunch") : null,
    ),
    beneath: [
      placeOf(target.extent),
      said({
        key: hunch ? "screen.document.theme-proposed-by" : "screen.document.theme-placed-by",
        values: { member: byHandle },
      }),
      moment(at),
    ],
    // A member's own placement may go without one, and says nothing then.
    ...((hunch || note !== null) && { says: explained(note) }),
    end: layout(
      "acts",
      hunch
        ? act(OPS.placeInTheme, {
            key,
            label: "screen.document.theme-belongs",
            reason: "none",
            args: () => ({ ...args, note: null }),
          })
        : null,
      hunch || byHandle === view.me?.member
        ? act(OPS.withdrawFromTheme, {
            key,
            ...(hunch && { label: "screen.document.theme-reject" as const }),
            args: ({ reason }) => ({ ...args, reason }),
          })
        : null,
    ),
  };
}

function placing(view: DocumentView, document: string): View | null {
  const { memory, readings, offers } = view;
  if (!offers(OPS.placeInTheme)) return null;
  const { passage } = memory;
  const theme = chosenFor(memory, "theme");
  return layout(
    "stack",
    finder(view, {
      name: "theme",
      label: "screen.document.which-theme",
      found: readings.themes,
      offers: ({ items }) => items.map(({ id, name, test }) => ({ id, name, says: test })),
    }),
    form(
      passage === null
        ? null
        : field({
            name: "theme-what",
            label: "screen.document.theme-what",
            takes: {
              one: [
                { value: "document", words: said("screen.document.whole") },
                { value: "passage", words: line(placeOf(passage.place), called(quoteOf(passage.text))) },
              ],
            },
            choices: "plain",
          }),
      field({
        name: "theme-note",
        label: "screen.document.theme-note",
        help: "screen.document.optional",
        takes: "line",
        ownWords: true,
      }),
      act(OPS.placeInTheme, {
        label: "screen.document.theme-place",
        reason: "none",
        args: ({ chosen, typed }) => {
          const what = passage === null ? "document" : chosen("theme-what");
          if (theme === null) return { missing: "screen.document.which-theme-needed" };
          if (what === null) return { missing: "screen.document.theme-what-needed" };
          return {
            theme: theme.id,
            target: { document, extent: what === "passage" && passage !== null ? passage.place : WHOLE_DOCUMENT },
            note: typed("theme-note").trim() || null,
          };
        },
      }),
    ),
  );
}

// canon:a91wgz — Document
export function inThemes(view: DocumentView, document: string): View {
  return section(
    "screen.document.themes",
    together(
      state(view.readings.placed, ({ each }) => {
        // Of what went from a theme, only what was placed of this document is missing here.
        const went = each
          .flatMap((read) => (read.is === "read" ? [read.value] : []))
          .flatMap(({ removed }) => removed)
          .filter((one) => one.document === document);
        const rows = each.flatMap((read) =>
          read.is !== "read"
            ? []
            : [...read.value.members, ...read.value.hunches]
                .filter(({ target }) => target.document === document)
                .map((placed, at) => row(placementRow(view, read.value, placed, at))),
        );
        const unread = each.some(({ is }) => is === "refused" || is === "unreached");
        return together(
          wentFrom(view, went),
          rows.length > 0 ? layout("sheet", ...rows) : unread ? null : empty("screen.document.themes-none"),
          unread ? layout("small", strong(said("screen.document.themes-unread"))) : null,
        );
      }),
      placing(view, document),
      layout("note", said("screen.document.themes-says")),
    ),
    { means: "screen.document.themes-means" },
  );
}
