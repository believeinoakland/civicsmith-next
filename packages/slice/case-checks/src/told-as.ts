// How a case tells of the persons its draft lists: by name, by title or by both. Whoever writes a name into a case asks
// here; and here stand the names that stay inside, by which they are looked for in the case's own words.
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { type DraftPerson, nameFinder, namesInside } from "@civicsmith/slice-case-drafts";
import { entitiesNamed } from "@civicsmith/substrate-entities";
import type { State } from "./state.ts";

type Person = Pick<DraftPerson, "name" | "told">;
/** Somebody the record holds, whom the draft tells of by title alone: what must stand nowhere in the case's own words,
 *  and the titles chosen. */
type Titled = { readonly names: readonly string[]; readonly titles: readonly string[] };

const isPart = (whole: string, part: string): boolean => nameFinder([part])(whole).length > 0;

/** How the persons of one draft are told of. The record is asked whole, so that it is the same for whoever prepares the
 *  case. A name that several persons have is told alike of each, since the entry doesn't say which of them it means. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export class Telling {
  readonly #state: State;
  readonly #people: readonly Person[];
  #known: { readonly as: ReadonlyMap<string, string>; readonly titled: ReadonlyMap<string, Titled> } | null = null;
  constructor(state: State, people: readonly Person[] | null) {
    this.#state = state;
    this.#people = people ?? [];
  }
  /** What the case calls somebody, by their id in the record; `null` for whom the draft doesn't list. */
  as = (id: string): string | null => this.#held().as.get(id) ?? null;
  /** Of those told of by title alone, whom the record holds. */
  titled = (): ReadonlyMap<string, Titled> => this.#held().titled;
  /** The names that the draft itself keeps inside. */
  inside = (): readonly string[] => namesInside(this.#people);
  /** All that the record and the draft call them by, but what is a title chosen for them. */
  names = (): readonly string[] => [
    ...new Set([...this.inside(), ...[...this.titled().values()].flatMap(({ names }) => names)]),
  ];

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
    const as = new Map<string, string>();
    const titled = new Map<string, Titled>();
    for (const [id, { called, of }] of all) {
      const titles = of.flatMap(({ told }) => (told.is === "by_name" ? [] : [told.title]));
      const given = of.find(({ told }) => told.is === "by_both") ?? of.find(({ told }) => told.is === "by_name");
      as.set(id, given === undefined ? (titles[0] ?? "") : toldBy(given));
      if (given !== undefined) continue;
      const [label, ...others] = called;
      // Another name the record holds may be the very title: a title used as a name is kept as one.
      const kept = others.filter((name) => !titles.some((title) => isPart(title, name)));
      titled.set(id, { names: [...new Set([label ?? "", ...of.map(({ name }) => name), ...kept])], titles });
    }
    this.#known = { as, titled };
    return this.#known;
  }
}
const toldBy = ({ name, told }: Person): string => (told.is === "by_both" ? `${name}, ${told.title}` : name);

/** A person of the draft as the case states them. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const personTold = ({ name, told }: Person): Pick<CaseDocument["people"][number], "name" | "title"> =>
  told.is === "by_name" ? { name } : { name: told.is === "by_both" ? name : null, title: told.title };
/** What a person is called where one text says it: their name, or else their title. */
export const calledIn = ({ name, title }: Pick<CaseDocument["people"][number], "name" | "title">): string =>
  name ?? title ?? "";
