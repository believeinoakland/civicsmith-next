// What a case says of itself beside its findings: its account and timeline, whom it names, what it leaves out, what it
// discloses, the bias it was made under, and everything else its signed text states.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseMoment } from "@civicsmith/slice-case-facts";
import type { Withholding } from "@civicsmith/slice-public-docket";
import {
  article,
  called,
  identifier,
  lanes,
  layout,
  list,
  facts as namesWithValues,
  type Phrase,
  paragraph,
  row,
  said,
  section,
  strong,
  subsection,
  tension,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { account, type Cited, citeCalled, documentCalled, findingCalled } from "./cites.ts";
import { any, each, type Facts, isWithheld, type Partly, seen, told, withheldBy } from "./facts.ts";
import { coded, credited, joined, layer, line, named, plain, quoted, sentences, when, worldTime } from "./parts.ts";

/** The parts of a case these draw, each `null` where a draft doesn't have it yet. */
export type Some = { readonly [K in keyof Facts]?: Facts[K] | null };
/** Draws a part, where there is one. */
const part = <K extends keyof Facts>(
  facts: Some,
  name: K,
  draw: (value: NonNullable<Facts[K]>) => ViewPart,
): ViewPart => (facts[name] == null ? null : draw(facts[name] as NonNullable<Facts[K]>));

type Item = { readonly when: unknown; readonly what: unknown; readonly source: unknown };
/** What they did and what the team did, in one order and never mixed; what has no date is listed apart. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
export const timelineOf = (facts: Some & Cited): ViewPart =>
  part(facts, "timeline", (held) =>
    isWithheld(held)
      ? section("screen.published.timeline", withheldBy(held.by))
      : (() => {
          const from = (items: typeof held.theyDid, ours: boolean) =>
            each(items, (item, at) => ({ item: item as unknown as Item, at, ours }) as never) as unknown as readonly (
              | { readonly item: Item; readonly at: number; readonly ours: boolean }
              | View
            )[];
          const all = [...from(held.theyDid, false), ...from(held.weDid, true)];
          const events = all.flatMap((one) => ("item" in one ? [one] : []));
          const lost = all.flatMap((one) => ("item" in one ? [] : [one]));
          const at = ({ item }: (typeof events)[number]): string => {
            const time = told(item.when as Partly<{ value: string }> | null);
            return time === null || isWithheld(time) ? "" : ((told(time.value) as string | null) ?? "");
          };
          /** Whether an order withholds when it was, which is no lack of a date. */
          const withheldWhen = ({ item }: (typeof events)[number]) => {
            if (isWithheld(item.when)) return item.when;
            const value = (item.when as { readonly value?: unknown } | null)?.value;
            return isWithheld(value) ? value : null;
          };
          const lane = ({ ours }: (typeof events)[number]): View =>
            strong(said(codeWord("case-document", ours ? "we_did" : "they_did")));
          const says = ({ item }: (typeof events)[number]): ViewPart => together(quoted(item.what as string));
          const source = ({ item }: (typeof events)[number]): ViewPart =>
            seen(item.source as Partly<{ material: string } | "team_record">, (from) =>
              typeof from === "string"
                ? said(codeWord("case-document", "team_record"))
                : documentCalled(facts, told(from.material) as string | null),
            );
          const dated = events
            .filter((one) => at(one) !== "")
            .sort((a, b) => (at(a) < at(b) ? -1 : at(a) > at(b) ? 1 : 0));
          const undated = events.filter((one) => at(one) === "" && withheldWhen(one) === null);
          const dateWithheld = events.flatMap((one) => {
            const by = withheldWhen(one);
            return by === null ? [] : [line(withheldBy(by.by), lane(one), says(one), source(one))];
          });
          if (all.length === 0) return null;
          return section(
            "screen.published.timeline",
            together(
              dated.length === 0
                ? null
                : lanes({
                    theirs: codeWord("case-document", "they_did"),
                    ours: codeWord("case-document", "we_did"),
                    events: dated.map((one) => ({
                      key: `${one.ours ? "we" : "they"}-${one.at}`,
                      when: worldTime(one.item.when as never),
                      what: says(one),
                      says: source(one),
                      ours: one.ours,
                    })),
                  }),
              undated.length === 0
                ? null
                : together(
                    layout("small", said("screen.published.timeline-undated")),
                    list(undated.map((one) => line(lane(one), says(one), source(one)))),
                  ),
              dateWithheld.length === 0 ? null : list(dateWithheld),
              ...lost,
            ),
          );
        })(),
  );

/** Whom the case names, and why each of them matters to it. */
export const peopleOf = (facts: Some & Cited): ViewPart =>
  part(facts, "people", (people) =>
    any(people)
      ? article({
          key: "people",
          over: codeWord("case-document", "people"),
          body: list(
            each(people, ({ name, basis, cites }) =>
              sentences(
                strong(plain(name)),
                seen(basis, (why) => said(codeWord("case-document", why as "act"))),
                any(cites)
                  ? together(
                      called("("),
                      joined(
                        each(cites, (cite) => together(citeCalled(facts, cite as never))),
                        "; ",
                      ),
                      called(")"),
                    )
                  : null,
              ),
            ),
          ),
        })
      : null,
  );

/** What the case leaves out, who wrote that, and who else read it. */
// canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
// canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
export const leftOutOf = (facts: Facts): View =>
  section(
    "screen.published.left-out",
    together(
      seen(facts.statements, ({ left_out: stated }) => paragraph(account(facts, stated as never))),
      exclusionsOf(facts.exclusions),
      layout(
        "small",
        seen(facts.statementWriter, (writer) =>
          "undetermined" in writer
            ? undetermined(said("screen.published.writer-untold"))
            : named(
                "screen.published.written-by",
                credited(writer.by),
                called(" · "),
                said(codeWord("case-document", writer.from)),
              ),
        ),
        called(" · "),
        named("screen.published.published-by", credited(facts.publisher)),
      ),
      subsection("screen.published.who-else-read", readers(facts.acknowledgments)),
    ),
    { means: "screen.published.left-out-means" },
  );
export const exclusionsOf = (exclusions: Facts["exclusions"]): ViewPart =>
  any(exclusions)
    ? list(each(exclusions, ({ what, why }) => together(strong(plain(what)), called(": "), quoted(why))))
    : null;

/** Three states: who read it, that nobody but its author did, and that the document can't say. The publisher's own
 *  reading stands in no list and is counted, and so are those the record can't tell of. */
const readers = (held: Facts["acknowledgments"]): ViewPart =>
  seen(held, ({ read, leftOut }) => {
    const listed = any(read);
    const others = seen(leftOut, ({ publisher, undetermined: unknown }) =>
      together(
        seen(publisher, (n) =>
          n === 0 || (!listed && told(unknown) === 0)
            ? null
            : layout("note", said("screen.published.readers-publisher")),
        ),
        seen(unknown, (n) =>
          n !== 0
            ? undetermined(said(listed ? "screen.published.readers-more-untold" : "screen.published.readers-untold"))
            : listed || isWithheld(publisher)
              ? null
              : layout(
                  "note",
                  said(publisher === 0 ? "screen.published.readers-none" : "screen.published.readers-publisher-alone"),
                ),
        ),
      ),
    );
    if (!listed) return others;
    return together(
      layout(
        "sheet",
        ...each(read, ({ by, at }) =>
          row({
            mark: withIcon("accepted"),
            words: seen(by, (who) => ("recipient" in who ? plain(who.recipient) : credited(who))),
            beneath: when(at),
          }),
        ),
      ),
      others,
    );
  });

/** The contradictions the case discloses, each with both its sides, or with the one it can show. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export const contradictionsOf = (facts: Some & Cited): ViewPart =>
  part(facts, "contradictions", (all) =>
    section(
      "screen.published.contradictions",
      any(all)
        ? together(
            layout("note", said("screen.published.contradictions-say")),
            ...each(all, (held) => {
              const side = (one: unknown): ViewPart =>
                seen(one as Partly<{ says: string; at: never } | { notCarried: true }>, (it) =>
                  "says" in it
                    ? together(
                        quoted(it.says),
                        called(" ("),
                        seen(it.at, (cite) => citeCalled(facts, cite as never)),
                        called(")"),
                      )
                    : said("screen.published.side-not-carried"),
                );
              const [first, second] = told(held.sides) ?? [];
              const about = joined(
                each(held.findings, (key) => together(findingCalled(facts, key as string))),
                ", ",
              );
              const hidden = held.standing === "not_shown";
              return layout(
                hidden ? "box" : "stack",
                paragraphLine(
                  tension(said("screen.published.contradictions-say")),
                  strong(about),
                  said(codeWord("case-document", held.standing)),
                ),
                isWithheld(held.sides) ? withheldBy(held.sides.by) : null,
                first === undefined ? null : paragraph(named("screen.published.side-one", side(first))),
                second === undefined ? null : paragraph(named("screen.published.side-other", side(second))),
                hidden ? layout("note", said("screen.published.side-hidden")) : null,
                held.publisherSays === null
                  ? null
                  : paragraph(named("screen.published.publisher-says", quoted(held.publisherSays))),
                held.acknowledged == null
                  ? null
                  : layout(
                      "small",
                      seen(held.acknowledged, ({ by, at }) =>
                        named("screen.published.acknowledged-by", credited(by), called(", "), when(at)),
                      ),
                    ),
              );
            }),
          )
        : layout("note", said("screen.published.contradictions-none")),
      { means: "screen.published.contradictions-means" },
    ),
  );

/** The bias the case was made under: its publisher's own account of it first, then each statement in one line with its
 *  reason, and beneath that the whole of it. */
// canon:4vszy2 — The published page shows "The lens this case was produced under"
// canon:yc0jhz — On screen the lens opens collapsed; in print it is always full
// canon:sa8jnn — Every statement in force is printed in the signed case with its reasons
export const lensOf = (facts: Some & Cited, printing: boolean): ViewPart =>
  part(facts, "lens", (held) =>
    section(
      "screen.published.lens",
      together(
        part(facts, "statements", (statements) =>
          seen(statements, ({ acknowledgment }) => paragraph(account(facts, acknowledgment as never))),
        ),
        seen(held, ({ sets, statements, fingerprint, pinsNotAdopted }) =>
          together(
            !any(sets) ? layout("note", said("screen.published.lens-no-set")) : null,
            any(sets) && !any(statements) ? layout("note", said("screen.published.lens-none")) : null,
            ...each(statements, (one) =>
              layout(
                "box",
                paragraphLine(
                  strong(seen(one.kind, (kind) => said(codeWord("case-document", kind as "scrutiny")))),
                  sentences(said("screen.published.lens-about"), plain(one.subject)),
                  quoted(one.justification),
                ),
                layer(
                  printing,
                  `lens-${String(told(one.id))}`,
                  "screen.published.lens-whole",
                  paragraph(quoted(one.text)),
                  any(one.citations) ? list(each(one.citations, (cite) => together(plain(cite)))) : null,
                  seen(one.withheld, (count) =>
                    count === 0
                      ? null
                      : layout(
                          "small",
                          said({ key: "screen.published.lens-withheld", values: { n: count as number } }),
                        ),
                  ),
                ),
              ),
            ),
            layout("note", said("screen.published.lens-why")),
            // canon:sp591w — Manifest
            namesWithValues([
              [
                "screen.published.lens-sets",
                any(sets)
                  ? list(
                      each(sets, ({ set, revision, scope }) =>
                        line(
                          coded(set),
                          seen(revision, (n) => said({ key: "screen.published.revision", values: { n: n as number } })),
                          seen(scope, (whose) => said(codeWord("case-document", whose as "team"))),
                        ),
                      ),
                    )
                  : said("screen.published.lens-no-set"),
              ],
              ["screen.published.lens-fingerprint", coded(fingerprint)],
            ]),
            ...each(pinsNotAdopted, ({ set, revision, state }) =>
              layout(
                "small",
                line(
                  said("screen.published.lens-pin"),
                  coded(set),
                  seen(revision, (n) => said({ key: "screen.published.revision", values: { n: n as number } })),
                  said(codeWord("case-document", state as "retired")),
                ),
              ),
            ),
          ),
        ),
      ),
      { means: "screen.published.lens-means" },
    ),
  );

/** The metadata every published work carries. */
// canon:2cw2bn — Every published work product carries the standard metadata
// canon:11j3g7 — The risk classification is included in the evidence package's metadata
// canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
export const detailsOf = (facts: Some): View => {
  const addressed = facts.addressed ?? null;
  const contact = facts.team ?? null;
  const stakes = facts.stakes ?? null;
  const work = facts.relatedWork ?? null;
  return layout(
    "sheet",
    ...(
      [
        ["screen.published.area", facts.area == null ? null : plain(facts.area)],
        [
          "screen.published.addressed",
          addressed === null
            ? null
            : seen(addressed, ({ to, for: purpose }) => together(plain(to), called(": "), quoted(purpose))),
        ],
        ["screen.published.contact", contact === null ? null : seen(contact, ({ address }) => coded(address))],
        // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
        [
          codeWord("case-document", "stakes"),
          stakes === null
            ? null
            : seen(stakes, ({ team, matter }) =>
                list([
                  named("screen.published.stake-team", signedStake(team)),
                  named("screen.published.stake-matter", signedStake(matter)),
                ]),
              ),
        ],
        [codeWord("case-drafts.evidence-part", "bar"), facts.bar === undefined ? null : barOf(facts.bar)],
        ["screen.published.risk", facts.risk == null ? null : seen(facts.risk, riskOf)],
        [
          "screen.published.related",
          work === null
            ? null
            : any(work)
              ? list(each(work, ({ team, title, address }) => line(plain(title), plain(team), coded(address))))
              : said("screen.published.related-none"),
        ],
      ] as const
    ).flatMap(([name, value]) =>
      value === null ? [] : [row({ words: strong(said(name)), beneath: together(value) })],
    ),
  );
};

/** A stake as it stood when the case was signed. */
const signedStake = (stake: Partly<{ says: string; since: CaseMoment } | null>): ViewPart =>
  seen(stake, (held) =>
    held === null
      ? said("screen.published.stake-none")
      : sentences(quoted(held.says), said("screen.front.since"), when(held.since)),
  );
/** The project's bar as the case states it: its letter on each side, when it was declared and why. */
// canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
const barOf = (bar: Facts["bar"]): ViewPart =>
  seen(bar, (held) =>
    held === null
      ? said("screen.published.bar-none")
      : together(
          line(
            ...(["capture", "connection"] as const).map((axis) =>
              named(
                codeWord("basis", axis),
                seen(held[axis], (letter) =>
                  letter === null ? said("screen.published.bar-unset") : called(letter as string),
                ),
              ),
            ),
            sentences(said("screen.front.since"), when(held.declaredAt)),
          ),
          called(" · "),
          quoted(held.reason),
        ),
  );

const paragraphLine = (...all: readonly ViewPart[]): View => paragraph(line(...all));
const riskOf = (tier: unknown): View =>
  tier === "undetermined"
    ? undetermined(said("screen.published.risk-untold"))
    : said(codeWord("case-document", tier as "file_freely"));

const STATEMENTS = ["says", "why_this_subject", "scope", "what_changed"] as const;
/** What the case says of itself, and the account it gives. */
export const accountOf = (facts: Some & Cited): View =>
  together(
    ...STATEMENTS.map((kind) =>
      part(facts, "statements", (statements) => {
        const stated = told(statements)?.[kind];
        return stated === undefined || !any(stated)
          ? null
          : section(codeWord("case-document", kind), paragraph(account(facts, stated as never)));
      }),
    ),
    part(facts, "statements", (statements) => (isWithheld(statements) ? withheldBy(statements.by) : null)),
    part(facts, "account", (stated) =>
      any(stated) ? section(codeWord("case-document", "account"), paragraph(account(facts, stated as never))) : null,
    ),
  );

/** Whether a determination says that its act fell short of any norm. */
const fellShort = (norms: readonly unknown[] | Withholding): boolean =>
  (told(norms) ?? []).some((norm) => {
    const held = told(norm) as { readonly outcome?: unknown } | null;
    return held?.outcome === "noncompliant";
  });

const LEVELS = ["meaning", "content", "documents", "internet"] as const;
type Kept = readonly (readonly [name: string, title: Phrase, body: ViewPart])[];
/** The rest of what a case states, a layer for each part that says anything. */
export function restOf(facts: Some & Cited, printing: boolean): View {
  const cited = (cites: unknown): ViewPart =>
    joined(
      each(cites as readonly Partly<{ to: "finding"; finding: string } | { notCarried: true }>[], (one) =>
        together("notCarried" in one ? said("screen.published.not-carried") : citeCalled(facts, one as never)),
      ),
      "; ",
    );
  const shown = (one: unknown): ViewPart =>
    seen(one as Partly<{ says: string; shownBy: never }>, ({ says, shownBy }) =>
      together(quoted(says), called(" ("), cited(shownBy), called(")")),
    );
  const all: Kept = [
    [
      "calculations",
      codeWord("case-document", "calculations"),
      part(facts, "calculations", (held) =>
        any(held)
          ? together(
              ...each(held, (one) =>
                layout(
                  "box",
                  strong(quoted(one.question)),
                  seen(one.terms, ({ counts, population, definition }) =>
                    together(
                      paragraph(named("screen.published.counts", quoted(counts))),
                      population === null ? null : paragraph(named("screen.published.population", quoted(population))),
                      definition === null ? null : paragraph(named("screen.published.definition", quoted(definition))),
                    ),
                  ),
                  layout("small", worldTime(one.period)),
                  paragraph(
                    seen(one.recomputed, (is) =>
                      said(codeWord("case-document.case-calculation.recomputed", is as "agrees")),
                    ),
                  ),
                  one.disclosed === null ? null : paragraph(quoted(one.disclosed)),
                ),
              ),
              layout("note", said("screen.published.calculations-whole")),
            )
          : null,
      ),
    ],
    [
      "determinations",
      codeWord("case-document", "determinations"),
      part(facts, "determinations", (held) =>
        any(held)
          ? together(
              ...each(held, ({ act, norms, cause, by, at }) =>
                layout(
                  "box",
                  seen(act, ({ what, office, when: on, actedBy }) =>
                    paragraphLine(
                      strong(plain(what)),
                      plain(office),
                      on === null ? said("screen.published.no-date") : worldTime(on),
                      any(actedBy)
                        ? joined(
                            each(actedBy, (who) => together(plain(who))),
                            ", ",
                          )
                        : null,
                    ),
                  ),
                  ...each(norms, (norm) =>
                    together(
                      paragraph(
                        line(
                          plain(norm.title),
                          plain(norm.citedAs),
                          norm.portion === null ? null : plain(norm.portion),
                          strong(seen(norm.outcome, (is) => said(codeWord("case-document", is as "compliant")))),
                        ),
                      ),
                      paragraph(named("screen.published.criteria", shown(norm.asked))),
                      norm.done === null
                        ? paragraph(said("screen.published.done-not-shown"))
                        : paragraph(named("screen.published.condition", shown(norm.done))),
                    ),
                  ),
                  // An act that fell short of nothing states no cause, and nothing is said of one.
                  cause === "not_established" && !fellShort(norms)
                    ? null
                    : paragraph(
                        named(
                          "screen.published.cause",
                          cause === "not_established" ? said("screen.published.cause-not-established") : shown(cause),
                        ),
                      ),
                  layout("small", line(credited(by), when(at))),
                ),
              ),
            )
          : null,
      ),
    ],
    [
      "outcomes",
      codeWord("case-document", "outcomes"),
      part(facts, "outcomes", (held) =>
        any(held)
          ? list(
              each(held, (one) =>
                line(
                  when(one.on as never),
                  said(codeWord("case-document", one.is)),
                  shown(one),
                  credited(one.carriedBy),
                ),
              ),
            )
          : null,
      ),
    ],
    [
      "actions",
      codeWord("case-document", "actions"),
      part(facts, "actions", (held) =>
        any(held)
          ? list(
              each(held, (one) =>
                line(
                  one.when === null ? said("screen.published.no-date") : worldTime(one.when),
                  said(codeWord("case-document", one.is)),
                  quoted(one.what),
                  "reason" in one && one.reason !== null ? quoted(one.reason) : null,
                ),
              ),
            )
          : null,
      ),
    ],
    [
      "searched",
      codeWord("case-document", "searched"),
      part(facts, "searched", (held) =>
        seen(held, ({ levels, looks, at }) =>
          together(
            layout("small", when(at)),
            seen(levels, (answers) =>
              namesWithValues(
                LEVELS.map((level) => [
                  codeWord("case-document", level),
                  seen(answers[level], ({ outcome, subjects, looked }) =>
                    sentences(
                      seen(outcome, (is) => said(codeWord("case-document.search-outcome", is as "searched"))),
                      isWithheld(subjects) || isWithheld(looked)
                        ? null
                        : said({
                            key: "screen.published.looked-of",
                            values: { looked: looked as number, all: subjects as number },
                          }),
                    ),
                  ),
                ]),
              ),
            ),
            any(looks) ? list(each(looks, (one) => line(when(one.at), quoted(one.asked), quoted(one.outcome)))) : null,
          ),
        ),
      ),
    ],
    [
      "ties",
      codeWord("case-document", "ties"),
      part(facts, "ties", (held) =>
        any(held)
          ? list(
              each(held, ({ by, at, ties }) =>
                line(
                  credited(by),
                  any(ties)
                    ? joined(
                        each(ties, (tie) => together(quoted(tie))),
                        "; ",
                      )
                    : said("screen.published.ties-none"),
                  when(at),
                ),
              ),
            )
          : null,
      ),
    ],
    [
      "thinking",
      codeWord("case-document", "thinking"),
      part(facts, "thinking", (held) =>
        any(held)
          ? together(
              layout("note", said("screen.published.thinking-says")),
              list(
                each(held, (one) =>
                  one.is === "withheld"
                    ? sentences(
                        said(codeWord("case-document", "withheld")),
                        seen(one.for, (why) => said(codeWord("case-document", why as "source"))),
                      )
                    : line(
                        said(codeWord("case-document", one.is)),
                        quoted(one.text),
                        "why" in one && one.why !== null ? quoted(one.why) : null,
                        "by" in one ? credited(one.by) : null,
                      ),
                ),
              ),
            )
          : null,
      ),
    ],
    [
      "comments",
      codeWord("case-document", "comments"),
      part(facts, "comments", (held) =>
        any(held)
          ? list(
              each(held, ({ by, at, text }) =>
                line(
                  seen(by, (who) => ("recipient" in who ? plain(who.recipient) : credited(who))),
                  when(at),
                  quoted(text),
                ),
              ),
            )
          : null,
      ),
    ],
    [
      "drafts",
      "screen.published.machine-drafts",
      part(facts, "machineDrafts", (held) =>
        any(held)
          ? list(
              each(held, ({ part: which, then }) =>
                line(
                  seen(which, (name) =>
                    typeof name === "string"
                      ? said(codeWord("case-document", name as "title"))
                      : findingCalled(facts, told((name as { finding: string }).finding)),
                  ),
                  seen(then, (what) => said(codeWord("case-document", what as "revised"))),
                ),
              ),
            )
          : null,
      ),
    ],
  ];
  const held = all.filter(([, , body]) => body !== null);
  return held.length === 0
    ? together()
    : section(
        "screen.published.more",
        together(...held.map(([name, title, body]) => layer(printing, `more-${name}`, title, body))),
      );
}

/** Everything a case states, a line for each field under the name its format gives it, what an order withholds said in
 *  its place. It stands where the signed text can't: what no part above draws is then still told. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function fieldsOf(facts: object): View {
  const lines = (value: unknown, at: string): readonly View[] => {
    if (isWithheld(value)) return [together(identifier(at), called(": "), withheldBy(value.by))];
    if (typeof value === "object" && value !== null) {
      const parts = Array.isArray(value)
        ? value.map((one, n) => [`${at}[${n}]`, one] as const)
        : Object.entries(value).map(([name, one]) => [at === "" ? name : `${at}.${name}`, one] as const);
      if (parts.length > 0) return parts.flatMap(([name, one]) => lines(one, name));
    }
    const words = typeof value === "string" ? written(value) : called(JSON.stringify(value));
    return [together(identifier(at), called(": "), words)];
  };
  return list(lines(facts, ""));
}
