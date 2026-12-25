// What stands in for an item whose code isn't written yet. The writer binds each item of `contract.ts` to its code in
// place of this, and the file goes with the last of them.

/** Answers, as the type asked for, a function that throws when it is called. An op or a value so bound can be passed
 *  on, and says nothing of itself until it is written. */
export const later = <T>(item: string): T =>
  (() => {
    throw new Error(`${item} isn't written yet`);
  }) as unknown as T;
