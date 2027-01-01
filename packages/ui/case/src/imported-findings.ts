// The findings of another team's case: how each recreated, its strength as that team published it beside this side's own
// bar, what it lacks, what the team made of it; accepting them, keeping or withdrawing that; and flags.

import { codeWord } from "@civicsmith/edge-words";
import type { ImportedFinding, LeftOut } from "@civicsmith/slice-import";
import {
  act,
  called,
  changed,
  field,
  fold,
  form,
  layout,
  list,
  moment,
  origin,
  type Phrase,
  press,
  recreated,
  row,
  said,
  section,
  state,
  strength,
  strong,
  tag,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { levelField, levelIn } from "./case-credits.ts";
import { movedSince } from "./case-writing.ts";
import { differsSaid, gapFields, gapSaid, gapsStated, toldTogether } from "./imported-gaps.ts";
import { restsOn } from "./imported-reasons.ts";
import {
  atOf,
  type Case,
  closed,
  type Edition,
  editionSaid,
  type Flag,
  findingsIn,
  gapsIn,
  type ImportedView,
  isAsShown,
  moveSaid,
  PAGES,
  partOf,
  teamNamed,
  type Weighed,
  wordsSaid,
} from "./imported-seen.ts";
import { OPS } from "./ops.ts";
import {
  badgesOf,
  barSaid,
  byAndWhen,
  contributes,
  courtOver,
  formDone,
  formOf,
  joined,
  line,
  missing,
  note,
  sentences,
  small,
  space,
  told,
  turning,
  unreadSaid,
  valueIn,
} from "./parts.ts";
import { groundOf, removing } from "./removing.ts";

const RECREATION = {
  not_yet_checked: "unchecked",
  recreated: "recreated",
  recreated_in_part: "in_part",
  did_not_recreate: "not_recreated",
} as const;
const nameOf = ({ ref }: Pick<ImportedFinding, "ref">): string => String(ref.finding);
/** Whether an acceptance of the finding stands, in force or suspended. */
const isAccepted = ({ acceptance }: ImportedFinding): boolean =>
  acceptance !== null && acceptance.stands.is !== "withdrawn";
/** Whether it may be accepted now: one the edition published as its own, that recreated in full or in part. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
const mayBeAccepted = (one: ImportedFinding): boolean =>
  one.role !== "beneath" && (one.mark === "recreated" || one.mark === "recreated_in_part") && !isAccepted(one);

// ---- one finding's strength ----

export type Against = Weighed["against"][number]["published"];
/** How a strength stands to this side's own bar, which is never the source's. */
// canon:962bct — An imported finding is shown against the importing team's own bar
export function againstSaid(against: Against | undefined, weighed: Pick<Weighed, "ownBar"> | null): View {
  if (against == null || weighed === null || weighed.ownBar.bar === "undetermined")
    return undetermined(said("screen.imported-case.bar-untold"));
  return line(
    against.stands === "meets"
      ? said("screen.imported-case.bar-met")
      : against.stands === "short"
        ? sentences(
            said("screen.imported-case.bar-short"),
            joined(against.on.map((axis) => said(codeWord("basis", axis)))),
          )
        : null,
    against.stands === "no_bar"
      ? said("screen.imported-case.bar-none")
      : barSaid(weighed.ownBar.bar, "screen.imported-case.your-bar"),
  );
}
/** How it stands to the bar that the source declared for itself. */
const theirBar = (one: ImportedFinding): View | null => {
  const bar = one.check?.bar ?? null;
  return bar === null || bar.stands === "no_bar"
    ? null
    : bar.stands === "meets"
      ? said("screen.imported-case.theirs-met")
      : sentences(
          said("screen.imported-case.theirs-short"),
          joined(bar.on.map((axis) => said(codeWord("basis", axis)))),
        );
};

function strengthOf(view: ImportedView, one: ImportedFinding): View {
  if (one.published === null) return small(said("screen.imported-case.no-strength"));
  const read = partOf(view, "against");
  const weighed = valueIn(read);
  const against = weighed?.against.find(({ finding }) => finding === one.ref.finding);
  return strength({
    grades: badgesOf(one.published),
    phrase: line(
      said("screen.imported-case.as-published"),
      // Something beneath, or what is still read, is told as that and never as meeting or missing a bar.
      read.is === "waiting" ? null : againstSaid(against?.published, weighed),
      theirBar(one),
    ),
    weakest: null,
  });
}

// ---- flags ----

/** A flag as those who may see it are shown it: the issue, whose it is, and that it was cleared, or clearing it. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
function flagShown(view: ImportedView, one: Edition, flag: Flag): View {
  const id = String(flag.flag);
  const at = atOf(one);
  const may = contributes(view);
  const hasWords = typeof flag.issue === "string" || (flag.cleared !== null && typeof flag.cleared.reason === "string");
  return layout(
    "stack",
    small(
      flag.cleared === null
        ? origin({ by: "flagged", facts: byAndWhen(String(flag.by), flag.at) })
        : tag("screen.imported-case.flag-cleared"),
    ),
    wordsSaid(flag.issue),
    small(byAndWhen(String(flag.by), flag.at)),
    flag.cleared === null
      ? null
      : layout("stack", wordsSaid(flag.cleared.reason), small(byAndWhen(String(flag.cleared.by), flag.cleared.at))),
    may && flag.cleared === null
      ? layout(
          "acts",
          act(OPS.clearFlag, {
            key: id,
            tone: "quiet",
            args: ({ reason }) => ({ flag: id, reason }),
            ...told(view, OPS.clearFlag),
          }),
        )
      : null,
    may && hasWords ? expungingWords(view, at, `flag-${id}`, { at: "flag", flag: id }) : null,
  );
}
/** Removing for good what a member wrote on the edition. */
const expungingWords = (
  view: ImportedView,
  at: ReturnType<typeof atOf>,
  key: string,
  what: { readonly at: "flag"; readonly flag: string } | { readonly at: "acceptance"; readonly acceptance: string },
): View =>
  removing(view, key, {
    act: act(OPS.expungeImported, {
      key,
      reason: "asked",
      args: (given) => {
        const why = groundOf(view, given);
        return "missing" in why ? why : { at, what, ...why, reason: given.reason };
      },
      then: ({ written: left }) => view.remember({ ...closed(view), left }),
    }),
  });

const ON_ALL = "edition";
/** Flagging an issue, with the edition as a whole or with one finding of it. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function flagging(view: ImportedView, one: Edition): View | null {
  if (!contributes(view) || view.memory.open !== "flag") return null;
  const [on, issue] = [`${formOf(view, "flag")}-on`, `${formOf(view, "flag")}-issue`];
  const findings = findingsIn(view) ?? [];
  return form(
    courtOver(view, OPS.flagImported),
    field({
      name: on,
      label: "screen.imported-case.flag-on",
      takes: {
        one: [
          { value: ON_ALL, words: said("screen.imported-case.flag-whole") },
          ...findings.map((its) => ({ value: nameOf(its), words: written(its.claim) })),
        ],
      },
      choices: "plain",
    }),
    field({
      name: issue,
      label: "screen.imported-case.flag-issue",
      help: "screen.imported-case.flag-issue-help",
      takes: "lines",
      most: 2000,
      ownWords: true,
    }),
    layout(
      "acts",
      act(OPS.flagImported, {
        tone: "primary",
        reason: "own",
        args: ({ chosen, typed }) => {
          const [which, words] = [chosen(on), typed(issue).trim()];
          if (which === null) return missing("screen.imported-case.flag-on-needed");
          return words === ""
            ? missing("screen.imported-case.flag-issue-needed")
            : { at: atOf(one), finding: which === ON_ALL ? null : which, issue: words };
        },
        ...told(view, OPS.flagImported),
        then: () => view.remember(closed(view, "flag")),
      }),
    ),
  );
}

// ---- the findings ----

/** What a finding differs in, lacks, or isn't shown of it by the check. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
function lacking(view: ImportedView, one: ImportedFinding): ViewPart {
  const { check, gaps } = one;
  const unconfirmed = check?.unconfirmed ?? [];
  const low = check?.beneath.filter(({ result }) => result !== "recreated") ?? [];
  const claimOf = (key: string): View => {
    const claim = findingsIn(view)?.find((other) => other.key === key)?.claim;
    return claim === undefined ? said("screen.published.a-finding-beneath") : written(claim);
  };
  return [
    check === null || check.differs.length === 0
      ? null
      : layout(
          "stack",
          small(strong(said("screen.imported-case.differs"))),
          list(check.differs.map((its) => differsSaid(view, its))),
        ),
    low.length === 0
      ? null
      : layout(
          "stack",
          small(strong(said("screen.imported-case.rests-low"))),
          list(low.map(({ finding, result }) => line(claimOf(finding), recreated(RECREATION[result])))),
        ),
    gaps.all === 0
      ? null
      : layout(
          "stack",
          small(strong(said({ key: "screen.imported-case.lacks", values: { count: gaps.all } }))),
          list(gaps.first.map(({ is }) => gapSaid(view, is))),
          gaps.first.length < gaps.all ? small(said("screen.imported-case.lacks-more")) : null,
        ),
    unconfirmed.length === 0
      ? null
      : fold(
          `unshown-${nameOf(one)}`,
          { key: "screen.imported-case.unshown", values: { count: unconfirmed.length } },
          list(unconfirmed.map((its) => gapSaid(view, its as never))),
        ),
  ];
}

function findingRow(view: ImportedView, of: Case, edition: Edition, one: ImportedFinding): View {
  const acceptance = isAccepted(one) ? one.acceptance : null;
  const open = one.flags.filter(({ cleared }) => cleared === null);
  return row({
    key: nameOf(one),
    mark: withIcon("finding"),
    words: written(one.claim),
    end: recreated(RECREATION[one.mark]),
    beneath: line(
      // canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
      origin({
        by: "elsewhere",
        team: together(teamNamed(of), called(" · "), editionSaid(edition.edition)),
      }),
      said(one.role === "beneath" ? codeWord("import-keeping", "beneath") : codeWord("case-document", one.role)),
      acceptance === null
        ? null
        : origin({
            by: "accepted",
            facts: [byAndWhen(String(acceptance.by), acceptance.at), wordsSaid(acceptance.reason)],
          }),
      acceptance?.stands.is === "suspended" ? changed(codeWord("import.acceptance.stands", "suspended")) : null,
      open.length === 0 ? null : origin({ by: "flagged", facts: open.map(({ issue }) => wordsSaid(issue)) }),
    ),
    says: layout(
      "stack",
      strengthOf(view, one),
      restsOn(view, edition, one),
      lacking(view, one),
      ...one.taken.map(({ by }) => changed("screen.imported-case.taken", said(codeWord("import-keeping", by)))),
      one.flags.length === 0
        ? null
        : layout("stack", ...one.flags.map((flag) => layout("box", flagShown(view, edition, flag)))),
    ),
  });
}

/** Every finding, and those they rest on, in the case's order. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
export function findings(view: ImportedView, of: Case, one: Edition): View {
  const { memory, remember } = view;
  const turned = memory.turned.findings ?? [];
  return section(
    "screen.imported-case.findings",
    state(partOf(view, "findings"), ({ items, next }) => [
      contributes(view) && [one, ...items].some(({ flags }) => flags.some(({ cleared }) => cleared === null))
        ? courtOver(view, OPS.clearFlag)
        : null,
      items.length === 0
        ? note("screen.imported-case.findings-none")
        : layout("sheet", ...items.map((its) => findingRow(view, of, one, its))),
      turning("findings", turned, next, (to) => remember({ turned: { ...memory.turned, findings: to } })),
      one.flags.length === 0
        ? null
        : layout(
            "stack",
            strong(said("screen.imported-case.flags-whole")),
            ...one.flags.map((flag) => layout("box", flagShown(view, one, flag))),
          ),
    ]),
    { means: "screen.imported-case.findings-means" },
  );
}

/** What is done with the case as a whole, each opening its form. */
export function acting(view: ImportedView, one: Edition): View | null {
  if (!contributes(view)) return null;
  const { memory, remember } = view;
  const opening = (which: string, label: Phrase, means: Phrase, tone?: "primary"): View =>
    press({
      key: which,
      label,
      means,
      ...(tone !== undefined && memory.open !== which && { tone }),
      on: memory.open === which,
      ...(which === "accept" && memory.open !== which && { opens: [OPS.acceptImported] }),
      does: () => remember({ open: memory.open === which ? null : which, accepted: null, accepting: String(one.seen) }),
    });
  const read = partOf(view, "findings");
  const hasSome = read.is === "read" && (read.value.items.some(mayBeAccepted) || read.value.next !== null);
  return layout(
    "acts",
    one.checking || one.check === null || !hasSome
      ? null
      : opening("accept", "screen.imported-case.accept", "screen.imported-case.accept-means", "primary"),
    opening("flag", "screen.imported-case.flag", "screen.imported-case.flag-means"),
  );
}

// ---- accepting ----

const LEFT = [
  ...(["did_not_recreate", "gaps_unstated", "only_beneath", "accepted_already", "not_asked"] as const),
] satisfies readonly LeftOut[];

/** What accepting came to: how many it took, and which it left out and why. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export function acceptedNow(view: ImportedView): View | null {
  const { accepted } = view.memory;
  if (accepted === null) return null;
  const claimOf = (finding: string): View => {
    const claim = findingsIn(view)?.find((one) => one.ref.finding === finding)?.claim;
    return claim === undefined ? said("screen.published.a-finding-beneath") : written(claim);
  };
  return layout(
    "box",
    strong(said({ key: "screen.imported-case.accepted-count", values: { count: accepted.counts.accepted } })),
    ...LEFT.filter((why) => accepted.counts[why] > 0).map((why) =>
      layout(
        "stack",
        small(
          said(codeWord("import.acceptance-given", why)),
          space,
          said({ key: "screen.imported-case.left-count", values: { count: accepted.counts[why] } }),
        ),
        list(accepted.left.filter((one) => one.why === why).map((one) => claimOf(String(one.finding.finding)))),
      ),
    ),
  );
}

/** Accepting what recreated: the findings chosen, or all of them; what follows from each gap; what was checked; and how
 *  the member is credited. Those that didn't recreate are listed and can't be chosen. */
// canon:nzqapm — Import, recreation and acceptance
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function accepting(view: ImportedView, one: Edition): View | null {
  if (!contributes(view) || view.memory.open !== "accept") return null;
  const name = formOf(view, "accept");
  const [which, checked, credit] = [`${name}-which`, `${name}-checked`, `${name}-credit`];
  const seen = view.memory.accepting ?? String(one.seen);
  const read = partOf(view, "findings");
  if (read.is !== "read") return unreadSaid(read);
  const may = read.value.items.filter(mayBeAccepted);
  const not = read.value.items.filter(({ mark }) => mark === "did_not_recreate");
  const gaps = gapsIn(view);
  const all = toldTogether(gaps.all, `${name}-gap`);
  const taking = (findings: "all" | "ticked"): View =>
    act(OPS.acceptImported, {
      key: findings,
      label: findings === "all" ? "screen.imported-case.accept-all" : "screen.imported-case.accept-ticked",
      ...(findings === "ticked" && { tone: "primary" as const }),
      args: (given) => {
        // One ticked that may be accepted no more, or stands on another page, isn't there to be unticked.
        const ticked = given.ticked(which).filter((name) => may.some((its) => nameOf(its) === name));
        if (findings === "ticked" && ticked.length === 0) return missing("screen.imported-case.accept-needed");
        // The gaps of a finding with more than are told beside it are judged by the act, which names it.
        const theirs = new Set(
          may
            .filter((its) => ticked.includes(nameOf(its)))
            .flatMap(({ gaps: { first } }) => first.map(({ gap }) => String(gap))),
        );
        const stated = gapsStated(all, given, ({ gap }) => findings === "ticked" && theirs.has(String(gap)));
        if ("missing" in stated) return stated;
        const [says, level] = [given.typed(checked).trim(), levelIn(given.chosen(credit))];
        if (says === "") return missing("screen.imported-case.checked-needed");
        return level === null
          ? missing("screen.imported-case.credit-needed")
          : {
              ...{ at: atOf(one), seen, findings: findings === "all" ? ("all" as const) : ticked },
              ...{ gaps: stated, checked: says, reason: given.reason, credit: level },
            };
      },
      first: async (args, _, send) =>
        (await isAsShown(view, atOf(one), send, true)) ? args : missing("screen.imported-case.not-as-shown"),
      ...told(view, OPS.acceptImported),
      then: ({ written: accepted }) => view.remember({ ...closed(view, "accept"), accepted }),
    });
  return form(
    courtOver(view, OPS.acceptImported),
    seen === one.seen
      ? null
      : movedSince(() => view.remember({ accepting: String(one.seen) }), "screen.imported-case.moved"),
    small(said(codeWord("import", one.limit))),
    field({
      name: which,
      label: "screen.imported-case.accept-which",
      takes: {
        any: may.map((its) => ({
          value: nameOf(its),
          words: together(written(its.claim), space, recreated(RECREATION[its.mark])),
        })),
      },
      choices: "plain",
    }),
    read.value.next === null ? null : small(said("screen.imported-case.accept-page")),
    not.length === 0
      ? null
      : layout(
          "stack",
          small(said("screen.imported-case.accept-not")),
          list(not.map((its) => together(written(its.claim), space, recreated("not_recreated")))),
        ),
    all.length === 0 ? null : small(said("screen.imported-case.gaps-say")),
    ...gapFields(view, all),
    unreadSaid(partOf(view, "gaps")),
    gaps.isWhole || partOf(view, "gaps").is !== "read" ? null : note("screen.imported-case.gaps-part"),
    gaps.isWhole || gaps.all.length === 0
      ? null
      : layout(
          "acts",
          press({
            key: "gaps",
            label: "screen.imported-case.gaps-more",
            means: "screen.imported-case.gaps-more-means",
            tone: "quiet",
            does: () => view.remember({ gapPages: view.memory.gapPages + PAGES }),
          }),
        ),
    field({
      name: checked,
      label: "screen.imported-case.checked",
      help: "screen.imported-case.checked-help",
      takes: "lines",
      most: 2000,
      ownWords: true,
    }),
    levelField(view, credit, {
      label: "screen.imported-case.credit",
      help: "screen.imported-case.credit-help",
      evidence: false,
    }),
    layout("acts", taking("ticked"), taking("all")),
    small(said("screen.imported-case.accept-all-says")),
  );
}

// ---- what is accepted ----

type Accepted = NonNullable<ImportedFinding["acceptance"]>;
function acceptanceShown(one: Accepted): ViewPart {
  const { stands } = one;
  return [
    small(said(codeWord("import.acceptance-given", "accepted")), called(" · "), byAndWhen(String(one.by), one.at)),
    stands.is === "in_force"
      ? null
      : layout(
          "stack",
          small(
            strong(said(codeWord("import.acceptance.stands", stands.is))),
            space,
            stands.is === "suspended" ? moment(stands.since) : byAndWhen(String(stands.by), stands.at),
          ),
          stands.is === "withdrawn" ? wordsSaid(stands.reason) : null,
        ),
    wordsSaid(one.reason),
    small(said("screen.imported-case.checked-was"), space, wordsSaid(one.checked)),
    ...one.gaps.map(({ says }) => small(said("screen.imported-case.gap-was"), space, wordsSaid(says))),
    small(said("screen.imported-case.credit-was"), space, said(codeWord("basis", one.credit))),
    ...one.kept.map((kept) =>
      small(
        said("screen.imported-case.kept"),
        space,
        byAndWhen(String(kept.by), kept.at),
        called(" · "),
        wordsSaid(kept.reason),
      ),
    ),
  ];
}

/** What the team accepted of it; what moved since, to be kept or withdrawn over; and withdrawing. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
export function acceptances(view: ImportedView, one: Edition): View {
  const { memory, remember } = view;
  const read = partOf(view, "findings");
  const at = atOf(one);
  const may = contributes(view);
  return section(
    "screen.imported-case.accepted",
    state(read, ({ items, next }) => {
      const all = items.filter(({ acceptance }) => acceptance !== null);
      const standing = all.filter(isAccepted);
      if (all.length === 0)
        return note(
          next === null && (memory.turned.findings ?? []).length === 0
            ? "screen.imported-case.accepted-none"
            : "screen.imported-case.accepted-none-here",
        );
      const raised = standing.filter(
        ({ acceptance }) => (acceptance?.raised.length ?? 0) + (acceptance?.unstated.length ?? 0) > 0,
      );
      const found = [
        ...new Map(
          raised.flatMap(({ acceptance }) => acceptance?.unstated ?? []).map((gap) => [String(gap.gap), gap]),
        ).values(),
      ];
      const gaps = toldTogether(found, `${formOf(view, "keep")}-gap`);
      const moves = [
        ...new Map(
          raised.flatMap(({ acceptance }) => acceptance?.raised ?? []).map((move) => [JSON.stringify(move), move]),
        ).values(),
      ];
      const which = formOf(view, "withdraw");
      const isOpen = memory.open === "withdraw";
      const written_ = new Set<string>();
      return [
        layout(
          "sheet",
          ...all.map((its) => {
            const { acceptance } = its;
            // The words are those of the act, which its findings share, so they are removed by the first of them.
            const id = String(acceptance?.acceptance);
            const isFirst = !written_.has(id);
            written_.add(id);
            const hasWords =
              acceptance !== null &&
              [acceptance.reason, acceptance.checked, ...acceptance.gaps.map(({ says }) => says)].some(
                (words) => typeof words === "string",
              );
            return row({
              key: nameOf(its),
              mark: withIcon("accepted"),
              words: written(its.claim),
              end: recreated(RECREATION[its.mark]),
              says: layout(
                "stack",
                acceptance === null ? null : acceptanceShown(acceptance),
                may && isFirst && hasWords
                  ? expungingWords(view, at, `acceptance-${id}`, { at: "acceptance", acceptance: id })
                  : null,
              ),
            });
          }),
        ),
        raised.length === 0
          ? null
          : layout(
              "box",
              strong(said("screen.imported-case.raised")),
              ...moves.map(moveSaid),
              ...(may
                ? [
                    form(
                      courtOver(view, OPS.keepAcceptance),
                      ...gapFields(view, gaps),
                      layout(
                        "acts",
                        act(OPS.keepAcceptance, {
                          args: (given) => {
                            const stated = gapsStated(gaps, given, () => true);
                            return "missing" in stated
                              ? stated
                              : { at, seen: String(one.seen), gaps: stated, reason: given.reason };
                          },
                          first: async (args, _, send) =>
                            (await isAsShown(view, at, send, false))
                              ? args
                              : missing("screen.imported-case.not-as-shown"),
                          ...told(view, OPS.keepAcceptance),
                          then: () => remember(formDone(view, "keep")),
                        }),
                      ),
                    ),
                  ]
                : [list(found.map(({ is }) => gapSaid(view, is)))]),
            ),
        !may || standing.length === 0
          ? null
          : !isOpen
            ? layout(
                "acts",
                press({
                  key: "withdraw",
                  label: "screen.imported-case.withdraw",
                  means: "screen.imported-case.withdraw-means",
                  does: () => remember({ open: "withdraw" }),
                }),
              )
            : form(
                courtOver(view, OPS.withdrawAcceptance),
                small(said("screen.imported-case.withdraw-says")),
                field({
                  name: which,
                  label: "screen.imported-case.withdraw-which",
                  takes: { any: standing.map((its) => ({ value: nameOf(its), words: written(its.claim) })) },
                  choices: "plain",
                }),
                layout(
                  "acts",
                  act(OPS.withdrawAcceptance, {
                    args: ({ ticked, reason }) => {
                      const chosen = ticked(which).filter((name) => standing.some((its) => nameOf(its) === name));
                      return chosen.length === 0
                        ? missing("screen.imported-case.withdraw-needed")
                        : { at, findings: chosen, reason };
                    },
                    ...told(view, OPS.withdrawAcceptance),
                    then: () => remember(closed(view, "withdraw")),
                  }),
                  act(OPS.withdrawAcceptance, {
                    key: "all",
                    label: "screen.imported-case.withdraw-all",
                    args: ({ reason }) => ({ at, findings: "all" as const, reason }),
                    ...told(view, OPS.withdrawAcceptance),
                    then: () => remember(closed(view, "withdraw")),
                  }),
                ),
              ),
      ];
    }),
    { means: "screen.imported-case.accepted-means" },
  );
}
