// The entities the registry holds, found by the names it holds for them: people and offices alone, or those of every kind.
import type { Entity, EntityId } from "@civicsmith/substrate-entities";
import type { Call } from "./call.ts";
import { entitiesAfter } from "./subjects-lane.ts";
import { type Span, type Token, wordsOf } from "./tokens.ts";

type Name = { readonly entity: EntityId; readonly name: string; readonly words: readonly string[] };

export type NameFound = { readonly entity: EntityId; readonly name: string; readonly at: Span };

type Kind = Entity["kind"];
export const isPerson = (kind: Kind): boolean => kind === "person" || kind === "office";

/** Every name of the entities of some kinds, by its first word. */
export class EntityNames {
  readonly #names = new Map<string, Name[]>();
  readonly #entities = new Set<string>();

  constructor(call: Call, isWanted: (kind: Kind) => boolean) {
    for (const { id, kind, label, aliases } of entitiesAfter(call, null, null)) {
      if (!isWanted(kind)) continue;
      this.#entities.add(id);
      const seen = new Set<string>();
      for (const name of [label, ...aliases]) {
        const words = wordsOf(name);
        const [first] = words;
        if (first === undefined || seen.has(words.join(" "))) continue;
        seen.add(words.join(" "));
        this.#names.set(first, [...(this.#names.get(first) ?? []), { entity: id, name, words }]);
      }
    }
  }

  /** Every name held, in one text: the same for as long as none is added, changed or withdrawn. */
  written(): string {
    return JSON.stringify([...this.#names.values()].flatMap((some) => some.map(({ entity, name }) => [entity, name])));
  }

  has(entity: string): boolean {
    return this.#entities.has(entity);
  }

  /** The names that stand whole in a text, the first place of each entity: a name two entities hold gives both. */
  in(tokens: readonly Token[]): readonly NameFound[] {
    const found = new Map<string, NameFound>();
    tokens.forEach(({ word, from }, at) => {
      for (const { entity, name, words } of this.#names.get(word) ?? []) {
        if (found.has(entity) || !words.every((one, n) => tokens[at + n]?.word === one)) continue;
        found.set(entity, { entity, name, at: { from, to: tokens[at + words.length - 1]?.to ?? from } });
      }
    });
    return [...found.values()];
  }
}
