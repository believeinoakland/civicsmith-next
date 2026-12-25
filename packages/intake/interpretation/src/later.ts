// Stands in for an item whose code isn't there. It goes with the last item that uses it.

/** Takes an item's name, and gives back, as the type asked for, a function that throws once it is called. */
export const later = <T>(item: string): T =>
  ((): never => {
    throw new Error(`${item} isn't written yet`);
  }) as unknown as T;
