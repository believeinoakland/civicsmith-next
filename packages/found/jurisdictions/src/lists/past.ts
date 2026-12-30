// The earlier versions of the lists of rule questions, one line for each ever shipped: its id, its version, its digest,
// and what the version after it says it corrects. A line is added when a list's next version ships, and none is ever
// changed or taken out, since a case signed long ago may state by it.
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it

/** One earlier version, and what the next one corrected in it. */
export type PastList = {
  readonly list: string;
  readonly version: number;
  readonly sha256: string;
  readonly corrected: { readonly why: string; readonly changed: readonly string[] };
};

export const pastLists: readonly PastList[] = [
  {
    list: "port-ellery-answers-to-complaints",
    version: 1,
    sha256: "9c431ddced996f486739c9d05a06041828d80a8987dde468a923f4a5fdf260da",
    corrected: {
      why: "It asked whether the answer was sent promptly, for which no text sets a measure, so it could show that the rule wasn't followed and never that it was. It now speaks of the ten days, and names the other as not looked at.",
      changed: ["sent", "sent_promptly", "kept"],
    },
  },
];
