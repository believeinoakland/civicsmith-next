// One edition of another team's case, as it was brought in: whose it is and what shows that, what its publisher says of
// itself and has done since, how it was checked, the bar and the bias it was made under, what it rests on, and the other
// editions held beside it.

import { codeWord } from "@civicsmith/edge-words";
import type { CheckList, ImportedMaterial } from "@civicsmith/slice-import";
import {
  act,
  called,
  facts,
  field,
  form,
  identifier,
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
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { findingDocument } from "./finding-document.ts";
import { givingFiles } from "./imported-bringing.ts";
import { aboutSaid, differsSaid, gapSaid } from "./imported-gaps.ts";
import {
  atOf,
  type Case,
  closed,
  type Edition,
  editionSaid,
  editionWay,
  goneSaid,
  type ImportedView,
  moveSaid,
  partOf,
  wordsSaid,
} from "./imported-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  barSaid,
  byAndWhen,
  contributes,
  courtOver,
  documentAmong,
  formOf,
  importedAt,
  line,
  missing,
  note,
  orNull,
  sentences,
  small,
  space,
  told,
  turning,
  valueIn,
  way,
} from "./parts.ts";
import { groundOf, removing } from "./removing.ts";

/** Whether the edition is shown to be the work of the team it names, and how. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:8ghvb1 — Undetermined is a first-class answer
export const shownSaid = (shown: Edition["shown"]): View =>
  shown === "publisher_unread" || shown === "publisher_other_team"
    ? undetermined(said(codeWord("import-keeping", shown)))
    : said(codeWord("import-keeping", shown));

/** How the edition's findings came out, never made one figure; or that they aren't checked yet. */
export const marksSaid = ({ marks }: Pick<Edition, "marks">): View =>
  marks.recreated === null
    ? said(codeWord("import-keeping.finding-mark", "not_yet_checked"))
    : line(
        said({ key: "screen.imported-case.marks", values: { count: marks.recreated, of: marks.findings } }),
        (marks.recreated_in_part ?? 0) === 0
          ? null
          : said({ key: "screen.imported-case.marks-part", values: { count: marks.recreated_in_part ?? 0 } }),
        (marks.did_not_recreate ?? 0) === 0
          ? null
          : said({ key: "screen.imported-case.marks-not", values: { count: marks.did_not_recreate ?? 0 } }),
      );

// ---- what its publisher has done since ----

/** How the edition stands with its publisher, as far as anybody here read its pages: what was verified told as that, what
 *  they only list as their word, and a docket nobody read never as one with nothing on it. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export function publisherSaid(view: ImportedView, of: Case, one: Edition): View {
  const { lists, newer, unverified, withdrawn, listed, taken, laterMissing, readAt } = one.publisher;
  const imported = String(of.imported);
  const from = one.from;
  const bring = (edition: number): View | null =>
    !contributes(view)
      ? null
      : from === null
        ? small(said("screen.imported-case.newer-yourself"))
        : layout(
            "acts",
            act(OPS.importFromAddress, {
              ...told(view, OPS.importFromAddress),
              key: `newer-${edition}`,
              label: "screen.imported-case.newer-bring",
              args: () => ({ address: from, edition, into: "beside" as const, again: false }),
              then: ({ written: came }) =>
                view.go(
                  came.state === "done"
                    ? importedAt(String(came.edition.imported), came.edition.edition)
                    : importedAt(String(came.bringing)),
                ),
            }),
          );
  const isQuiet =
    [newer, unverified, withdrawn, listed, taken, laterMissing].every((some) => some === null) &&
    (lists === null || lists === "this_text");
  return section(
    "screen.imported-case.since",
    layout(
      "stack",
      withdrawn === null ? null : together(note("screen.project.rerun-withdrawn"), moveSaid(withdrawn)),
      withdrawn !== null || listed === null
        ? null
        : together(note("screen.project.rerun-listed"), wordsSaid(listed.reason)),
      lists === "another_text" || lists === "no_such_edition" ? note(codeWord("import-keeping", lists)) : null,
      newer === null
        ? null
        : layout(
            "stack",
            newer.takenBack === null ? note("screen.project.rerun-newer") : null,
            moveSaid(newer),
            newer.held ? layout("links", editionWay(imported, newer.edition)) : bring(newer.edition),
          ),
      unverified === null
        ? null
        : layout("stack", note("screen.project.rerun-newer-listed"), small(editionSaid(unverified)), bring(unverified)),
      taken === null
        ? null
        : layout(
            "stack",
            note("screen.project.rerun-taken"),
            ...taken.deleted.map(({ entry, material, reason, move }) =>
              layout(
                "stack",
                small(
                  line(
                    aboutSaid(view, { material }),
                    said({ key: "screen.docket-public.entry", values: { n: entry } }),
                    said(codeWord("import-keeping", move === null ? "listing" : "entry")),
                  ),
                ),
                wordsSaid(reason),
              ),
            ),
            taken.next === null
              ? small(said("screen.imported-case.rely-none"))
              : small(said("screen.imported-case.rely-on"), space, editionSaid(taken.next)),
          ),
      laterMissing === null
        ? null
        : layout(
            "stack",
            note(codeWord("import-keeping", laterMissing.numbers)),
            laterMissing.numbers === "later_lost"
              ? small(said({ key: "screen.published.later-edition", values: { edition: laterMissing.edition } }))
              : null,
          ),
      readAt === null
        ? note("screen.imported-case.docket-never")
        : small(
            said(isQuiet ? "screen.imported-case.quiet" : "screen.imported-case.read-whole"),
            space,
            moment(readAt),
          ),
    ),
  );
}

// ---- whose it is ----

type Stake = { readonly says: string; readonly since: string };
const stakeSaid = (stake: Stake): View =>
  layout("stack", written(stake.says), small(said("screen.imported-case.stake-since"), space, moment(stake.since)));

/** What the publisher says of itself and of what it has at stake, as its page gave it: unsigned, no part of the edition,
 *  and never this team's word. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
export function whose(view: ImportedView, of: Case, one: Edition): View {
  const { says } = one;
  const at = { imported: String(of.imported), edition: one.edition };
  const hasWords = says !== null && !("expungedBy" in says.identity && "expungedBy" in Object(says.matterStake));
  return section(
    "screen.imported-case.stake",
    layout(
      "stack",
      small(said("screen.imported-case.stake-means")),
      facts([
        ["screen.imported-case.whose", shownSaid(one.shown)],
        ...(says === null
          ? [["screen.published.publisher-says", undetermined(said("screen.imported-case.says-unread"))] as const]
          : [
              [
                "screen.imported-case.stake-team",
                "expungedBy" in says.identity
                  ? goneSaid(says.identity)
                  : says.identity.stake === null
                    ? said("screen.published.stake-none")
                    : stakeSaid(says.identity.stake),
              ] as const,
              [
                "screen.published.stake-matter",
                says.matterStake === "stake_none"
                  ? said("screen.published.stake-none")
                  : says.matterStake === "stake_untold"
                    ? undetermined(said("screen.imported-case.stake-untold"))
                    : "expungedBy" in says.matterStake
                      ? goneSaid(says.matterStake)
                      : stakeSaid(says.matterStake),
              ] as const,
              ...("expungedBy" in says.identity || says.identity.domain === null
                ? []
                : [
                    [
                      "screen.imported-case.domain",
                      line(
                        called(says.identity.domain.host),
                        sentences(said("screen.published.domain-verified"), moment(says.identity.domain.verifiedAt)),
                      ),
                    ] as const,
                  ]),
              ["screen.imported-case.read-from", line(identifier(says.address), moment(says.readAt))] as const,
            ]),
      ]),
      hasWords && contributes(view)
        ? removing(view, "publisher", {
            says: "screen.imported-case.remove-says",
            act: act(OPS.expungeImported, {
              key: "publisher",
              reason: "asked",
              args: (given) => {
                const why = groundOf(view, given);
                return "missing" in why
                  ? why
                  : {
                      ...{ at: { imported: at.imported, edition: null }, what: { at: "publisher_says" as const } },
                      ...{ ...why, reason: given.reason },
                    };
              },
              then: ({ written: left }) => view.remember({ ...closed(view), left }),
            }),
          })
        : null,
    ),
  );
}

// ---- how it was checked ----

const LISTS = ["signatures", "differs", "missing", "otherCopies", "restsOn"] as const satisfies readonly CheckList[];

function itemSaid(view: ImportedView, item: Answer<"importedCheck">["items"][number]): View {
  switch (item.list) {
    case "signatures": {
      const { is } = item;
      const what = is.over.signs;
      return line(
        said(codeWord("case-checker", what)),
        aboutSaid(view, is.over),
        said(codeWord("case-checker.signature-check", is.state)),
        is.state === "fails" ? said(codeWord("case-checker.difference.why", is.fault)) : null,
        is.state === "not_checked" ? said(codeWord("case-checker.signature-check", is.why)) : null,
        said(codeWord("case-checker.signature-check", is.published)),
      );
    }
    case "differs":
      return differsSaid(view, item.is);
    case "missing":
      return item.is.code === "file_missing"
        ? line(
            identifier(item.is.path),
            item.cause === null ? null : said(codeWord("import-keeping", item.cause.why as "not_sent")),
          )
        : gapSaid(view, item.is);
    case "otherCopies":
      return identifier(item.is.path);
    case "restsOn":
      return line(
        identifier(item.is.edition.address),
        "finding" in item.is ? aboutSaid(view, { finding: item.is.finding }) : null,
      );
  }
}

/** How the last check was run and what it found of the case as a whole, and having it checked again. */
// canon:renb8p — Recreating is not endorsing
export function checking(view: ImportedView, one: Edition): View {
  const { memory, remember } = view;
  const { check } = one;
  const name = formOf(view, "keys");
  const turned = memory.turned.list ?? [];
  return section(
    "screen.imported-case.check",
    layout(
      "stack",
      small(said(codeWord("import", one.limit))),
      one.checking ? note("screen.imported-case.checking") : null,
      check === null
        ? one.checking
          ? null
          : note("screen.imported-case.check-none")
        : layout(
            "stack",
            facts([
              ["screen.imported-case.checked-on", moment(check.at)],
              [
                "screen.imported-case.keys",
                "none" in check.keys
                  ? undetermined(said(codeWord("import-keeping", check.keys.none)))
                  : line(
                      identifier(check.keys.address),
                      said(codeWord("import-keeping", check.keys.givenBy)),
                      moment(check.keys.readAt),
                      check.keys.revocationUntold.length === 0
                        ? null
                        : said({
                            key: "screen.imported-case.keys-untold",
                            values: { count: check.keys.revocationUntold.length },
                          }),
                    ),
              ],
            ]),
            check.notJudged.length === 0
              ? null
              : small(said({ key: "screen.imported-case.not-judged", values: { count: check.notJudged.length } })),
            layout(
              "sheet",
              ...LISTS.map((which) =>
                row({
                  key: which,
                  words: said(codeWord("import-keeping.check-list", which)),
                  end:
                    check.lists[which] === 0
                      ? said("screen.imported-case.list-none")
                      : press({
                          key: which,
                          label: { key: "screen.imported-case.list-open", values: { count: check.lists[which] } },
                          means: "screen.imported-case.list-open-means",
                          tone: "quiet",
                          on: memory.list === which,
                          does: () =>
                            remember({
                              list: memory.list === which ? null : which,
                              turned: { ...memory.turned, list: [] },
                            }),
                        }),
                  says:
                    memory.list === which && check.lists[which] > 0
                      ? state(partOf(view, "list"), ({ items, next }) => [
                          list(items.map((item) => itemSaid(view, item))),
                          turning("list", turned, next, (to) => remember({ turned: { ...memory.turned, list: to } })),
                        ])
                      : null,
                }),
              ),
            ),
          ),
      !contributes(view) || one.checking
        ? null
        : memory.open !== "check"
          ? layout(
              "acts",
              press({
                key: "check",
                label: "screen.imported-case.check-again",
                means: "screen.imported-case.check-again-means",
                does: () => remember({ open: "check" }),
              }),
            )
          : form(
              field({
                name,
                label: "screen.imported-case.publisher",
                help: "screen.imported-case.check-address-help",
                takes: "line",
              }),
              layout(
                "acts",
                act(OPS.checkAgain, {
                  args: ({ typed }) => ({ at: atOf(one), publisher: orNull(typed(name)) }),
                  ...told(view, OPS.checkAgain),
                  then: () => remember(closed(view, "keys")),
                }),
              ),
            ),
    ),
    { means: "screen.imported-case.check-means" },
  );
}

/** The bar and the declared bias it was made under, always said to be that team's. */
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:4vszy2 — The published page shows "The lens this case was produced under"
export function theirs(view: ImportedView, one: Edition): View {
  const { statements, sets } = one.sourceLens;
  const shared = valueIn(partOf(view, "against"))?.own?.shared ?? [];
  return section(
    "screen.imported-case.theirs",
    layout(
      "stack",
      small(barSaid(one.sourceBar, "screen.imported-case.their-bar")),
      sets.length === 0
        ? note("screen.published.lens-no-set")
        : statements.length === 0
          ? note("screen.published.lens-none")
          : layout(
              "sheet",
              ...statements.map((own) =>
                row({
                  key: own.id,
                  mark: withIcon("noticed"),
                  words: line(
                    strong(said(codeWord("case-document", own.kind))),
                    sentences(said("screen.published.lens-about"), called(own.subject)),
                  ),
                  says: layout(
                    "stack",
                    written(own.text),
                    small(written(own.justification)),
                    shared.includes(own.id) ? small(said("screen.imported-case.shared")) : null,
                  ),
                }),
              ),
            ),
    ),
    { means: "screen.published.lens-means" },
  );
}

// ---- what it rests on ----

/** How long the filing of its documents may take before the page says that somebody may have to do it: an hour. */
const FILED_WITHIN = 3_600_000;

/** A document of the case by its title, which opens where this team filed it. */
export function materialNamed({ title, held }: Pick<ImportedMaterial, "title" | "held">): View {
  const name = title === null ? said("screen.published.untitled") : written(title);
  return held.state === "filed"
    ? thing({
        kind: "document",
        id: String(held.document),
        name,
        card: [name, said("screen.intake.document-card")],
      })
    : name;
}

/** The documents and observations it rests on, each with where this team holds it; adding them, and giving what the
 *  edition lacks. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export function materials(view: ImportedView, one: Edition): View {
  const { memory, remember } = view;
  const may = contributes(view);
  const at = atOf(one);
  const turned = memory.turned.materials ?? [];
  const isOpen = memory.open === "complete";
  return section(
    "screen.published.evidence",
    state(partOf(view, "materials"), ({ items, next }) => {
      // They are filed by themselves soon after a check. Only where that hasn't come about is it anybody's to do.
      const checkedAt = one.check === null ? null : Date.parse(one.check.at);
      const waits =
        checkedAt !== null && view.now() - checkedAt > FILED_WITHIN && items.some(({ held }) => held.state === "waits");
      const back = items.some(({ held }) => held.state === "held_back");
      return [
        items.length === 0 && turned.length === 0 ? note("screen.published.evidence-none") : null,
        items.length === 0
          ? null
          : layout(
              "sheet",
              ...items.map(({ sha256, title, held }) => {
                const removed = held.state === "removed" ? held : null;
                return row({
                  key: String(sha256),
                  mark: withIcon("document"),
                  words: materialNamed({ title, held }),
                  end: said(codeWord("import-keeping.imported-material.held", held.state)),
                  beneath: identifier(String(sha256)),
                  says: layout(
                    "stack",
                    held.state === "not_come"
                      ? small(said(codeWord("import-keeping", held.cause.why as "not_sent")))
                      : null,
                    removed?.expunged == null
                      ? null
                      : small(
                          line(
                            said(codeWord("store", removed.expunged.ground)),
                            byAndWhen(
                              removed.expunged.by === null ? null : String(removed.expunged.by),
                              removed.expunged.at,
                            ),
                          ),
                        ),
                    removed?.stillFiled == null
                      ? null
                      : layout(
                          "links",
                          together(
                            said("screen.imported-case.still-filed"),
                            space,
                            documentAmong([], String(removed.stillFiled)),
                          ),
                        ),
                    // One filed goes where it is filed; what was never carried or never came isn't here to go.
                    may && ["waits", "held_back", "differs"].includes(held.state)
                      ? removing(view, `material-${sha256}`, {
                          label: "screen.imported-case.remove-document",
                          says: "screen.imported-case.remove-document-says",
                          act: act(OPS.expungeImported, {
                            key: `material-${sha256}`,
                            reason: "asked",
                            args: (given) => {
                              const why = groundOf(view, given);
                              return "missing" in why
                                ? why
                                : {
                                    ...{ at, what: { at: "document" as const, material: String(sha256) } },
                                    ...{ ...why, reason: given.reason },
                                  };
                            },
                            then: ({ written: left }) => remember({ ...closed(view), left }),
                          }),
                        })
                      : null,
                  ),
                });
              }),
            ),
        turning("materials", turned, next, (to) => remember({ turned: { ...memory.turned, materials: to } })),
        may && one.check !== null && !one.checking && (back || waits)
          ? layout(
              "stack",
              small(said(back ? "screen.imported-case.file-back" : "screen.imported-case.file-waits")),
              courtOver(view, OPS.fileMaterials),
              layout(
                "acts",
                act(OPS.fileMaterials, {
                  args: ({ reason }) => ({ at, reason }),
                  ...told(view, OPS.fileMaterials),
                }),
              ),
            )
          : null,
        may
          ? layout(
              "acts",
              givingFiles(view, at),
              press({
                key: "complete",
                label: "screen.imported-case.complete",
                means: "screen.imported-case.complete-means",
                on: isOpen,
                does: () => remember({ open: isOpen ? null : "complete", looked: "", empty: false, document: null }),
              }),
            )
          : null,
        may && isOpen
          ? form(
              findingDocument(view, formOf(view, "complete"), {
                label: "screen.imported-case.complete-which",
                help: "screen.imported-case.complete-help",
              }),
              layout(
                "acts",
                act(OPS.completeWith, {
                  args: () =>
                    memory.document === null
                      ? missing("screen.docket.document-needed")
                      : { at, document: memory.document.id },
                  ...told(view, OPS.completeWith),
                  then: () => remember(closed(view, "complete")),
                }),
              ),
            )
          : null,
      ];
    }),
    { means: "screen.imported-case.evidence-means" },
  );
}

const MARKS = { recreated: "recreated", recreated_in_part: "in_part", did_not_recreate: "not_recreated" } as const;
/** Its calculations, each with what came of making it again here. */
export function calculations(view: ImportedView): View | null {
  const { memory, remember } = view;
  const turned = memory.turned.calculations ?? [];
  const read = partOf(view, "calculations");
  if (read.is === "waiting") return null;
  if (read.is === "read" && read.value.items.length === 0 && turned.length === 0) return null;
  return section(
    "screen.imported-case.calculations",
    state(read, ({ items, next }) => [
      layout(
        "sheet",
        ...items.map(({ states: its, check }) =>
          row({
            key: String(its.calculation),
            mark: withIcon("finding"),
            words: strong(called(its.question)),
            beneath: identifier(String(its.calculation)),
            end: recreated(check === null ? "unchecked" : MARKS[check.result]),
            says: layout(
              "stack",
              // A workbook's is in four parts, which the edition laid out tells.
              typeof its.methodNote === "string" ? written(its.methodNote) : null,
              check === null || check.differs.length + check.missing.length + check.unconfirmed.length === 0
                ? null
                : list([
                    ...check.differs.map((one) => differsSaid(view, one)),
                    ...check.missing.map((one) => gapSaid(view, one as never)),
                    ...check.unconfirmed.map((one) => gapSaid(view, one as never)),
                  ]),
            ),
          }),
        ),
      ),
      turning("calculations", turned, next, (to) => remember({ turned: { ...memory.turned, calculations: to } })),
    ]),
    { means: "screen.imported-case.calculations-means" },
  );
}

// ---- the editions held ----

/** The editions of the case that the team holds, those removed since, and other copies of it that don't agree with it. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export function editions(view: ImportedView, of: Case, shown: number | null): View | null {
  const { memory, readings, remember } = view;
  const turned = memory.turned.editions ?? [];
  if (of.editions < 2 && of.expunged.length === 0 && of.disagreesWith.length === 0) return null;
  const imported = String(of.imported);
  return section(
    "screen.imported-case.editions",
    layout(
      "stack",
      of.editions === 0
        ? null
        : state(asked(readings.editions), ({ items, next }) => [
            layout(
              "sheet",
              ...items.map((one) =>
                row({
                  key: String(one.id),
                  mark: withIcon("case"),
                  words: strong(one.edition === shown ? editionSaid(one.edition) : editionWay(imported, one.edition)),
                  end: one.edition === shown ? tag("screen.imported-case.shown-here") : null,
                  beneath: line(
                    marksSaid(one),
                    byAndWhen(String(one.broughtBy), one.broughtAt),
                    one.accepted ? said(codeWord("import.acceptance-given", "accepted")) : null,
                  ),
                }),
              ),
            ),
            turning("editions", turned, next, (to) => remember({ turned: { ...memory.turned, editions: to } })),
          ]),
      ...of.expunged.map((one) => layout("stack", small(editionSaid(one.edition)), goneSaid(one))),
      of.disagreesWith.length === 0
        ? null
        : layout(
            "stack",
            note("screen.imported-case.disagrees"),
            layout(
              "links",
              ...of.disagreesWith.map((other) => way(importedAt(String(other)), "screen.imported-case.other")),
            ),
          ),
    ),
  );
}
