// The places `found/jurisdictions` holds, as a team chooses among them; the place a team named that it did not find; and
// whom the places chosen list to turn to.
import { type Combination, combine, get, list, type ProfileId } from "@civicsmith/found-jurisdictions";
import type { Instant } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemHold, registerItemProducer } from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type PackageStore, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { placeKey } from "./checks.ts";
import { INSTANCE_NAME, settled, WANTED_PLACES_TABLE } from "./declaration.ts";
import { chooseProfiles } from "./ops.ts";
import { Root } from "./root.ts";
import { recordedChoice, rowsOf } from "./stored.ts";

/** Every place held, in order of id. */
export const placesHeld = (): readonly C.HeldPlace[] =>
  list().map(({ id, name, covers, test }) => {
    const locale = get(id)?.locale as { readonly value?: unknown } | undefined;
    return { profile: id, name, covers, language: typeof locale?.value === "string" ? locale.value : null, test };
  });

/** The place the team named, with the places held of that name that it has not chosen; `null` while it names none. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function wantedIn(store: PackageStore): C.WantedPlace | null {
  const [row] = rowsOf(store, sql`SELECT * FROM ${WANTED_PLACES_TABLE} ORDER BY write_order DESC LIMIT 1`);
  if (row === undefined || row.name === null) return null;
  const name = String(row.name);
  const chosen = recordedChoice(store) ?? [];
  const isNamed = (place: string): boolean => placeKey(place) === placeKey(name);
  const held = list()
    .filter((one) => !one.test && !chosen.includes(one.id) && [one.name, ...one.covers].some(isNamed))
    .map(({ id }) => id);
  return { name, by: row.by as Actor, at: row.at as Instant, held };
}

/** An entry of a view's `pointers`, which `found/jurisdictions` has validated and tagged with what it rests on. */
type Pointer = Omit<C.TurnTo, "hours" | "languages"> & {
  readonly hours?: NonNullable<C.TurnTo["hours"]>;
  readonly languages?: readonly string[];
};

export const basesOf = (bases: readonly C.PlaceBasis[]): readonly C.PlaceBasis[] =>
  bases.map(({ profile, basis }) => ({ profile, basis }));

/** The names of the places chosen that this release holds, and what they give read as one, `null` where it holds none. */
export function chosenPlaces(choice: readonly ProfileId[]): {
  readonly places: readonly string[];
  readonly given: Extract<Combination, { readonly ok: true }> | null;
} {
  const chosen = choice.flatMap((id) => list().filter((held) => held.id === id));
  if (chosen.length === 0) return { places: [], given: null };
  const made = combine(chosen.map(({ id }) => id));
  if (!made.ok) throw new Error(`instance: the held profiles do not combine (${made.errors[0]?.code})`);
  return { places: chosen.map(({ name }) => name), given: made };
}

/** The names of the places chosen, and whom they list to turn to. A choice this release no longer holds lists nobody. */
export function turnToOf(choice: readonly ProfileId[]): {
  readonly places: readonly string[];
  readonly turnTo: readonly C.TurnTo[];
} {
  const { places, given } = chosenPlaces(choice);
  const pointers = (given?.view.pointers ?? []) as unknown as readonly Pointer[];
  return {
    places,
    turnTo: pointers.map(({ kind, name, does, contacts, hours, languages, source, bases }) => ({
      kind,
      name,
      does,
      contacts: contacts.map(({ how, value }) => ({ how, value })),
      hours: hours === undefined ? null : { weekly: hours.weekly, bases: basesOf(hours.bases) },
      languages: languages ?? [],
      source,
      bases: basesOf(bases),
    })),
  };
}

// ---- telling the administrators that a release holds the place they named ----

// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const PLACE_ITEMS: C.PlaceItemKinds = Object.freeze([
  settled(
    declareItemKind<C.PlaceItemCode>({
      owner: INSTANCE_NAME,
      name: "place_held_now",
      id: "instance-1",
      class: "status",
      aboutBody: false,
      machineWork: false,
      says: ["place_held_now", "choose_place", "came_with_release"],
    }),
    "its kind of item",
  ),
] as const);

function itemOf(wanted: C.WantedPlace, profile: ProfileId): Item<C.PlaceItemCode> {
  const about = { kind: "jurisdiction_profile", id: profile };
  const place = get(profile)?.name ?? profile;
  return {
    kind: PLACE_ITEMS[0],
    // The instant of the naming, so that the same place named anew is told anew.
    key: `${wanted.at} ${profile}`,
    subject: { ...about, title: place },
    instances: [],
    case: "installation",
    summary: { code: "place_held_now", values: { place, named: wanted.name } },
    detail: { code: "choose_place", values: {} },
    basis: { rests: [about], derivation: null },
    door: [{ op: chooseProfiles as unknown as NonNullable<Item["door"]>[0]["op"], on: null }],
    options: [],
    raised: { at: null, why: "came_with_release" },
    deadline: null,
    addressed: [{ to: "administrators" }],
  };
}

// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function registerPlaceItems(root: C.InstanceRoot, items: ItemHold): ReturnType<typeof C.registerPlaceItems> {
  const store = Root.storeOf(root);
  return registerItemProducer(items, {
    name: "place_held_now",
    raises: PLACE_ITEMS,
    read: async (ctx, after, limit) => {
      const wanted =
        ctx.class === "interface" && ctx.session !== null && ctx.sight.administers ? wantedIn(store) : null;
      const open = wanted === null ? [] : wanted.held.map((profile) => itemOf(wanted, profile));
      const from = after === null ? 0 : open.findIndex(({ key }) => key === after) + 1;
      if (after !== null && from === 0) return { ok: false, code: "position_unknown" as ForeignCode };
      const page = open.slice(from, from + limit);
      return {
        ok: true,
        value: { items: page, next: from + limit < open.length ? (page.at(-1)?.key ?? null) : null },
      };
    },
  });
}
