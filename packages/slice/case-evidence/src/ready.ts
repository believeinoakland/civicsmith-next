// Asking again for what the case could not show of a document's capture, what an owner leaves out of it, and what an
// owner says of how a source knows.
import {
  attestationsOf,
  oweDayEndTimestamp,
  requestArchiveSave,
  requestTimestamp,
  retryAttestations,
  timestampMade,
} from "@civicsmith/intake-attestations";
import { documentFacts } from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { isTeamsCopy } from "@civicsmith/kernel-provenance";
import { sql } from "@civicsmith/kernel-store";
import { type CaseDay, dayOf, type HowTheyKnow, sealedOriginal } from "@civicsmith/slice-case-facts";
import { originalSeal } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { type Account, confirmedHere, servedAround, type Told } from "./confirmed.ts";
import { askedOf, contributorOn, ownerOn } from "./door.ts";
import { CASE_PREPARATION_TEXT_MAX, READY_AT_ONCE } from "./limits.ts";
import { type Material, materialIn } from "./material.ts";
import { containerOf } from "./pins.ts";
import { reachIn } from "./reach.ts";
import { daysGiven, knowsOf, leftOutRows } from "./said.ts";
import { type Here, moved, placeAfter, placeOf, positionAt, runIn, type State } from "./state.ts";
import { ASKED_AGAIN, KNOWS, KNOWS_WORDS, LEFT_OUT, TOKEN } from "./tables.ts";
import { accept, refuse, textOf, textRefused, toText, utf8 } from "./values.ts";

const LIST = "ready";
/** The longest account of how a source knows, in characters: a reason's. */
const KNOWS_MAX = CASE_PREPARATION_TEXT_MAX.reason;
/** The hour, by UTC, at which what is owed for a day's end is asked for, as `intake/attestations` has it. */
const DAY_END_HOUR = 3;
/** When a timestamp owed today may be asked for: that hour of the day after. */
function dayEnds(state: State): Instant {
  const now = new Date(state.given.clock.now());
  const at = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, DAY_END_HOUR);
  return instantAt(at as Parameters<typeof instantAt>[0], "millisecond");
}
const toldOf = (one: Material): Told => ({
  material: one.material,
  own: one.own,
  stated: one.stated,
  sealed: one.sealed,
  source: one.source,
  fromAddress: !one.confirmed.cutFromServed && one.confirmed.lacking.includes("archive_save"),
  cutFromServed: one.confirmed.cutFromServed,
  container: containerOf(one.travels),
});

/** Asks again for what an archive that a document was cut from lacks itself, since what confirms that archive confirms
 *  what was in it, and answers whether that was put off: on a day whose hours the case may not tell none is asked. For
 *  a withheld source's document no archive's copy is ever wanted, so its archive is left alone too. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
async function askForArchives(state: State, ctx: CallContext, one: Material, days: readonly CaseDay[]) {
  const { attesting } = state.given;
  const held = attestationsOf(attesting, ctx, one.own);
  if (one.source.withheld || !held.ok) return false;
  const isWanting = held.value.carried.some(({ container }) => {
    const its = attestationsOf(attesting, ctx, container);
    if (!its.ok) return false;
    const { attempts, noArchiveSave } = its.value;
    const holds = (kind: C.Lacking) =>
      attempts.some((of) => of.kind === kind && of.outcome === "held" && of.asked !== "day_end");
    return !holds("timestamp") || (noArchiveSave === null && !holds("archive_save"));
  });
  if (!isWanting) return false;
  if (days.includes(dayOf(state.instant()))) return true;
  await retryAttestations(attesting, ctx, one.own);
  return false;
}

/** Asks again for what one document lacks. On a day whose hours the case may not tell nothing is asked of a service: a
 *  timestamp of a day's end is owed where a case may show one, and all else is put off, to be asked for by this act
 *  once the day has ended. Answers when that is, and whether anything was put off. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
async function askFor(state: State, ctx: CallContext, project: string, one: Material, days: readonly CaseDay[]) {
  const { attesting, ops, provenance } = state.given;
  const lacks = (what: C.Lacking) => one.confirmed.lacking.includes(what);
  const isToday = days.includes(dayOf(state.instant()));
  const ended = dayEnds(state);
  let putOff = false;
  if (lacks("archive_save")) {
    // Asking tells an archive of the address, so it is asked only where the member or the team had asked for a copy.
    const held = attestationsOf(attesting, ctx, one.own);
    const isWanted = held.ok && held.value.noArchiveSave === null;
    if (isWanted && isToday) putOff = true;
    else if (isWanted) await call(ops, ctx, requestArchiveSave, { capture: one.own });
  }
  let due: Instant | null = null;
  // Over the team's own copy of a letter none is ever asked for, so none is promised: it is lacking, and acknowledged.
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  const isCopy = !one.sealed && isTeamsCopy(provenance, one.material, one.own);
  if (lacks("timestamp") && !isCopy) {
    const { timestamps } = one.source;
    if (!one.sealed && (timestamps === "day_end" || (timestamps === "any" && isToday))) {
      const owed = await oweDayEndTimestamp(attesting, ctx, one.own);
      due = owed.ok ? owed.value.due : null;
      // One is held already that this case may not show: another is asked for once the day has ended.
      if (due === null && timestamps === "any") putOff = true;
    } else if (isToday) putOff = true;
    else if (one.sealed) await stampSeal(state, ctx, project, one);
    else await call(ops, ctx, requestTimestamp, { capture: one.own });
  }
  // After its own, so that one that came by itself too is asked for once.
  if (await askForArchives(state, ctx, one, days)) putOff = true;
  return { due: due ?? (putOff ? ended : null), putOff };
}
/** Asks for a timestamp over the sealed fingerprint of a document, and keeps its token here by the document, for every
 *  later edition of the project's cases, since the service keeps nothing. */
async function stampSeal(state: State, ctx: CallContext, project: string, one: Material): Promise<void> {
  const seal = originalSeal(state.given.renditions, ctx, one.material);
  if (!seal.ok) return;
  // Whether every day on which somebody gave it had ended is told now, before the service is asked, and of every
  // arrival a person gave, since a source who may be named today may not be so later.
  const asked = state.instant();
  const isEnded = !daysGiven(state, one.material).includes(dayOf(asked));
  const made = await timestampMade(state.given.attesting, bytesOfSeal(one, seal.value.secret));
  if (!made.ok) return;
  const { service, states, token } = made.value;
  state.transact(ctx, project, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${TOKEN} (project, token, document, fingerprint, authority, states, asked, day_ended, bytes) VALUES (${project}, ${sha256(token)}, ${one.material}, ${seal.value.fingerprint}, ${service}, ${states}, ${asked}, ${isEnded ? 1 : 0}, ${toText(token)}) ON CONFLICT (project, token) DO NOTHING`,
    );
    return accept(true);
  });
}
const bytesOfSeal = (one: Material, secret: Parameters<typeof sealedOriginal>[1]): Uint8Array =>
  utf8(sealedOriginal(one.own, secret));

// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export async function readyRun(state: State, ctx: CallContext, args: C.DraftNamed & { readonly after: string | null }) {
  const door = contributorOn(state, ctx, args);
  if (!door.ok) return door;
  const { project, here } = door.value;
  const from = placeAfter(state, project, LIST, args.after);
  if (!from.ok) return from;
  const reach = await reachIn(state, ctx, askedOf(door.value));
  const relied = reach.materials.filter((one) => one.reliedOn && !one.material.startsWith("OBS"));
  const listed = relied
    .filter(({ seen }) => seen)
    .map(({ material }) => ({ material, place: placeOf(state, project, LIST, material) }))
    .filter(({ place }) => place > from.value)
    .sort((a, b) => (a.place < b.place ? -1 : 1));
  const some = listed.slice(0, READY_AT_ONCE);
  const told = await materialIn(
    state,
    ctx,
    reach,
    some.map(({ material }) => material),
  );
  const made: C.MadeReady[] = [];
  for (const one of told.materials) {
    if (!("own" in one)) {
      // Of one that can't be read now the case shows nothing at all, and nothing is asked; one gone or out of the
      // caller's sight since is in the answer no more.
      if (one.is === "unread")
        made.push({ document: one.material, lacking: lackingWhole(state, one.material), waits: false });
      continue;
    }
    let confirmed: C.ConfirmedHere = one.confirmed;
    if (one.confirmed.lacking.length === 0) await askForArchives(state, ctx, one, told.days);
    else {
      const { due, putOff } = await askFor(state, ctx, project, one, told.days);
      // The draft may have been published, set aside or taken from the caller while a service was asked.
      const still = state.transact(ctx, project, (tx) => {
        const again = contributorOn(state, ctx, args);
        if (!again.ok) return again;
        const act = moved(state, tx, project, { draft: here.draft, did: "asked", material: one.material });
        runIn(
          tx,
          sql`INSERT INTO ${ASKED_AGAIN} (project, act, draft, document, form, due, put_off, at) VALUES (${project}, ${act}, ${here.draft}, ${one.material}, ${one.sealed ? "sealed" : "own"}, ${due}, ${putOff ? 1 : 0}, ${state.instant()})`,
        );
        return accept(true);
      });
      if (!still.ok) return still;
      const accounts: readonly Account[] = one.confirmed.accounts;
      confirmed = confirmedHere(state, ctx, here, toldOf(one), told.days, accounts);
    }
    made.push({ document: one.material, lacking: lackingShown(confirmed), waits: confirmed.waits });
  }
  const last = some.at(-1);
  return accept({
    made,
    next: listed.length > some.length && last !== undefined ? positionAt(state, project, LIST, last.place) : null,
    withheld: relied.some(({ seen }) => !seen) || reach.withheld,
  });
}

/** What the case can't show of a document, while the archive that it was cut from travels with it. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
const lackingShown = ({ lacking, overArchive }: C.ConfirmedHere): readonly C.Lacking[] =>
  overArchive === null ? lacking : lacking.filter((one) => one !== "timestamp");
const lackingWhole = (state: State, document: Id<string>): readonly C.Lacking[] =>
  documentFacts(state.given.capturing, [document])[0]?.address != null || servedAround(state, document).length > 0
    ? ["timestamp", "archive_save"]
    : ["timestamp"];

/** One thing of a draft's case by its id, as the caller may see it; `null` for anything else. */
export async function inCase(state: State, ctx: CallContext, door: Here, id: string) {
  const reach = await reachIn(state, ctx, askedOf(door));
  const found = reach.materials.find(({ material, seen }) => seen && material === id);
  if (found === undefined) return null;
  const told = await materialIn(state, ctx, reach, [found.material]);
  const [one] = told.materials;
  return one === undefined || !("own" in one) ? null : { one, days: told.days as readonly CaseDay[] };
}

/** Whether what an owner would leave out of a case would tell the hour an unnamed source's material came in. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
function tellsHour(
  state: State,
  ctx: CallContext,
  door: Here,
  one: Material,
  days: readonly CaseDay[],
  what: C.LeavesOut,
) {
  if (days.length === 0) return false;
  // What a member's words tell only a reader can judge.
  if (what === "signed_accounts") return true;
  const { stamps, archive } = confirmedHere(state, ctx, door.here, toldOf(one), days, []);
  const all = what === "timestamp" ? stamps : archive === null ? [] : [archive];
  return all.some(({ at }) => days.includes(dayOf(at as Instant)));
}

export async function leaveRun(
  state: State,
  ctx: CallContext,
  args: C.DraftNamed & { readonly document: string; readonly what: C.LeavesOut; readonly leftOut: boolean },
) {
  const door = ownerOn(state, ctx, args);
  if (!door.ok) return door;
  const held = await inCase(state, ctx, door.value, args.document);
  if (held === null || held.one.is === "observation") return refuse("not_in_the_case");
  const { one, days } = held;
  const { project, here } = door.value;
  const isOut = () => leftOutRows(state, here, one.material).get(args.what)?.out ?? false;
  if (args.leftOut && !isOut() && !tellsHour(state, ctx, door.value, one, days, args.what))
    return refuse("tells_no_hour");
  return state.transact(ctx, project, (tx) => {
    const again = ownerOn(state, ctx, args);
    if (!again.ok) return again;
    const answer = { document: one.material, what: args.what, leftOut: args.leftOut };
    if (isOut() === args.leftOut) return accept(answer);
    const act = moved(state, tx, project, { draft: here.draft, did: "left_out", material: one.material });
    runIn(
      tx,
      sql`INSERT INTO ${LEFT_OUT} (project, act, draft, document, what, left_out, by_actor, at) VALUES (${project}, ${act}, ${here.draft}, ${one.material}, ${args.what}, ${args.leftOut ? 1 : 0}, ${ctx.caller}, ${state.instant()})`,
    );
    return accept(answer);
  });
}

// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export async function knowsRun(
  state: State,
  ctx: CallContext,
  args: C.DraftNamed & { readonly material: string; readonly knows: HowTheyKnow },
) {
  const door = ownerOn(state, ctx, args);
  if (!door.ok) return door;
  const held = await inCase(state, ctx, door.value, args.material);
  if (held === null) return refuse("not_in_the_case");
  const { material, source } = held.one;
  if (!source.withheld) return refuse("source_not_withheld");
  const words = "words" in args.knows ? textOf(args.knows.words, KNOWS_MAX) : null;
  if ("words" in args.knows && words === null) return textRefused("words", args.knows.words, KNOWS_MAX);
  const { project, here } = door.value;
  return state.transact(ctx, project, (tx) => {
    const again = ownerOn(state, ctx, args);
    if (!again.ok) return again;
    const act = moved(state, tx, project, { draft: here.draft, did: "how_they_know", material });
    runIn(
      tx,
      sql`INSERT INTO ${KNOWS} (project, act, draft, material, says, by_actor, at) VALUES (${project}, ${act}, ${here.draft}, ${material}, ${words === null ? "not_safe" : "words"}, ${ctx.caller}, ${state.instant()})`,
    );
    if (words !== null)
      runIn(tx, sql`INSERT INTO ${KNOWS_WORDS} (project, act, words) VALUES (${project}, ${act}, ${words})`);
    const { knows } = knowsOf(state, here, material);
    return accept({ material, knows: knows ?? args.knows });
  });
}
