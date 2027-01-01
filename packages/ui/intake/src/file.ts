// Opening a file: how risky it is and why, its safe view, its checks, the ways to its original, and what holds it back.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type {
  DeeperCheck,
  FileSafetyShown,
  OpeningWarning,
  SafeCopy,
  SafetyPage,
  ScanHold,
  ToolsAsked,
  VerdictNote,
} from "@civicsmith/intake-file-safety";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { SafeView, SheetSeen, ViewShown } from "@civicsmith/intake-safe-views";
import type { Redaction } from "@civicsmith/intake-withholding";
import {
  type Ask,
  act,
  called,
  each,
  empty,
  field,
  figure,
  fileAddress,
  heading,
  identifier,
  layout,
  level,
  link,
  list,
  look,
  moment,
  origin,
  type Phrase,
  paragraph,
  picture,
  press,
  quiet,
  type Reading,
  refreshed,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  table,
  tag,
  thing,
  together,
  turnedAway,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { AT, documentAt, namedAs, pageAt, sizeOf, type Turned, turning } from "./parts.ts";

type Asked = { readonly document: string; readonly file: string | null };
export type From = { readonly sheet: string; readonly row: number };
type Redactions = { readonly redactions: readonly Redaction[] };
type Reads = {
  readonly document: HeldDocument;
  readonly safety: FileSafetyShown;
  readonly view: SafeView;
  readonly copy: SafeCopy | null;
  /** The copies with parts covered that were made of the document, where the address names a file held with it. */
  readonly covered?: Redactions;
  readonly notes: SafetyPage<VerdictNote>;
  /** The holds, and each document that one of them is of. */
  readonly holds: { readonly given: SafetyPage<ScanHold>; readonly each: readonly Reading<HeldDocument>[] };
};
type Memory = {
  /** Where in a spreadsheet the safe view begins, `null` for its start. */
  readonly from: From | null;
  /** The warnings the member confirmed, `null` until they have. It is told to nobody but with the file itself. */
  readonly confirmed: readonly OpeningWarning[] | null;
  /** Whether they pressed on without confirming each. */
  readonly unticked: boolean;
  readonly turned: Turned;
  readonly turnedHolds: Turned;
};
type Opening = ScreenView<Reads, Memory>;

const NOTES = 10;
const HOLDS = 25;

// ---- how risky it is ----

// canon:h8jx35 — Threat grade
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
function risk({ threat, use }: FileSafetyShown): View {
  const held = use.use === "held" && use.why === "scan_hold";
  const reasons = threat.threat === "high" ? threat.reasons : [];
  return together(
    layout(
      "acts",
      held
        ? level("high", "screen.file.held", "screen.file.held-means")
        : threat.threat === "high"
          ? level("raised", "screen.file.high", "screen.file.high-means")
          : level("ordinary", "screen.file.low", "screen.file.low-means"),
      layout(
        "small",
        threat.threat === "low"
          ? said("screen.file.low-says")
          : reasons.map((why, at) => [
              at === 0 ? null : called("; "),
              said(codeWord("file-safety.threat-reason", why)),
            ]),
      ),
    ),
    threat.threat === "low" || threat.active.length === 0
      ? null
      : layout(
          "small",
          said("screen.file.active"),
          called(" "),
          ...threat.active.map((one, at) => [at === 0 ? null : called(", "), said(codeWord("file-safety", one))]),
          called("."),
        ),
  );
}

/** Why it is out of use, since when, and what could be done next. A scan hold is told where it is released (`holding`). */
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
function outOfUse({ use }: FileSafetyShown): View | null {
  if (use.use === "released" || use.why === "scan_hold") return null;
  return layout(
    "sheet",
    row({
      mark: withIcon(use.why === "awaiting_scan" ? "clock" : "refused"),
      words: strong(said("screen.file.not-in-use")),
      beneath: [
        said(codeWord("file-safety", use.why)),
        together(said("screen.file.since"), called(" "), moment(use.since)),
        use.limit === null ? null : together(said("screen.file.limit"), called(" "), called(use.limit)),
      ],
      ...(use.next.length > 0 && {
        says: together(
          said("screen.file.next"),
          called(" "),
          ...use.next.map((one, at) => [at === 0 ? null : called("; "), said(codeWord("file-safety", one))]),
          called("."),
        ),
      }),
    }),
  );
}

// ---- the safe view ----

const cellsOf = (turn: Showing["turn"], sheet: SheetSeen): View => {
  const columns = [...new Set(sheet.cells.map(({ column }) => column))].sort((one, other) => one - other);
  const lines = [...new Set(sheet.cells.map(({ row: at }) => at))];
  const textAt = (at: number, column: number): string =>
    sheet.cells.find((one) => one.row === at && one.column === column)?.text ?? "";
  const [first, ...rest] = columns;
  const more = sheet.nextRow;
  return subsection(
    { key: "screen.file.sheet", values: { sheet: sheet.name } },
    sheet.unread ? layout("small", said("screen.file.sheet-unread")) : null,
    first === undefined
      ? empty("screen.file.sheet-empty")
      : table({
          name: `sheet-${sheet.name}`,
          rows: lines,
          key: String,
          columns: [
            { heading: "screen.file.row", cell: (at: number) => figure(at) },
            ...[first, ...rest].map((column) => ({
              heading: { key: "screen.file.column", values: { column } } as const,
              cell: (at: number) => called(textAt(at, column)),
            })),
          ],
        }),
    more === null
      ? null
      : press({
          key: sheet.name,
          label: "screen.file.more-rows",
          means: "screen.file.more-rows-means",
          tone: "quiet",
          does: () => turn({ sheet: sheet.name, row: more }),
        }),
  );
};

/** A code of the scanner's own, in its words where it has them. */
const scannerSays = (code: string): View => {
  const word = foreignCodeWord("@civicsmith/fleet-file-scanner" as never, code);
  return word === null ? identifier(code) : said(word);
};

/** Whoever shows a view: its file's own address, the act that has it made, and what goes on from a row of a sheet. */
export type Showing = {
  readonly address: string;
  readonly make: () => View;
  readonly from: From | null;
  readonly turn: (from: From | null) => void;
};
/** A file's safe view, whether the file is a document's or waits in the inbox. */
export function shown({ address, make, from, turn }: Showing, seen: ViewShown): View {
  switch (seen.view) {
    case "pages":
      return together(
        paragraph(
          said({
            key: seen.more ? "screen.file.pages-some" : "screen.file.pages-all",
            values: { pages: seen.pages, all: seen.sourcePages },
          }),
        ),
        layout("acts", link(address, said("screen.file.read-view"), { as: "primary" })),
      );
    case "picture":
      return picture(address, "screen.file.picture");
    case "cells":
      return together(
        ...seen.sheets.map((sheet) => cellsOf(turn, sheet)),
        seen.sheetsInAll > seen.sheets.length
          ? layout(
              "small",
              said({ key: "screen.file.sheets-some", values: { shown: seen.sheets.length, all: seen.sheetsInAll } }),
            )
          : null,
        from === null
          ? null
          : press({
              label: "screen.file.from-start",
              means: "screen.file.from-start-means",
              tone: "quiet",
              does: () => turn(null),
            }),
      );
    case "text":
      return together(
        layout("passage", written(seen.text)),
        seen.more ? layout("small", said("screen.file.text-some")) : null,
      );
    case "not_begun":
      return together(layout("small", said("screen.file.view-not-begun")), make());
    case "waiting":
      return together(
        paragraph(withIcon("clock", said("screen.file.view-waiting"))),
        seen.failed === null
          ? null
          : layout("small", said("screen.file.view-failed"), called(" "), scannerSays(seen.failed)),
      );
    case "none":
      return together(
        turnedAway(
          strong(said("screen.file.view-none")),
          called(" "),
          said(codeWord("safe-views", seen.why)),
          "cause" in seen ? [called(" "), scannerSays(seen.cause)] : null,
        ),
        seen.why === "not_drawn" ? make() : null,
      );
  }
}

// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:2ssvay — A held file still has its safe view
function safeViewOf(view: Opening, asked: Asked): View {
  return section(
    "screen.file.safe-view",
    together(
      layout(
        "box",
        layout(
          "small",
          said("screen.file.safe-view-says"),
          called(" "),
          origin({ by: "machine", facts: said("screen.file.derived") }),
          called(" "),
          said("screen.file.cite-original"),
        ),
      ),
      state(view.readings.view, (seen) =>
        together(
          seen.use.use === "released"
            ? null
            : paragraph(
                tag(seen.use.why === "scan_hold" ? "screen.file.flagged-tag" : "screen.file.unchecked-tag", {
                  as: "attention",
                  means: seen.use.why === "scan_hold" ? "screen.file.flagged-means" : "screen.file.unchecked-means",
                }),
              ),
          shown(
            {
              address: fileAddress("safe_view", asked),
              make: () => act(OPS.askSafeView, { args: () => asked, label: "screen.file.make-view", tone: "primary" }),
              from: view.memory.from,
              turn: (from) => view.remember({ from }),
            },
            seen,
          ),
        ),
      ),
    ),
  );
}

// ---- the original ----

// canon:a6888d — When the original of a file opens
function original(view: Opening, asked: Asked, safety: FileSafetyShown): View {
  const { memory, remember } = view;
  const { original: opens } = safety;
  const save = (confirmed: readonly OpeningWarning[]): View =>
    layout(
      "acts",
      link(fileAddress("original", { ...asked, confirmed }), said("screen.file.open-original"), { as: "button" }),
    );
  const scanned = "scanFirst" in opens && opens.scanFirst ? layout("small", said("screen.file.scan-first")) : null;
  const unrecorded = layout("small", said("screen.file.never-recorded"));
  switch (opens.opens) {
    case "in_one_step":
      return section(
        "screen.file.original",
        together(
          layout(
            "small",
            said("screen.file.opens-now"),
            called(" "),
            said(codeWord("file-safety.original-opens.after", opens.after)),
            called("."),
          ),
          scanned,
          save([]),
          unrecorded,
        ),
      );
    case "not_now":
      return section(
        "screen.file.original",
        together(
          turnedAway(said("screen.file.stays-shut"), called(" "), said(codeWord("file-safety", opens.why))),
          unrecorded,
        ),
      );
    case "after_warnings":
      return section(
        "screen.file.original-now",
        layout(
          "box",
          strong(said("screen.file.on-your-device")),
          paragraph(said("screen.file.risk")),
          memory.confirmed === null
            ? together(
                field({
                  name: "confirm",
                  label: "screen.file.before",
                  takes: {
                    any: opens.confirm.map((one) => ({
                      value: one,
                      words: said(one === "own_device" ? "screen.file.confirm-device" : "screen.file.confirm-macros"),
                    })),
                  },
                  choices: "plain",
                }),
                layout(
                  "acts",
                  press({
                    label: "screen.file.accept",
                    means: "screen.file.accept-means",
                    does: ({ ticked }) => {
                      const given = opens.confirm.filter((one) => ticked("confirm").includes(one));
                      const all = given.length === opens.confirm.length;
                      remember({ confirmed: all ? given : null, unticked: !all });
                    },
                  }),
                ),
                memory.unticked ? paragraph(said("screen.file.confirm-each")) : null,
              )
            : together(paragraph(said("screen.file.confirmed")), save(memory.confirmed)),
          scanned,
          unrecorded,
        ),
      );
  }
}

// ---- its checks ----

const toolOf = (tool: VerdictNote["tool"]): View =>
  said(
    tool === "structure"
      ? "screen.file.structure-check"
      : tool === "clamav"
        ? "screen.file.built-in"
        : codeWord("file-scanner", tool),
  );
const GOOD = new Set<string>(["clean", "not_listed", "not_flagged"]);
const BAD = new Set<string>(["found", "suspicious", "listed", "flagged"]);

/** One check as a note: what looked, by which engine, when, and what it found. */
// canon:vnqq4n — Verdict note
const noteRow = (note: VerdictNote): View =>
  row({
    key: note.note,
    mark: withIcon(GOOD.has(note.result) ? "accepted" : BAD.has(note.result) ? "refused" : "undetermined"),
    words: [strong(toolOf(note.tool)), called(" "), quiet(called(note.engine))],
    beneath: [
      said(codeWord("file-safety", note.looked)),
      note.version === null ? null : said({ key: "screen.file.engine", values: { version: note.version } }),
      note.signaturesAt === null
        ? null
        : together(said("screen.file.signatures"), called(" "), moment(note.signaturesAt)),
      moment(note.at),
      ...note.findings.map((name) => identifier(name)),
      ...note.active.map((one) => said(codeWord("file-safety", one))),
      note.limit === null ? null : together(said("screen.file.limit"), called(" "), called(note.limit)),
      note.carriedFrom === null ? null : documentAt(note.carriedFrom, "screen.file.carried"),
    ],
    end: tag(codeWord("file-safety.note-result", note.result), {
      as: GOOD.has(note.result) ? "good" : BAD.has(note.result) ? "attention" : "plain",
    }),
  });

const NOT_SENT: Readonly<Record<Extract<ToolsAsked, { readonly tools: null }>["why"], Phrase>> = {
  no_tool_on: "screen.file.no-tool",
  budget_spent: "screen.file.budget-spent",
  over_tools_size: "screen.file.over-size",
  not_the_receiver: "screen.file.not-yours-to-send",
};
/** To whom a file would go, by each tool that would be sent it. */
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
function sentTo(asked: ToolsAsked): View {
  return together(
    asked.tools === null
      ? layout("small", said(NOT_SENT[asked.why]))
      : list(
          asked.tools.map(({ offered, handling }) => {
            const { recipient } = handling;
            const whose = "said" in recipient ? recipient.said : recipient.company;
            return together(
              strong(said(codeWord("file-scanner", offered))),
              called(" "),
              whose === null
                ? said("screen.file.goes-nowhere")
                : together(said("screen.file.goes-to"), called(" "), called(whose), called(".")),
            );
          }),
        ),
    asked.askInstead === null
      ? null
      : layout(
          "small",
          asked.askInstead === "nobody"
            ? said("screen.file.ask-nobody")
            : said({ key: "screen.file.ask-instead", values: { member: asked.askInstead } }),
        ),
  );
}
const toolsOf = ({ tools }: ToolsAsked): readonly string[] | null =>
  tools === null ? null : tools.map(({ tool }) => tool);

function deeperRow(check: DeeperCheck | null): View {
  if (check === null)
    return row({
      mark: withIcon("clock"),
      words: [strong(said("screen.file.deeper")), called(" "), said("screen.file.not-asked")],
    });
  const { ended, parts, passedOver, state: stands, asked } = check;
  return row({
    mark: withIcon(ended === null ? "clock" : ended.result === "clean" ? "accepted" : "refused"),
    words: strong(said("screen.file.deeper")),
    beneath: [
      said(codeWord("file-safety", stands)),
      moment(ended?.at ?? asked),
      ...parts.map(({ tool, result }) =>
        together(
          toolOf(tool),
          called(": "),
          result === null ? said("screen.file.awaited") : said(codeWord("file-safety.note-result", result)),
        ),
      ),
      ...passedOver.map(({ tool, why }) =>
        together(said(codeWord("file-scanner", tool)), called(": "), said(codeWord("file-safety", why))),
      ),
    ],
    ...(ended !== null && {
      end: tag(codeWord("file-safety.deeper-check.ended.result", ended.result), {
        as: ended.result === "clean" ? "good" : ended.result === "flagged" ? "attention" : "plain",
      }),
    }),
  });
}

// canon:7e07pa — A deeper check
function deeper(asked: Asked, { deeperCheck, deeperTools, latestScan }: FileSafetyShown): View {
  const tools = toolsOf(deeperTools);
  return section(
    "screen.file.deeper-title",
    together(
      layout("small", said("screen.file.deeper-says")),
      layout("sheet", latestScan === null ? null : noteRow(latestScan), deeperRow(deeperCheck)),
      layout("small", said("screen.file.would-go")),
      sentTo(deeperTools),
      deeperTools.tools === null && deeperTools.why === "no_tool_on"
        ? layout("small", said("screen.file.deeper-alone"))
        : null,
      tools === null ? null : act(OPS.askDeeperCheck, { args: () => ({ ...asked, tools }) }),
    ),
  );
}

const copyRow = (asked: Asked, copy: SafeCopy): View => {
  switch (copy.copy) {
    case "waiting":
      return row({ mark: withIcon("clock"), words: said("screen.file.copy-waiting"), beneath: moment(copy.since) });
    case "made":
      return row({
        mark: withIcon("accepted"),
        words: strong(said("screen.file.copy-made")),
        beneath: [
          said(codeWord("file-scanner", copy.tool)),
          sizeOf(copy.size),
          moment(copy.made),
          said({ key: "screen.file.copy-removed", values: { count: copy.removedInAll } }),
        ],
        end: link(fileAddress("safe_copy", asked), said("screen.file.copy-open")),
      });
    case "kept_back":
      return row({
        mark: withIcon("refused"),
        words: strong(said("screen.file.copy-kept-back")),
        beneath: [
          toolOf(copy.note.tool),
          said(codeWord("file-safety.note-result", copy.note.result)),
          moment(copy.note.at),
        ],
      });
    case "not_made":
      return row({
        mark: withIcon("refused"),
        words: strong(said("screen.file.copy-not-made")),
        says: said(codeWord("file-safety.safe-copy.why", copy.why)),
      });
  }
};
function safeCopy(asked: Asked, { copyTools }: FileSafetyShown, copy: SafeCopy | null): View {
  const tools = toolsOf(copyTools);
  const again = copy === null || copy.copy === "not_made" || copy.copy === "kept_back";
  return section(
    "screen.file.copy",
    together(
      layout("small", said("screen.file.copy-says")),
      copy === null ? null : layout("sheet", copyRow(asked, copy)),
      again ? sentTo(copyTools) : null,
      again && tools !== null ? act(OPS.askSafeCopy, { args: () => ({ ...asked, tools }) }) : null,
    ),
  );
}

// ---- what holds it back ----

const findingsOf = ({ findings }: Pick<ScanHold, "findings">): readonly View[] =>
  findings.map(({ engine, is, name }) =>
    together(identifier(name), called(" "), said(codeWord("file-safety", is)), called(" "), quiet(called(engine))),
  );

/** One hold on this file: what it is for, who gave their word already, and the member's own act. */
// canon:a7gg5j — A hold is released by two different members, each with a reason
function holdRow(hold: ScanHold, me: string): View {
  const { word, released, ended, stands, secondEngineMay, warning, placed, takenBack } = hold;
  const mine = word?.by === me || (released?.how === "members" && released.words.some(({ by }) => by === me));
  return row({
    key: hold.hold,
    mark: withIcon(stands ? "refused" : "accepted"),
    words: strong(
      said(stands ? (warning ? "screen.file.hold-warned" : "screen.file.hold-found") : "screen.file.hold-over"),
    ),
    beneath: [...findingsOf(hold), moment(placed)],
    says: [
      word === null
        ? null
        : paragraph(
            said({ key: "screen.file.first-word", values: { member: word.by } }),
            called(" "),
            moment(word.at),
            called(" "),
            written(word.reason),
          ),
      released === null
        ? null
        : released.how === "members"
          ? list(
              released.words.map(({ by, at, reason }) => [
                said({ key: "screen.file.released-by", values: { member: by } }),
                called(" "),
                moment(at),
                called(" "),
                written(reason),
              ]),
            )
          : paragraph(said(codeWord("file-safety", released.how)), called(" "), moment(released.at)),
      ended === null ? null : paragraph(said("screen.file.hold-ended"), called(" "), moment(ended.at)),
      ...takenBack.map(({ by, at, reason }) =>
        paragraph(
          said({ key: "screen.file.taken-back", values: { member: by } }),
          called(" "),
          moment(at),
          called(" "),
          written(reason),
        ),
      ),
      stands ? paragraph(said(secondEngineMay ? "screen.file.second-engine-may" : "screen.file.two-members")) : null,
      layout(
        "acts",
        stands && !mine
          ? act(OPS.releaseHold, {
              on: hold.hold,
              args: ({ reason }) => ({ hold: hold.hold, reason }),
              label: "screen.file.release",
              tone: "primary",
            })
          : null,
        mine
          ? act(OPS.takeBackRelease, {
              on: hold.hold,
              args: ({ reason }) => ({ hold: hold.hold, reason }),
              tone: "quiet",
            })
          : null,
      ),
    ],
  });
}
const holding = ({ me }: Opening, { holds }: FileSafetyShown): View | null =>
  holds.length === 0
    ? null
    : section(
        "screen.file.releasing",
        together(
          layout("small", said("screen.file.releasing-says")),
          layout("sheet", ...holds.map((one) => holdRow(one, me?.member ?? ""))),
        ),
      );

const checks = ({ readings, memory, remember }: Opening): View =>
  section(
    "screen.file.checks",
    together(
      state(
        readings.notes,
        ({ items, next }) =>
          together(
            layout("sheet", ...items.map(noteRow)),
            turning("notes", memory.turned, next, (turned) => remember({ turned })),
          ),
        {
          none: ({ items }) => items.length === 0 && memory.turned.length === 0,
          empty: empty("screen.file.checks-none"),
        },
      ),
      layout("note", said("screen.file.checked-weekly")),
    ),
  );

// ---- the files held back ----

/** What the file of a hold is called, so that one hold is told from another; and that it is a file held with the document
 *  of that name, where it isn't the document's own. */
function ofDocument({ document, file }: ScanHold, documents: Reads["holds"]["each"]): View | null {
  const read = documents.find((one) => one.is === "read" && one.value.document === document);
  if (read?.is !== "read") return null;
  const name = namedAs(read.value);
  const shown = name === "" ? said("screen.intake.no-name") : called(name);
  return file === read.value.capture ? shown : together(said("screen.file.held-with"), called(" "), shown);
}
/** Every hold that stands on a file the member may see, the longest placed first. */
const heldBack = ({ readings, memory, remember }: Opening): View =>
  together(
    heading("screen.file.held-purpose", "screen.file.held-title", said("screen.file.held-lede")),
    state(
      readings.holds,
      ({ given: { items, next }, each: documents }) =>
        together(
          layout(
            "sheet",
            ...items.map((hold) =>
              row({
                key: hold.hold,
                mark: withIcon("refused"),
                words: strong(said(hold.warning ? "screen.file.hold-warned" : "screen.file.hold-found")),
                beneath: [
                  ofDocument(hold, documents),
                  ...findingsOf(hold),
                  moment(hold.placed),
                  hold.word === null ? null : said({ key: "screen.file.first-word", values: { member: hold.word.by } }),
                ],
                end: link(
                  screenAddress(AT.file, { subject: hold.document, within: hold.file }),
                  said("screen.file.see"),
                ),
              }),
            ),
          ),
          turning("holds", memory.turnedHolds, next, (turnedHolds) => remember({ turnedHolds })),
        ),
      {
        none: ({ given: { items } }) => items.length === 0 && memory.turnedHolds.length === 0,
        empty: empty("screen.file.held-none"),
      },
    ),
  );

// ---- the screen ----

/** The copy with parts covered that the page is of, which Civicsmith made or a member brought; `null` where it is of any
 *  other file, or that isn't known. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
function coveredCopy({ readings: { covered }, address }: Opening): Redactions["redactions"][number] | null {
  if (covered?.is !== "read" || covered.value === undefined || address.within === null) return null;
  return covered.value.redactions.find(({ copy }) => copy === address.within) ?? null;
}
/** What is said of such a copy in place of the risk, which is told of a file that came from outside. */
function coveredSays(copy: NonNullable<ReturnType<typeof coveredCopy>>): View {
  return layout(
    "box",
    strong(said(copy.approved === null ? "screen.file.covered-waits" : "screen.file.covered-approved")),
    paragraph(said(copy.made === "here" ? "screen.file.covered-made-here" : "screen.file.covered-brought")),
    layout(
      "acts",
      documentAt(
        copy.approved?.document ?? copy.document,
        copy.approved === null ? "screen.file.covered-approve" : "screen.file.covered-see",
      ),
    ),
  );
}

function headed(view: Opening): View {
  const {
    readings: { document },
    address,
  } = view;
  if (document.is !== "read") return heading("screen.file.purpose", "screen.file.title");
  const { value: held } = document;
  const under = [
    ...(held.mediaType === null ? [] : [called(held.mediaType), called(" · ")]),
    said("screen.intake.entered"),
    called(" "),
    moment(held.entered),
    called(" · "),
    thing({
      kind: "document",
      id: held.document,
      name: said("screen.file.its-document"),
      card: [said("screen.intake.document-card")],
    }),
    ...(address.within === null || address.within === held.capture
      ? []
      : [called(" · "), said(coveredCopy(view) === null ? "screen.file.held-with-it" : "screen.file.covered-copy")]),
  ];
  const name = namedAs(held);
  return name === ""
    ? heading("screen.file.purpose", "screen.intake.no-name", under)
    : heading("screen.file.purpose", { thing: written(name), card: [said("screen.intake.document-card")] }, under);
}

// canon:6ee1tw — Opening a file
export const file: Screen<Reads, Memory> = {
  id: "file",
  at: AT.file,
  frame: "working",
  title: "screen.file.title",
  place: "add",
  opens: ["file"],
  path: ({ address }) =>
    address.subject === null ? [] : [{ words: said("screen.file.held-title"), to: screenAddress(AT.file) }],
  memory: { from: null, confirmed: null, unticked: false, turned: [], turnedHolds: [] },
  asks: ({ subject, within }, { from, turned, turnedHolds }): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    const asked = { document: subject ?? "", file: within };
    const reads: { [K in keyof Reads]?: Ask<Reads[K]> } =
      subject === null
        ? {
            holds: each(refreshed(look(OPS.standingHolds, { after: pageAt(turnedHolds), limit: HOLDS })), ({ items }) =>
              [...new Set(items.map(({ document }) => document))].map((document) =>
                look(OPS.heldDocument, { document }),
              ),
            ),
          }
        : {
            document: look(OPS.heldDocument, { document: subject }),
            safety: refreshed(look(OPS.fileSafetyOf, asked)),
            view: refreshed(look(OPS.safeView, { ...asked, from })),
            copy: refreshed(look(OPS.safeCopyOf, asked)),
            ...(within !== null && { covered: look(OPS.redactionsOf, { document: subject }) }),
            notes: look(OPS.verdictNotes, { ...asked, after: pageAt(turned), limit: NOTES }),
          };
    return reads as { readonly [K in keyof Reads]: Ask<Reads[K]> };
  },
  draw: (view) => {
    const { address, readings } = view;
    if (address.subject === null) return heldBack(view);
    const asked: Asked = { document: address.subject, file: address.within };
    return together(
      headed(view),
      state(readings.safety, (safety) => {
        const copy = coveredCopy(view);
        // One that Civicsmith made itself of a file it holds isn't told to be risky for where it came from. One that was found
        // to hold a threat is, whoever made it.
        const isOwn = copy?.made === "here" && safety.use.use !== "held";
        return together(copy === null ? null : coveredSays(copy), isOwn ? null : risk(safety), outOfUse(safety));
      }),
      safeViewOf(view, asked),
      state(readings.safety, (safety) =>
        together(
          holding(view, safety),
          ...(safety.original.opens === "in_one_step"
            ? [original(view, asked, safety), deeper(asked, safety)]
            : [deeper(asked, safety), original(view, asked, safety)]),
          state(readings.copy, (copy) => safeCopy(asked, safety, copy)),
        ),
      ),
      checks(view),
    );
  },
};
