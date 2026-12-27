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

export const pastLists: readonly PastList[] = [];
