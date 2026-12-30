// What members are asked and choose of how they are credited: what a case would credit them for, asking them, what a
// request asks, and their choice.
import { attributionOf, sourceReader } from "@civicsmith/intake-sources";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, Op } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { draftHeld } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { cannotCarry } from "./cannot-carry.ts";
import { askOf, isHeld, type Named, namedIn, type Standing, standingOf, stoodOf, wordId } from "./credit.ts";
import { askedOf, doorFor, ownerOn } from "./door.ts";
import { CASE_PREPARATION_PAGE_MAX, CASE_PREPARATION_TEXT_MAX } from "./limits.ts";
import { materialIn } from "./material.ts";
import { reachIn, seesMaterial } from "./reach.ts";
import { askedOfSource, sightNoted } from "./said.ts";
import { isSession, moved, placeAfter, placeOf, positionAt, positionIn, runIn, type State } from "./state.ts";
import { CREDIT, CREDIT_ASK, CREDIT_SIGHT, CREDIT_WORDS } from "./tables.ts";
import { accept, asJson, fromJson, json, limitOf, refuse, textOf, textRefused, unique } from "./values.ts";

const LIST = "credits";

// ---- how one credit is told ----

/** What of a credit somebody is told: its own member the name they would appear under and what they chose last; and one
 *  who has not joined the project nothing of an edition before. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:yw3b6b — A hidden project answers as an id that names nothing
function chosenBy(stands: Standing, mine: boolean, joined: boolean): C.CreditShown["chosen"] {
  const { level, name, at, kept } = stands;
  if (level === null || at === null || (kept !== null && !joined)) return null;
  return { level, name: mine ? name : null, at, kept };
}
function toldOf(
  state: State,
  draft: C.DraftHere,
  named: Named,
  of: C.CreditedFor,
  mine: boolean,
  joined: boolean,
): C.CreditShown & JsonValue {
  const stands = standingOf(state, draft, named);
  const told: C.CreditShown = {
    for: of,
    mine,
    chosen: chosenBy(stands, mine, joined),
    last: mine && joined ? stands.last : null,
    asked: stands.asked,
  };
  return asJson(told) as unknown as C.CreditShown & JsonValue;
}
const forOf = (of: C.ContributionIn): C.CreditedFor =>
  "publishing" in of ? "publishing" : "everythingElse" in of ? "everything_else" : of;
const keyOf = (of: C.ContributionIn): string => {
  const what = forOf(of);
  return typeof what === "string" ? what : "observation" in what ? what.observation : what.attested;
};

// canon:9xr2xx — Choose how I am named for my observation in a case
export async function creditsRun(
  state: State,
  ctx: CallContext,
  args: C.DraftNamed & { readonly after: string | null; readonly limit: number },
) {
  const door = doorFor(state, ctx, args);
  if (!door.ok) return door;
  const { project, here } = door.value;
  const from = placeAfter(state, project, LIST, args.after);
  if (!from.ok) return from;
  const reach = await reachIn(state, ctx, askedOf(door.value));
  const again = doorFor(state, ctx, args);
  if (!again.ok) return again;
  const listed = reach.contributions
    .filter(
      ({ of, by, seen }) => seen && isHeld(state, project, of) && (!("everythingElse" in of) || by === ctx.caller),
    )
    .map((one) => ({ ...one, place: placeOf(state, project, LIST, keyOf(one.of)) }))
    .filter(({ place }) => place > from.value)
    .sort((a, b) => (a.place < b.place ? -1 : 1));
  const page = listed.slice(0, limitOf(args.limit, CASE_PREPARATION_PAGE_MAX));
  const last = page.at(-1);
  return accept({
    credits: {
      items: page.map(({ of, by }) =>
        toldOf(state, here, namedIn(state, project, of), forOf(of), by === ctx.caller, true),
      ),
      next: listed.length > page.length && last !== undefined ? positionAt(state, project, LIST, last.place) : null,
    },
    withheld: reach.withheld,
  });
}

// ---- asking ----

/** The sources of a document of which a member who gave their word for it has still to say whether they know them, as the
 *  call may tell. */
function sourcesUnsaid(state: State, ctx: CallContext, { kind, thing, member }: Named): readonly Id<string>[] {
  if (kind !== "attested") return [];
  const told = attributionOf(state.given.sources, ctx, thing as Id<string>, "public");
  return told.ok ? askedOfSource(told.value, member) : [];
}
/** Every source a document has now, as the call may tell. */
function sourcesNow(state: State, ctx: CallContext, { kind, thing }: Pick<Named, "kind" | "thing">) {
  if (kind !== "attested") return [];
  const told = attributionOf(state.given.sources, ctx, thing as Id<string>, "public");
  return told.ok ? told.value.sources.map(({ source }) => source as Id<string>) : [];
}
/** Whether a member is still to be asked for a contribution. One whose request still stands is not asked again: it
 *  stands until they choose after it, and, where they saw the source as they chose, until they say whether they know
 *  them. */
function isToAsk(state: State, ctx: CallContext, draft: C.DraftHere, named: Named): boolean {
  const { stands, newest } = standingOf(state, draft, named);
  const asked = askOf(state, draft, named, "last");
  const isPending = asked !== null && asked.act > (newest ?? 0);
  if (stands !== "chosen") return !isPending;
  const notes = sourcesUnsaid(state, ctx, named).map((source) =>
    sightNoted(state, draft.project, named.thing, named.member, source),
  );
  if (!notes.some((sees) => sees !== false) || isPending) return false;
  return asked === null || notes.includes(null);
}

/** Every contribution of a case that a member may be asked for, but for one to a document that only a determination brings
 *  and that can carry no outcome: nobody is told that a case may carry their word where none will. */
// canon:9xr2xx — Choose how I am named for my observation in a case
async function askable(state: State, ctx: CallContext, draft: C.DraftHere, reach: C.CaseReach) {
  const all = reach.contributions.flatMap(({ of, seen, attests }) => {
    const material = "observation" in of ? of.observation : attests;
    return seen && material !== null && isHeld(state, draft.project, of) ? [{ of, material }] : [];
  });
  const byRulesAlone = new Set<string>(
    reach.materials.filter(({ by }) => by.every((way) => way === "determination")).map(({ material }) => material),
  );
  const judged = all.filter(
    ({ of, material }) => byRulesAlone.has(material) && isToAsk(state, ctx, draft, namedIn(state, draft.project, of)),
  );
  if (judged.length === 0) return all;
  const told = await materialIn(state, ctx, reach, unique(judged.map(({ material }) => material)));
  const barred = new Set<string>(
    told.materials.filter((one) => cannotCarry(one) !== null).map(({ material }) => material),
  );
  return all.filter(({ material }) => !barred.has(material));
}

// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:m3nb22 — A count is a disclosure
export async function askRun(state: State, ctx: CallContext, args: C.DraftNamed) {
  const door = ownerOn(state, ctx, args);
  if (!door.ok) return door;
  const { project, here } = door.value;
  const reach = await reachIn(state, ctx, askedOf(door.value));
  const mayAsk = await askable(state, ctx, here, reach);
  return state.transact(ctx, project, (tx) => {
    const again = ownerOn(state, ctx, args);
    if (!again.ok) return again;
    const asked = mayAsk
      .filter(({ of }) => isHeld(state, project, of))
      .map(({ of }) => namedIn(state, project, of))
      .filter((named) => isToAsk(state, ctx, here, named));
    if (asked.length > 0) {
      const act = moved(state, tx, project, { draft: here.draft, did: "asked", material: null });
      for (const { kind, thing, member } of asked) {
        const drawn = new Uint8Array(32);
        state.given.randomness.fill(drawn);
        runIn(
          tx,
          sql`INSERT INTO ${CREDIT_ASK} (project, ask, act, draft, stood, kind, thing, member, sources, at) VALUES (${project}, ${`ASK-${sha256(drawn).slice(0, 32)}`}, ${act}, ${here.draft}, ${stoodOf(here.stands)}, ${kind}, ${thing}, ${member}, ${json(sourcesNow(state, ctx, { kind, thing }))}, ${state.instant()})`,
        );
      }
    }
    return accept({ asked: asked.length, withheld: reach.withheld });
  });
}

/** One request put to the caller, with the draft it is for as it stands now. */
export type Put = {
  readonly ask: C.CreditAskId;
  readonly act: number;
  readonly at: string;
  readonly here: C.DraftHere;
  readonly named: Named;
  readonly joined: boolean;
  /** The sources the document had as they were asked. */
  readonly sources: readonly Id<string>[];
};
type Asks = readonly Readonly<Record<string, unknown>>[];
const put = (state: State, ctx: CallContext, rows: Asks): readonly Put[] =>
  rows.flatMap((row) => {
    const project = String(row.project);
    const held = draftHeld(state.given.caseDrafts, project as Id<string>, String(row.draft));
    if (held === null) return [];
    return [
      {
        ask: String(row.ask) as C.CreditAskId,
        act: Number(row.act),
        at: String(row.at),
        here: { project: held.project, draft: held.draft, stands: held.stands },
        named: { kind: String(row.kind) as Named["kind"], thing: String(row.thing), member: ctx.caller },
        joined: positionIn(state, ctx, project) !== null,
        sources: fromJson<readonly Id<string>[]>(row.sources),
      },
    ];
  });
/** A request is found by its id alone, whichever project put it. To whoever it was not put to it is none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function putTo(state: State, ctx: CallContext, ask: string): Put | null {
  if (!isSession(ctx)) return null;
  for (const project of state.given.everyProject()) {
    const rows = state.rows(
      project,
      sql`SELECT * FROM ${CREDIT_ASK} WHERE project = ${project} AND ask = ${ask} AND member = ${ctx.caller}`,
    );
    if (rows.length > 0) return put(state, ctx, rows)[0] ?? null;
  }
  return null;
}
/** Every request put to the caller, the last for each contribution alone. */
export const allPutTo = (state: State, ctx: CallContext): readonly Put[] =>
  isSession(ctx)
    ? state.given
        .everyProject()
        .flatMap((project) =>
          put(
            state,
            ctx,
            state.rows(
              project,
              sql`SELECT * FROM ${CREDIT_ASK} a WHERE a.project = ${project} AND a.member = ${ctx.caller} AND NOT EXISTS (SELECT 1 FROM ${CREDIT_ASK} b WHERE b.project = a.project AND b.member = a.member AND b.draft = a.draft AND b.kind = a.kind AND b.thing = a.thing AND b.act > a.act)`,
            ),
          ),
        )
    : [];
/** Whether the caller has still to say if they know who gave the document of a request. They are told only where they may
 *  see a source of it, so that nobody learns from it that there is one. */
export const isToSay = (state: State, ctx: CallContext, one: Put): boolean => {
  const sees = sourceReader(state.given.sources);
  return sourcesUnsaid(state, ctx, one.named).some((source) => sees(ctx, source));
};
/** Whether a request was answered: its member chose after it was put. */
export function isAnswered(state: State, { here, named, act }: Put): boolean {
  const { stands, newest } = standingOf(state, here, named);
  return stands === "chosen" && (newest ?? 0) > act;
}
export const isOut = ({ here }: Put): boolean => here.stands.as === "published";
/** What a request is for. The id of a word for a document is the same in all its project asks, so one who has not joined
 *  it is given another, by which two requests don't tell that they come from one. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const askedFor = (state: State, { ask, here, named, joined }: Put): C.CreditedFor =>
  named.kind === "observation"
    ? { observation: named.thing as Id<"OBS"> }
    : {
        attested: joined
          ? wordId(state, here.project, named.thing, named.member)
          : wordId(state, here.project, ask, named.member),
      };

type AskedAnswer = typeof C.creditAsked extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
export async function askedRun(state: State, ctx: CallContext, args: { readonly ask: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const one = putTo(state, ctx, args.ask);
  if (one === null) return refuse("ask_unknown");
  const told = {
    for: askedFor(state, one),
    at: one.at,
    chosen: chosenBy(standingOf(state, one.here, one.named), true, one.joined),
    open: !isOut(one),
    sayKnows: !isOut(one) && isToSay(state, ctx, one),
  };
  return accept(asJson(told) as unknown as AskedAnswer);
}

// ---- choosing ----

/** A contribution of the caller's own, as an act on it needs it. */
export type Own = {
  readonly here: C.DraftHere;
  readonly named: Named;
  readonly for: C.CreditedFor;
  readonly joined: boolean;
  readonly owner: boolean;
};
export function ownByAsk(state: State, ctx: CallContext, ask: string) {
  const one = putTo(state, ctx, ask);
  if (one === null) return refuse("ask_unknown");
  return accept<Own>({
    here: one.here,
    named: one.named,
    for: askedFor(state, one),
    joined: one.joined,
    owner: false,
  });
}
/** The caller's own contribution by a draft that would carry it. It waits, but for the two that need no reading. */
async function ownByDraft(state: State, ctx: CallContext, on: Extract<C.MyContribution, { readonly draft: string }>) {
  const door = doorFor(state, ctx, on);
  if (!door.ok) return door;
  const { here, owner } = door.value;
  if (typeof on.for === "string") {
    if (on.for === "publishing" && !owner) return refuse("not_an_owner");
    return accept<Own>({
      here,
      named: { kind: on.for, thing: "", member: ctx.caller },
      for: on.for,
      joined: true,
      owner,
    });
  }
  const id = "observation" in on.for ? on.for.observation : on.for.attested;
  const kind = "observation" in on.for ? "observation" : "attested";
  const reach = await reachIn(state, ctx, askedOf(door.value));
  const found = reach.contributions.find(({ of, seen }) => seen && kind in of && keyOf(of) === id);
  // One expunged as the case was read is in it no more.
  if (found === undefined || !isHeld(state, here.project, found.of)) return refuse("not_in_the_case");
  if (found.by !== ctx.caller) return refuse("not_your_contribution");
  return accept<Own>({
    here,
    named: namedIn(state, here.project, found.of),
    for: forOf(found.of),
    joined: true,
    owner,
  });
}

/** Notes of each source of a document whether its member may see it now, which their own call alone can tell. Where they
 *  can see the document no more, that is of the sources it had as they were asked, and none stated since has a note. */
function noteSight(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: string,
  on: Named,
  asked: Put | null,
): void {
  const sees = sourceReader(state.given.sources);
  const now = sourcesNow(state, ctx, on);
  runIn(
    tx,
    sql`DELETE FROM ${CREDIT_SIGHT} WHERE project = ${project} AND document = ${on.thing} AND member = ${ctx.caller}`,
  );
  for (const source of unique([
    ...now,
    ...(seesMaterial(state, ctx, on.thing as Id<string>) ? [] : (asked?.sources ?? [])),
  ]))
    runIn(
      tx,
      sql`INSERT INTO ${CREDIT_SIGHT} (project, document, member, source, sees) VALUES (${project}, ${on.thing}, ${ctx.caller}, ${source}, ${sees(ctx, source) ? 1 : 0})`,
    );
}
/** The name a level shows: the cover the roster has, or the handle the record has; `null` for a level that names nobody. */
// canon:31kwke — Attribution level
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
const nameAt = (state: State, member: Actor, { level }: C.CreditChosen): string | null | undefined =>
  level === "name" ? member : level === "cover" ? (state.given.cover(member) ?? undefined) : null;

// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
export async function chooseRun(
  state: State,
  ctx: CallContext,
  args: { readonly on: C.MyContribution; readonly credit: C.CreditChosen; readonly reason: string },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const { on, credit } = args;
  const own = "ask" in on ? ownByAsk(state, ctx, on.ask) : await ownByDraft(state, ctx, on);
  if (!own.ok) return own;
  const { here, named } = own.value;
  const { project } = here;
  // Drawn before the transaction, where this is the first thing kept for the project.
  state.secret(project);
  return state.transact(ctx, project, (tx) => {
    let { joined } = own.value;
    // What it is for may have been expunged as the case was read, with all that is kept here of it.
    const asked = "ask" in on ? putTo(state, ctx, on.ask) : null;
    if ("ask" in on && asked === null) return refuse("ask_unknown");
    if (!("ask" in on)) {
      const again = doorFor(state, ctx, on);
      if (!again.ok) return again;
      if (on.for === "publishing" && !again.value.owner) return refuse("not_an_owner");
      if (typeof on.for !== "string" && !isHeld(state, project, on.for as C.ContributionIn))
        return refuse("not_in_the_case");
      joined = true;
    }
    const held = draftHeld(state.given.caseDrafts, project, here.draft);
    if (held === null) return "ask" in on ? refuse("ask_unknown") : refuse("draft_unknown");
    if (held.stands.as === "published") return refuse("draft_published");
    const reason = textOf(args.reason, CASE_PREPARATION_TEXT_MAX.reason);
    if (reason === null) return textRefused("reason", args.reason, CASE_PREPARATION_TEXT_MAX.reason);
    const name = nameAt(state, ctx.caller, credit);
    if (name === undefined) return refuse("cover_absent");
    const { kind, thing } = named;
    const now: C.DraftHere = { ...here, stands: held.stands };
    const act = moved(state, tx, project, {
      draft: here.draft,
      did: "credit",
      material: thing === "" ? null : thing,
    });
    runIn(
      tx,
      sql`INSERT INTO ${CREDIT} (project, act, draft, stood, kind, thing, member, level, gone, at) VALUES (${project}, ${act}, ${here.draft}, ${stoodOf(now.stands)}, ${kind}, ${thing}, ${ctx.caller}, ${credit.level}, 0, ${state.instant()})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${CREDIT_WORDS} (project, act, name, reason) VALUES (${project}, ${act}, ${name}, ${reason})`,
    );
    if (kind === "attested") noteSight(state, tx, ctx, project, named, asked);
    return accept(toldOf(state, now, named, own.value.for, true, joined));
  });
}
