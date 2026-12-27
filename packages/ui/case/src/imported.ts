// Another team's case: those held, and bringing one in; and one of them at one of its editions, read-only, each finding
// marked by how it recreated. Its parts stand in files of their own.

import {
  type Band,
  called,
  heading,
  layout,
  origin,
  refusal,
  row,
  type Screen,
  said,
  state,
  strong,
  thing,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { bringingIn, underWay } from "./imported-bringing.ts";
import { historyOf, leftBehind, removingEdition, theirDocket } from "./imported-docket.ts";
import {
  calculations,
  checking,
  editions,
  marksSaid,
  materials,
  publisherSaid,
  shownSaid,
  theirs,
  whose,
} from "./imported-edition.ts";
import { acceptances, acceptedNow, accepting, acting, findings, flagging } from "./imported-findings.ts";
import { redoing, resting, underLens } from "./imported-lens.ts";
import { asLaidOut } from "./imported-reasons.ts";
import {
  asks,
  type Case,
  caseIn,
  editionIn,
  editionSaid,
  type ImportedView,
  isCase,
  isEdition,
  type Memory,
  NOTHING,
  type Reads,
  teamNamed,
} from "./imported-seen.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  asked,
  contributes,
  courtOver,
  importedAt,
  line,
  note,
  small,
  space,
  turning,
  unreadSaid,
  valueIn,
  way,
  whoAndWhen,
} from "./parts.ts";

/** Who brought an edition in, and when. */
const broughtSaid = (one: { readonly broughtBy: string; readonly broughtAt: string }): View =>
  together(said("screen.imported-case.brought-by"), space, whoAndWhen(one.broughtBy, one.broughtAt));

// ---- those held ----

/** A case held, by the title of its newest edition, whose it is and how it came out. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
const caseRow = (one: Case): View => {
  const { newest } = one;
  return row({
    key: String(one.imported),
    mark: withIcon("case"),
    words: strong(
      thing({
        kind: "imported_case",
        id: String(one.imported),
        name: newest === null ? called(String(one.case)) : called(newest.title),
        card: [teamNamed(one), said("screen.shell.band-imported-means")],
      }),
    ),
    end: newest === null ? null : marksSaid(newest),
    beneath: line(
      origin({
        by: "elsewhere",
        team: newest === null ? teamNamed(one) : together(teamNamed(one), called(" · "), editionSaid(newest.edition)),
      }),
      newest === null ? said("screen.imported-case.all-removed") : broughtSaid(newest),
      newest?.accepted ? origin({ by: "accepted" }) : null,
      newest?.flagged ? origin({ by: "flagged" }) : null,
      one.watched ? said("screen.imported-case.watched") : null,
      one.editions > 1 ? said({ key: "screen.imported-case.editions-held", values: { count: one.editions } }) : null,
    ),
    says:
      newest === null
        ? null
        : layout(
            "stack",
            newest.shown === "shown" ? null : small(shownSaid(newest.shown)),
            newest.publisher.withdrawn !== null ? note("screen.project.rerun-withdrawn") : null,
            newest.publisher.withdrawn === null && newest.publisher.listed !== null
              ? note("screen.project.rerun-listed")
              : null,
            newest.publisher.newer !== null && newest.publisher.newer.takenBack === null
              ? note("screen.project.rerun-newer")
              : null,
            one.disagreesWith.length === 0 ? null : note("screen.imported-case.disagrees"),
          ),
  });
};

function ofAll(view: ImportedView): View {
  const { memory, readings, remember } = view;
  const turned = memory.turned.cases ?? [];
  return together(
    heading(
      "screen.imported-case.purpose-list",
      "screen.imported-case.title-list",
      said("screen.imported-case.lede-list"),
    ),
    state(asked(readings.cases), ({ items, next }) => [
      items.length === 0 && turned.length === 0
        ? note("screen.imported-case.none")
        : layout("sheet", ...items.map(caseRow)),
      turning("cases", turned, next, (to) => remember({ turned: { ...memory.turned, cases: to } })),
    ]),
    // The one notice of what this page's acts have in common.
    contributes(view)
      ? courtOver(
          view,
          ...[OPS.importFromAddress, OPS.openBringing, OPS.putPiece],
          ...[OPS.finishFiles, OPS.takeUpBringing, OPS.stopBringing],
        )
      : null,
    bringingIn(view),
    underWay(view),
  );
}

/** An edition named by its own id alone, as what rests on it names it: the way to it among those held. */
const ofEditionId = (view: ImportedView): View =>
  together(
    heading("screen.imported-case.purpose", "screen.imported-case.title"),
    state(asked(view.readings.whose), ({ given, each }) => {
      const found = each.flatMap((page, place) => {
        const of = given.items[place];
        return of === undefined
          ? []
          : [
              ...(valueIn(page)?.items ?? [])
                .filter(({ id }) => id === view.address.subject)
                .map((one) => ({ of, edition: one.edition, title: one.title as string | null })),
              ...of.expunged
                .filter(({ id }) => id === view.address.subject)
                .map((one) => ({ of, edition: one.edition, title: null })),
            ];
      });
      const [one] = found;
      if (one !== undefined)
        return layout(
          "sheet",
          row({
            mark: withIcon("case"),
            words: strong(
              way(importedAt(String(one.of.imported), one.edition), {
                key: "screen.published.edition",
                values: { edition: one.edition },
              }),
            ),
            beneath: line(one.title === null ? null : called(one.title), teamNamed(one.of)),
          }),
        );
      if (each.some(({ is }) => is === "waiting")) return note("screen.case.looking");
      const isWhole = given.next === null && each.every((page) => page.is === "read" && page.value.next === null);
      return note(isWhole ? "screen.imported-case.not-found" : "screen.imported-case.not-found-so-far");
    }),
    layout("links", way(importedAt(), "screen.imported-case.to-all")),
  );

// ---- one of them ----

function ofOne(view: ImportedView): View {
  const { readings } = view;
  const [held, read] = [asked(readings.case), asked(readings.edition)];
  const [of, one] = [caseIn(view), editionIn(view)];
  const head = heading(
    "screen.imported-case.purpose",
    one === null
      ? "screen.imported-case.title"
      : { thing: called(one.title), card: [said("screen.shell.band-imported-means")] },
    of === null
      ? undefined
      : line(teamNamed(of), one === null ? null : editionSaid(one.edition), one === null ? null : broughtSaid(one)),
  );
  if (held.is === "refused") return together(head, refusal({ refusal: held.refusal, op: held.op }));
  return together(
    head,
    leftBehind(view),
    // The one notice of what this page's acts have in common; an act of another kind has its own beside it.
    contributes(view)
      ? courtOver(
          view,
          ...[OPS.importFromAddress, OPS.openBringing, OPS.checkAgain, OPS.completeWith],
          ...[OPS.startRerun, OPS.watchDocket, OPS.stopWatching, OPS.readDocketNow],
        )
      : null,
    of === null ? unreadSaid(held) : null,
    // One that was removed says so by its case, which keeps by whom, when and why.
    read.is === "refused" ? refusal({ refusal: read.refusal, op: read.op }) : unreadSaid(read),
    of === null || one === null
      ? of === null
        ? null
        : together(editions(view, of, null), theirDocket(view, of), historyOf(view))
      : together(
          publisherSaid(view, of, one),
          whose(view, of, one),
          findings(view, of, one),
          asLaidOut(view, of, one),
          acceptedNow(view),
          acting(view, one),
          accepting(view, one),
          flagging(view, one),
          underLens(view, one),
          redoing(view, one),
          acceptances(view, one),
          resting(view),
          theirs(view, one),
          checking(view, one),
          materials(view, one),
          calculations(view),
          theirDocket(view, of),
          editions(view, of, one.edition),
          historyOf(view),
          removingEdition(view, one),
        ),
  );
}

/** That this is another team's work, whose, at which edition, and how it came out here. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:whk78m — Imported frame
function band(view: ImportedView): Band {
  if (!isCase(view.address.subject)) return { is: "working", words: said("screen.shell.band-working") };
  const [of, one] = [caseIn(view), editionIn(view)];
  return {
    is: "imported",
    words: line(
      strong(said("screen.imported-case.title")),
      of === null ? null : teamNamed(of),
      one === null ? null : editionSaid(one.edition),
      said("screen.imported-case.read-only"),
      one === null ? null : marksSaid(one),
    ),
  };
}

// canon:czthvc — Another team's case
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export const importedCase: Screen<Reads, Memory> = {
  id: "imported-case",
  at: AT.imported,
  frame: "working",
  title: "screen.imported-case.title",
  named: (view) => {
    const title = editionIn(view as ImportedView)?.title;
    return title === undefined
      ? isCase(view.address.subject) || isEdition(view.address.subject)
        ? null
        : said("screen.imported-case.title-list")
      : called(title);
  },
  place: "projects",
  opens: ["imported_case", "imported_edition", "bringing"],
  path: ({ address }) =>
    address.subject === null ? [] : [{ words: said("screen.imported-case.title-list"), to: importedAt() }],
  band: (view) => band(view as ImportedView),
  memory: NOTHING,
  asks,
  draw: (view) =>
    isCase(view.address.subject) ? ofOne(view) : isEdition(view.address.subject) ? ofEditionId(view) : ofAll(view),
};
