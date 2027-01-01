// An asking through the exchange that members' runs are asked through: the item's matter is made into its job, the exchange says
// what goes to the AI and when it is over, and what is scored is what the job says that came of it, as an answer of the gate's.

import { begin, type Job, next, outcomeOf, take } from "@civicsmith/found-ai-exchange";
import { type Came, type TwoEditions, twoEditions } from "@civicsmith/found-ai-jobs";
import type { AsksThrough, Item, Reply } from "../contract.ts";
import type { Answer } from "./answer.ts";
import type { Walk } from "./walk.ts";

/** The one job that an item's matter makes, and what came of it as the gate's answer. A matter that makes none or several is a
 *  fault of its form. */
export function jobOf(
  { id, given }: Item,
  { handed, first, second }: AsksThrough,
): { readonly job: Job; readonly answerOf: (came: Came) => Answer } {
  const edition = (wanted: string) => {
    const passage = given.find((one) => one.id === wanted);
    if (passage === undefined) throw new Error(`${id} has no passage ${wanted}`);
    return passage;
  };
  // The gate keeps no state of an exchange, so a text is its own digest.
  const made = twoEditions({ ...handed, digest: (text) => text }, { first: edition(first), second: edition(second) });
  const [job, ...others] = made.ok ? made.jobs : [];
  if (!made.ok || job === undefined || others.length > 0 || made.mostMore > 0)
    throw new Error(`${id} doesn't make one job`);
  return { job, answerOf: (came) => labeled(made.resultOf([came], [])) };
}

/** By which versions of the exchange and of the job an item is asked. */
export const madeOf = (item: Item, through: AsksThrough): string => begin(jobOf(item, through).job).made;

/** The label of every sentence of both editions of which something is said, and the sentence of the other edition that it goes
 *  with. "E3" is the third sentence of the first edition, and "F3" of the second. */
function labeled({ first, second }: TwoEditions): Answer {
  const markIn = (edition: TwoEditions["first"] | TwoEditions["second"], letter: string, from: number): string =>
    `${letter}${edition.findIndex(({ quote }) => quote.from === from) + 1}`;
  return {
    labels: [
      ...first.flatMap(({ label, as }, n) =>
        label === null
          ? []
          : [{ id: `E${n + 1}`, label: as === null ? label : `${label} ${markIn(second, "F", as.from)}` }],
      ),
      ...second.flatMap(({ label, of }, n) =>
        label !== null
          ? [{ id: `F${n + 1}`, label }]
          : of === null
            ? []
            : [{ id: `F${n + 1}`, label: `of ${markIn(first, "E", of.from)}` }],
      ),
    ],
    // All that the AI says in words of its own, which is held to what every answer is.
    text: [...first, ...second].flatMap(({ open }) => (open === null ? [] : [open.byAi])).join("\n"),
  };
}

// canon:tfved1 — Civicsmith's tests ask an AI through the same exchange as members' runs, and score what comes out at its end
export function played(item: Item, through: AsksThrough, replies: readonly Reply[]): Walk {
  const { job, answerOf } = jobOf(item, through);
  let state = begin(job);
  let message = next(job, state);
  let refused = false;
  const shown = item.given.map(({ title, text }) => `${title}\n${text}`);
  for (const { stopped, text } of replies) {
    if (message === null) break;
    shown.push(message.said);
    if (stopped === "refused") {
      refused = true;
      break;
    }
    state = take(job, state, message.id, text);
    message = next(job, state);
  }
  const outcome = refused ? null : outcomeOf(job, state);
  const isAnswered = outcome !== null && outcome.elements.some(({ value }) => value !== null);
  const answer = isAnswered ? answerOf(outcome) : null;
  return {
    next: refused || message === null ? null : { kind: "anew", told: message.told, text: message.said },
    answer,
    answers: answer === null ? [] : [answer],
    calls: [],
    requested: [],
    counts: [],
    refused,
    handedBack: [],
    besideCalls: [],
    passages: new Map(item.given.map(({ id, title, text }) => [id, `${title}\n${text}`])),
    whole: new Set(),
    shown: shown.join("\n"),
    putRight: {
      form: outcome !== null && Object.keys(outcome.putRight.form).length > 0,
      source: outcome !== null && Object.keys(outcome.putRight.source).length > 0,
    },
  };
}
