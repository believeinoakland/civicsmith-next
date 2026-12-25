// What stands in for an item whose code isn't written yet. It goes with the last of them.

/** Takes an item's name, and gives back, as the type the contract gives that item, a function that throws once it is
 *  called. An item that is no function throws where it is used as what it is. */
export const later = <T>(item: string): T =>
  ((): never => {
    throw new Error(`${item} isn't written yet`);
  }) as T;
