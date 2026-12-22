// What a style says of one thing, by itself or by the styles it is based on, the same for every office format.

/** What a style states of the thing asked, null for nothing, and the style it is based on. */
export type StyleSays<T> = { readonly value: T | null; readonly basedOn: string | null };

/** Finds what a style states, or the nearest of those it is based on that states it. A chain of styles is as long as a
 * file makes it and every paragraph asks, so what is found is kept for each style of the chain; but not for the one
 * asked, since a file may give every paragraph a style of its own. */
export class Nearest<T> {
  private readonly known = new Map<string, { readonly id: string; readonly value: T } | null>();
  private readonly look: (id: string) => StyleSays<T> | undefined;
  constructor(look: (id: string) => StyleSays<T> | undefined) {
    this.look = look;
  }
  of(id: string | null): { readonly id: string; readonly value: T } | null {
    const passed: string[] = [];
    let found: { readonly id: string; readonly value: T } | null | undefined;
    for (let at = id; at !== null && found === undefined; ) {
      found = this.known.get(at);
      const style = found === undefined ? this.look(at) : undefined;
      if (style === undefined) break;
      if (style.value !== null) found = { id: at, value: style.value };
      if (at !== id) {
        passed.push(at);
        // Styles based on one another in a ring end here.
        this.known.set(at, null);
      }
      at = style.basedOn;
    }
    for (const one of passed) this.known.set(one, found ?? null);
    return found ?? null;
  }
}
