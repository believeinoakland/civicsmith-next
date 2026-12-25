// The persons a question's words or subjects may name who hold no public role the record knows of. Read at once: names
// from the registry of entities, lines from the read of organisations' dimension.

import { NEIGHBOURS_PAGE_MAX, neighbours } from "@civicsmith/kernel-dimension";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { ENTITY_ID, type Entity, entitiesNamed, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { ORGANISATIONS_NAME } from "./declare.ts";
import { State } from "./state.ts";

/** The most texts `entitiesNamed` takes at once, and how often it is asked: every run of words of a text as long as a
 *  question may be, and the shorter runs of a longer one. */
const AT_ONCE = 1000;
const ASKS = 6;

/** Every run of a text's words, the shortest first, as many as are looked for. */
function runsOf(text: string): { readonly runs: readonly string[]; readonly truncated: boolean } {
  // Letter case, spacing and punctuation don't tell names apart; the ending of a possessive does.
  const words = text
    .split(/[\s/\u2013\u2014]+/u)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+/u, "").replace(/(?:['\u2019]s?)?[^\p{L}\p{N}]*$/iu, ""))
    .filter((word) => word !== "");
  const runs = new Set<string>();
  for (let length = 1; length <= words.length; length += 1)
    for (let start = 0; start + length <= words.length; start += 1) {
      if (runs.size === AT_ONCE * ASKS) return { runs: [...runs], truncated: true };
      runs.add(words.slice(start, start + length).join(" "));
    }
  return { runs: [...runs], truncated: false };
}

/** The lines by which a person holds a post or does something for whom they lead to, by the names organisations gives
 *  them in the registry: `line_` and the line's kind, `holds` with its capacity. One of any other kind, as a schooling
 *  or a kinship, is no role there; nor is one whose name isn't known here, so that the member is warned once too often
 *  rather than never. */
const ROLES: ReadonlySet<string> = new Set([
  "line_post_in",
  "line_reports_to",
  "line_oversees",
  "line_appoints",
  "line_seat_on",
  "line_contracts_with",
  "line_acts_for",
  "line_responsible_for",
  "line_custodian_of",
]);
const isRole = (kind: string): boolean => kind.startsWith("line_holds_") || ROLES.has(kind);
/** How many pages of one person's lines are read before it is said that they could not be. */
const PAGES = 5;

/** Whether a person holds a public role on any date, or `null` where their lines could not all be read. */
function publicRole(state: State, ctx: CallContext, person: Id<string>): boolean | null {
  let after: Parameters<typeof neighbours>[3]["after"] = null;
  for (let page = 0; page < PAGES; page += 1) {
    const read = neighbours(state.given.dimensions, ctx, ORGANISATIONS_NAME, {
      node: person,
      kinds: null,
      at: null,
      after,
      limit: NEIGHBOURS_PAGE_MAX,
    });
    if (!read.ok || read.value.hub !== null) return null;
    for (const { from, to, kind } of read.value.items) {
      const other = isRole(kind) ? entityOf(state.given.entities, ctx, from === person ? to : from) : null;
      if (other?.ok && (other.value.kind === "office" || other.value.kind === "body")) return true;
    }
    after = read.value.next;
    if (after === null) return false;
  }
  return null;
}

/** The ids of entities written in a text. */
const idsWritten = (text: string): readonly string[] => text.match(/\bENT-\d{4}-[A-Za-z0-9-]*[A-Za-z0-9]/g) ?? [];

// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const personsHeld: typeof C.personsHeld = (held, ctx, text, subjects) => {
  const state = State.of(held);
  const { entities } = state.given;
  const people = new Map<string, Entity>();
  const add = (entity: Entity) => {
    if (entity.kind === "person") people.set(entity.id, entity);
  };
  for (const asked of [...subjects.flatMap((one) => ("entity" in one ? [one.entity] : [])), ...idsWritten(text)]) {
    const id = parseId(ENTITY_ID, asked);
    const entity = id.ok ? entityOf(entities, ctx, id.value) : null;
    if (entity?.ok) add(entity.value);
  }
  const { runs, truncated } = runsOf(text);
  for (let from = 0; from < runs.length; from += AT_ONCE)
    for (const entity of entitiesNamed(entities, ctx, runs.slice(from, from + AT_ONCE))) add(entity);
  const persons = [...people.values()].flatMap(({ id, label }): readonly C.PersonNamed[] => {
    const role = publicRole(state, ctx, id);
    return role === true ? [] : [{ person: id, label, publicRole: role }];
  });
  return { persons, truncated };
};
