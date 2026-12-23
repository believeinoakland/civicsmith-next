// The persons in no public role a text or a question's subjects may name, for whom the member is asked, once, whether
// they mean to.
import { dimensions, neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Entity, type EntityId, entitiesNamed, entityOf } from "@civicsmith/substrate-entities";
import { ORGANISATIONS_PACKAGE } from "@civicsmith/substrate-organisations";
import type { PersonNamed, SubjectAsked } from "../contract.ts";
import type { InquiryState } from "./state.ts";

/** How many words of a text are looked at, and the longest run of them taken for a name. */
const WORDS = 120;
const RUN = 8;
/** The kinds of entity a public role is held in, or done for. */
const PUBLIC = ["office", "body"];
/** The lines that give a person a role held in, or done for, what they lead to. */
const ROLE = /^line_(holds_[a-z_]+|acts_for|responsible_for|belongs_to|seat_on)$/;

export type Named = { readonly persons: readonly PersonNamed[]; readonly truncated: boolean };

// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:jdbv4c — Officials are investigated in their official acts, and an investigation may concern anyone whose acts bear on a public body's act
export function personsIn(
  state: InquiryState,
  ctx: CallContext,
  text: string,
  subjects: readonly SubjectAsked[],
): Named {
  const { entities } = state.given;
  const words = text.split(/\s+/u).filter((word) => word !== "");
  const looked = words.slice(0, WORDS);
  const runs = new Set<string>();
  for (let from = 0; from < looked.length; from++)
    for (let length = 1; length <= RUN && from + length <= looked.length; length++)
      runs.add(looked.slice(from, from + length).join(" "));
  const found = new Map<string, Entity>();
  const take = (id: string): void => {
    const read = entityOf(entities, ctx, id);
    if (read.ok && read.value.kind === "person") found.set(read.value.id, read.value);
  };
  for (const subject of subjects) if ("entity" in subject) take(subject.entity);
  for (const [id] of text.matchAll(/ENT-[0-9]{4}-[0-9a-z]+(?:-[0-9a-z]+)*/gu)) take(id);
  const all = [...runs];
  for (let from = 0; from < all.length; from += 1000)
    for (const entity of entitiesNamed(entities, ctx, all.slice(from, from + 1000)))
      if (entity.kind === "person") found.set(entity.id, entity);
  const persons = [...found.values()].flatMap((entity): PersonNamed[] => {
    const publicRole = roleOf(state, ctx, entity.id);
    return publicRole === true ? [] : [{ person: entity.id, label: entity.label, publicRole }];
  });
  return { persons, truncated: words.length > WORDS };
}

/** Whether the record gives a person a public role, on any date, as far as the lines the call may see say; `null`
 *  where they could not be read whole. */
function roleOf(state: InquiryState, ctx: CallContext, person: EntityId): boolean | null {
  const reader = state.given.dimensions;
  if (!dimensions(reader).some((one) => one.owner === ORGANISATIONS_PACKAGE.name)) return null;
  let isWhole = true;
  let after: Parameters<typeof neighbours>[3]["after"] = null;
  do {
    const read = neighbours(reader, ctx, ORGANISATIONS_PACKAGE.name, {
      node: person as Id<string>,
      kinds: null,
      at: null,
      after,
      limit: 1000,
    });
    if (!read.ok) return null;
    if (read.value.hub !== null) isWhole = false;
    for (const line of read.value.items) {
      if (line.from !== person || !ROLE.test(line.kind)) continue;
      const other = entityOf(state.given.entities, ctx, line.to);
      if (other.ok && PUBLIC.includes(other.value.kind)) return true;
    }
    after = read.value.next;
  } while (after !== null);
  return isWhole ? false : null;
}

/** The persons a member has not said they mean to name. */
export const unacknowledged = (named: Named, acknowledged: readonly string[]): readonly Id<string>[] =>
  named.persons.flatMap(({ person }) => (acknowledged.includes(person) ? [] : [person as Id<string>]));
