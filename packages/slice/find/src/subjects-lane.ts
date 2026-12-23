// The lane of subjects: the registry's entities, found by the names they hold.
import { type Words, wordsMatch } from "@civicsmith/found-query";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { type Entity, entitiesListed, entityOf } from "@civicsmith/substrate-entities";
import type { Call } from "./call.ts";
import type { Found, LookIn } from "./looking.ts";
import { must } from "./outcome.ts";
import { wordsOf } from "./tokens.ts";
import { byText, LOOK_THINGS } from "./values.ts";

/** A subject found, and the name of its that met the words. */
export type SubjectFound = { readonly entity: Entity; readonly by: string };

/** How many entities are listed at once. */
const LISTED = 1_000;

/** Every entity after an id, or those of some ids. */
export function* entitiesAfter(call: Call, from: string | null, among: ReadonlySet<string> | null): Generator<Entity> {
  const { entities } = call.state.given;
  if (among !== null) {
    for (const id of [...among].sort(byText)) {
      if (from !== null && byText(id, from) <= 0) continue;
      const read = entityOf(entities, call.ctx, id);
      if (read.ok) yield read.value;
    }
    return;
  }
  let after = from;
  do {
    const page = must(entitiesListed(entities, call.ctx, after, LISTED), "a page of the registry");
    yield* page.items;
    after = page.next;
  } while (after !== null);
}

const metBy = (entity: Entity, words: Words): string | null => {
  const names = [entity.label, ...entity.aliases];
  if (!wordsMatch(words, names)) return null;
  return names.find((name) => wordsMatch(words, [name])) ?? entity.label;
};

export const lookInSubjects: LookIn<SubjectFound> = (call, look) => {
  const { scope } = look.ask;
  const { marked, named } = scope;
  const among = named === null ? marked : new Set([...named.others].filter((id) => marked === null || marked.has(id)));
  const words = look.ways.flatMap((way) => way.flatMap((part) => (part.by === "words" ? [part.words] : [])));
  const found: Found<SubjectFound>[] = [];
  let through = 0;
  let last: Id<string> | null = null;
  let next: JsonValue = null;
  for (const entity of entitiesAfter(call, look.from as string | null, among)) {
    if (through === LOOK_THINGS) {
      next = last;
      break;
    }
    through += 1;
    last = entity.id;
    const by = words.map((some) => metBy(entity, some)).find((name) => name !== null);
    if (by !== undefined && by !== null) found.push({ id: entity.id, thing: { entity, by }, undetermined: [] });
  }
  const orderOf = ({ thing }: Found<SubjectFound>): string => wordsOf(thing.entity.label).join(" ");
  return {
    found: found.sort((a, b) => byText(orderOf(a), orderOf(b)) || byText(a.id, b.id)),
    cut: next !== null,
    next,
  };
};
