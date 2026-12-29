// Whether what a case rests on still stands as it was told, answered from the record at that instant and never from what
// was kept: nothing here waits, so that what is asked last is last. And the two feeds of what members did here.
import { documentFacts } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { withdrawalsWaiting } from "@civicsmith/intake-sources";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import { observationsNamed } from "@civicsmith/slice-content";
import { carriageLapsed } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { standingOf } from "./credit.ts";
import { goneFor, isLimited, observationExpunged } from "./gone.ts";
import { CASE_PREPARATION_PAGE_MAX } from "./limits.ts";
import {
  coverMark,
  creditStill,
  knowsMark,
  type MaterialPin,
  madeAt,
  pinnedOf,
  readPins,
  showsMarks,
  sourceMark,
} from "./pins.ts";
import { behindOf, isObservation, seesMaterial, vouching } from "./reach.ts";
import { sourceHere } from "./said.ts";
import { runIn, type State } from "./state.ts";
import { CREDIT_SHOWN, EXPUNGED, MOVED } from "./tables.ts";
import { limitOf, unique } from "./values.ts";

type Lapsed = ReturnType<typeof C.evidenceStill>["lapsed"][number];

/** Whether a document or an observation was removed since, or is out of use. */
function isRemoved(state: State, ctx: CallContext | null, id: Id<string>): boolean {
  const { capturing, contents, safety, whole } = state.given;
  if (isObservation(id)) {
    const isSeen = ctx !== null && observationsNamed(contents, ctx, [id])[0] != null;
    return !isSeen && observationExpunged(state, id);
  }
  if (documentFacts(capturing, [id])[0] == null) return true;
  const use = useOf(safety, ctx ?? whole(), id, null);
  return use.ok && use.value.use === "held";
}

/** A document or an observation as a call is told of it: `null` for one it may not see, nor could have before it was
 *  removed. An observation's removal tells no readers. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function namedTo(state: State, ctx: CallContext | null, id: Id<string>): Id<string> | null {
  if (ctx === null || seesMaterial(state, ctx, id)) return id;
  return (isObservation(id) ? observationExpunged(state, id) : goneFor(state, ctx, id)) ? id : null;
}

/** What of a source's telling stands no longer, in the sight of the member who prepared the case. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
function sourceLapsed(
  state: State,
  ctx: CallContext,
  draft: C.DraftHere,
  pin: MaterialPin,
  members: readonly Actor[],
): readonly Lapsed[] {
  const { material } = pin;
  const source = sourceHere(state, ctx, draft, material, members);
  // Of what the call may see no more no consent can be told, and which it is isn't said.
  if (source === null) return [{ why: "consent_lacking", material: null }];
  const shows = new Set(showsMarks(state, draft.project, material, source));
  if (pin.shows.some((one) => !shows.has(one))) return [{ why: "consent_lacking", material }];
  return sourceMark(state, draft.project, source) === pin.source ? [] : [{ why: "source_changed", material }];
}

// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function stillIn(
  state: State,
  ctx: CallContext | null,
  draft: C.DraftHere,
  pins: readonly C.EvidencePins[],
): ReturnType<typeof C.evidenceStill> {
  const lapsed: Lapsed[] = [];
  const add = (why: Lapsed["why"], id: Id<string>) => lapsed.push({ why, material: namedTo(state, ctx, id) });
  let untold = false;
  for (const { made, materials, credits } of pins.map(readPins)) {
    // A member may limit a document to projects once it is in a held case, and one that no finding cites goes no more.
    const removed = new Set(
      materials
        .filter(({ material, uncited }) => isRemoved(state, ctx, material) || (uncited && isLimited(state, material)))
        .map(({ material }) => material),
    );
    for (const material of removed) add("material_removed", material);
    const held = materials.filter(({ material }) => !removed.has(material));

    const documents = held.filter(({ material }) => !isObservation(material));
    const moved = carriageLapsed(
      state.given.renditions,
      // Of one stated by its fingerprint alone nothing travels that could be another.
      documents
        .filter(({ travels }) => travels)
        .map(({ material, copy, container }) => ({ document: material, copy, container })),
      sinceOf(state, draft.project, made),
    );
    for (const material of moved) add("copy_changed", material);
    for (const { material, cover, knows, beside } of held) {
      const isOther = beside.some((one) => coverMark(state, draft, one.document) !== one.cover);
      if (isOther || coverMark(state, draft, material) !== cover) add("cover_changed", material);
      if (knowsMark(state, draft, material) !== knows) add("source_changed", material);
    }
    for (const one of credits.filter((credit) => !creditStill(state, draft, credit))) {
      const named = pinnedOf(state, draft, one);
      const material = named === null || named === "nobody" || named.thing === "" ? null : (named.thing as Id<string>);
      lapsed.push({ why: "credit_changed", material });
    }

    // Last, what may be told of who gave it.
    if (ctx !== null)
      for (const one of held) {
        const members = isObservation(one.material) ? [] : vouching(state, ctx, one.material);
        untold ||= members === null;
        lapsed.push(...sourceLapsed(state, ctx, draft, one, members ?? []));
      }
    const behind = unique(
      documents.flatMap(({ material }) => [material as Id<string>, ...behindOf(state, material, "any")]),
    );
    if (withdrawalsWaiting(state.given.sources, behind).length > 0)
      lapsed.push({ why: "withdrawal_waits", material: null });
  }
  const told = new Map(lapsed.map((one) => [`${one.why} ${one.material}`, one]));
  return { lapsed: [...told.values()], untold };
}
/** The instant a pin was made from. One made under another secret, as before a copy was put back, reads as the first
 *  instant there is, by which every mark counts as made since. */
function sinceOf(state: State, project: string, made: string): Instant {
  const at = madeAt(state, project, made);
  const isTold = at > 0 && at <= state.given.clock.now();
  return instantAt((isTold ? at : 0) as Parameters<typeof instantAt>[0], "millisecond");
}

/** What the edition of a case showed of every credit, kept as it is closed, in the transaction that closes it. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export function publishedIn(
  state: State,
  open: Transaction,
  draft: C.DraftHere,
  as: Parameters<typeof C.creditsPublished>[3],
  pins: readonly C.EvidencePins[],
): void {
  const { project } = draft;
  // A copy put back between the publishing and the closing brought no secret, by which alone a pin could be read.
  if (state.kept(project, "secret") === null) return;
  const became: C.DraftHere = { ...draft, stands: { as: "published", ...as } };
  const tx = joinTransaction(open, state.store(project));
  for (const pin of pins.flatMap((one) => readPins(one).credits)) {
    const named = pinnedOf(state, draft, pin);
    if (named === null || named === "nobody") continue;
    const { act, level, at } = standingOf(state, became, named);
    if (act === null || level === null || at === null) continue;
    runIn(
      tx,
      sql`INSERT INTO ${CREDIT_SHOWN} (project, case_id, edition, kind, thing, member, act, level, gone, at) VALUES (${project}, ${as.case}, ${as.edition}, ${named.kind}, ${named.thing}, ${named.member}, ${act}, ${level}, 0, ${at}) ON CONFLICT DO NOTHING`,
    );
  }
}

// ---- what members did here ----

export function movedAfter(state: State, project: string, after: number | null, limit: number) {
  const moved = state
    .rows(
      project,
      sql`SELECT position, draft, did, material, at FROM ${MOVED} WHERE project = ${project} AND position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, CASE_PREPARATION_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position),
      draft: String(row.draft),
      did: String(row.did),
      material: row.material === null ? null : String(row.material),
      at: String(row.at),
    }));
  return { moved, next: moved.at(-1)?.position ?? after } as unknown as ReturnType<typeof C.evidenceMovedAfter>;
}
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function underHoldAfter(state: State, project: string, after: number | null, limit: number) {
  const expunged = state
    .rows(
      project,
      sql`SELECT position, ground, by_actor, at, hold FROM ${EXPUNGED} WHERE project = ${project} AND hold IS NOT NULL AND position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, CASE_PREPARATION_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position),
      over: project,
      ground: String(row.ground),
      by: row.by_actor === null ? null : (String(row.by_actor) as Actor),
      at: String(row.at),
      hold: String(row.hold),
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after } as unknown as ReturnType<
    typeof C.evidenceExpungedUnderHold
  >;
}
