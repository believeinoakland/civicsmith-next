// What a finding of another team's case rests on, reason by reason, as its publisher states it; and the edition itself as
// its publisher laid it out, with whose it is and how it was checked said over it.

import { codeWord } from "@civicsmith/edge-words";
import type { ImportedFinding, ImportedReason } from "@civicsmith/slice-import";
import { dayWithin } from "@civicsmith/ui-published";
import {
  called,
  changed,
  fileAddress,
  identifier,
  layout,
  moment,
  origin,
  press,
  recreated,
  refusal,
  row,
  said,
  sealedPage,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { marksSaid, materialNamed, shownSaid } from "./imported-edition.ts";
import { atOf, type Case, type Edition, editionSaid, type ImportedView, partOf, teamNamed } from "./imported-seen.ts";
import { asked, line, note, sentences, small, space, turning, unreadSaid, worldTime } from "./parts.ts";

type States = ImportedReason["states"];
const ICONS = {
  ...{ content: "document", inquiry: "finding", published_case: "case", imported_finding: "elsewhere" },
  ...{ standard: "standard", occurrence: "due", derived_connection: "connection", calculation: null },
} as const satisfies Readonly<Record<States["target"]["kind"], Parameters<typeof withIcon>[0] | null>>;

type Occurrence = Extract<States, { readonly occurrence: unknown }>["occurrence"];
type Ended = NonNullable<Occurrence["ended"]>;
type Materials = ImportedReason["materials"]["first"];
/** What documents show, each by its name. */
const shownBy = (
  says: "screen.published.ended-shown" | "screen.published.excused-shown",
  shownIn: Ended["shownIn"],
  materials: Materials,
): View | null =>
  shownIn.length === 0
    ? null
    : small(
        sentences(
          said(says),
          line(
            ...shownIn.map((shown) => {
              const one = materials.find(({ sha256 }) => String(sha256) === String(shown));
              return one === undefined ? identifier(String(shown)) : materialNamed(one);
            }),
          ),
        ),
      );
/** That the law or the order behind a duty ended first, or that behind what was forbidden ended, in the words of the signed
 *  text, and the documents that show it. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
const endSaid = (
  { lastDay, exact, shownIn }: Ended,
  materials: Materials,
  over: "screen.published.due-ended" | "screen.published.forbidden-ended",
): View =>
  layout(
    "stack",
    said({ key: exact ? over : `${over}-latest`, values: { day: dayWithin(lastDay) } }),
    shownBy("screen.published.ended-shown", shownIn, materials),
  );
/** That a member held either to be excused by an exception, in the words of the signed text. */
// canon:qv9g37 — An exception that lawfully discharges a duty is held with it
const excusedSaid = ({ excused }: Occurrence, materials: Materials): View | null =>
  excused === undefined
    ? null
    : excused.exception === null
      ? said("screen.published.excused-untold")
      : layout(
          "stack",
          together(said("screen.published.excused"), space, written(excused.exception)),
          shownBy("screen.published.excused-shown", excused.shownIn, materials),
        );

/** What a reason rests on, by its kind, and what more its publisher states of that. A document is named beneath it. */
function onWhat({ states: leg, finding, calculates, materials }: ImportedReason): readonly [View, ...(View | null)[]] {
  if ("version" in leg)
    return [
      leg.version === "undetermined"
        ? undetermined(said("screen.case.version-undetermined"))
        : said("screen.document.a-document"),
      ...leg.passages.map(({ quoted }) => written(`“${quoted}”`)),
    ];
  if ("accepted" in leg) {
    const { team, case: of, edition, recreated: how, shownTheirs, accepted, address } = leg.accepted;
    return [
      line(called(team), called(of), editionSaid(edition)),
      recreated(how === "recreated" ? "recreated" : "in_part"),
      small(said(shownTheirs ? "screen.published.theirs" : "screen.published.theirs-not-shown")),
      written(accepted.reason),
      identifier(address),
    ];
  }
  if ("published" in leg) return [said("screen.published.leg-published"), identifier(leg.published.address)];
  if ("standard" in leg) {
    const { title, madeBy, citedAs, binding, text } = leg.standard;
    return [
      called(title),
      line(
        called(madeBy),
        called(citedAs),
        sentences(
          said({ key: codeWord("case-facts", binding.answer), values: { body: binding.body } }),
          written(binding.because),
        ),
      ),
      text === null ? null : written(text),
    ];
  }
  if ("occurrence" in leg) {
    const { duty, owedBy, owedTo, due, ended, forbidden } = leg.occurrence;
    if (forbidden)
      return [
        line(together(said("screen.published.forbidden-to"), space, called(owedBy)), called(duty)),
        owedTo === null ? null : together(said("screen.published.forbidden-toward"), space, called(owedTo)),
        together(said("screen.published.forbidden-set-off"), space, written(forbidden.setOff)),
        ended === undefined ? null : endSaid(ended, materials.first, "screen.published.forbidden-ended"),
        excusedSaid(leg.occurrence, materials.first),
      ];
    return [
      called(duty),
      line(
        together(said("screen.published.owed-by"), space, called(owedBy)),
        owedTo === null ? null : together(said("screen.published.owed-to"), space, called(owedTo)),
        due === null ? null : together(said("screen.published.fell-due"), space, worldTime(due)),
      ),
      due === null && ended === undefined ? said("screen.published.due-none") : null,
      ended === undefined ? null : endSaid(ended, materials.first, "screen.published.due-ended"),
      excusedSaid(leg.occurrence, materials.first),
    ];
  }
  if ("connection" in leg) {
    const { from, relationship, to, asserted } = leg.connection;
    return [
      together(called(from), space, called(relationship), space, called(to)),
      line(called(asserted.by), written(asserted.says)),
    ];
  }
  return leg.target.kind === "calculation"
    ? [said(codeWord("basis", "calculation")), calculates === null ? null : written(calculates)]
    : [finding === null ? said("screen.published.a-finding-beneath") : written(finding.claim)];
}

/** One reason, by its place, with the documents it rests on: where this team holds each, and what was removed since. */
// canon:cz5tcg — Leg
// canon:tnxf4b — The removal of cited material is never silent
function reasonRow(view: ImportedView, one: ImportedReason): View {
  const states: States = one.states;
  const [what, ...more] = onWhat(one);
  // What is forbidden is never due.
  const isForbidden = "occurrence" in states && states.occurrence.forbidden !== undefined;
  const icon = isForbidden ? ICONS.standard : ICONS[states.target.kind];
  const { all, first } = one.materials;
  return row({
    key: `reason-${one.leg}`,
    mark: icon === null ? null : withIcon(icon),
    words: line(
      strong(said({ key: "screen.imported-case.reason", values: { n: one.leg + 1 } })),
      said(codeWord("basis", states.role)),
      what,
    ),
    says: layout(
      "stack",
      ...more,
      ...first.map(({ sha256, title, held }) => {
        const taken = one.taken.find(({ material }) => material === sha256);
        return layout(
          "stack",
          line(
            materialNamed({ title, held }),
            said(codeWord("import-keeping.imported-material.held", held.state)),
            identifier(String(sha256)),
          ),
          taken === undefined
            ? null
            : changed("screen.imported-case.taken", said(codeWord("import-keeping", taken.by))),
        );
      }),
      first.length < all ? small(said("screen.imported-case.reason-more")) : null,
    ),
  });
}

/** What a finding rests on, read once the member opens it. */
// canon:nzqapm — Import, recreation and acceptance
export function restsOn(view: ImportedView, edition: Edition, { ref }: ImportedFinding): View {
  const { memory, readings, remember } = view;
  const [at, finding] = [atOf(edition), String(ref.finding)];
  const { rests } = memory;
  const isOpen = rests?.finding === finding && rests.at.imported === at.imported && rests.at.edition === at.edition;
  const turned = memory.turned.reasons ?? [];
  return layout(
    "stack",
    layout(
      "acts",
      press({
        key: `rests-${finding}`,
        label: "screen.published.rests-on",
        means: "screen.imported-case.reasons-means",
        tone: "quiet",
        on: isOpen,
        does: () => remember({ rests: isOpen ? null : { at, finding }, turned: { ...memory.turned, reasons: [] } }),
      }),
    ),
    !isOpen
      ? null
      : layout(
          "stack",
          small(said("screen.imported-case.reasons-says")),
          state(asked(readings.reasons), ({ items, next }) => [
            items.length === 0 ? note("screen.imported-case.reasons-none") : null,
            layout("sheet", ...items.map((one) => reasonRow(view, one))),
            turning("reasons", turned, next, (to) => remember({ turned: { ...memory.turned, reasons: to } })),
          ]),
        ),
  );
}

/** What came of checking its signatures and files, as far as the last check goes. */
// canon:renb8p — Recreating is not endorsing
function checkedSaid({ check, checking, marks }: Edition): View {
  if (check === null) return note(checking ? "screen.imported-case.checking" : "screen.imported-case.check-none");
  const isAsSaid = check.lists.differs === 0 && marks.did_not_recreate === 0;
  return layout(
    "stack",
    small(said("screen.imported-case.laid-checked"), space, moment(check.at)),
    isAsSaid ? small(said("screen.imported-case.laid-as-said")) : note("screen.imported-case.laid-differs"),
    check.lists.missing === 0 ? null : note("screen.imported-case.laid-missing"),
    checking ? note("screen.imported-case.checking") : null,
  );
}

/** The edition as its publisher laid it out, in a frame of its own that runs and loads nothing. Over it stand whose it is,
 *  whether that is shown, how it was checked, and what was withdrawn or taken from it since. */
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export function asLaidOut(view: ImportedView, of: Case, one: Edition): View {
  const { memory, remember } = view;
  const at = atOf(one);
  // Its text is read for this as well: where it can't be had, that is said in place of a frame that would hold nothing.
  const text = partOf(view, "against");
  const materials = partOf(view, "materials");
  // One page of its documents is read, so nothing is said of those on another.
  const isRemoved = materials.is === "read" && materials.value.items.some(({ held }) => held.state === "removed");
  const isWhole =
    materials.is === "read" && materials.value.next === null && (memory.turned.materials ?? []).length === 0;
  const isLost = text.is === "refused" && ["text_lost", "files_unavailable"].includes(text.refusal.code);
  return section(
    "screen.imported-case.laid",
    layout(
      "stack",
      layout(
        "acts",
        press({
          key: "laid",
          label: memory.laid ? "screen.imported-case.laid-close" : "screen.imported-case.laid-open",
          means: "screen.imported-case.laid-open-means",
          on: memory.laid,
          does: () => remember({ laid: !memory.laid }),
        }),
      ),
      !memory.laid
        ? null
        : layout(
            "box",
            origin({ by: "elsewhere", team: together(teamNamed(of), called(" · "), editionSaid(one.edition)) }),
            small(said("screen.imported-case.laid-says")),
            small(shownSaid(one.shown)),
            checkedSaid(one),
            small(marksSaid(one)),
            small(said(codeWord("import", one.limit))),
            one.publisher.withdrawn !== null
              ? note("screen.project.rerun-withdrawn")
              : one.publisher.listed !== null
                ? note("screen.project.rerun-listed")
                : null,
            one.publisher.taken === null ? null : note("screen.project.rerun-taken"),
            isRemoved
              ? note("screen.imported-case.laid-removed")
              : isWhole
                ? null
                : small(said("screen.imported-case.laid-removed-unlooked")),
            text.is === "waiting"
              ? unreadSaid(text)
              : isLost
                ? refusal({ refusal: text.refusal, op: text.op })
                : sealedPage(fileAddress("imported_edition", at), "screen.imported-case.laid"),
          ),
    ),
  );
}
