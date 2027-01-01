// What another team's docket says of its case, as far as anybody here read it: watching it, reading it now, its entries;
// what was done with the case here; and removing it, or some of it, for good.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  changed,
  day,
  field,
  form,
  layout,
  list,
  moment,
  press,
  recreated,
  row,
  said,
  section,
  state,
  strong,
  tag,
  turnedAway,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  atOf,
  type Case,
  closed,
  type Edition,
  editionSaid,
  findingsIn,
  goneSaid,
  type ImportedView,
  moveSaid,
  wordsSaid,
} from "./imported-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  byAndWhen,
  contributes,
  documentAmong,
  formOf,
  line,
  member,
  note,
  orNull,
  sentences,
  small,
  space,
  told,
  turning,
} from "./parts.ts";
import { groundOf, removing } from "./removing.ts";

type Seen = Answer<"docketSeen">;
type Entry = Seen["items"][number];
type Read = NonNullable<Seen["last"]>;

/** When the docket was read last, and whether that came to its end; one that wasn't is never told as nothing new. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
function lastSaid(last: Read | null): View {
  if (last === null) return note("screen.imported-case.docket-never");
  return last.outcome === "read"
    ? layout(
        "stack",
        small(said("screen.imported-case.read-on"), space, moment(last.at)),
        last.newEntries === 0
          ? null
          : small(said({ key: "screen.imported-case.read-new", values: { count: last.newEntries } })),
        last.unverified === null
          ? null
          : layout("stack", note("screen.project.rerun-newer-listed"), small(editionSaid(last.unverified))),
      )
    : layout(
        "stack",
        turnedAway(said("screen.imported-case.unread"), called(" "), said(codeWord("import-arrivals", last.why))),
        small(moment(last.at)),
        last.next === null ? null : small(said("screen.imported-case.tried-again"), space, moment(last.next)),
      );
}

/** Who watches the docket and how that stands; watching it, or stopping one's own watch; and reading it now. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
function watching(view: ImportedView, of: Case): View {
  const { memory, me, readings, remember } = view;
  const imported = String(of.imported);
  const name = formOf(view, "docket");
  const may = contributes(view);
  const isOpen = memory.open === "watch";
  return state(asked(readings.watch), ({ watch }) => {
    const isMine = watch?.setBy.some((one) => one.member === me?.member) === true;
    return [
      watch === null
        ? note("screen.imported-case.watch-none")
        : layout(
            "stack",
            small(
              said("screen.imported-case.watched-by"),
              space,
              ...watch.setBy.flatMap((one, at) => [...(at === 0 ? [] : [called(", ")]), member(String(one.member))]),
            ),
            small(line(called(watch.publisher), said(codeWord("import-keeping", watch.givenBy)))),
            watch.runs || watch.why === null
              ? null
              : changed(
                  "screen.imported-case.watch-rests",
                  said(codeWord("import-arrivals.docket-watch.why", watch.why)),
                ),
            watch.lastWhole === null
              ? null
              : small(said("screen.imported-case.last-whole"), space, moment(watch.lastWhole)),
          ),
      may
        ? layout(
            "acts",
            press({
              key: "watch",
              label: isMine ? "screen.imported-case.watch-moved" : "screen.imported-case.watch",
              means: "screen.imported-case.watch-means",
              ...(!isMine && !isOpen && { tone: "primary" as const }),
              on: isOpen,
              ...(!isOpen && { opens: [OPS.watchDocket] }),
              does: () => remember({ open: isOpen ? null : "watch" }),
            }),
            act(OPS.readDocketNow, { args: () => ({ imported }), ...told(view, OPS.readDocketNow) }),
          )
        : null,
      may && isOpen
        ? form(
            field({
              name,
              label: "screen.imported-case.publisher",
              help: "screen.imported-case.watch-address-help",
              takes: "line",
            }),
            layout(
              "acts",
              act(OPS.watchDocket, {
                args: ({ typed }) => ({ imported, publisher: orNull(typed(name)) }),
                ...told(view, OPS.watchDocket),
                then: () => remember(closed(view, "docket")),
              }),
            ),
          )
        : null,
      isMine
        ? layout(
            "acts",
            act(OPS.stopWatching, { tone: "quiet", args: () => ({ imported }), ...told(view, OPS.stopWatching) }),
          )
        : null,
    ];
  });
}

/** What an entry says, in brief, always as that team's word. */
function inBrief(one: Entry): View | null {
  if (one.is !== "verified") return null;
  const { body } = one.says;
  if ("from" in body) return called(body.from.name);
  switch (body.kind) {
    case "standing_granted":
      return called(body.holder);
    case "take_back":
    case "copy_deletion":
      return said({ key: "screen.docket-public.entry", values: { n: body.entry } });
    case "new_edition":
      return layout("stack", editionSaid(body.newer), ...body.whatChanged.map(written));
    case "withdrawal":
    case "document_deletion":
      return written(body.reason);
    case "disclosure":
    case "outcome":
      return written(body.says);
    default:
      return null;
  }
}

function entryRow(view: ImportedView, of: Case, one: Entry): View {
  const key = `entry-${one.entry}`;
  const says = one.is === "verified" ? one.says : null;
  return row({
    key,
    mark: withIcon("signed"),
    words: line(
      strong(day(one.date)),
      said({ key: "screen.docket-public.entry", values: { n: one.entry } }),
      strong(said(codeWord("public-docket.entry-body.kind", one.kind))),
      says === null
        ? null
        : typeof says.edition === "number"
          ? editionSaid(says.edition)
          : said({ key: "screen.docket-public.every-edition", values: { edition: says.edition.through } }),
    ),
    end: one.is === "verified" ? null : tag(codeWord("import-arrivals", one.is)),
    beneath: line(
      said(codeWord("import-keeping", one.key)),
      sentences(said("screen.imported-case.read-first"), moment(one.seenAt)),
      one.takenBack === null
        ? null
        : changed(
            "screen.docket-public.taken-back",
            said({ key: "screen.docket-public.entry", values: { n: one.takenBack } }),
          ),
    ),
    says: layout(
      "stack",
      one.is === "refused" ? turnedAway(said(codeWord("import-arrivals", one.why))) : null,
      one.is === "expunged" ? goneSaid(one) : null,
      inBrief(one),
      // What an entry says for itself alone can be removed: one that can't be taken for the publisher's holds no words here.
      one.is === "verified" && contributes(view)
        ? removing(view, key, {
            says: "screen.imported-case.remove-entry-says",
            act: act(OPS.expungeDocketEntry, {
              key,
              reason: "asked",
              args: (given) => {
                const why = groundOf(view, given);
                return "missing" in why
                  ? why
                  : { imported: String(of.imported), entry: one.entry, ...why, reason: given.reason };
              },
              then: () => view.remember(closed(view)),
            }),
          })
        : null,
    ),
  });
}

/** The publisher's docket: how it is followed, when it was read, and every entry read here. */
export function theirDocket(view: ImportedView, of: Case): View {
  const { memory, readings, remember } = view;
  const turned = memory.turned.entries ?? [];
  return section(
    "screen.imported-case.docket",
    layout(
      "stack",
      watching(view, of),
      state(asked(readings.entries), ({ items, next, last }) => [
        lastSaid(last),
        items.length > 0
          ? layout("sheet", ...items.map((one) => entryRow(view, of, one)))
          : last?.outcome === "read" && turned.length === 0
            ? note("screen.imported-case.entries-none")
            : null,
        turning("entries", turned, next, (to) => remember({ turned: { ...memory.turned, entries: to } })),
      ]),
    ),
    { means: "screen.imported-case.docket-means" },
  );
}

// ---- what was done here ----

type Act = Answer<"importHistory">["items"][number];
function actSays(view: ImportedView, one: Act): ViewPart {
  switch (one.did) {
    case "checked":
      return one.marks.recreated === null
        ? null
        : line(
            ...(
              [
                ["recreated", one.marks.recreated],
                ["in_part", one.marks.recreated_in_part],
                ["not_recreated", one.marks.did_not_recreate],
              ] as const
            ).map(([mark, count]) => (count ? sentences(recreated(mark), called(String(count))) : null)),
          );
    case "accepted":
    case "acceptance_withdrawn": {
      const known = findingsIn(view) ?? [];
      return [
        list(
          one.findings.map((finding) => {
            const claim = known.find(({ ref }) => ref.finding === finding)?.claim;
            return claim === undefined ? said("screen.published.a-finding-beneath") : written(claim);
          }),
        ),
        wordsSaid(one.reason),
      ];
    }
    case "acceptance_kept":
    case "documents_filed":
      return wordsSaid(one.reason);
    case "flagged":
    case "flag_cleared":
      return wordsSaid(one.words);
    case "publisher_moved":
      return moveSaid(one.move);
    case "expunged":
      return line(said(codeWord("import.expunged-place.at", one.what)), said(codeWord("store", one.ground)));
    default:
      return null;
  }
}

export function historyOf(view: ImportedView): View {
  const { memory, readings, remember } = view;
  const turned = memory.turned.history ?? [];
  return section(
    "screen.imported-case.history",
    state(asked(readings.history), ({ items, next }) => [
      layout(
        "sheet",
        ...items.map((one, at) =>
          row({
            key: `act-${turned.length}-${at}`,
            mark: withIcon("clock"),
            words: line(
              strong(said(codeWord("import.import-act.did", one.did))),
              one.edition === null ? null : editionSaid(one.edition),
            ),
            beneath: byAndWhen(one.by === null ? null : String(one.by), one.at),
            says: actSays(view, one),
          }),
        ),
      ),
      turning("history", turned, next, (to) => remember({ turned: { ...memory.turned, history: to } })),
    ]),
  );
}

// ---- removing the edition ----

/** Removing the edition for good, whole, with what goes with it said first. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const removingEdition = (view: ImportedView, one: Edition): View | null =>
  !contributes(view)
    ? null
    : section(
        "screen.imported-case.remove",
        layout(
          "stack",
          small(said("screen.imported-case.remove-means")),
          removing(view, "edition", {
            label: "screen.imported-case.remove-edition",
            says: "screen.imported-case.remove-edition-says",
            act: act(OPS.expungeImported, {
              key: "edition",
              reason: "asked",
              args: (given) => {
                const why = groundOf(view, given);
                return "missing" in why
                  ? why
                  : { at: atOf(one), what: { at: "edition" as const }, ...why, reason: given.reason };
              },
              then: ({ written: left }) => view.remember({ ...closed(view), left }),
            }),
          }),
        ),
      );

/** What the last removing left elsewhere: documents filed from it, and copies that a hold keeps or that didn't go. */
export function leftBehind({ memory: { left } }: ImportedView): View | null {
  if (left === null) return null;
  const { copiesLeft, stillFiled } = left;
  return layout(
    "box",
    strong(said("screen.imported-case.removed-now")),
    stillFiled.length === 0
      ? null
      : layout(
          "stack",
          small(said("screen.imported-case.left-filed")),
          list(stillFiled.map((document) => documentAmong([], String(document)))),
        ),
    copiesLeft.length === 0
      ? null
      : layout(
          "stack",
          small(said("screen.imported-case.left-copies")),
          list(
            copiesLeft.map(({ why, items }) =>
              line(
                said(
                  why === null
                    ? "screen.imported-case.left-failed"
                    : why === "hold_in_place"
                      ? "screen.imported-case.left-held"
                      : "screen.imported-case.left-hold-unknown",
                ),
                ...items.map((item) => called(String(item))),
              ),
            ),
          ),
        ),
  );
}
