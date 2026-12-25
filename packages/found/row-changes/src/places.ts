// The places of a text that nests: what the same names lead to. A thing that holds very many names is a map, whose names
// are keys and no fields, so what stands under them all is one place. Thus a text has few places however long it is, and
// no list in it is passed over for their number.

/** A place, which knows those above and beneath it. */
export type Branch<P> = {
  up: P | null;
  /** The elements of the list that stands here. */
  items: P | null;
  readonly members: Map<string, P>;
  /** Where what is held here is a map: the one place of all that stands under its names. While the text is first read,
   *  the names met before it was known for one are places still; `settled` joins them. */
  others: P | null;
};

/** How many names a thing may hold and be no map: fewer once a text has very many places. */
const roomOf = (places: number): number => (places < 50_000 ? 1000 : places < 100_000 ? 50 : 0);

/** The longest name kept as it is. */
const NAME_KEPT = 1000;
const nameKept = (name: string): string =>
  name.length > NAME_KEPT ? `${name.slice(0, NAME_KEPT)}/${name.length}` : name;

/** Makes the places of a text as they are met. */
export class Places<P extends Branch<P>> {
  readonly #make: (up: P, name: string) => P;
  #count = 0;

  constructor(make: (up: P, name: string) => P) {
    this.#make = make;
  }

  under(up: P, name: string): P {
    const kept = nameKept(name);
    const known = up.members.get(kept);
    if (known !== undefined) return known;
    if (up.members.size < roomOf(this.#count)) {
      const made = this.#made(up, name);
      up.members.set(kept, made);
      return made;
    }
    up.others ??= this.#made(up, name);
    return up.others;
  }

  items(up: P): P {
    up.items ??= this.#made(up, "");
    return up.items;
  }

  #made(up: P, name: string): P {
    this.#count++;
    return this.#make(up, name);
  }
}

/** The place a name leads to, once the places are settled. */
export const placeUnder = <P extends Branch<P>>(up: P, name: string): P | null =>
  up.others ?? up.members.get(nameKept(name)) ?? null;

/** Joins the places under each map's names into one. `join` adds what is known of a place to what is known of another. */
export function settled<P extends Branch<P>>(place: P, join: (into: P, from: P) => void): void {
  const { others } = place;
  if (others !== null) {
    for (const one of place.members.values()) joined(others, one, join);
    place.members.clear();
    settled(others, join);
  }
  if (place.items !== null) settled(place.items, join);
  for (const one of place.members.values()) settled(one, join);
}

function joined<P extends Branch<P>>(into: P, from: P, join: (into: P, from: P) => void): void {
  join(into, from);
  const beneath = (known: P | null, one: P | null): P | null => {
    if (one === null) return known;
    if (known === null) one.up = into;
    else joined(known, one, join);
    return known ?? one;
  };
  into.items = beneath(into.items, from.items);
  into.others = beneath(into.others, from.others);
  for (const [name, one] of from.members) into.members.set(name, beneath(into.members.get(name) ?? null, one) as P);
}

/** A place and every one beneath it, the outer before the inner. */
export function placesOf<P extends Branch<P>>(place: P): P[] {
  const all = [place];
  const add = (one: P): void => {
    all.push(one);
    beneath(one);
  };
  const beneath = ({ items, others, members }: P): void => {
    if (items !== null) add(items);
    if (others !== null) add(others);
    for (const one of members.values()) add(one);
  };
  beneath(place);
  return all;
}

/** The way to a place from the outermost, that one's own name left out. */
export function wayTo<P extends Branch<P> & { readonly name: string }>(place: P): (string | null)[] {
  const { up } = place;
  if (up === null) return [];
  return [...wayTo(up), place === up.items ? null : place.name];
}

/** Whether a way leads to a place, once the places are settled. */
export function leads<P extends Branch<P>>(place: P, way: readonly (string | null)[]): boolean {
  let at: P | null = place;
  for (const step of way) at = at === null ? null : step === null ? at.items : placeUnder(at, step);
  return at !== null;
}

/** The place that has the most of something, among those that have any and stand within no other that has; the first of
 *  several. */
export function mostOf<P extends Branch<P>>(places: readonly P[], count: (place: P) => number): P | null {
  const having = new Set(places.filter((place) => count(place) > 0));
  let best: P | null = null;
  for (const place of having) {
    let { up } = place;
    while (up !== null && !having.has(up)) up = up.up;
    if (up === null && (best === null || count(place) > count(best))) best = place;
  }
  return best;
}

/** Names under which a source writes its rows, so that where nothing stands there it lists none, and what is around it
 *  is no row. */
const ROWS: ReadonlySet<string> = new Set("rows records results result entries features data value".split(" "));
export const namesRows = (name: string): boolean => ROWS.has(name.toLowerCase());
