// What was found each time a member's spreadsheet was worked out again here: whether two programs come to the same, where
// they don't, and what couldn't be compared.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { Recompute, Workbook } from "@civicsmith/substrate-analysis";
import {
  called,
  day,
  facts,
  figure,
  fold,
  identifier,
  layout,
  moment,
  paragraph,
  said,
  strong,
  subsection,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { gapless, inLine, note, wordFor } from "./parts.ts";

/** Whose codes a file that can't be read is refused with (`CaptureReader` of `substrate/datasets`). */
const READER = "@civicsmith/intake-file-safety" as Parameters<typeof foreignCodeWord>[0];

type Cell = { readonly sheet: string; readonly cell: string };
const at = ({ sheet, cell }: Cell): string => `${sheet}!${cell}`;
/** The most cells of one kind that are listed. */
const LISTED = 200;
const cut = (all: number): ViewPart =>
  all <= LISTED ? null : note({ key: "screen.calculation.recompute-first", values: { shown: LISTED, count: all } });

/** Why it wasn't worked out here, and what the program that refused it, or that couldn't read it, said. */
// canon:40mtmb — A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason
const notHere = ({ why, code }: NonNullable<Recompute["why"]>): View => {
  const word =
    code === null ? null : why === "file_unread" ? foreignCodeWord(READER, code) : wordFor("sheet-worker", code);
  return inLine(said(codeWord("analysis", why)), word !== null ? said(word) : code === null ? null : identifier(code));
};
/** Why a cell could not be worked out: the program's own code, or analysis' where it gave nothing for the cell. */
const causeSaid = (cause: Recompute["cannotCompute"][number]["cause"]): View => {
  const word = cause === "not_computed" ? codeWord("analysis", "not_computed") : wordFor("sheet-worker", cause);
  return word === null ? identifier(cause) : said(word);
};

/** By which program, how often it was measured to come to what others do, and that anybody can open the file in theirs. */
// canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
const disclosed = ({ engine }: Recompute): View =>
  layout(
    "note",
    ...(engine === null
      ? [said("screen.calculation.recompute-no-engine")]
      : [
          said({ key: "screen.calculation.recompute-engine", values: { name: engine.name, version: engine.version } }),
          gapless,
          ...(engine.agreement === null
            ? [said("screen.calculation.recompute-unmeasured")]
            : [
                said({
                  key: "screen.calculation.recompute-measured",
                  values: { cells: engine.agreement.cells, workbooks: engine.agreement.workbooks },
                }),
                gapless,
                day(engine.agreement.measuredOn),
                called("."),
              ]),
        ]),
    gapless,
    said("screen.calculation.recompute-open"),
  );

/** Each kind of cell with how many there are, in words of its own. */
// canon:pm595q — A cell whose cached value is an error while the engine gives a value is a stale cache, not a disagreement
const counted = ({ counts }: Recompute): View =>
  facts([
    ["screen.calculation.recompute-agree", figure(counts.agree)],
    ["screen.calculation.recompute-differ", figure(counts.differ)],
    ["screen.calculation.recompute-cannot", figure(counts.cannotCompute)],
    ["screen.calculation.recompute-volatile", figure(counts.volatile)],
    ["screen.calculation.recompute-stale", figure(counts.staleCache)],
    ["screen.calculation.recompute-uncached", figure(counts.uncached)],
  ]);

function found(one: Recompute, nth: number, isOfAcceptance: boolean): View {
  const { outcome, counts, differing, cannotCompute, volatile, why, by, at: when } = one;
  const isHere = outcome !== "not_recomputed_here";
  return layout(
    "box",
    paragraph(inLine(strong(said(codeWord("analysis", outcome))), called(by), moment(when))),
    isOfAcceptance ? note("screen.calculation.recompute-at-acceptance") : null,
    // canon:7maxag — Agreement is agreement between two engines, never called accuracy
    outcome === "agrees" ? note("screen.calculation.recompute-agrees") : null,
    why === null ? null : paragraph(notHere(why)),
    isHere ? counted(one) : null,
    differing.length === 0
      ? null
      : subsection(
          "screen.calculation.recompute-differing",
          counts.differ <= differing.length
            ? null
            : note({
                key: "screen.calculation.recompute-first",
                values: { shown: differing.length, count: counts.differ },
              }),
          ...differing.map((cell) =>
            layout(
              "small",
              inLine(
                strong(called(at(cell))),
                said({
                  key: "screen.calculation.recompute-both",
                  values: { file: cell.cached, here: cell.computed },
                }),
              ),
            ),
          ),
        ),
    cannotCompute.length === 0
      ? null
      : fold(
          `cannot-${nth}`,
          "screen.calculation.recompute-cannot",
          together(
            cut(cannotCompute.length),
            ...cannotCompute
              .slice(0, LISTED)
              .map((cell) => layout("small", inLine(called(at(cell)), causeSaid(cell.cause)))),
          ),
        ),
    volatile.length === 0
      ? null
      : fold(
          `volatile-${nth}`,
          "screen.calculation.recompute-volatile",
          together(cut(volatile.length), called(volatile.slice(0, LISTED).map(at).join(", "))),
        ),
    disclosed(one),
  );
}

const isSame = (one: Recompute, other: Recompute | null): boolean =>
  other !== null && one.at === other.at && one.by === other.by;

/** Each time it was worked out, the last first and those before folded. The one kept with its acceptance, at the place
 *  `kept` tells, stands open and is said to be that; as this member accepts it, `accepted` is that one until the list
 *  is read again. */
// canon:56smyt — Numbers agree within a relative difference of 1e-9, and a recompute is recorded as agrees, differs, partial or not recomputed here
export function recomputesOn({ recomputes: held, atAcceptance: kept }: Workbook, accepted: Recompute | null): View {
  const all = [...held, ...(accepted === null || held.some((one) => isSame(one, accepted)) ? [] : [accepted])];
  const shown = all.map((one, nth) => {
    const isOfAcceptance = nth === kept || isSame(one, accepted);
    return { isOpen: nth === all.length - 1 || isOfAcceptance, view: found(one, nth, isOfAcceptance) };
  });
  const views = (isOpen: boolean) => shown.flatMap((one) => (one.isOpen === isOpen ? [one.view] : [])).toReversed();
  const earlier = views(false);
  return subsection(
    "screen.calculation.recomputes",
    all.length === 0 ? note("screen.calculation.recomputes-none") : null,
    ...views(true),
    earlier.length === 0
      ? null
      : fold(
          "recomputes",
          { key: "screen.calculation.recomputes-earlier", values: { count: earlier.length } },
          layout("stack", ...earlier),
        ),
  );
}
