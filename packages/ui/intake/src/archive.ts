// Archive: a captured archive, every file in it with how it stands, and what a member does with those that were filed.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { ArchiveEntry, archiveEntries, EntryState } from "@civicsmith/intake-gathering";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  type Ask,
  called,
  empty,
  facts,
  field,
  fold,
  heading,
  identifier,
  layout,
  list,
  look,
  moment,
  type OpRef,
  type Phrase,
  type Reading,
  type RefOf,
  type RowParts,
  refreshed,
  rows,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  together,
  turnedAway,
  type View,
  wait,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  AT,
  counted,
  documentAt,
  gradeOf,
  namedAs,
  onPicked,
  pageAt,
  sizeOf,
  TO_HELD,
  type Turned,
  turning,
  waysOn,
  whyGrade,
} from "./parts.ts";

type Entries = RefOf<typeof archiveEntries> extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
type Reads = { readonly document: HeldDocument; readonly entries: Entries };
type Stands = EntryState["entry"];
type Memory = { readonly only: Stands | null; readonly turned: Turned };
type Archive = ScreenView<Reads, Memory>;

const PAGE = 100;
const STANDS: readonly Stands[] = ["filed", "already_held", "not_filed", "no_file", "waiting"];
/** What each count is of, in the sentence that sums the archive up. */
const COUNTS: Readonly<Record<Stands, Phrase>> = {
  filed: "screen.archive.filed",
  already_held: "screen.archive.already-held",
  not_filed: "screen.archive.not-filed",
  no_file: "screen.archive.no-file",
  waiting: "screen.archive.waiting",
};
const CONTAINER = "@civicsmith/found-formats-container" as never;
const reasoned = (why: string): View => {
  const word = foreignCodeWord(CONTAINER, why);
  return said(word ?? "screen.archive.not-opened");
};

function entryRow({ index, name, bytes, state: stands }: ArchiveEntry): RowParts & {
  readonly key: string;
  readonly pick?: View;
} {
  const line = {
    // Where it is filed its document is the key, by which the acts on what is picked take it.
    key: `entry-${index}`,
    words: identifier(name),
  };
  switch (stands.entry) {
    case "filed":
      return stands.document === null
        ? { ...line, mark: withIcon("withheld"), beneath: [said("screen.archive.entry-elsewhere"), sizeOf(bytes)] }
        : {
            ...line,
            key: stands.document,
            pick: identifier(name),
            beneath: [
              said("screen.archive.entry-filed"),
              sizeOf(bytes),
              said({ key: "screen.archive.place", values: { place: index + 1 } }),
            ],
            end: documentAt(stands.document),
          };
    case "already_held":
      return {
        ...line,
        mark: withIcon("accepted"),
        beneath: [said("screen.archive.entry-held"), sizeOf(bytes)],
        ...(stands.document !== null && { end: documentAt(stands.document) }),
      };
    case "not_filed":
      return {
        ...line,
        mark: withIcon("refused"),
        beneath: sizeOf(bytes),
        says: turnedAway(
          strong(said("screen.archive.entry-not-filed")),
          called(" "),
          reasoned(stands.why),
          stands.limit === null ? null : [called(" "), said("screen.archive.limit"), called(" "), sizeOf(stands.limit)],
        ),
      };
    case "no_file":
      return { ...line, mark: withIcon("project"), beneath: said(codeWord("gathering", stands.what)) };
    case "waiting":
      return { ...line, mark: withIcon("clock"), beneath: [said("screen.archive.entry-waiting"), sizeOf(bytes)] };
  }
}

/** The files of the archive, those that were filed to be picked and acted on. */
// canon:2r9zeb — Archive
function files({ memory, remember }: Archive, { entries, counts }: Entries): View {
  return section(
    "screen.archive.files",
    together(
      field({
        name: "only",
        label: "screen.archive.show",
        takes: {
          one: [
            { value: "all", words: said("screen.archive.show-all") },
            ...STANDS.filter((one) => counts[one] > 0).map((one) => ({
              value: one,
              words: counted(COUNTS[one], counts[one]),
            })),
          ],
        },
        choices: "menu",
        atOnce: {
          stands: memory.only ?? "all",
          choose: (value) => remember({ only: STANDS.find((one) => one === value) ?? null, turned: [] }),
        },
      }),
      rows({
        name: "files",
        rows: entries.items.map(entryRow),
        hold: {
          acts: (picked) =>
            onPicked({
              picked,
              names: (document) => {
                const one = entries.items.find(
                  ({ state: stands }) => stands.entry === "filed" && stands.document === document,
                );
                return one === undefined ? documentAt(document) : identifier(one.name);
              },
            }),
        },
        empty: empty("screen.archive.none"),
      }),
      turning("files", memory.turned, entries.next, (turned) => remember({ turned })),
      layout("note", said("screen.archive.names-as-stated")),
    ),
  );
}

function opened(view: Archive, document: string, given: Entries): View {
  const { counts, refused, waits } = given;
  if (refused !== null)
    return together(
      turnedAway(
        strong(said("screen.archive.refused")),
        called(" "),
        reasoned(refused.why),
        refused.limit === null
          ? null
          : [called(" "), said({ key: "screen.archive.limit-is", values: { limit: refused.limit } })],
      ),
      layout("note", said("screen.archive.refused-says")),
      given.entries.items.length === 0 ? null : files(view, given),
    );
  // canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
  if (waits !== null)
    return together(
      layout(
        "box",
        wait({
          what: said("screen.archive.its-files"),
          from: said("screen.archive.from-civicsmith"),
          by: null,
        }),
        layout("small", said(codeWord("gathering", waits.why))),
      ),
      // One may wait with its files listed, and some of them cut.
      given.entries.items.length === 0 ? null : files(view, given),
    );
  const all = STANDS.filter((one) => counts[one] > 0);
  return together(
    layout(
      "box",
      strong(
        said("screen.archive.opened"),
        called(" "),
        ...all.map((one, at) => [at === 0 ? null : called(", "), counted(COUNTS[one], counts[one])]),
        called("."),
      ),
      layout("small", said("screen.archive.same-grade")),
    ),
    files(view, given),
    section(
      "screen.archive.higher",
      together(
        layout("small", said("screen.archive.higher-says")),
        waysOn([screenAddress(AT.add), "screen.archive.capture-alone"]),
      ),
    ),
    counts.waiting > 0
      ? layout("note", said({ key: "screen.archive.still-cut", values: { count: counts.waiting } }))
      : null,
    waysOn([screenAddress(AT.file, { subject: document }), "screen.archive.open-file"]),
  );
}

const headed = (document: Reading<HeldDocument>): View =>
  document.is === "read" && namedAs(document.value) !== ""
    ? heading(
        "screen.archive.purpose",
        { thing: written(namedAs(document.value)), card: [said("screen.archive.card")] },
        [said("screen.intake.entered"), called(" "), moment(document.value.entered)],
      )
    : heading("screen.archive.purpose", "screen.archive.title");

// canon:2r9zeb — Archive
export const archive: Screen<Reads, Memory> = {
  id: "archive",
  at: AT.archive,
  frame: "working",
  title: "screen.archive.title",
  place: "add",
  opens: ["archive"],
  path: () => [TO_HELD],
  memory: { only: null, turned: [] },
  asks: ({ subject }, { only, turned }): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
    document: look(OPS.heldDocument, { document: subject ?? "" }),
    entries: refreshed(
      look(OPS.archiveEntries, { document: subject ?? "", state: only, after: pageAt(turned), limit: PAGE }),
    ),
  }),
  draw: (view) => {
    const { address, readings } = view;
    const { document } = readings;
    return together(
      headed(document),
      state(document, ({ grade, capture, bytes }) =>
        together(
          layout("acts", gradeOf(grade), bytes === null ? null : sizeOf(bytes)),
          capture === null ? null : facts([["screen.intake.fingerprint", identifier(capture)]]),
          fold("grade", { key: "screen.archive.why-grade", values: { letter: grade.letter } }, list(whyGrade(grade))),
        ),
      ),
      state(readings.entries, (given) => opened(view, address.subject ?? "", given)),
    );
  },
};
