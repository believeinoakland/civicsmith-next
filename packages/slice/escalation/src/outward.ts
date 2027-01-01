// What a published record of actions tells of a project's escalations, and whether that moved (rule: what is public). The
// sentences below stand in the case as it is signed, so they are that document's own text and no screen's.
//
// Whether it moved is told from the answer itself and from the feeds: another answer has moved; and so has the same one,
// where in between an escalation came to be public or was so no longer, or an action attached to it, though that was
// changed back. The answer is read each time, since a published case shows in it before the feed tells of it. Where what
// lay between can't be told, that is what is answered (`null`), and no move; but where what the evidence shows changed in
// between, it is taken as moved, though it may have been public all along.
import type { DateTime } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  type ActionChanged,
  type ActionDeed,
  type ActionPosition,
  actionOf,
  actionsChangedAfter,
  deedsOf,
  entriesOf,
  mayGoOut,
  mayStandOutside,
} from "@civicsmith/slice-action";
import { cureOf } from "@civicsmith/slice-breach-effects";
import {
  type CureShown,
  type DeterminationHeld,
  type DeterminationsChanged,
  type DeterminationsPosition,
  determinationSight,
  determinationsChangedAfter,
  statementOf,
} from "@civicsmith/slice-determinations";
import { gate } from "@civicsmith/slice-project-stances";
import { entityOf } from "@civicsmith/substrate-entities";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { pursuedBy } from "./breach.ts";
import { wasSent } from "./courses.ts";
import { teamDay, zoneOf } from "./days.ts";
import { EFFECTS } from "./effects.ts";
import { escalationSeen, type Held, heldAt, heldOf } from "./eyes.ts";
import { lastOf, lineFrom, type Named } from "./line.ts";
import { type ActDone, actsDone, escalationRows } from "./listing.ts";
import type { NormEnded } from "./standing.ts";
import { State } from "./state.ts";
import { ACT } from "./tables.ts";
import { must } from "./values.ts";

type Told = NonNullable<ReturnType<ReturnType<typeof C.escalationActs>["read"]>>[number];
type OutwardAct = Told["act"];

// ---- what is said ----

const MOVED_TO: Readonly<Record<Exclude<C.Stage, "documentation">, string>> = {
  notification: "notifying it",
  clock: "waiting for its answer",
  response_evaluation: "judging its response",
  legal_tools: "legal tools",
  sustained_attention: "sustained attention",
  political_accountability: "political accountability",
};
/** The part of each norm that an end with "no breach" speaks of, with what wasn't looked at: no norm is named. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
function lookedAt(cleared: readonly C.ShownNoBreach[]): string {
  const all = cleared.length === 1 ? "all that the rule asks" : "all that one rule asks";
  const each = cleared.map(({ part }) =>
    part === null ? all : `${part.speaksOf} (not looked at: ${part.notLookedAt.join("; ")})`,
  );
  return [...new Set(each)].join("; ");
}
/** What was done, with the office's label, and no norm, reason or name; nor, but of an end with "no breach", what the
 *  evidence showed, since that a rule was not followed is stated in the case alone, by Civicsmith. Each is of the past, for
 *  the evidence may show something else since. */
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
function saidOf(
  { did, to, ending }: ActDone,
  office: string,
  when: DateTime,
  cleared: { readonly since: string; readonly on: string } | null,
): OutwardAct | null {
  const told = (what: string): OutwardAct => ({ is: "escalation", what, when });
  switch (did) {
    case "opened":
      return told(`We opened an escalation with ${office}`);
    case "advanced":
      return to === null || to === "documentation"
        ? null
        : told(`We moved our escalation with ${office} on to ${MOVED_TO[to]}`);
    case "attached":
      return told(`We made an action of ours part of our escalation with ${office}`);
    case "stop":
      return { is: "stopped_pursuing", what: `Our escalation with ${office}`, when, reason: null };
    case "reopen":
      return told(`We took up our escalation with ${office} again`);
    case "ended":
      if (ending === "restored")
        return told(
          `Our escalation with ${office} ended: all that there was to put right had been put right, and its consequences were addressed`,
        );
      return cleared === null
        ? null
        : told(
            `Our escalation with ${office} ended: since ${cleared.since} the evidence had shown that there was no breach. What was looked at: ${cleared.on}`,
          );
    default:
      return null;
  }
}

// ---- what is public ----

const isHeldBack = ({ rests }: DeterminationHeld): boolean => rests.some(({ from }) => from === "held");
/** Whether a document may stand where Civicsmith states something outside the team. */
const mayGo =
  ({ given }: State) =>
  (document: Id<string>) =>
    mayStandOutside(given.actions, document);
/** Whether the whole project sees the event of a determination's act, by what every owner may see. One withdrawn as recorded
 *  by mistake, which only a paper out of some owner's sight still holds, is none such, nor is one that only such a paper
 *  told of, though it was joined since to one that all see: a published record would else tell them that there is one. */
function isActOf(
  { given: { determinations, time, whole } }: State,
  project: Id<string>,
  { determination, act: { event } }: DeterminationHeld,
): boolean {
  const own = {
    ...whole(),
    sight: { projects: [project], skeleton: [], administers: false },
  } as unknown as CallContext;
  const read = eventOf(time, own, event);
  if (!read.ok && read.code !== "when_stale") return false;
  return determinationSight(determinations, own, determination)?.seesAct === true;
}
/** Whether Civicsmith's statement of a norm can be given outside the team, by the newest determination of a line, the one
 *  that is live if any is, of an act whose event the whole project sees. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isStated(state: State, project: Id<string>, of: string, { norm, portion }: Named): boolean {
  const { determinations, whole } = state.given;
  const line = lineFrom(state, of);
  if (line === null) return false;
  const its = lastOf(line);
  const { determination } = its;
  if (its.act.event === null || !isActOf(state, project, its)) return false;
  return statementOf(determinations, whole(), determination, { norm, portion }, mayGo(state)).ok;
}
/** By what a norm was settled as an escalation ended, where that can be given outside: that there was no breach, by its
 *  statement; a later act, by that one's; and an act undone, by the office's document. */
function isSettledOutside(state: State, { openedOn, project }: Held, { cured, noBreach, ...norm }: NormEnded): boolean {
  if (noBreach !== null) return isStated(state, project, openedOn, norm);
  const cure = cureNow(state, cured);
  if (cure === null) return false;
  return "undone" in cure.by ? mayGo(state)(cure.by.undone.document) : isStated(state, project, cure.by.followed, norm);
}
function cureNow({ given }: State, cured: NormEnded["cured"]): CureShown | null {
  const held = cured === null ? null : cureOf(given.effects, given.whole(), cured.cure);
  return held?.ok === true && cured !== null && cured.by in held.value.by ? held.value : null;
}
/** Whether what the evidence shows lets anything of an escalation be told outside: Civicsmith can state there how a norm
 *  pursued reads; and of one that ended, what settled each, since an end tells of all of them. Else that the team pressed
 *  a breach would tell of a document that a case leaves unsaid. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
const isShownOutside = (state: State, one: Held): boolean =>
  [...pursuedBy(state, one).values()].some((norm) => isStated(state, one.project, one.openedOn, norm)) &&
  [...(one.stands.ended?.norms.values() ?? [])].every((norm) => isSettledOutside(state, one, norm));
/** Whether anything of an escalation is public: its determination, the last of its line or the one it ended on, rests on
 *  nothing that is not published yet, and what the evidence shows of it can be given outside. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
const isPublic = (state: State, one: Held): boolean => !isHeldBack(lastOf(one.line)) && isShownOutside(state, one);

/** The project's escalations as they are held, the oldest first; `null` where one can't be read. */
function heldIn(state: State, project: string): readonly Held[] | null {
  const all = Number.MAX_SAFE_INTEGER;
  const held = escalationRows(state, { line: null, project }, all, all).map((row) => heldOf(state, row));
  return held.includes(null) ? null : (held as readonly Held[]).toReversed();
}
/** Whether an attached action may be told of: it is of the same project, and may go out. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
const isTold = (state: State, project: string, action: string): boolean => {
  const { actions, whole } = state.given;
  const held = actionOf(actions, whole(), action);
  return held.ok && held.value.project === project && mayGoOut(actions, held.value.action);
};

/** What is told of one escalation that is public; `null` where a part can't be read. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
function actsOf(state: State, one: Held): readonly Told[] | null {
  const office = entityOf(state.given.entities, state.given.whole(), one.office);
  const zone = zoneOf(state);
  if (!office.ok || zone === null) return null;
  const cleared = [...(one.stands.ended?.norms.values() ?? [])].flatMap(({ noBreach }) => noBreach ?? []);
  const latest = cleared
    .map((one) => one.since)
    .toSorted((first, other) => Date.parse(first) - Date.parse(other))
    .at(-1);
  const since = latest === undefined ? null : teamDay(state, latest);
  const acts: Told[] = [];
  for (const act of actsDone(state, one.escalation)) {
    const { published } = EFFECTS[act.did];
    if (published === "never") continue;
    if (published === "by_its_action" && (act.action === null || !isTold(state, one.project, act.action))) continue;
    const day = teamDay(state, act.at);
    const said =
      day === null
        ? null
        : saidOf(
            act,
            office.value.label,
            { value: day, precision: "day", zone },
            since === null ? null : { since, on: lookedAt(cleared) },
          );
    if (said === null) return null;
    acts.push({ action: one.escalation, act: said });
  }
  return acts;
}
/** What is told of every escalation held; read as whoever sees everything, since what may be published is the same for
 *  every reader. */
function toldOf(state: State, held: readonly Held[]): readonly Told[] | null {
  const each = held.filter((one) => isPublic(state, one)).map((one) => actsOf(state, one));
  return each.includes(null) ? null : each.flatMap((acts) => acts ?? []);
}

// ---- whether it moved ----

/** How far everything was read, and what was told then: the last act here on an escalation of the project, the two feeds
 *  beneath, a mark of the answer, and the escalations that were public. */
type Place = {
  readonly acts: number;
  readonly determinations: number | null;
  readonly actions: number | null;
  readonly told: string;
  readonly open: readonly string[];
};
const markOf = (acts: readonly Told[]): string => sha256(canonicalJson(acts as unknown as JsonValue));
/** Before anything was told. */
const START: Place = { acts: 0, determinations: null, actions: null, told: markOf([]), open: [] };
const isPlace = (value: unknown): boolean => value === null || Number.isSafeInteger(value);
function placeIn(position: string): Place | null {
  try {
    const held = JSON.parse(position) as Partial<Place> | null;
    const { acts, determinations, actions, told, open } = held ?? {};
    const stands =
      Number.isSafeInteger(acts) && isPlace(determinations) && isPlace(actions) && typeof told === "string";
    return stands && Array.isArray(open) ? (held as Place) : null;
  } catch {
    return null;
  }
}

/** Every change of a feed after a position, in order, and the position after them. */
function changesAfter<T, P>(
  read: (after: P | null) => { readonly changes: readonly T[]; readonly next: P | null },
  from: P | null,
): { readonly changes: readonly T[]; readonly after: P | null } {
  const changes: T[] = [];
  for (let after = from; ; ) {
    const page = read(after);
    changes.push(...page.changes);
    if (page.changes.length === 0 || page.next === after) return { changes, after };
    after = page.next;
  }
}

/** What happens to a determination that bears on whether an escalation is public: that it rests on what is held, or does no
 *  longer; that it stands; and what the evidence shows by it, though no outcome changed. */
const BEARS: ReadonlySet<DeterminationsChanged["did"]> = new Set([
  ...(["made", "superseded", "settled", "unsettled", "republished"] as const),
  ...(["restated", "answered"] as const),
]);
/** The determinations by which what is stated of an escalation is given outside: its line, the newest one too where it ended
 *  on an earlier; and of each later act that cured a breach of it, that one's. */
function statingOf(state: State, { openedOn, stands }: Held): ReadonlySet<string> {
  const cures = [...(stands.ended?.norms.values() ?? [])].flatMap(({ cured }) => {
    const by = cureNow(state, cured)?.by;
    return by !== undefined && "followed" in by ? [by.followed] : [];
  });
  const lines = [openedOn, ...cures].flatMap((of) => lineFrom(state, of) ?? []);
  return new Set(lines.map(({ determination }) => determination));
}

const isUndetermined = (state: State, { openedOn }: Held): boolean => {
  const line = lineFrom(state, openedOn);
  return line === null || lastOf(line).standing.is !== "live";
};
/** How an escalation stood at a position and stands now, for `wavered`. */
type Window = {
  readonly at: number;
  readonly wasOpen: boolean;
  /** When it was opened, where that was since. */
  readonly openedAt: Instant | null;
  readonly isOpen: boolean;
  /** Whether what the evidence shows lets it be told outside now; `null` while its line reads undetermined. */
  readonly isShown: boolean | null;
  readonly stating: ReadonlySet<string>;
};
/** Whether an escalation was public for a while since a position and for a while was not; `null` where that can't be
 *  told. Of one held at the position, `wasOpen` says how it stood there, and never the last change up to there: what the
 *  feed tells of a published case comes later than the escalation reads so. One opened since (`openedAt`) was not
 *  public before; what happened at the very instant of its opening counts as later. The feed says of each change whether
 *  the determination rests on what is held, and not whether what it shows could be given outside: where that changed in
 *  between and rested on nothing held, it is taken as public for a while and for a while not. */
function wavered({ line }: Held, window: Window, changes: readonly DeterminationsChanged[]): boolean | null {
  const { at, wasOpen, openedAt, isOpen, isShown, stating } = window;
  const placeOf = (id: string) => line.findIndex(({ determination }) => determination === id);
  const ofIt = changes.filter(({ determination }) => placeOf(determination) >= 0 || stating.has(determination));
  const isBefore = (one: DeterminationsChanged) =>
    openedAt === null ? one.position <= at : placeOf(one.determination) <= 0 && one.at < openedAt;
  const since = ofIt.filter((one) => !isBefore(one));
  const isTurned = since.some(
    ({ did, determination }) => did === "restated" || did === "answered" || placeOf(determination) < 0,
  );
  const shows = isTurned || isShown === null ? "untold" : isShown;
  const openOf = ({ restsOnUnpublished, did }: DeterminationsChanged) => {
    if (restsOnUnpublished === null) return null;
    return restsOnUnpublished || did === "unsettled" ? false : shows;
  };
  const states = new Set<boolean | "untold" | null>([wasOpen]);
  // It was opened on the first of its line, and stands by each next one from its making on.
  let now = 0;
  let last: boolean | "untold" | null = wasOpen;
  if (openedAt === null) {
    const made = since.filter(({ did }) => did === "made").map(({ determination }) => placeOf(determination));
    now = Math.max(0, Math.min(line.length, ...made.filter((place) => place >= 0)) - 1);
    const before = ofIt.findLast((one) => isBefore(one) && placeOf(one.determination) >= 0);
    if (!wasOpen) last = before === undefined ? "untold" : openOf(before);
  } else {
    // One of which nothing was told before stands in a copy put back, which holds no feed.
    const before = ofIt.findLast((one) => isBefore(one) && placeOf(one.determination) === 0);
    if (before !== undefined) last = openOf(before);
    else last = since[0]?.did === "made" ? false : null;
    states.add(last);
  }
  since.forEach((one, index) => {
    const place = placeOf(one.determination);
    if (one.did === "made") now = Math.max(now, place);
    // What becomes of another determination that it is stated by changes nothing of whether this one rests on what is held.
    if (place === now) last = openOf(one);
    else if (place >= 0) return;
    const opens = place < 0 && last === true ? "untold" : last;
    states.add(opens === "untold" && index === since.length - 1 ? isOpen : opens);
  });
  if (states.has("untold") || (states.has(true) && states.has(false))) return true;
  return states.has(null) ? null : false;
}

/** Whether an action attached at an instant could be told of for a while since, or could not, other than now: what was
 *  done to it is undone, the latest act first. */
function wentToAndFro(
  state: State,
  action: Id<string>,
  { at, count }: { readonly at: Instant; readonly count: number },
): boolean {
  const { actions, whole } = state.given;
  const held = must(actionOf(actions, whole(), action), "an action attached");
  const entries = must(entriesOf(actions, whole(), action), "its letters");
  const sendings = new Set<string>(entries.filter(({ is }) => is === "sent").map(({ entry }) => entry));
  const sent = new Set<string>(entries.filter(wasSent).map(({ entry }) => entry));
  let isKept = held.confidential;
  const isOut = () => sent.size > 0 && !isKept;
  const now = isOut();
  const undo = (deed: ActionDeed): void => {
    if (deed.did === "changed" && deed.what === "confidential") isKept = !isKept;
    if (deed.entry === null || !sendings.has(deed.entry)) return;
    if (deed.did === "recorded") sent.delete(deed.entry);
    if (deed.did === "taken_back") sent.add(deed.entry);
  };
  let before: { readonly at: Instant; readonly act: string } | null = null;
  for (let left = count; left > 0; ) {
    const deeds: readonly ActionDeed[] = must(
      deedsOf(actions, whole(), action, before, Math.min(left, 200)),
      "an action's history",
    );
    for (const deed of deeds) {
      if (deed.at < at) return false;
      undo(deed);
      if (isOut() !== now) return true;
    }
    const last = deeds.at(-1);
    if (last === undefined) return false;
    left -= deeds.length;
    before = { at: last.at, act: last.act };
  }
  return false;
}

type Moved = ReturnType<ReturnType<typeof C.escalationActs>["movedAfter"]>;
/** No words told here were a member's, so none is ever removed. */
const expunged = false;
function movedSince(state: State, project: Id<string>, from: Place): Moved {
  const { actions, determinations } = state.given;
  const judgedSince = (position: number | null) =>
    changesAfter<DeterminationsChanged, number>(
      (after) => determinationsChangedAfter(determinations, after as DeterminationsPosition | null, 200),
      position,
    );
  const judged = judgedSince(from.determinations);
  const done = changesAfter<ActionChanged, number>(
    (after) => actionsChangedAfter(actions, after as ActionPosition | null, 200),
    from.actions,
  );
  const last = state.row(sql`SELECT coalesce(max(n), 0) AS n FROM ${ACT} WHERE project = ${project}`);
  const at = { acts: Number(last?.n ?? 0), determinations: judged.after, actions: done.after };

  const ofActions = done.changes.filter((one) => one.project === project);
  const held = heldIn(state, project);
  const told = held === null ? null : toldOf(state, held);
  if (held === null || told === null) return null;
  const stating = new Map(held.map((one) => [one.escalation, statingOf(state, one)]));
  const isOfIt = ({ determination, did }: DeterminationsChanged) =>
    BEARS.has(did) &&
    held.some(({ escalation, line }) =>
      [...line.map((one): string => one.determination), ...(stating.get(escalation) ?? [])].includes(determination),
    );
  const ofLines = judged.changes.filter(isOfIt);
  const open = held.filter((one) => isPublic(state, one)).map(({ escalation }): string => escalation);
  const next: Place = { ...at, told: markOf(told), open };
  const count = (action: string) => ofActions.filter((one) => one.action === action).length;
  const openedSince = new Map(
    held.flatMap(({ escalation }) => {
      const opened = actsDone(state, escalation).find(({ did, n }) => did === "opened" && n > from.acts);
      return opened === undefined ? [] : [[escalation, opened.at] as const];
    }),
  );
  // Nothing but these two is told that makes an escalation public, or public no longer; and what a determination rested on
  // when one was opened is told by what happened to it before.
  const isStill = ofLines.length === 0 && openedSince.size === 0;
  const history = isStill ? [] : judgedSince(null).changes.filter(isOfIt);
  const waverings = isStill
    ? []
    : held.map((one) =>
        wavered(
          one,
          {
            at: from.determinations ?? 0,
            wasOpen: from.open.includes(one.escalation),
            openedAt: openedSince.get(one.escalation) ?? null,
            isOpen: open.includes(one.escalation),
            isShown: isUndetermined(state, one) ? null : isShownOutside(state, one),
            stating: stating.get(one.escalation) ?? new Set(),
          },
          history,
        ),
      );
  const moved =
    next.told !== from.told ||
    waverings.includes(true) ||
    held
      .filter((one) => isPublic(state, one))
      .some((one) =>
        actsDone(state, one.escalation).some(
          ({ action, at }) =>
            action !== null && count(action) > 0 && wentToAndFro(state, action, { at, count: count(action) }),
        ),
      );
  if (moved || !waverings.includes(null)) return { moved, expunged, next: JSON.stringify(next) };
  // From the start nothing was read that a check could rest on, so what can't be told is taken as moved at once.
  return from === START ? { moved: true, expunged, next: JSON.stringify(next) } : null;
}

// ---- the source ----

// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const escalationActs: typeof C.escalationActs = (handle) => {
  const apart = State.of(handle);
  /** The projects asked about now. How a determination is held asks how a prepared case stands, which asks this in turn:
   *  asked again meanwhile, it can't tell, and nothing here goes by what that answer leads to. */
  const asked = new Set<string>();
  return {
    read(ctx, project) {
      const state = apart.during(ctx);
      if (!gate(state.given.stances, ctx, project).ok) return null;
      if (state.given.counselMatter(project)) return [];
      const held = heldIn(state, project);
      return held === null ? null : toldOf(state, held);
    },
    sees(ctx, project, acts) {
      const state = ctx === null ? apart : apart.during(ctx);
      if (ctx === null && state.given.counselMatter(project)) return acts.map(() => false);
      return acts.map((id) => {
        const one = ctx === null ? heldAt(state, id) : escalationSeen(state, ctx, id);
        return one !== null && one.project === project && (ctx !== null || isPublic(state, one));
      });
    },
    // canon:4v8k5m — A held check is void as soon as anything it covered changes
    movedAfter(project, after) {
      const state = apart;
      const from = after === null ? START : placeIn(after);
      if (from === null || asked.has(project)) return null;
      if (state.given.counselMatter(project)) return { moved: false, expunged, next: after ?? JSON.stringify(START) };
      asked.add(project);
      try {
        return movedSince(state, project, from);
      } finally {
        asked.delete(project);
      }
    },
  };
};
