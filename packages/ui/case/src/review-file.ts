// A review copy as a file somebody can keep: one page of the web that holds everything itself, with its stamp repeated on
// every page it prints to, and at its end the very text that the stamp is over, so that anybody can check it.

import { codeWord, say, type WordKey } from "@civicsmith/edge-words";
import type { CaseRule, LeftOutThing, StatementKind } from "@civicsmith/slice-case-document";
import { thingCalled, thingsUnnamed } from "@civicsmith/slice-case-facts";
import { dayWithin, materialTitle } from "@civicsmith/ui-published";
import { NO_SHEET } from "./case-home.ts";
import { type Evidence, factsOf } from "./case-seen.ts";
import { numberIn } from "./left-out-stated.ts";
import { inTelling, isReadingTold, type Open, piecesOf } from "./open-said.ts";
import type { Answer } from "./ops.ts";
import { type Entered, enteredSaid } from "./parts.ts";

type Exported = Answer<"exportReviewCopy">;
type Copy = Exported["file"]["copy"];
type Sentence = NonNullable<Exported["file"]["copy"]["statement"]>["sentences"][number];

const ESCAPES: Readonly<Record<string, string>> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
/** Words of anybody's as they are read, never as the page's own. */
const safe = (text: string): string => text.replace(/[&<>"]/g, (one) => ESCAPES[one] ?? one);
const word = (key: WordKey, values?: Readonly<Record<string, string | number>>): string =>
  safe(say(values === undefined ? { key } : { key, values }, null));
/** A day or a month written out, as the published page writes it; a time stands as it is held. */
const dayIn = (value: string): string => {
  const day = dayWithin(value);
  return typeof day === "string" ? day : say(day, null);
};
const whenSaid = (at: string): string => `${at.slice(0, 10)} ${at.slice(11, 16)} UTC`;
const listed = (all: readonly string[]): string =>
  all.length === 0 ? "" : `<ul>${all.map((one) => `<li>${one}</li>`).join("")}</ul>`;
const part = (title: string, body: string): string => (body === "" ? "" : `<h2>${title}</h2>${body}`);
const MARKED_AS: Readonly<Record<Exclude<Sentence["as"], "fact">, WordKey>> = {
  opinion: "screen.published.mark-opinion",
  question: "screen.published.mark-question",
  own_reason: "screen.published.mark-own_reason",
  commentary: codeWord("case-drafts", "commentary"),
  narrative: codeWord("case-drafts", "narrative"),
};
// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
const saidIn = (all: readonly Sentence[] | null | undefined): string =>
  (all ?? [])
    .map(({ text, as, framed }) => {
      const marked = as === "fact" ? "" : `<b>${word(MARKED_AS[as])}:</b> `;
      return `<p>${marked}${safe(text)}${framed ? ` ${small(`(${word("screen.case.framed")})`)}` : ""}</p>`;
    })
    .join("");
const small = (text: string): string => `<small>${text}</small>`;
const para = (text: string): string => `<p>${text}</p>`;

/** The stamp: the fingerprint of the text, its date, its author, the project's bar on both axes, and who the team is. */
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
function stampOf({ stamp }: Exported): string {
  const { sha256, date, author, bar, identity, matterStake } = stamp;
  const { team, stake } = identity;
  const teamName =
    typeof team === "string"
      ? word("screen.review-copy.file-team-untold")
      : [...(team.displayName === null ? [] : [team.displayName]), team.slug].join(" · ");
  const axes = (["capture", "connection"] as const).map(
    (axis) => `${word(codeWord("basis", axis))} ${safe(bar?.[axis] ?? word("screen.published.bar-unset"))}`,
  );
  const credit = "name" in author ? safe(author.name) : word("screen.published.credit-team");
  return [
    `<strong>${word("screen.review-copy.mark")}</strong>`,
    `${word("screen.review-copy.stamp-fingerprint")} <code>${safe(sha256)}</code>`,
    `${word("screen.review-outside.changed")} ${whenSaid(date)}`,
    `${word("screen.review-copy.stamp-author")} ${credit}, ${safe(teamName)}`,
    bar === null ? word("screen.published.bar-none") : `${word("screen.published.bar")} ${axes.join(", ")}`,
    ...[stake, matterStake].flatMap((one) =>
      one === null ? [] : [`${word("screen.review-copy.stamp-stake")} ${safe(one.says)}`],
    ),
  ].join("<br>");
}

/** A finding of the evidence by what it claims. */
const findingNamed = (facts: Pick<Evidence, "chain"> | null, key: string): string =>
  safe(facts?.chain?.find((one) => one.key === key)?.claim ?? word("screen.case.a-finding"));
/** What one side says, and, of an amount that the words cited for it, or for the figure it rests on, were found not to have,
 *  whose word it is. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
const sideSaid = (side: { readonly says: string } & Entered): string => {
  const entered = enteredSaid(side);
  return entered === null ? safe(side.says) : `${safe(side.says)} ${safe(say(entered, null))}`;
};
/** Each contradiction the case would disclose, with both sides as the evidence states them. */
// canon:kz6rn4 — The disclosure is stated and attributed
const tensionsIn = (facts: Evidence | null): string =>
  listed(
    (facts?.contradictions ?? []).map(({ findings, standing, sides: [first, second], publisherSays, acknowledged }) =>
      [
        findings.map((key) => findingNamed(facts, key)).join(", "),
        word(codeWord("case-document", standing)),
        `${word("screen.published.side-one")}: ${sideSaid(first)}`,
        ...(second === undefined
          ? []
          : [
              `${word("screen.published.side-other")}: ${
                "says" in second ? sideSaid(second) : word("screen.published.side-not-carried")
              }`,
            ]),
        ...(publisherSays === null ? [] : [`${word("screen.published.publisher-says")}: ${safe(publisherSays)}`]),
        ...(acknowledged === null ? [word("screen.case.not-acknowledged")] : []),
      ].join("<br>"),
    ),
  );
const peopleIn = (facts: Evidence | null): string =>
  listed(
    (facts?.people ?? []).map(
      ({ name, title, basis }) =>
        `${safe([name, title].filter(Boolean).join(", "))} · ${word(codeWord("case-document", basis))}`,
    ),
  );

/** What isn't in the copy, so that nothing left out is taken for nothing there. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:8ghvb1 — Undetermined is a first-class answer
const goneFrom = ({ drawn, absent, unshown, covered, evidence }: Copy): string => {
  const undrawn = evidence?.undrawn ?? [];
  return listed([
    ...(drawn.drawn ? [] : [word(codeWord("review-copies", drawn.why))]),
    ...(drawn.drawn && drawn.moved.length > 0 ? [word("screen.case.drawn-moved")] : []),
    ...(absent.length === 0 ? [] : [word("screen.review-copy.absent", { count: absent.length })]),
    ...(undrawn.length === 0
      ? []
      : [
          `${word("screen.review-copy.undrawn")} ${undrawn
            .map((one) => word(codeWord("review-copies.evidence-part", one)))
            .join(", ")}`,
        ]),
    ...unshown.map((one) => word(codeWord("review-copies", one))),
    ...covered.map(
      ({ part: of, why }) => `${word(codeWord("case-drafts", of))}: ${word(codeWord("review-copies", why))}`,
    ),
  ]);
};

/** A document of the evidence by what the published page calls it. */
const documentNamed = (facts: Pick<Evidence, "materials"> | null, sha256: string): string => {
  const held = facts?.materials?.find((one) => one.sha256 === sha256);
  const title = held === undefined ? ({ key: "screen.published.a-document" } as const) : materialTitle(held);
  return safe(typeof title === "string" ? title : say(title, null));
};
/** Each duty that a finding rests on whose law or order ended first, and each prohibition whose law or order ended: that it
 *  did; and each of the two that an exception excused; and which documents show that. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export const dutiesEnded = (facts: Pick<Evidence, "chain" | "materials"> | null, key: string): readonly string[] =>
  (facts?.chain?.find((one) => one.key === key)?.legs ?? []).flatMap((leg) => {
    if (!("occurrence" in leg)) return [];
    const { duty, owedBy, ended, forbidden, excused } = leg.occurrence;
    const over = forbidden ? "screen.published.forbidden-ended" : "screen.published.due-ended";
    const of = forbidden ? `${word("screen.published.forbidden-to")} ${safe(owedBy)} · ${safe(duty)}` : safe(duty);
    const shown = (says: string, by: readonly string[]): readonly string[] =>
      by.length === 0 ? [] : [`${says} ${by.map((one) => documentNamed(facts, one)).join("; ")}`];
    const spared =
      excused?.exception == null
        ? word("screen.published.excused-untold")
        : `${word("screen.published.excused")} ${safe(excused.exception)}`;
    return [
      ...(ended === undefined
        ? []
        : [
            `${of}: ${word(ended.exact ? over : `${over}-latest`, { day: dayIn(ended.lastDay) })}`,
            ...shown(word("screen.published.ended-shown"), ended.shownIn),
          ]),
      ...(excused === undefined
        ? []
        : [`${of}: ${spared}`, ...shown(word("screen.published.excused-shown"), excused.shownIn)]),
    ];
  });

function findingsIn(facts: Evidence | null): string {
  return listed(
    (facts?.findings ?? []).map(({ key, role, strength }) => {
      const grades = (["capture", "connection", "testimony"] as const).flatMap((axis) => {
        const one = strength[axis];
        // Testimony stands only where there is any; of the two others it is said that one isn't known.
        if (one.state === "unrated" && axis === "testimony") return [];
        const how =
          one.state === "graded"
            ? safe(one.letter) + (one.sourceWithheld ? ` (${word("screen.published.source-withheld")})` : "")
            : word(one.state === "unrated" ? "screen.case.axis-unrated" : "screen.published.axis-undetermined");
        return [`${word(codeWord("basis", axis))} ${how}`];
      });
      const line = [findingNamed(facts, key), word(codeWord("case-document", role)), ...grades].join(" · ");
      return [line, ...dutiesEnded(facts, key)].join("<br>");
    }),
  );
}

/** The acts that the draft sets beside rules, in the sentences of the page; and what was left out of them. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
function actsIn(facts: Evidence | null): string {
  if (facts === null || facts.determinations == null) return para(word("screen.published.rule-not-drawn"));
  const { rules: named = [] } = facts.leftOut ?? {};
  const portionOf = (portion: string | null): readonly string[] =>
    portion === null ? [] : [word("screen.published.against-portion", { portion })];
  const said = (rule: CaseRule): string =>
    "none" in rule
      ? rule.none === "overridden"
        ? word("screen.published.rule-none-overridden", { by: rule.overriddenBy.join("; ") })
        : word(`screen.published.rule-none-${rule.none}`)
      : word("screen.published.rule-states", { says: rule.says });
  const acts = facts.determinations.map(({ act, rules }, at) =>
    rules === undefined
      ? ""
      : `<h3>${[safe(act.what), safe(thingCalled({ name: act.office, numbers: act.named.office.numbers })), act.when === null ? word("screen.published.no-date") : safe(dayIn(act.when.value))].join(" · ")}</h3>` +
        listed([
          ...(thingsUnnamed(act.named).length === 0
            ? []
            : [word("screen.published.act-more", { names: thingsUnnamed(act.named).join("; ") })]),
          // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
          ...(act.numbersFrom ?? []).map(({ value: number, paper }) =>
            paper === null
              ? word("screen.published.act-number_unnamed", { number })
              : `${word("screen.published.act-number_from", { number })} ${thingNamed(paper)}`,
          ),
          ...rules.map((rule) =>
            [
              `<strong>${safe(rule.citedAs)}</strong>`,
              ...portionOf(rule.portion),
              said(rule),
              ...(rule.before === undefined
                ? []
                : [word(`screen.published.rule-before-${rule.before.reads}`, { edition: rule.before.edition })]),
              ...(rule.words === null ? [word("screen.published.rule-words_not_given")] : []),
              ...rule.rows.map(
                ({ requires, did }) =>
                  `${word("screen.published.rule-requires", { requires })} ${
                    did === null
                      ? word("screen.published.rule-done_not_shown")
                      : word("screen.published.rule-done", { says: did.says })
                  }`,
              ),
              ...(rule.open === undefined ? [] : openIn(rule.open)),
            ].join("<br>"),
          ),
          ...named
            .filter((one) => one.at === at)
            .map(({ citedAs, portion, part: its }) =>
              [
                word("screen.published.rule-left_out_against", { cited_as: citedAs }),
                ...portionOf(portion),
                its === null
                  ? word("screen.published.rule-whole")
                  : word("screen.published.rule-part", {
                      speaks_of: its.speaksOf,
                      not_looked_at: its.notLookedAt.join("; "),
                    }),
              ].join(" "),
            ),
        ]),
  );
  return acts.join("");
}

/** What the team says of a rule's open words, a line each. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
const openIn = (open: Open): readonly string[] => [
  word("screen.published.rule-open", { words: piecesOf(open.words) }),
  word("screen.published.rule-open-whose"),
  ...inTelling(open.says).map(({ is, says }) => word(`screen.published.rule-open-${is}`, { says })),
  ...(isReadingTold(open) ? [] : [word("screen.published.rule-open-no_reading")]),
  ...(open.unsettledOn === null
    ? []
    : [word("screen.published.rule-open-unsettled", { day: dayIn(open.unsettledOn) })]),
];

/** A place in a document: cells of a file of one table by theirs, and any other as its reader names it. */
const placeNamed = (place: NonNullable<Extract<LeftOutThing, { readonly is: "document" }>["place"]>): string =>
  "sheet" in place && place.sheet === NO_SHEET
    ? place.kind === "sheet-range"
      ? word("screen.document.cells", { cells: place.range })
      : word("screen.document.cell", { cell: place.cell })
    : safe(place.ref);
/** What a thing that the case doesn't hold is called. */
function thingNamed(thing: LeftOutThing): string {
  if (thing.is === "published_finding")
    return word("screen.published.left_out-published", { case: thing.case, edition: thing.edition });
  if (thing.is === "document")
    return [safe(thing.title), ...(thing.place === null ? [] : [placeNamed(thing.place)])].join(" · ");
  const { citedAs, portion } = thing;
  return [safe(citedAs), ...(portion === null ? [] : [word("screen.published.left_out-portion", { portion })])].join(
    " · ",
  );
}
/** What Civicsmith states was left out, or was suggested and set aside, beneath the author's own statement; what it
 *  states of a rule stands with the act. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function besideIt(facts: Pick<Evidence, "leftOut" | "findings" | "chain" | "materials"> | null): string {
  const left = facts?.leftOut ?? null;
  if (left === null) return "";
  const against = (finding: string): string =>
    `${word("screen.published.left_out-against")}: ${findingNamed(facts, finding)}`;
  const all = [
    ...left.evidence.map(({ finding, thing }) =>
      [against(finding), thingNamed(thing), word("screen.published.left_out-evidence")].join("<br>"),
    ),
    // canon:xpbt1b — What would fall due after its source ended is no longer owed
    ...left.ends.map(({ finding, leg, thing }) => {
      const number = numberIn(facts, finding);
      const says = word("screen.published.left_out-end", { leg: leg + 1, finding: number });
      return [
        ...(typeof number === "number" ? [] : [findingNamed(facts, finding)]),
        `${says} ${thingNamed(thing)}.`,
      ].join("<br>");
    }),
    ...(left.others ? [word("screen.published.rule-left_out_others")] : []),
    // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
    ...left.events.map(({ when, what, source }) =>
      [
        `${word("screen.published.left_out-event")} ${when === null ? word("screen.published.no-date") : safe(dayIn(when.value))}: ${safe(what)}`,
        documentNamed(facts, source.material),
      ].join("<br>"),
    ),
    ...left.suggestions.map(({ finding, by, claim, things, reason }) =>
      [
        against(finding),
        word(`screen.published.left_out-by_${by}`),
        ...(claim === null ? [] : [`${word("screen.published.left_out-claims")} ${safe(claim)}`]),
        ...things.map(({ thing, says }) =>
          [
            `${thingNamed(thing)}.`,
            ...(says === null ? [] : [`${word("screen.published.left_out-says")} ${safe(says)}`]),
          ].join(" "),
        ),
        reason === null
          ? word("screen.published.left_out-no_reason")
          : `${word("screen.published.left_out-reason")} ${safe(reason)}`,
      ].join("<br>"),
    ),
    ...(left.othersAside ? [word("screen.published.left_out-others_aside")] : []),
  ];
  return all.length === 0
    ? ""
    : `<h3>${word("screen.published.left_out-title")}</h3>${para(small(word("screen.published.left_out-whose")))}${listed(all)}`;
}

const STYLE =
  "body{font:16px/1.5 serif;max-width:46em;margin:0 auto;padding:1em}table{width:100%;border-collapse:collapse}" +
  "td{padding:0}thead td{font:12px/1.4 sans-serif;border-bottom:1px solid;padding:0 0 .5em}" +
  "pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px}code{overflow-wrap:anywhere}";

/** The file of a review copy, and what it is called. The head of a table is printed again on every page, so the stamp
 *  stands in one that holds the whole. */
// canon:5fbtte — Only a member may export a review copy to a file, stamped on every page, without the recipients or their comments
// canon:zds795 — The statement of what was left out leads the review copy
export function fileOf(given: Exported): { readonly name: string; readonly text: string } {
  const { copy } = given.file;
  const { statement, words, missing, edition } = copy;
  const facts = factsOf(copy);
  const title = words.title === null ? word("screen.case.untitled") : safe(words.title);
  /** A part's words; that it began as the assistant's draft; or that it was removed for good, or nobody wrote it. */
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  const written = (name: "account" | StatementKind, all: readonly Sentence[] | null | undefined) =>
    (copy.removed.includes(name)
      ? para(word("screen.shell.expunged"))
      : all == null
        ? para(word("screen.case.not-written"))
        : saidIn(all)) +
    (copy.began.some((one) => one.part === name) ? para(small(word("screen.case.began-machine"))) : "");
  const heading = (name: Parameters<typeof codeWord<"case-document">>[1]): string =>
    word(codeWord("case-document", name));
  const body = [
    `<h1>${title}</h1>`,
    `<p>${word("screen.review-copy.marking")}</p>`,
    part(
      heading("left_out"),
      (statement === null
        ? para(word(copy.removed.includes("left_out") ? "screen.shell.expunged" : "screen.case.left-out-none"))
        : saidIn(statement.sentences) +
          listed(statement.exclusions.map(({ what, why }) => `${safe(what)}: ${safe(why)}`))) + besideIt(facts),
    ),
    part(
      word("screen.review-copy.missing"),
      listed(missing.missing.map(({ check }) => word(codeWord("review-copies", check)))) +
        (missing.judged === "undetermined" ? `<p>${word("screen.case.needs-untold")}</p>` : "") +
        (missing.more ? `<p>${word("screen.review-outside.missing-more")}</p>` : "") +
        (missing.judged === "whole" && !missing.more && missing.missing.length === 0
          ? `<p>${word("screen.case.needs-nothing")}</p>`
          : ""),
    ),
    part(word("screen.review-copy.file-gone"), goneFrom(copy)),
    part(heading("scope"), written("scope", words.statements.scope)),
    part(heading("says"), written("says", words.statements.says)),
    part(heading("why_this_subject"), written("why_this_subject", words.statements.why_this_subject)),
    part(
      heading("findings"),
      facts?.findings == null ? para(word("screen.review-outside.evidence-none")) : findingsIn(facts),
    ),
    part(word("screen.published.acts"), actsIn(facts)),
    part(heading("account"), written("account", words.account)),
    part(heading("acknowledgment"), written("acknowledgment", words.statements.acknowledgment)),
    edition === "first" ? "" : part(heading("what_changed"), written("what_changed", words.statements.what_changed)),
    part(word("screen.case.tensions"), tensionsIn(facts)),
    part(heading("people"), peopleIn(facts)),
    `<p>${word(codeWord("review-copies", given.file.leftOut))}</p>`,
    part(
      word("screen.review-copy.file-whole"),
      `<p>${word("screen.review-copy.file-whole-says")}</p><pre>${safe(given.text)}</pre>`,
    ),
  ].join("");
  const of = edition === "first" ? "" : `-${edition.case}-${edition.edition}`;
  return {
    name: `review-copy${of}-${given.stamp.sha256.slice(0, 8)}.html`,
    text:
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${STYLE}</style></head>` +
      `<body><table><thead><tr><td>${stampOf(given)}</td></tr></thead><tbody><tr><td>${body}</td></tr></tbody></table>` +
      "</body></html>",
  };
}
