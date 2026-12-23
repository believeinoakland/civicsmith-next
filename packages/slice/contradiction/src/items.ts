// What members are told: that two things may conflict, that two the team holds do and are to be resolved, and that
// something a project rests on is in conflict with a record its member may not see.
import type { Instant } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { reopenQuestion } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import {
  type Candidate,
  candidateRead,
  isNoConflict,
  joiningSeen,
  type Standing,
  seesWhole,
  standingOf,
} from "./candidate.ts";
import { isStoodOn } from "./deciding.ts";
import * as D from "./declare.ts";
import { holdersOfBoth } from "./holders.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { newestFirst } from "./reading.ts";
import { kindOf, type SideKind, thingOf } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { type ContradictionState, isSession } from "./state.ts";
import { RUN } from "./tables.ts";
import { askingOf, responsesTo, toldOf, unseenStanding } from "./unseen.ts";

const op = (one: unknown): AnyOp => one as AnyOp;
const base = (n: number, name: string, machineWork: boolean) =>
  ({ owner: PACKAGE_NAME, name, id: `contradiction-${n}`, aboutBody: false, machineWork }) as const;

// canon:csg1xb — Noticed item, To-do and Status item
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const leads = (n: number, name: string, machine: boolean): ItemKind<C.CandidateCode> =>
  must(
    declareItemKind<C.CandidateCode>({
      ...base(n, name, machine),
      says: ["may_conflict", "cannot_tell", ...(machine ? (["no_member_acted"] as const) : [])],
      class: "noticed",
      setAside: false,
    }),
    `the kind of item ${name}`,
  );
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
const duties = (n: number, name: string, machine: boolean): ItemKind<C.CandidateCode> =>
  must(
    declareItemKind<C.CandidateCode>({
      ...base(n, name, machine),
      says: ["to_resolve", machine ? "no_member_acted" : "no_difference_found"],
      class: "to_do",
      resolves: [D.sayHowTheyDiffer, D.sayOneIsWrong, D.takeUpCandidate].map(op),
    }),
    `the kind of item ${name}`,
  );
const MACHINE_LEADS = leads(1, "machine_leads", true);
const MEMBER_LEADS = leads(2, "member_leads", false);
const MACHINE_DUTIES = duties(3, "machine_duties", true);
const MEMBER_DUTIES = duties(4, "member_duties", false);
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
const UNSEEN: ItemKind<C.UnseenCode> = must(
  declareItemKind<C.UnseenCode>({
    ...base(5, "unseen_conflicts", false),
    says: ["unseen_record", "another_asked", "projects_named", "responded"],
    class: "to_do",
    resolves: [D.askToResolve, D.respondToConflict].map(op),
  }),
  "the kind of item for a conflict with an unseen record",
);
export const CONTRADICTION_ITEMS: typeof C.CONTRADICTION_ITEMS = Object.freeze([
  MACHINE_LEADS,
  MEMBER_LEADS,
  MACHINE_DUTIES,
  MEMBER_DUTIES,
  UNSEEN,
] as const);

/** The words a kind of thing an item names is told by. */
const REF: Readonly<Record<SideKind, string>> = {
  claim: "question",
  conclusion: "question",
  passage: "document",
  rule: "norm",
  amount: "money_fact",
};
const refTo = (side: C.Side): ItemRef => ({ kind: REF[kindOf(side)], id: thingOf(side) });
/** The most of a side's words an item quotes. */
const QUOTED_MOST = 200;
function quotedOf(eyes: Eyes, side: C.Side): string | null {
  const { words } = eyes.words(side);
  if (words === null) return null;
  const all = [...words];
  return all.length > QUOTED_MOST ? `${all.slice(0, QUOTED_MOST).join("")}…` : words;
}

/** Whether the caller is told of a candidate they see whole: as somebody taking part in a project that draws on either
 *  side; or, where they may learn of none, as anybody who sees both. One still a hidden project's is told in that
 *  project alone. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
function isTold(eyes: Eyes, one: Candidate): boolean {
  if (one.hides) {
    const row = eyes.state.row(sql`SELECT project FROM ${RUN} WHERE thing = ${one.id}`);
    return row?.project != null && eyes.takesPart(String(row.project));
  }
  const drawing = holdersOfBoth(eyes.whole, one.a, one.b).map(({ project }) => project);
  return drawing.some((project) => eyes.takesPart(project)) || !drawing.some((project) => eyes.learnsOf(project));
}

const onIt = (one: unknown, on: ItemRef): ItemAct<AnyOp> => ({ op: op(one), on });
type Doors = readonly [ItemAct<AnyOp>, ...ItemAct<AnyOp>[]];

/** The acts that would not be refused for a duty's sides or where it stands: its question's, once it has one. */
function doorsOf(eyes: Eyes, one: Candidate, { taken, state }: Standing): Doors {
  if (taken !== null) {
    const question = { kind: "question", id: taken.question };
    return [onIt(state === "explained" ? reopenQuestion : D.concludeCandidate, question)];
  }
  const on = { kind: "contradiction", id: one.id };
  const isWrongable = (["a", "b"] as const).some((name) => !isStoodOn(eyes.whole, one, name));
  const areHeld = eyes.isHeld(one.a) && eyes.isHeld(one.b);
  return [
    onIt(D.sayHowTheyDiffer, on),
    ...(isWrongable ? [onIt(D.sayOneIsWrong, on)] : []),
    ...(areHeld ? [onIt(D.takeUpCandidate, on)] : []),
  ];
}

/** The acts that would not be refused for a lead's sides: an amount read from no passage can be no leg of a question. */
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
function leadDoors(eyes: Eyes, { id, a, b }: Candidate): Doors {
  const on = { kind: "contradiction", id };
  const areCitable = [a, b].every((side) => !("amount" in side) || eyes.readFrom(side.amount) !== null);
  const dismissing = onIt(D.dismissLead, on);
  return areCitable ? [onIt(D.takeUpCandidate, on), dismissing] : [dismissing];
}

/** The item of a candidate the caller sees whole, `null` where it asks nothing of anybody. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
function seenItem(eyes: Eyes, one: Candidate): Item<C.CandidateCode> | null {
  const standing = standingOf(eyes, one);
  const { weight, state: stands, madeDuty, taken } = standing;
  const isLead = weight === "lead" && stands === "open" && eyes.isHeld(one.a) && eyes.isHeld(one.b);
  const isDuty = weight === "duty" && ["open", "explained", "taken_up"].includes(stands);
  if ((!isLead && !isDuty) || !isTold(eyes, one)) return null;
  const isMachines = one.machine && madeDuty === null;
  const values = { a: quotedOf(eyes, one.a), b: quotedOf(eyes, one.b), joined: joiningSeen(eyes, one)?.key ?? null };
  const code: C.CandidateCode = isDuty
    ? madeDuty?.did === "no_difference_found"
      ? "no_difference_found"
      : "to_resolve"
    : one.label === "undetermined"
      ? "cannot_tell"
      : "may_conflict";
  const isUntouched = isMachines && standing.acts.length === 0;
  const subject = { kind: "contradiction", id: one.id, title: null };
  return {
    kind: isDuty ? (isMachines ? MACHINE_DUTIES : MEMBER_DUTIES) : isMachines ? MACHINE_LEADS : MEMBER_LEADS,
    key: `${one.id}${madeDuty === null ? "" : `:${madeDuty.act}`}`,
    subject,
    instances: [],
    case: taken === null ? null : { kind: "question", id: taken.question },
    summary: { code, values },
    detail: { code: isUntouched ? "no_member_acted" : code, values },
    basis: { rests: [refTo(one.a), refTo(one.b)], derivation: null },
    door: isDuty ? doorsOf(eyes, one, standing) : leadDoors(eyes, one),
    options: [],
    raised: { at: madeDuty?.at ?? one.at },
    deadline: null,
    addressed: isDuty ? "nobody_yet" : "all_who_see",
  };
}

/** The items of a conflict whose other side the caller may not see, one for each of their projects that holds this
 *  one. Nothing in one says which kind of record the other is. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
function unseenItems(eyes: Eyes, one: Candidate): readonly Item<C.UnseenCode>[] {
  const { whole, state } = eyes;
  const projects = holdersOfBoth(whole, one.a, one.b).filter(({ project }) => eyes.takesPart(project));
  return projects.flatMap(({ project }): readonly Item<C.UnseenCode>[] => {
    const told = toldOf(eyes, one, project);
    if (told === null || told.seesBoth || unseenStanding(told) !== "stands") return [];
    const asking = askingOf(whole, one, project);
    const hasResponse =
      asking.everyoneAsked &&
      responsesTo(state, one.id, project, Number.MAX_SAFE_INTEGER).some((row) => row.project !== project);
    const code: C.UnseenCode = hasResponse
      ? "responded"
      : asking.everyoneAsked
        ? "projects_named"
        : asking.askedByAnother
          ? "another_asked"
          : "unseen_record";
    const on = { kind: "contradiction", id: one.id };
    const words = { code, values: { side: quotedOf(eyes, one[told.name]) } };
    return [
      {
        kind: UNSEEN,
        key: `${one.id}:${project}`,
        subject: { ...on, title: null },
        instances: [],
        case: { kind: "project", id: project },
        summary: words,
        detail: words,
        basis: { rests: [refTo(told.side)], derivation: null },
        door: [onIt(asking.asked === null ? D.askToResolve : D.respondToConflict, on)],
        options: [],
        raised: { at: one.at as Instant },
        deadline: null,
        addressed: "nobody_yet",
      },
    ];
  });
}

/** Every item one candidate puts before the caller, in one order. */
export const itemsOf = (eyes: Eyes, one: Candidate): readonly Item[] => {
  if (isNoConflict(one)) return [];
  if (!seesWhole(eyes, one)) return unseenItems(eyes, one) as unknown as readonly Item[];
  const item = seenItem(eyes, one);
  return item === null ? [] : [item as unknown as Item];
};

export const producer = (state: ContradictionState): ItemProducerSpec => ({
  name: "contradiction",
  raises: CONTRADICTION_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx: CallContext, after, limit) => {
    // Every item leads to an act a member takes in their session.
    const list = ["items", ctx.caller];
    const [index = "0", position = null] = after === null ? [] : after.split(".", 2);
    const from = orderAfter(state, list, after === null ? null : position, Number.MAX_SAFE_INTEGER);
    if (!from.ok || !/^\d{1,4}$/.test(index)) return refuse("position_malformed" as ForeignCode);
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const eyes = new Eyes(state, ctx);
    const items: Item[] = [];
    // One candidate may give several items, so a position holds the candidate and how many of its items were read.
    let skipped = after === null ? 0 : Number(index);
    for (const row of newestFirst(state, after === null ? from.value : from.value + 1)) {
      const one = candidateRead(row);
      const all = itemsOf(eyes, one);
      const start = one.n === from.value ? skipped : 0;
      skipped = 0;
      for (const [i, item] of all.entries()) {
        if (i < start) continue;
        items.push(item);
        if (items.length === limit) return accept({ items, next: `${i + 1}.${positionAt(state, list, one.n)}` });
      }
    }
    return accept({ items, next: null });
  },
});
