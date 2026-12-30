// The case that another owner prepared, as an owner who is asked to agree to it reads it: whatever the page tells by the
// draft, told by the facts of the very text that would be signed, since the draft may have changed after it was prepared.

import type { NamedPerson, Sentence } from "@civicsmith/slice-case-document";
import type { DraftPerson, DraftSentence, EntryKey, PersonTold } from "@civicsmith/slice-case-drafts";
import type { Draft } from "./case-seen.ts";
import { type CeremonyView, wholeIn } from "./ceremony-seen.ts";
import { factsIn } from "./parts.ts";

type Facts = ReturnType<typeof factsIn>;
/** The facts of the prepared text, `null` where the reader isn't given it, or it isn't read. */
export function factsOfTheirs(view: CeremonyView): Facts | null {
  const text = wholeIn(view)?.text ?? null;
  return text === null ? null : factsIn(text);
}

/** Tells the entries of one list apart on the page; nothing is written by it. */
const keyOf = (at: number): EntryKey => `prepared-${at}` as EntryKey;
const sentenceOf = ({ text, as }: Sentence): DraftSentence => ({ text, as, cites: [], framedBy: null });
/** Of one told of by title alone the case has no name, so none is shown. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
function personOf({ name, title, basis, beside }: NamedPerson, at: number): DraftPerson {
  const told: PersonTold =
    title === undefined ? { is: "by_name" } : { is: name === null ? "by_title" : "by_both", title };
  return { key: keyOf(at), name: name ?? title ?? "", told, basis, beside: beside ?? null, cites: [] };
}

/** The draft with what this page shows of its words as the prepared text has them, by nobody named, since who wrote them
 *  last may have written other words; the draft itself where its words are still those that were prepared. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export function draftStated(draft: Draft, facts: Facts, draftMoved: boolean): Draft {
  if (!draftMoved) return draft;
  const { parts } = draft;
  const nobody = { removed: null, by: null, at: null, began: null } as const;
  return {
    ...draft,
    parts: {
      ...parts,
      findings: {
        ...{ ...parts.findings, ...nobody },
        words: facts.findings.flatMap(({ key, role }, at) => {
          const question = facts.chain.find((one) => one.key === key)?.inquiry;
          return question === undefined ? [] : [{ key: keyOf(at), question, role }];
        }),
      },
      left_out: {
        ...{ ...parts.left_out, ...nobody },
        words: {
          sentences: facts.statements.left_out.map(sentenceOf),
          exclusions: facts.exclusions.map((one, at) => ({ key: keyOf(at), ...one })),
        },
      },
      people: { ...parts.people, ...nobody, words: facts.people.map(personOf) },
      person_facts: {
        ...{ ...parts.person_facts, ...nobody },
        words: (facts.personFacts ?? []).map(({ fact, why }, at) => ({ key: keyOf(at), fact, why, cites: [] })),
      },
      acknowledgment: {
        ...{ ...parts.acknowledgment, ...nobody },
        words: facts.statements.acknowledgment.map(sentenceOf),
      },
      // What was left out of the timeline is told by the check of the text, and who chose it isn't.
      timeline_out: { ...parts.timeline_out, ...nobody, words: null },
    },
  };
}
