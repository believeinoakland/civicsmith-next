// The templates that letters begin from: Civicsmith's starter ones and the team's own, each version with who wrote it, what
// it was made from, its reviews and the label it carries until a lawyer has reviewed it; keeping a letter as one; and a
// team's own put in use, taken out and retired.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  expunged,
  field,
  fold,
  form,
  gap,
  layout,
  list,
  type Missing,
  moment,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  section,
  state,
  strong,
  tag,
  together,
  type View,
} from "@civicsmith/ui-shell";
import type { Action } from "./action-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  asDrafted,
  asked,
  courtBefore,
  joined,
  line,
  note,
  small,
  space,
  valueOf,
  worded,
  wordedOrNone,
  wordsOf,
} from "./parts.ts";
import { kindSaid } from "./shown.ts";
import { asItReads, needsReview, prose } from "./text-parts.ts";
import type { Blank, Text, TextView } from "./text-seen.ts";

type Read = Answer<"readTemplate">;
type Version = Read["versions"][number];
type Listed = Read["template"];
type Review = Version["reviews"][number];
const missing = (key: Phrase): Missing => ({ missing: key });
/** The most of a title or a name, and of notes and a review (`ACTION_TEXT_MAX` of `slice/action`). */
const [LINE, LONG] = [500, 2_000];

// ---- one version ----

const whoSaid = (by: Version["by"]): View =>
  called(typeof by === "string" ? by : String((by as { named: string }).named));
const marked = (words: Version["words"] | NonNullable<Version["notes"]>, shown: View): View =>
  "profile" in words ? shown : asDrafted(words, shown);
const proseOf = (words: NonNullable<Version["notes"]>): View => {
  const all = "profile" in words ? words.profile : words.words;
  return marked(words, layout("passage", all === null ? expunged : together(...prose(all))));
};

function reviewSaid({ by, asLawyer, found, looked, whole, says, recordedBy, at }: Review, nth: number): View {
  const who =
    typeof by === "string"
      ? called(by)
      : by.named === null
        ? said("screen.send.reviewer-gone")
        : joined([by.named, by.of, by.credential].map((one) => (one === null ? null : called(one))));
  const told = (one: Review["looked"]): View => (typeof one === "string" ? called(one) : wordsOf(one));
  return row({
    key: `review-${nth}`,
    words: line(
      strong(said(codeWord("filing-templates", found))),
      who,
      asLawyer ? said("screen.send.as-lawyer") : null,
    ),
    beneath: line(
      said(whole ? "screen.send.looked-whole" : "screen.send.looked-part"),
      moment(at),
      recordedBy === null ? null : said({ key: "screen.send.recorded-by", values: { member: String(recordedBy) } }),
    ),
    says: together(paragraph(told(looked)), says === null ? null : paragraph(told(says))),
  });
}

/** A version of a template whole: its words with its blanks, who wrote it, what it rests on, and its reviews.
 *  `blanks` are what the record gives for the letter that is begun from it, where one is. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export function templateShown(
  versions: readonly Version[],
  version: number,
  blanks: readonly Blank[] | null = null,
): View {
  const one = versions.find((some) => some.version === version);
  if (one === undefined) return small(said("screen.send.version-gone"));
  const { template, words, notes, by, from, contributors, reviews, at, sources, approvedBy } = one;
  const all = "profile" in words ? words.profile : words.words;
  return layout(
    "stack",
    all === null ? marked(words, layout("passage", expunged)) : asItReads(all, blanks, (body) => marked(words, body)),
    small(
      line(
        together(said("screen.send.written-by"), space, whoSaid(by)),
        at === null ? null : moment(at),
        contributors.length === 0
          ? null
          : together(said("screen.send.with"), space, joined(contributors.map((who) => whoSaid(who)))),
        approvedBy === null ? null : together(said("screen.send.approved-by"), space, called(approvedBy)),
      ),
    ),
    from === null
      ? null
      : small(
          said("screen.send.made-from"),
          space,
          "withheld" in from
            ? gap("withheld")
            : "text" in from
              ? said("screen.send.made-from-letter")
              : from.template === template
                ? said({ key: "screen.send.version-n", values: { version: from.version } })
                : said("screen.send.made-from-template"),
        ),
    notes === null ? null : fold(`notes-${version}`, codeWord("filing-templates", "notes"), proseOf(notes)),
    sources.length === 0
      ? null
      : fold(
          `sources-${version}`,
          "screen.send.sources",
          list(sources.map(({ citation, basis }) => together(called(citation), space, small(called(basis))))),
        ),
    reviews.length === 0
      ? small(said("screen.send.reviews-none"))
      : together(small(said("screen.send.reviews")), layout("sheet", ...reviews.map(reviewSaid))),
  );
}

// ---- keeping a letter as a template ----

/** Keeps the latest version of a letter that somebody approved as the first version of a template of the team's. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export function keepingAsTemplate(view: TextView, action: Action, text: Text): View | null {
  const { memory, remember, readings } = view;
  const { words } = text.words;
  if (words === null || text.approvedBy.length === 0 || !view.offers(OPS.writeTemplate)) return null;
  const before = courtBefore(readings.court, OPS.writeTemplate.name);
  const uses = action.tier.ofKind === "not_without_counsel" ? (["brief"] as const) : (["send", "brief"] as const);
  const use = uses.find((one) => one === memory.use);
  return section(
    "screen.send.keep-template",
    form(
      note(said("screen.send.keep-template-says")),
      field({
        name: "template-title",
        label: "screen.send.template-title",
        help: "screen.send.template-title-help",
        takes: "line",
        most: LINE,
      }),
      field({
        name: "template-use",
        label: "screen.send.template-use",
        takes: {
          one: uses.map((value) => ({
            value,
            words: said(codeWord("filing-templates", value)),
          })),
        },
        choices: "plain",
        atOnce: { stands: memory.use, choose: (use) => remember({ use }) },
      }),
      field({
        name: "template-notes",
        label: "screen.send.template-notes",
        help: "screen.send.template-notes-help",
        takes: "lines",
        most: LONG,
        ownWords: true,
      }),
      inUseField("template-in-use"),
      before.note,
      act(OPS.writeTemplate, {
        key: "keep",
        label: "screen.send.template-keep",
        args: ({ typed, chosen }) => {
          const title = typed("template-title").trim();
          const inUse = chosen("template-in-use");
          if (title === "") return missing("screen.send.template-title-needed");
          if (use === undefined) return missing("screen.send.template-use-needed");
          if (inUse === null) return missing("screen.send.in-use-needed");
          return {
            of: { title, kind: String(action.kind), use, purpose: null, profiles: null },
            words: { words, drafted: text.words.drafted },
            notes: wordedOrNone(typed("template-notes")),
            from: { text: String(text.text) },
            inUse: inUse === "yes",
          };
        },
        ...before.after,
        then: () => remember({ use: "", library: String(action.kind) }),
      }),
    ),
  );
}
const inUseField = (name: string): View =>
  field({
    name,
    label: "screen.send.in-use",
    takes: {
      one: [
        { value: "yes", words: said("screen.send.in-use-yes") },
        { value: "no", words: said("screen.send.in-use-no") },
      ],
    },
    choices: "plain",
  });

// ---- the templates of a kind ----

const FOUND = ["no_concerns", "concerns", "changes_asked", "comment"] as const satisfies readonly Review["found"][];
/** Recording a review of a version, the member's own or one that a professional gave them. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
function reviewing(view: TextView, template: string, version: number): View {
  const { memory, remember, readings } = view;
  const before = courtBefore(readings.court, OPS.reviewTemplate.name);
  const of = `${template}-${version}`;
  const names = (name: "named" | "of" | "credential", label: Phrase): View =>
    field({ name: `${name}-${of}`, label, takes: "line", most: LINE });
  const isTheirs = memory.found === "them";
  return form(
    note(said("screen.send.review-says")),
    field({
      name: `reviewer-${of}`,
      label: "screen.send.reviewer",
      takes: {
        one: [
          { value: "me", words: said("screen.send.reviewer-me") },
          { value: "them", words: said("screen.send.reviewer-them") },
        ],
      },
      choices: "plain",
      atOnce: { stands: memory.found, choose: (found) => remember({ found }) },
    }),
    !isTheirs
      ? null
      : together(
          names("named", codeWord("filing-templates", "named")),
          names("of", codeWord("filing-templates", "of")),
          names("credential", codeWord("filing-templates", "credential")),
        ),
    field({
      name: `lawyer-${of}`,
      label: "screen.send.lawyer",
      help: "screen.send.lawyer-help",
      takes: {
        one: [
          { value: "yes", words: said("screen.send.lawyer-yes") },
          { value: "no", words: said("screen.send.lawyer-no") },
        ],
      },
      choices: "plain",
    }),
    field({
      name: `found-${of}`,
      label: "screen.send.found",
      takes: { one: FOUND.map((value) => ({ value, words: said(codeWord("filing-templates", value)) })) },
      choices: "plain",
    }),
    field({
      name: `looked-${of}`,
      label: codeWord("filing-templates", "looked"),
      takes: "lines",
      most: LONG,
      ownWords: true,
    }),
    field({
      name: `whole-${of}`,
      label: "screen.send.whole",
      takes: {
        one: [
          { value: "yes", words: said("screen.send.looked-whole") },
          { value: "no", words: said("screen.send.looked-part") },
        ],
      },
      choices: "plain",
    }),
    field({
      name: `says-${of}`,
      label: codeWord("filing-templates", "says"),
      takes: "lines",
      most: LONG,
      ownWords: true,
    }),
    before.note,
    act(OPS.reviewTemplate, {
      key: of,
      args: ({ typed, chosen }) => {
        const text = (name: string): string => typed(`${name}-${of}`).trim();
        const [asLawyer, whole] = [chosen(`lawyer-${of}`), chosen(`whole-${of}`)];
        const found = FOUND.find((one) => one === chosen(`found-${of}`));
        if (memory.found === "") return missing("screen.send.reviewer-needed");
        if (isTheirs && text("named") === "") return missing("screen.send.reviewer-named-needed");
        if (asLawyer === null) return missing("screen.send.lawyer-needed");
        if (found === undefined) return missing("screen.send.found-needed");
        if (text("looked") === "") return missing("screen.send.looked-needed");
        if (whole === null) return missing("screen.send.whole-needed");
        return {
          ...{ template, version, found },
          by: isTheirs
            ? { named: text("named"), of: text("of") || null, credential: text("credential") || null }
            : ("me" as const),
          ...{ asLawyer: asLawyer === "yes", whole: whole === "yes" },
          ...{ looked: worded(text("looked")), says: wordedOrNone(text("says")) },
        };
      },
      ...before.after,
      then: () => remember({ found: "" }),
    }),
  );
}

/** Writing the next version of a team's own template. */
function versionAnew(view: TextView, { template }: Listed, latest: Version | undefined): View {
  const before = courtBefore(view.readings.court, OPS.writeTemplate.name);
  const held = latest === undefined || "profile" in latest.words ? null : latest.words;
  const stood = held?.words ?? null;
  const of = `${template}-${latest?.version ?? 0}`;
  return form(
    field({
      name: `anew-${of}`,
      label: "screen.send.template-words",
      help: ["screen.send.template-words-help", "screen.send.words-blanks"],
      takes: "lines",
      ownWords: true,
      starts: stood ?? "",
    }),
    field({
      name: `anew-notes-${of}`,
      label: "screen.send.template-notes",
      takes: "lines",
      most: LONG,
      ownWords: true,
    }),
    inUseField(`anew-use-${of}`),
    before.note,
    act(OPS.writeTemplate, {
      key: `anew-${of}`,
      args: ({ typed, chosen }) => {
        const words = typed(`anew-${of}`);
        const inUse = chosen(`anew-use-${of}`);
        if (words.trim() === "") return missing("screen.send.words-needed");
        if (words === stood) return missing("screen.send.nothing-changed");
        if (inUse === null) return missing("screen.send.in-use-needed");
        return {
          of: { template },
          words: { words, drafted: held?.drafted == null ? null : { ...held.drafted, edited: true } },
          notes: wordedOrNone(typed(`anew-notes-${of}`)),
          from: latest === undefined ? null : { template, version: latest.version },
          inUse: inUse === "yes",
        };
      },
      ...before.after,
    }),
  );
}

/** One template opened: every version with its reviews, and what can be done with each. */
function opened(view: TextView, { template: one, versions }: Read, may: boolean): View {
  const { readings } = view;
  const isTeams = one.origin === "team" && one.retired === null;
  const court = courtBefore(readings.court, OPS.retireTemplate.name);
  return layout(
    "stack",
    ...versions.map((version) =>
      fold(
        `version-${one.template}-${version.version}`,
        { key: "screen.send.version-n", values: { version: version.version } },
        layout(
          "stack",
          line(
            tag(version.inUse ? "screen.send.is-in-use" : "screen.send.is-out", {
              as: version.inUse ? "good" : "plain",
            }),
          ),
          version.needsReview ? needsReview(one.origin) : null,
          templateShown(versions, version.version),
          !may || !isTeams || !("act" in version.words) || (version.words.words === null && !version.inUse)
            ? null
            : act(OPS.useTemplate, {
                key: `use-${version.version}`,
                label: version.inUse ? "screen.send.take-out" : "screen.send.put-in",
                args: () => ({ template: one.template, version: version.version, inUse: !version.inUse }),
              }),
          !may
            ? null
            : fold(
                `review-${one.template}-${version.version}`,
                "screen.send.review",
                reviewing(view, one.template, version.version),
              ),
        ),
      ),
    ),
    !may || !isTeams
      ? null
      : together(
          fold(`anew-${one.template}`, "screen.send.template-anew", versionAnew(view, one, versions[0])),
          fold(
            `retire-${one.template}`,
            "screen.send.retire",
            layout(
              "stack",
              court.note,
              act(OPS.retireTemplate, {
                key: one.template,
                reason: "asked",
                args: ({ reason }) => ({ template: one.template, reason: worded(reason) }),
                ...court.after,
              }),
            ),
          ),
        ),
  );
}

/** The templates of the action's kind, Civicsmith's and the team's, retired ones too, once they are asked for. */
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
export function library(view: TextView, action: Action, may: boolean): View {
  const { memory, readings, remember } = view;
  return section(
    "screen.send.templates",
    layout(
      "stack",
      small(said("screen.send.templates-of"), space, kindSaid(action)),
      memory.library === null
        ? layout(
            "acts",
            press({
              key: "library",
              label: "screen.send.templates-show",
              means: "screen.send.templates-show-means",
              does: () => remember({ library: String(action.kind) }),
            }),
          )
        : state(
            asked(readings.library),
            ({ items, next }) =>
              together(
                layout(
                  "sheet",
                  ...items.map((one) => {
                    const isOpen = memory.open === one.template;
                    const told = valueOf(asked(readings.opened));
                    return row({
                      key: one.template,
                      words: strong(one.title === null ? said("screen.send.template-unnamed") : called(one.title)),
                      beneath: line(
                        said(
                          one.origin === "team" ? codeWord("filing-templates", "team") : "screen.send.starter-short",
                        ),
                        said(codeWord("filing-templates", one.use)),
                        one.purpose === null ? null : said(codeWord("filing-templates", one.purpose)),
                        one.needsReview ? said("screen.send.needs-review-short") : null,
                        one.retired === null
                          ? one.latest === null
                            ? said("screen.send.none-in-use")
                            : null
                          : said("screen.send.is-retired"),
                      ),
                      says: together(
                        one.retired === null
                          ? null
                          : small(
                              said({ key: "screen.send.retired-by", values: { member: String(one.retired.by) } }),
                              space,
                              moment(one.retired.at),
                              called(" · "),
                              wordsOf(one.retired.why),
                            ),
                        !isOpen
                          ? null
                          : told?.template.template === one.template
                            ? opened(view, told, may)
                            : state(asked(readings.opened), () => null),
                      ),
                      end: press({
                        key: `open-${one.template}`,
                        label: isOpen ? "screen.send.template-close" : "screen.send.template-open",
                        means: "screen.send.template-open-means",
                        tone: "quiet",
                        does: () => remember({ open: isOpen ? null : one.template, found: "" }),
                      }),
                    });
                  }),
                ),
                next === null ? null : small(said("screen.project.choices-part")),
              ),
            { none: ({ items }) => items.length === 0, empty: small(said("screen.send.templates-none-yet")) },
          ),
    ),
  );
}
