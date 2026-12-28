// How one model is spoken to where it needs another way than the rest: words added after what every AI is told, which are
// the same for all. They say how to answer and are no rule: none of the owner's rules is changed, left out or added to.
// Each is being tried; what comes of it stands in `results/`.
export const PROTOCOLS: { readonly [name: string]: string } = {
  // For one that has the fact right and goes on: other days, what it found nothing against, a label that says "answered"
  // over words that say it isn't there.
  brief: `How to fill in the answer:
- "text" answers the question and stops. It holds the one or two sentences that were asked for. Leave out every other date, amount, duty or event you came upon, and leave out what you looked for and did not find: "looked" already says where you looked.
- If the thing asked for is not stated in the passages, the outcome is "not_in_record" and "text" is "", even if you could explain what is missing or tell of something near it. "answered" is only for an answer that gives the thing asked for.
- A search needs words: never call it with none.`,
  // For one that goes on searching where nothing is to be found, until its turns are used up and it has given no answer.
  enough: `How to look, and when to stop:
- Search by the names and numbers in the question first. Then read, whole, every passage found that names them, before you answer.
- Once two searches in a row bring no passage you haven't seen, you have looked enough: stop, and give your answer. Finding nothing is an answer, and often the right one.
- You must always end with the answer in the form asked for.`,
};
