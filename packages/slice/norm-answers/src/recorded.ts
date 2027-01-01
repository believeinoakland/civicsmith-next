// What the owners beneath answer the whole record of a norm, an event, a line and a copy: what is so whoever asks. Each is
// asked once in a call and found again until anything is written, since every working of a norm goes by the same answers,
// whichever documents may go. What counts in a project, or may go, is judged of them by whoever asks, and is no part of it.
import type { PortionPath } from "@civicsmith/found-passages";
import { digestsOf, documentFacts, gradeOf, transportOf } from "@civicsmith/intake-capture";
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import {
  adoptionsBy,
  adoptionsOf,
  bindingTurnsOn,
  bindsWithout,
  bodiesAbove,
  mayEndBy,
} from "@civicsmith/substrate-norm-binding";
import {
  endOn,
  inForce,
  inForceTurns,
  knownThroughOf,
  type NormId,
  normDocuments,
  normOf,
  overridesAt,
  portionOf,
  portionsOf,
  relationsAt,
  takenBack,
  versionInForce,
  versionsBeside,
  withdrawnPapers,
} from "@civicsmith/substrate-norms";
import {
  type LineId,
  lineSeenBy,
  linesConcerning,
  type Organisations,
  officesReadAlike,
} from "@civicsmith/substrate-organisations";
import {
  type Attestation,
  datedFactOf,
  eventDocuments,
  eventIdsSeen,
  eventOf,
  knownBy,
  teamTime,
} from "@civicsmith/substrate-time";
import { onceHeld } from "./once.ts";
import { officeNow } from "./spelling.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

const named = (what: string, of: JsonValue): string => `${what} ${canonicalJson(of)}`;

// ---- a norm ----

export const normHeld = (state: State, norm: NormId) =>
  onceHeld(state, named("declared", norm), () => normOf(state.given.norms, state.given.whole(), norm));
/** Whether a sight sees a norm at all. */
export const seenAs = (state: State, sight: CallContext, norm: NormId): boolean =>
  normOf(state.given.norms, sight, norm).ok;
export const portionHeld = (state: State, norm: NormId, path: PortionPath) =>
  onceHeld(state, named("portion", [norm, path]), () => portionOf(state.given.norms, state.given.whole(), norm, path));
export const portionsHeld = (state: State, norm: NormId) =>
  onceHeld(state, named("portions", norm), () => portionsOf(state.given.norms, state.given.whole(), norm));
/** The documents of the portion withdrawn at a path, those gone since among them; `null` for none. */
export const withdrawnHeld = (state: State, norm: NormId, path: PortionPath) =>
  onceHeld(state, named("withdrawn", [norm, path]), () =>
    withdrawnPapers(state.given.norms, state.given.whole(), norm, path),
  );
export const documentsHeld = (state: State, norm: NormId) =>
  onceHeld(state, named("documents", norm), () => normDocuments(state.given.norms, state.given.whole(), norm));
export const boundsHeld = (state: State, norm: NormId) =>
  onceHeld(state, named("bounds", norm), () => relationsAt(state.given.norms, state.given.whole(), norm, "temporal"));
export const relatedHeld = (state: State, norm: NormId) =>
  onceHeld(state, named("related", norm), () =>
    relationsAt(state.given.norms, state.given.whole(), norm, "referential"),
  );
/** The other versions of a norm, and each that it supersedes or that supersedes it, step after step. */
export const versionsHeld = (state: State, norm: NormId): readonly NormId[] =>
  onceHeld(state, named("versions", norm), () => {
    const read = versionsBeside(state.given.norms, state.given.whole(), norm);
    return read.ok ? read.value : [];
  });
export const knownHeld = (state: State, norm: NormId) =>
  onceHeld(state, named("known through", norm), () => knownThroughOf(state.given.norms, state.given.whole(), norm));

/** What took back a vote: of a norm, one that enacted it, or that ended it or an override of it; or any of the events
 *  given. */
export const undoneHeld = (state: State, of: Parameters<typeof takenBack>[2]) =>
  onceHeld(state, named("taken back", of), () => takenBack(state.given.norms, state.given.whole(), of));

/** All by which a norm may have ended, moved or given way, each with the documents that show it. */
export const mayEndHeld = (state: State, norm: NormId) =>
  onceHeld(state, named("may end by", norm), () => mayEndBy(state.given.bindings, state.given.whole(), [norm]));

/** What counts for nothing of all these (`InForceAsk`). */
export type Uncounted = ReadonlySet<string>;
export const COUNTED: Uncounted = new Set();
const among = (uncounted: Uncounted): JsonValue => [...uncounted].sort();

/** `asRule`: something is judged by the whole of it, so that what was done to a part of it counts (`InForceAsk`). */
type Asked = { readonly norm: NormId; readonly path: PortionPath | null; readonly asRule?: boolean };
type OnDay = Asked & { readonly date: string };
export const forceHeld = (state: State, { norm, path, date, asRule = false }: OnDay, uncounted = COUNTED) =>
  onceHeld(state, named("in force", [norm, path, date, asRule, among(uncounted)]), () =>
    inForce(state.given.norms, state.given.whole(), { norm, path, date, asRule, uncounted }),
  );
/** The days on which it may turn whether a norm, or a portion of it, was in force or overridden: asked for within a call
 *  alone, and never kept or told. */
export const forceTurnsHeld = (state: State, { norm, path, asRule = false }: Asked) =>
  onceHeld(state, named("in force turns", [norm, path, asRule]), () =>
    inForceTurns(state.given.norms, state.given.whole(), { norm, path, asRule }),
  );
export const versionHeld = (state: State, { norm, path, date, asRule = false }: OnDay, uncounted = COUNTED) =>
  onceHeld(state, named("version in force", [norm, path, date, asRule, among(uncounted)]), () =>
    versionInForce(state.given.norms, state.given.whole(), { norm, path, date, asRule, uncounted }),
  );
/** What had ended or moved it by the day, of what isn't `uncounted`. */
export const endHeld = (state: State, { norm, path, date, asRule = false }: OnDay, uncounted: Uncounted) =>
  onceHeld(state, named("ended", [norm, path, date, asRule, among(uncounted)]), () =>
    endOn(state.given.norms, state.given.whole(), { norm, path, date, asRule, uncounted }),
  );
/** An override and a relation are listed by their owner whether or not they bear on the day asked. */
export const ANY_DAY = "2000-01-01";
/** The overrides that reach a portion, or may; for `null`, those of every portion. */
export const overridesHeld = (state: State, { norm, path, date }: Omit<OnDay, "asRule">, uncounted = COUNTED) =>
  onceHeld(state, named("overrides", [norm, path, date, among(uncounted)]), () =>
    overridesAt(state.given.norms, state.given.whole(), { norm, path, date, uncounted }),
  );

// ---- whom it binds ----

/** The standing adoptions of a norm, by whichever body. */
export const adoptionsHeld = (state: State, norm: NormId) =>
  onceHeld(state, named("adopted", norm), () => {
    const read = adoptionsOf(state.given.bindings, state.given.whole(), norm);
    return read.ok ? read.value.map(({ adoption }) => adoption) : [];
  });
/** The standing adoptions that a norm made, whatever it adopted. */
export const adoptionsMadeHeld = (state: State, norm: NormId) =>
  onceHeld(state, named("adopts", norm), () => adoptionsBy(state.given.bindings, state.given.whole(), [norm]));
/** Every body that a line leads to from an office, whatever its days, with the lines on every way there. */
const aboveHeld = (state: State, office: EntityId) =>
  onceHeld(state, named("above", office), () => {
    const read = bodiesAbove(state.given.bindings, state.given.whole(), { body: office, date: null });
    return read.ok ? read.value.above : [];
  });
/** What it turns on whether a norm binds an office, each read in a corrected one's place among them, and each body above
 *  it. */
export const turnsOnHeld = (state: State, norm: NormId, office: EntityId) =>
  onceHeld(state, named("turns on", [norm, office]), () =>
    bindingTurnsOn(
      state.given.bindings,
      state.given.whole(),
      norm,
      (body) => officeNow(state, body) === office,
      aboveHeld(state, office),
    ),
  );
export const boundHeld = (
  state: State,
  of: OnDay & { readonly body: EntityId },
  without: ReadonlySet<string>,
  silent: ReadonlySet<string>,
) =>
  onceHeld(state, named("binds", [of.norm, of.path, of.body, of.date, [...without].sort(), [...silent].sort()]), () =>
    bindsWithout(state.given.bindings, state.given.whole(), of, without, silent),
  );
export const lineSeenHeld = (state: State, line: LineId) =>
  onceHeld(state, named("line", line), () => lineSeenBy(state.given.organisations, line));
const LINES = 1000;
type Lines = Extract<ReturnType<typeof linesConcerning>, { readonly ok: true }>["value"]["lines"];
/** Every line from a body to one it is part of, page after page. */
function linesUp(organisations: Organisations, ctx: CallContext, body: EntityId): Lines {
  const all: Lines[number][] = [];
  let after: string | null = null;
  do {
    const read = linesConcerning(organisations, ctx, body, ["part_of"], "from", after, LINES);
    const { lines, more } = must(read, "the lines from a body");
    all.push(...lines);
    after = more ? (lines.at(-1)?.id ?? null) : null;
  } while (after !== null);
  return all;
}
/** The lines by which a body is part of others, those of each office that is read as it among them, since what cites a
 *  corrected office still does; and beside each the body it leads to, as that reads today. One that leads to the body
 *  itself, as between an office and the one it was corrected to, says nothing and is left out. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const partOfHeld = (state: State, body: EntityId) =>
  onceHeld(state, named("part of", body), () => {
    const { organisations, whole } = state.given;
    return officesReadAlike(organisations, body)
      .flatMap((one) => linesUp(organisations, whole(), one))
      .map((line) => ({ line, to: officeNow(state, line.to.entity) }))
      .filter(({ to }) => to !== body);
  });
export const entityHeld = (state: State, entity: string) =>
  onceHeld(state, named("entity", entity), () => entityOf(state.given.entities, state.given.whole(), entity));

// ---- an event and a copy ----

export const eventHeld = (state: State, event: string) =>
  onceHeld(state, named("event as held", event), () => eventOf(state.given.time, state.given.whole(), event));
export const citedHeld = (state: State, event: string) =>
  onceHeld(state, named("event cites", event), () => eventDocuments(state.given.time, state.given.whole(), event));
/** The documents by which an event was known, by an id of it, when something named it by that: of each attestation that the
 *  event of that id had by the instant, or that became its by then; or, of `null`, before it was one with any other. `null`
 *  where it was known by none. */
export const knownAtHeld = (state: State, event: string, at: Instant | null): readonly string[] | null =>
  onceHeld(state, named("event known at", [event, at]), () => {
    const { time, whole } = state.given;
    const id = event as Id<string>;
    const by = at === null ? undefined : eventIdsSeen(time, whole(), id).find((one) => one.id === event)?.by;
    const isThen = (since: Instant | null) => since === null || Date.parse(since) < Date.parse(at ?? "");
    // Of an event of one attestation its owner says nothing by each.
    const each =
      by === undefined || by.length === 0
        ? knownBy(time, whole(), id, at)
        : by.flatMap(({ since, documents }) => (isThen(since) ? [documents] : []));
    return each.length === 0 ? null : [...new Set(each.flat().map(String))].sort();
  });
type DatedFact = Extract<Attestation["by"], { readonly datedFact: unknown }>["datedFact"];
export const datedFactHeld = (state: State, fact: DatedFact) =>
  onceHeld(state, named("dated fact", fact), () => datedFactOf(state.given.time, state.given.whole(), fact));
/** From when an event was put off, as the whole team sees it. */
export const putOffHeld = (state: State, event: string, zone: string) =>
  onceHeld(
    state,
    named("put off", [event, zone]),
    () => teamTime(state.given.time, state.given.whole(), [zone]).event(event as never)?.putOffFrom ?? null,
  );
export const gradeHeld = (state: State, document: Id<string>) =>
  onceHeld(state, named("grade", document), () => gradeOf(state.given.capturing, state.given.whole(), document));
export const transportHeld = (state: State, document: Id<string>) =>
  onceHeld(state, named("transport", document), () =>
    transportOf(state.given.capturing, state.given.whole(), document),
  );
/** The digest of a document's file as it is held now, `null` for none. */
export const digestHeld = (state: State, document: Id<string>): string | null =>
  onceHeld(state, named("digest", document), () => digestsOf(state.given.capturing, [document]).get(document) ?? null);
export const enteredHeld = (state: State, document: Id<string>): string | null =>
  onceHeld(state, named("entered", document), () => {
    const [facts = null] = documentFacts(state.given.capturing, [document]);
    return facts?.entered ?? null;
  });
