// How a case tells of the persons its draft lists: by name, by title or by both. Whoever writes a name into a case asks
// here; and here stand the names that stay inside, by which they are looked for in the case's own words.
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { type DraftPerson, nameFinder, namesInside } from "@civicsmith/slice-case-drafts";
import { entitiesNamed } from "@civicsmith/substrate-entities";
import type { State } from "./state.ts";

type Person = Pick<DraftPerson, "name" | "told">;
/** Somebody the record holds, whom the draft tells of by title alone: what must stand nowhere in the case's own words. */
type Titled = { readonly names: readonly string[] };

const wordsOf = (name: string): readonly string[] =>
  (name.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).filter((word) => [...word].length > 1);
/** Whether a name that the record has of somebody is the title chosen for them, or a part of it. One that shares a word
 *  with the name the draft has is another spelling of that, and never a title, though the title holds it. */
const isTitle = (name: string, titles: readonly string[], own: readonly string[]): boolean => {
  const words = new Set(own.flatMap(wordsOf));
  return !wordsOf(name).some((word) => words.has(word)) && titles.some((title) => nameFinder([name])(title).length > 0);
};

/** How the persons of one draft are told of. The record is asked whole, so that it is the same for whoever prepares the
 *  case. The entry doesn't say which it means of several persons who have its name: the name is kept inside for each, and
 *  a case that says one title of two of them doesn't pass (`twice`). */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export class Telling {
  readonly #state: State;
  readonly #people: readonly Person[];
  #known: { readonly as: ReadonlyMap<string, Told>; readonly titled: ReadonlyMap<string, Titled> } | null = null;
  /** Of whom each title was said, by their ids in the record. */
  readonly #said = new Map<Person, Set<string>>();
  constructor(state: State, people: readonly Person[] | null) {
    this.#state = state;
    this.#people = people ?? [];
  }
  /** What the case calls somebody, by their id in the record; `null` for whom the draft doesn't list. */
  as = (id: string): string | null => {
    const told = this.#held().as.get(id);
    if (told === undefined) return null;
    const { by, words } = told;
    if (by.told.is !== "by_name") this.#said.set(by, (this.#said.get(by) ?? new Set()).add(id));
    return words;
  };
  /** Each title that the case said of several persons who have one name, so that it may be untrue of one of them. */
  twice = (): readonly string[] =>
    [...this.#said].flatMap(([{ told }, ids]) => (ids.size > 1 && told.is !== "by_name" ? [told.title] : []));
  /** Of those told of by title alone, whom the record holds. */
  titled = (): ReadonlyMap<string, Titled> => this.#held().titled;
  /** The names that the draft itself keeps inside, and those that it gives. */
  inside = (): readonly string[] => namesInside(this.#people);
  given = (): readonly string[] => this.#people.flatMap(({ name, told }) => (told.is === "by_title" ? [] : [name]));
  /** All that the record and the draft call each of them, but what is a title chosen for them. */
  persons = (): readonly (readonly string[])[] => {
    const held = [...this.titled().values()].map(({ names }) => names);
    const known = new Set(held.flat());
    return [...held, ...this.inside().flatMap((name) => (known.has(name) ? [] : [[name]]))];
  };
  names = (): readonly string[] => [...new Set(this.persons().flat())];
  /** The one name of one of them, where all that is written is a name of theirs; else `null`. */
  called = (written: string): string | null => {
    const its = this.persons().find((names) =>
      nameFinder(
        names,
        this.given(),
      )(written).some(({ from, to }) => !/[\p{L}\p{N}]/u.test(written.slice(0, from) + written.slice(to))),
    );
    return its?.[0] ?? null;
  };

  #held() {
    if (this.#known !== null) return this.#known;
    const { entities, whole } = this.#state.given;
    const all = new Map<string, { readonly called: readonly string[]; readonly of: Person[] }>();
    for (const person of this.#people)
      for (const { id, kind, label, aliases } of entitiesNamed(entities, whole(), [person.name])) {
        if (kind !== "person") continue;
        const one = all.get(id) ?? { called: [label, ...aliases], of: [] };
        one.of.push(person);
        all.set(id, one);
      }
    const as = new Map<string, Told>();
    const titled = new Map<string, Titled>();
    for (const [id, { called, of }] of all) {
      const given = of.find(({ told }) => told.is === "by_both") ?? of.find(({ told }) => told.is === "by_name");
      const by = given ?? of[0];
      if (by === undefined) continue;
      as.set(id, { by, words: toldBy(by) });
      if (given !== undefined) continue;
      const titles = of.flatMap(({ told }) => (told.is === "by_name" ? [] : [told.title]));
      const own = of.map(({ name }) => name);
      titled.set(id, { names: [...new Set([...own, ...called.filter((name) => !isTitle(name, titles, own))])] });
    }
    this.#known = { as, titled };
    return this.#known;
  }
}
/** By which entry of the draft somebody is told of, and what the case then calls them. */
type Told = { readonly by: Person; readonly words: string };
const toldBy = ({ name, told }: Person): string =>
  told.is === "by_name" ? name : told.is === "by_both" ? `${name}, ${told.title}` : told.title;

/** A person of the draft as the case states them. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const personTold = ({ name, told }: Person): Pick<CaseDocument["people"][number], "name" | "title"> =>
  told.is === "by_name" ? { name } : { name: told.is === "by_both" ? name : null, title: told.title };
/** What a person is called where one text says it: their name, or else their title. */
export const calledIn = ({ name, title }: Pick<CaseDocument["people"][number], "name" | "title">): string =>
  name ?? title ?? "";
