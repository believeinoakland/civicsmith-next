// What of a kind of action, as the active profiles state it, is for the body it is judged by. Nothing else here judges
// whose body a thing is for.
import type { LawLevel } from "@civicsmith/found-jurisdictions";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { officeReadAs, seededOffice } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { heldAction } from "./held.ts";
import { givenOf, kindNow, lawsOf, listOf, type Row } from "./kinds.ts";
import { type State, sightInto } from "./state.ts";
import { isObject, textOf } from "./values.ts";

const LEVELS = ["state", "county", "city", "district"] as const satisfies readonly C.OfficeLevel[];
/** The level of an office's body: by the profile's entry it was made from, else by the entries it is named by, role and
 *  body together, else body alone. A role's title alone tells nothing. `null` where none is found, or some that aren't of
 *  one level. A corrected office is the one it reads as, and what it was made from or named tells nothing. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
function levelOf(state: State, office: EntityId | null): C.OfficeLevel | null {
  if (office === null) return null;
  const { entities, organisations, profiles, whole } = state.given;
  const plain = (name: unknown): string => String(name).trim().toLowerCase();
  const [id, ctx] = [officeReadAs(organisations, office), whole()];
  const made = seededOffice(organisations, ctx, id)?.rule.entry;
  const held = entityOf(entities, ctx, id);
  const names = new Set(held.ok ? [held.value.label, ...held.value.aliases].map(plain) : []);
  const offices = listOf(profiles().view.counterparties);
  const named =
    [
      offices.filter(({ role, body }) => made === `counterparties/${role}/${body}`),
      offices.filter(({ role, body }) => names.has(plain(`${role}, ${body}`))),
      offices.filter(({ body }) => names.has(plain(body))),
    ].find((found) => found.length > 0) ?? [];
  const [level, ...others] = new Set(named.map((one) => one.level));
  return others.length === 0 ? (LEVELS.find((one) => one === level) ?? null) : null;
}

/** The records request that an action of another kind goes back to, as far as the call sees it: the one it follows, or
 *  that one follows. */
function requestBefore(state: State, ctx: CallContext, follows: string | null) {
  for (let id = follows; id !== null; ) {
    const held = heldAction(state, id);
    if (held === null || sightInto(state, ctx, held.project) === null) return null;
    if (kindNow(state, held.kind)?.own === "records_request") return held;
    id = held.follows?.action ?? null;
  }
  return null;
}

type Judge = (bodies: unknown) => ReturnType<typeof C.ruleForOffice>;
const levelsOf = (law: Row): unknown => (isObject(law.binds) ? law.binds.levels : null);
/** What the profiles say of a kind, with the judge of what of it is for the body that the kind is judged by. */
// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
// canon:8ghvb1 — Undetermined is a first-class answer
function readFor(state: State, ctx: CallContext, kind: string, { office, follows }: C.SpokenTo) {
  const { view, conflicts } = state.given.profiles();
  const differOn = (at: string): boolean => conflicts.some((one) => one.at === at);
  const given = givenOf(view, kind);
  const laws = lawsOf(view, given);
  const isRequest = kindNow(state, kind)?.own === "records_request";
  // The laws that the profiles name for it and can't all be its are withheld.
  const isGoverned = laws.length > 0 || differOn(`action_kinds[${kind}].laws`);
  const isAfterRequest = !isRequest && isGoverned;
  const to = isAfterRequest ? requestBefore(state, ctx, follows)?.part("to")?.value : null;
  const by = to?.is === "office" ? to.office : null;
  const level = levelOf(state, isAfterRequest ? by : office);
  const bound = laws.map(levelsOf);
  // What some law doesn't say it binds could be any body.
  const every = bound.length > 0 && bound.every(Array.isArray) ? bound.flat() : null;
  const judge: Judge = (bodies) => {
    if (!Array.isArray(bodies)) return isRequest || isGoverned ? "bodies_untold" : "theirs";
    if (level !== null) return bodies.includes(level) ? "theirs" : "not_theirs";
    if (isAfterRequest && by === null) return "request_unknown";
    return every?.every((one) => bodies.includes(one)) ? "theirs" : "office_level_unknown";
  };
  return { view, given, laws, level, judge, differOn, isAfterRequest };
}

export function ruleForOffice(state: State, ctx: CallContext, kind: string, to: C.SpokenTo, rule: string) {
  const { view, judge, differOn } = readFor(state, ctx, kind, to);
  if (differOn(`deadlines[${rule}/${kind}].bodies`)) return "bodies_untold";
  return judge(listOf(view.deadlines).find((one) => one.rule === rule && one.applies_to === kind)?.bodies);
}

// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:8ghvb1 — Undetermined is a first-class answer
export function kindForOffice(
  state: State,
  ctx: CallContext,
  kind: string,
  to: C.SpokenTo,
): ReturnType<typeof C.kindForOffice> {
  if (kindNow(state, kind) === null) return null;
  const { given, laws, level, judge, differOn, isAfterRequest } = readFor(state, ctx, kind, to);
  const venue = (): C.VenueForOffice | null => {
    if (differOn(`action_kinds[${kind}].venue`)) return { untold: "bodies_untold", named: null };
    if (!isObject(given?.venue)) return null;
    const { bodies, citation, ...held } = given.venue;
    const [is, name, why] = [judge(bodies), textOf(held.name), textOf(held.undetermined)];
    if (is === "not_theirs") return null;
    if (is === "theirs") {
      if (name !== null) return { name };
      return why === null ? null : { undetermined: why, citation: textOf(citation) };
    }
    if (!isAfterRequest || name === null) return { untold: is, named: null };
    return { untold: is, named: { name, bodies: Array.isArray(bodies) ? bodies : null } };
  };
  return {
    level,
    venue: venue(),
    laws: laws.flatMap((law) => {
      const is = judge(levelsOf(law));
      if (is === "not_theirs") return [];
      return {
        ...{ name: String(law.name), level: law.level as LawLevel, citation: String(law.citation) },
        binds: isObject(law.binds) ? textOf(law.binds.text) : null,
        untold: is === "theirs" ? null : is,
      };
    }),
  };
}
