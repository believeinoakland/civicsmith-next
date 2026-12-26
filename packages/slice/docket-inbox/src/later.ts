// What stands for an item of the contract until its code is written. The file goes with the last of them.

/** Takes an item's name, and returns, as the type asked for, a function that throws when it is called. An op, a kind of
 *  item or a kind of work is that function too, and has none of its fields yet. */
export const later = <T>(item: string): T =>
  (() => {
    throw new Error(`${item} isn't written yet`);
  }) as unknown as T;
