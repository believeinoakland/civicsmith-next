// What a published record of actions tells of a project's escalations, and whether that moved (rule: what is public). The
// sentences below stand in the case as it is signed, so they are that document's own text and no screen's.
//
// Whether it moved goes by the feeds, first: where nothing they tell of could have changed the answer, it stands. Else it
// is read anew, and another answer has moved; and so has the same one, where in between an escalation came to be public
// or was so no longer, or an action attached to it, though that was changed back. Where what lay between can't be told,
// that is what is answered (`null`), and no move.
import type { DateTime } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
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
} from "@civicsmith/slice-action";
import {
  type DeterminationHeld,
  type DeterminationsChanged,
  type DeterminationsPosition,
  determinationsChangedAfter,
} from "@civicsmith/slice-determinations";
import { gate } from "@civicsmith/slice-project-stances";
import { entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { wasSent } from "./courses.ts";
import { teamDay, zoneOf } from "./days.ts";
import { EFFECTS } from "./effects.ts";
import { judgedBy } from "./exit.ts";
import { escalationSeen, type Held, heldAt, heldOf } from "./eyes.ts";
import { lastOf } from "./line.ts";
import { type ActDone, actsDone, escalationRows } from "./listing.ts";
import { State } from "./state.ts";
import { ACT } from "./tables.ts";
import { must } from "./values.ts";

type Told = NonNullable<ReturnType<ReturnType<typeof C.escalationActs>["read"]>>[number];
type OutwardAct = Told["act"];

// ---- what is said ----

const MOVED_TO: Readonly<Record<Exclude<C.Stage, "documentation">, string>> = {
  notification: "notifying it of the breach",
  clock: "waiting for its answer",
  response_evaluation: "judging its response",
  legal_tools: "legal tools",
  sustained_attention: "sustained attention",
  political_accountability: "political accountability",
};
/** What was done, with the office's label, and no norm, reason or name. */
// canon:kx7enk — An escalation can end with "no breach", which says who judged anew, when and why
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
function saidOf(
  { did, to, ending }: ActDone,
  office: string,
  when: DateTime,
  judgedOn: string | null,
): OutwardAct | null {
  const told = (what: string): OutwardAct => ({ is: "escalation", what, when });
  switch (did) {
    case "opened":
      return told(`We opened an escalation with ${office}, over what we found to be a breach`);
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
          `Our escalation with ${office} ended: what it was about is shown to be complied with, and its consequences are addressed`,
        );
      return judgedOn === null
        ? null
        : told(
            `Our escalation with ${office} ended: on ${judgedOn} a member judged again and found that there was no breach`,
          );
    default:
      return null;
  }
}

// ---- what is public ----

const isHeldBack = ({ rests }: DeterminationHeld): boolean => rests.some(({ from }) => from === "held");
/** Whether anything of an escalation is public: its determination, the last of its line or the one it ended on, rests on
 *  nothing that is not published yet. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
const isPublic = ({ line }: Held): boolean => !isHeldBack(lastOf(line));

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
  const anew = one.stands.ended?.ending === "no_breach" ? judgedBy(lastOf(one.line)) : null;
  const judgedOn = anew === null ? null : teamDay(state, anew.at);
  const acts: Told[] = [];
  for (const act of actsDone(state, one.escalation)) {
    const { published } = EFFECTS[act.did];
    if (published === "never") continue;
    if (published === "by_its_action" && (act.action === null || !isTold(state, one.project, act.action))) continue;
    const day = teamDay(state, act.at);
    const said =
      day === null ? null : saidOf(act, office.value.label, { value: day, precision: "day", zone }, judgedOn);
    if (said === null) return null;
    acts.push({ action: one.escalation, act: said });
  }
  return acts;
}
/** What is told of every escalation held; read as whoever sees everything, since what may be published is the same for
 *  every reader. */
function toldOf(state: State, held: readonly Held[]): readonly Told[] | null {
  const each = held.filter(isPublic).map((one) => actsOf(state, one));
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

/** What happened to a determination, in order, that bears on whether it rests on a finding not yet published. That one
 *  came back by itself doesn't, and is told as a look is: a look is what the determination has at that instant. */
type Happened = { readonly position: number; readonly at: Instant; readonly what: "made" | "looked" | "came_out" };
function happenedTo({ determination, lookedAgain }: DeterminationHeld, changes: readonly DeterminationsChanged[]) {
  const looks = lookedAgain.map(({ at }) => at);
  return changes.flatMap(({ determination: of, did, position, at }): readonly Happened[] => {
    if (of !== determination) return [];
    if (did === "made") return [{ position, at, what: "made" }];
    if (did === "republished") return [{ position, at, what: "came_out" }];
    const look = did === "settled" ? looks.indexOf(at) : -1;
    if (look < 0) return [];
    looks.splice(look, 1);
    return [{ position, at, what: "looked" }];
  });
}

/** Whether a determination could be told of between two things that happened to it: `null` where that can't be told,
 *  since what it rested on before a look is kept nowhere. */
type Stood = { readonly after: Happened | null; readonly until: Happened | null; readonly open: boolean | null };
/** Every such while of a determination since it was made. `start` is how it stood at a position, where that is known, and
 *  `replaced` where another took its place: whether it came out before that can't be told of what is told only after. */
function stoodBetween(
  held: DeterminationHeld,
  happened: readonly Happened[],
  start: { readonly at: number; readonly open: boolean } | null,
  replaced: number | null,
): readonly Stood[] {
  const [made, ...changes] = happened;
  const checked = new Set(
    held.rests.flatMap((rest) =>
      rest.from === "published" && rest.checkedAt !== null ? [canonicalJson(rest.at)] : [],
    ),
  );
  const isInTime = ({ position }: Happened) => replaced === null || position < replaced;
  const cameOut = changes.filter(({ what }) => what === "came_out").length;
  const stood: Stood[] = [];
  let isOut = false;
  for (const [at, until] of [...changes, null].entries()) {
    const after = changes[at - 1] ?? made ?? null;
    const isStart =
      start !== null && (after === null || after.position <= start.at) && (until === null || until.position > start.at);
    // What came out stays out until a member looks, though it was told only after it was read so.
    if (isStart || isOut) stood.push({ after, until, open: isOut || (start?.open ?? null) });
    else if (until !== null)
      stood.push({ after, until, open: until.what === "came_out" && isInTime(until) ? false : null });
    else if (isHeldBack(held) || checked.size <= cameOut) stood.push({ after, until, open: !isHeldBack(held) });
    // One that reads published and was never told so was held when a member last looked.
    else stood.push({ after, until, open: false }, { after, until, open: replaced === null ? true : null });
    isOut = until?.what === "came_out" && stood.at(-1)?.open === true;
  }
  return stood;
}

/** Whether an escalation was public for a while since a position and for a while was not; `null` where that can't be
 *  told. One opened since (`openedAt`) was not before; of another, `wasOpen` says how it stood there. */
function wavered(
  { line }: Held,
  { at, wasOpen, openedAt }: { readonly at: number; readonly wasOpen: boolean; readonly openedAt: Instant | null },
  changes: readonly DeterminationsChanged[],
): boolean | null {
  const each = line.map((held) => ({ held, happened: happenedTo(held, changes) }));
  const madeAt = (one: number) => each[one]?.happened[0]?.position ?? null;
  const first = Math.max(
    0,
    each.findLastIndex((_, one) => (madeAt(one) ?? at) <= at),
  );
  const states = new Set<boolean | null>([wasOpen]);
  for (const [one, { held, happened }] of each.entries()) {
    if (one < first) continue;
    const replaced = madeAt(one + 1);
    const start = one === first && openedAt === null ? { at, open: wasOpen } : null;
    for (const { after, until, open } of stoodBetween(held, happened, start, replaced)) {
      if (until !== null && (until.position <= at || (openedAt !== null && until.at < openedAt))) continue;
      if (replaced !== null && after !== null && after.position > replaced) continue;
      states.add(open);
    }
  }
  if (states.has(true) && states.has(false)) return true;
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

type Moved = { readonly moved: boolean; readonly next: string } | null;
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

  const isOfLine = ({ project: of, did }: DeterminationsChanged) =>
    of === project && ["made", "superseded", "settled", "republished"].includes(did);
  const ofLines = judged.changes.filter(isOfLine);
  const ofActions = done.changes.filter((one) => one.project === project);
  if (at.acts === from.acts && ofLines.length === 0 && ofActions.length === 0)
    return { moved: false, next: JSON.stringify({ ...from, ...at }) };

  const held = heldIn(state, project);
  const told = held === null ? null : toldOf(state, held);
  if (held === null || told === null) return null;
  const open = held.filter(isPublic).map(({ escalation }): string => escalation);
  const next: Place = { ...at, told: markOf(told), open };
  const count = (action: string) => ofActions.filter((one) => one.action === action).length;
  const openedSince = new Map(
    held.flatMap(({ escalation }) => {
      const opened = actsDone(state, escalation).find(({ did, n }) => did === "opened" && n > from.acts);
      return opened === undefined ? [] : [[escalation, opened.at] as const];
    }),
  );
  // Nothing but these two makes an escalation public, or public no longer; and what a determination rested on when one
  // was opened is told by all that happened to it before.
  const isStill = ofLines.length === 0 && openedSince.size === 0;
  const history = isStill ? [] : judgedSince(null).changes.filter(isOfLine);
  const waverings = isStill
    ? []
    : held.map((one) =>
        wavered(
          one,
          {
            at: from.determinations ?? 0,
            wasOpen: from.open.includes(one.escalation),
            openedAt: openedSince.get(one.escalation) ?? null,
          },
          history,
        ),
      );
  const moved =
    next.told !== from.told ||
    waverings.includes(true) ||
    held
      .filter(isPublic)
      .some((one) =>
        actsDone(state, one.escalation).some(
          ({ action, at }) =>
            action !== null && count(action) > 0 && wentToAndFro(state, action, { at, count: count(action) }),
        ),
      );
  if (moved || !waverings.includes(null)) return { moved, next: JSON.stringify(next) };
  // From the start nothing was read that a check could rest on, so what can't be told is taken as moved at once.
  return from === START ? { moved: true, next: JSON.stringify(next) } : null;
}

// ---- the source ----

// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const escalationActs: typeof C.escalationActs = (handle) => {
  const state = State.of(handle);
  /** The projects asked about now. How a determination is held asks how a prepared case stands, which asks this in turn:
   *  asked again meanwhile, it can't tell, and nothing here goes by what that answer leads to. */
  const asked = new Set<string>();
  return {
    read(ctx, project) {
      if (!gate(state.given.stances, ctx, project).ok) return null;
      if (state.given.counselMatter(project)) return [];
      const held = heldIn(state, project);
      return held === null ? null : toldOf(state, held);
    },
    sees(ctx, project, acts) {
      if (ctx === null && state.given.counselMatter(project)) return acts.map(() => false);
      return acts.map((id) => {
        const one = ctx === null ? heldAt(state, id) : escalationSeen(state, ctx, id);
        return one !== null && one.project === project && (ctx !== null || isPublic(one));
      });
    },
    // canon:4v8k5m — A held check is void as soon as anything it covered changes
    movedAfter(project, after) {
      const from = after === null ? START : placeIn(after);
      if (from === null || asked.has(project)) return null;
      if (state.given.counselMatter(project)) return { moved: false, next: after ?? JSON.stringify(START) };
      asked.add(project);
      try {
        return movedSince(state, project, from);
      } finally {
        asked.delete(project);
      }
    },
  };
};
