// Which institutions are governments, as whoever tells a holder of limited material what it bears on asks it.
import type { View } from "@civicsmith/found-jurisdictions";
import { call, type PackageOps } from "@civicsmith/kernel-ops";
import type { GovernmentReader } from "@civicsmith/slice-watches";
import { type Entities, entitiesNamed } from "@civicsmith/substrate-entities";
import { proceedings } from "@civicsmith/substrate-judgments";
import { type Organisations, sectorsFor } from "@civicsmith/substrate-organisations";

type Reads = {
  readonly ops: PackageOps;
  readonly entities: Entities;
  readonly organisations: Organisations;
  /** The profiles that the team chose, read as one. */
  readonly view: () => View;
};
type Entry = Readonly<Record<string, unknown>>;
const entriesOf = (view: View, section: string): readonly Entry[] =>
  Array.isArray(view[section]) ? (view[section] as readonly Entry[]) : [];

/** The governments a place's profile names: those whose place it is of, and what its offices are part of. */
const governmentsOf = (view: View): readonly string[] => {
  const wholes = entriesOf(view, "counterparties").map(({ within }) => (within as Entry | undefined)?.label);
  return [...new Set([...view.covers, ...wholes])].filter((name) => typeof name === "string");
};
const courtsOf = (view: View): readonly string[] =>
  entriesOf(view, "forums").flatMap(({ label, forum_kind }) =>
    forum_kind === "court" && typeof label === "string" ? [label] : [],
  );
const courtCases = (view: View): readonly string[] =>
  entriesOf(view, "proceeding_kinds").flatMap(({ kind, forum_kind }) =>
    forum_kind === "court" && typeof kind === "string" ? [kind] : [],
  );

/** An institution is a government where the place's profile names it as one, by any of its names; or where its latest
 *  sector, by the caller's own sight, says so and it is no court, which is told by the profile, or by a court case held in it. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
export const governmentReader =
  ({ ops, entities, organisations, view }: Reads): GovernmentReader =>
  async (ctx, institution) => {
    const place = view();
    const isNamedIn = (names: readonly string[]): boolean =>
      entitiesNamed(entities, ctx, names).some(({ id }) => id === institution);
    if (isNamedIn(governmentsOf(place))) return true;
    if (sectorsFor(organisations, ctx, institution)[0]?.sector !== "government" || isNamedIn(courtsOf(place)))
      return false;
    for (const kind of courtCases(place)) {
      const held = await call(ops, ctx, proceedings, { forum: institution, kind, after: null, limit: 1 });
      if (!held.ok) throw new TypeError(`app/plane: the cases held in a forum can't be read (${held.code})`);
      if (held.value.items.length > 0) return false;
    }
    return true;
  };
