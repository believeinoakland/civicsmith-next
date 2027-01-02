// The sentences of a text: each with how a member states it, what it cites and whether the record bears it out, and what was
// pointed out in it; and saying more of one, which the next version keeps.

import { codeWord } from "@civicsmith/edge-words";
import type { PointedOut } from "@civicsmith/slice-filings";
import {
  called,
  explained,
  field,
  form,
  gap,
  layout,
  machineWork,
  moment,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  strong,
  tag,
  thing,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { entriesOf, entryInLine } from "./action-letters.ts";
import { moreOf } from "./action-says.ts";
import { editionMoved } from "./outgoing.ts";
import { choicesOf, joined, note, small, space, subjectNamed, valueOf, wordsOf } from "./parts.ts";
import { sentenceRead } from "./text-parts.ts";
import {
  actionOf,
  beforeOf,
  fieldKey,
  type Mark,
  type Said,
  type Sentence,
  type Text,
  type TextMemory,
  type TextView,
} from "./text-seen.ts";

type Cite = Sentence["cites"][number];
type Asked = Mark["cites"][number];
type Seen = Pick<TextView, "readings" | "memory">;

/** What a sentence cites, as an act takes it back. */
export function citeAsked(cite: Cite): Asked {
  if (!("finding" in cite)) return cite as Asked;
  const { finding } = cite;
  switch (finding.from) {
    case "published":
      return {
        finding: {
          from: "published",
          case: String(finding.at.case),
          edition: finding.at.edition,
          finding: String(finding.finding),
        },
      };
    case "held":
      return {
        finding: { from: "held", preparation: String(finding.preparation), finding: String(finding.finding) },
      };
    case "accepted":
      return {
        finding: {
          from: "accepted",
          imported: String(finding.finding.imported),
          edition: Number(finding.finding.edition),
          finding: String(finding.finding.finding),
        },
      };
  }
}
const keyOf = (cite: Cite): string => JSON.stringify(citeAsked(cite));

/** What a member said of a sentence that stands, as the next version is given it: what they resolved goes on where it
 *  covers every reason there is now, and else they are to look again. */
// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
export const saidOf = ({ as, cites, resolved }: Sentence): Said => ({
  as,
  cites: cites.map(citeAsked),
  resolved:
    resolved === null || !resolved.covers
      ? null
      : resolved.stands.words === null
        ? null
        : { stands: { words: resolved.stands.words, drafted: null } },
});

const ENDS = /[.?!]["'”’)\]]*$/;
/** Whether some words hold a sentence as one of their own: it begins where another ended, and nothing goes on after it.
 *  The program judges it by the same rule and refuses where it differs, which `marksLost` then tells. */
export function holdsSentence(words: string, sentence: string): boolean {
  for (let at = words.indexOf(sentence); at >= 0; at = words.indexOf(sentence, at + 1)) {
    const [before, after] = [words.slice(0, at), words.slice(at + sentence.length)];
    const begins = /(^|\n)[ \t]*(?:[-*•]|\d+[.)])?[ \t]*$/.test(before) || ENDS.test(before.trimEnd());
    const goesOn = /^[^\S\n]*[^\s]/.test(after) && !(ENDS.test(sentence) && /^\s+[^\s\p{Ll}]/u.test(after));
    if (begins && !goesOn) return true;
  }
  return false;
}
const isPlain = ({ as, cites, resolved }: Said): boolean => as === "fact" && cites.length === 0 && resolved === null;
/** Everything said of the sentences that some words still have, for the next version. */
export function marksFor(text: Text | null, memory: Pick<TextMemory, "marks" | "marksLost">, words: string): Mark[] {
  if (memory.marksLost) return [];
  const all = new Map<string, Said>();
  for (const one of text?.sentences ?? []) all.set(one.words, saidOf(one));
  for (const [sentence, one] of Object.entries(memory.marks)) all.set(sentence, one);
  return [...all]
    .filter(([sentence, one]) => !isPlain(one) && holdsSentence(words, sentence))
    .map(([sentence, one]) => ({ sentence, ...one }));
}

// ---- what a sentence cites ----

/** The acts that the letter's action rests on, or that a text cites, each by its determination, which leads to its page. */
export function actsUnder(view: Seen, text: Text | null = null): View {
  const ids = [
    ...(actionOf(view)?.rests ?? []).flatMap(({ on }) => ("determination" in on ? [String(on.determination)] : [])),
    ...(text?.statements ?? []).map(({ determination }) => String(determination)),
    ...(text?.sentences ?? []).flatMap(({ cites }) =>
      cites.flatMap((one) => ("determination" in one ? [String(one.determination)] : [])),
    ),
  ];
  return joined([...new Set(ids)].map((determination) => citeSaid(view, { determination } as Cite)));
}
/** That something a text rests on has changed since it was written; and, where that is so for the reader, that it was the
 *  event of an act, as recorded by mistake, with the way to the acts beneath. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
export const movedSaid = (view: Seen, text: Text): View =>
  layout(
    "box",
    paragraph(said("screen.send.moved")),
    text.movedBy === null ? null : paragraph(said(codeWord("filings", text.movedBy)), space, actsUnder(view, text)),
  );

/** Something a sentence cites, by what it is and what it says where that is known here; and of a finding that was cited at
 *  an older edition than the one it is kept at, which one that was. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
function citeSaid(view: Seen, cite: Cite): View {
  if ("withheld" in cite) return gap("withheld");
  if ("entry" in cite) {
    const entry = entriesOf(view).find((one) => one.entry === cite.entry);
    return entry === undefined ? said("screen.send.a-letter") : entryInLine(entry);
  }
  if ("determination" in cite) {
    const id = String(cite.determination);
    const name = said("screen.start-action.a-determination");
    const shown = thing({ kind: "determination", id, name, card: [name] });
    const told = valueOf(moreOf(view)?.[`determination:${id}`]);
    return told === null
      ? shown
      : together(shown, called(": "), subjectNamed(told.more.labels, String(told.given.determination.act.office)));
  }
  const { finding, movedFrom } = cite;
  const claim = valueOf(beforeOf(view))?.given.points.find(
    ({ point, cites }) => point === "finding" && cites.some((one) => keyOf(one) === keyOf(cite)),
  );
  const what =
    finding.from === "held"
      ? together(said("screen.send.finding-held"), space, moment(String(finding.checkedAt)))
      : finding.from === "accepted"
        ? together(
            said("screen.send.finding-accepted"),
            finding.work === null ? null : together(space, called(String(finding.work.team))),
          )
        : said({
            key: "screen.send.finding-published",
            values: { case: String(finding.at.case), edition: finding.at.edition },
          });
  return together(
    what,
    claim === undefined ? null : together(called(": "), written(claim.says)),
    movedFrom === undefined || finding.from !== "published"
      ? null
      : together(space, said(editionMoved(movedFrom, finding.at.edition))),
  );
}
/** What a sentence of this text may cite: what the record gives for the account, what its action rests on with the findings
 *  beneath, what this text cites already, and the letters of the action that stand. */
// canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
export function citable(view: Seen, text: Text | null): readonly { readonly value: string; readonly words: View }[] {
  const all = new Map<string, Cite>();
  const add = (cite: Cite): void => {
    if (!all.has(keyOf(cite))) all.set(keyOf(cite), cite);
  };
  for (const { on } of actionOf(view)?.rests ?? []) {
    if (!("determination" in on)) continue;
    add({ determination: on.determination });
    const told = valueOf(moreOf(view)?.[`determination:${on.determination}`]);
    for (const finding of told?.given.determination.rests ?? []) add({ finding } as Cite);
  }
  for (const { cites } of valueOf(beforeOf(view))?.given.points ?? []) for (const one of cites) add(one);
  for (const { cites } of text?.sentences ?? []) for (const one of cites) if (!("withheld" in one)) add(one);
  for (const { entry, stands } of entriesOf(view)) if (stands) add({ entry });
  return [...all].map(([value, cite]) => ({ value, words: citeSaid(view, cite) }));
}

// ---- one sentence ----

const pointedBy = (view: Seen, { by }: PointedOut): View => {
  if (typeof by === "string") return said(codeWord("filings", by));
  return said(by.machine ? "screen.action.proposed-machine" : "screen.action.proposed-member");
};
/** Why it was pointed out: what it reads as, by which words of it, and who or what says so. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function pointed(view: Seen, sentence: string, one: PointedOut): View {
  const { by } = one;
  const why =
    typeof by === "string"
      ? undefined
      : valueOf(view.readings.pointed)
          ?.find(({ id }) => id === by.proposal)
          ?.proposal.sentences.find((told) => told.sentence === sentence && told.for === one.for)?.why;
  const shown = together(
    strong(said(codeWord("filings", one.for))),
    space,
    typeof by === "string" ? small(called("“"), called(one.phrase), called("” · "), pointedBy(view, one)) : null,
    why === undefined ? null : explained(why),
  );
  return typeof by !== "string" && by.machine
    ? machineWork(pointedBy(view, one), shown)
    : typeof by === "string"
      ? shown
      : together(shown, small(pointedBy(view, one)));
}
/** Why an opinion or a question reads as a statement of fact, in the words of the check of a case's marking, but that no
 *  name is looked for in a letter. */
const SEEMS: Partial<Record<Sentence["seems"][number], Phrase>> = { states: "screen.send.seems-states" };
/** That it does: it stops nothing, and the member states it as a fact or words it otherwise. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
const readsAsFact = ({ seems }: Sentence): View | null =>
  seems.length === 0
    ? null
    : layout(
        "box",
        strong(said("screen.send.seems")),
        ...seems.map((why) => paragraph(said(SEEMS[why] ?? codeWord("case-judging.seems", why)))),
        paragraph(said("screen.send.seems-instead")),
      );
/** What the check against the record finds in it. Of one with no fault it says what was looked for, and never that it is
 *  borne out. */
// canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
function faults({ faults: all, as }: Sentence): View | null {
  if (all === null) return small(said("screen.send.unchecked"), space, gap("withheld"));
  if (all.length === 0) return as === "fact" ? small(said("screen.send.borne")) : null;
  return layout(
    "stack",
    ...all.map(({ code, said: words }) =>
      paragraph(
        code === "sentence_contradicted"
          ? strong(said("screen.send.contradicted"))
          : code === "sentence_unsupported"
            ? said("screen.send.unsupported")
            : code === "sentence_fact_not_cited"
              ? said("screen.send.not-cited")
              : said(codeWord("filings", code)),
        words === null
          ? null
          : together(
              space,
              code === "sentence_unsupported" ? together(said("screen.send.unsupported-holds"), space) : null,
              called("“"),
              written(words),
              called("”"),
            ),
      ),
    ),
  );
}
const isAccusing = ({ accuses }: Sentence): boolean => accuses !== null && accuses.length > 0;
/** The words of it that say whether somebody followed a rule, which the team's own words never do; or that this can't be
 *  told to whoever may not see what it quotes. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
function accusing({ accuses }: Sentence): View | null {
  if (accuses === null) return small(said("screen.send.accuses-untold"), space, gap("withheld"));
  return accuses.length === 0
    ? null
    : layout(
        "box",
        strong(said("screen.send.accuses")),
        space,
        paragraph(joined(accuses.map((words) => together(called("“"), written(words), called("”"))))),
        paragraph(said("screen.send.accuses-instead")),
      );
}
const STATED = ["fact", "opinion", "question", "own_doing"] as const;
const isStated = (given: string | null): given is Said["as"] => (STATED as readonly (string | null)[]).includes(given);

/** Saying more of a sentence: how it is stated, what it rests on, and what becomes of what was pointed out. */
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
function saying(view: TextView, text: Text, one: Sentence, nth: string): View {
  const { memory, remember } = view;
  const now = memory.marks[one.words] ?? saidOf(one);
  const cites = [
    ...one.cites
      .filter((cite) => "withheld" in cite)
      .map((cite) => ({ value: keyOf(cite), words: citeSaid(view, cite) })),
    ...citable(view, text),
  ];
  const letters = valueOf(view.readings.letters);
  const part = choicesOf(
    [view.readings.letters, letters !== null && letters.given.next !== null],
    [beforeOf(view), false],
  );
  return form(
    field({
      name: `as-${nth}`,
      label: "screen.send.stated-as",
      help: ["screen.send.stated-as-help", "screen.send.stated-as-view"],
      takes: {
        one: STATED.filter((as) => as !== now.as).map((value) => ({ value, words: said(codeWord("filings", value)) })),
      },
      choices: "plain",
    }),
    cites.length === 0
      ? (part.instead ?? small(said("screen.send.cites-none")))
      : field({
          name: `cites-${nth}`,
          label: "screen.send.rests-on",
          help: "screen.send.rests-on-help",
          takes: { any: cites },
          held: now.cites.map((cite) => JSON.stringify(cite)),
        }),
    part.beside,
    // No way of stating or resolving a sentence that accuses lets it stand, so none is offered: its words are changed.
    one.pointed.length === 0 || isAccusing(one)
      ? null
      : field({
          name: `why-${nth}`,
          label: "screen.send.it-stands",
          help: ["screen.send.it-stands-means", "screen.send.why-stands-help"],
          takes: "lines",
          most: 2_000,
          ownWords: true,
        }),
    layout(
      "acts",
      press({
        key: `keep-${nth}`,
        label: "screen.send.put-on",
        means: "screen.send.put-on-means",
        does: ({ chosen, ticked, typed }) => {
          const why = typed(`why-${nth}`).trim();
          const as = chosen(`as-${nth}`);
          const said: Said = {
            as: isStated(as) ? as : now.as,
            cites: ticked(`cites-${nth}`).map((cite) => JSON.parse(cite) as Asked),
            resolved: why === "" ? now.resolved : { stands: { words: why, drafted: null } },
          };
          return remember({
            marks: { ...memory.marks, [one.words]: said },
            ...{ sentence: null, marksLost: false },
          });
        },
      }),
      press({
        key: `leave-${nth}`,
        label: "screen.send.leave",
        means: "screen.send.leave-means",
        tone: "quiet",
        does: () => remember({ sentence: null }),
      }),
    ),
  );
}

/** Every sentence of a text, each with what the check says of it. `may` tells whether more can be said of one here. */
export function sentencesShown(view: TextView, text: Text, may: boolean): View | null {
  const { memory, remember } = view;
  if (text.sentences.length === 0) return null;
  const seen = new Set<string>();
  const each = text.sentences.filter(({ words }) => !seen.has(words) && seen.add(words));
  return layout(
    "stack",
    note(said("screen.send.sentences-says")),
    text.phrasingsHeld ? null : layout("box", said("screen.send.no-phrasings")),
    layout(
      "sheet",
      ...each.map((one, nth) => {
        const kept = memory.marks[one.words];
        const { resolved } = one;
        const isOpen = may && memory.sentence === one.words;
        return row({
          key: `sentence-${nth}`,
          words: sentenceRead(one.words, text.blanks),
          beneath: joined(
            [
              one.as === "fact" ? null : tag(codeWord("filings", one.as)),
              ...one.cites.map((cite) => small(citeSaid(view, cite))),
              kept === undefined ? null : tag("screen.send.not-kept-yet", { as: "attention" }),
            ],
            " · ",
          ),
          says: layout(
            "stack",
            faults(one),
            readsAsFact(one),
            accusing(one),
            ...one.pointed.map((why) => paragraph(pointed(view, one.words, why))),
            // Of a sentence that accuses nothing can be said that lets it stand, so nobody is waited for.
            (one.pointed.length === 0 && resolved === null) || isAccusing(one)
              ? null
              : resolved === null
                ? small(said("screen.send.unresolved"))
                : small(
                    together(said("screen.send.resolved-stands"), space, wordsOf(resolved.stands)),
                    resolved.covers ? null : together(space, strong(said("screen.send.resolved-anew"))),
                  ),
            isOpen ? saying(view, text, one, `${fieldKey(text)}-${nth}`) : null,
          ),
          end:
            !may || isOpen
              ? null
              : press({
                  key: `say-${nth}`,
                  label: "screen.send.say-of-it",
                  means: "screen.send.say-of-it-means",
                  tone: "quiet",
                  does: () => remember({ sentence: one.words, version: text.version }),
                }),
        });
      }),
    ),
  );
}
