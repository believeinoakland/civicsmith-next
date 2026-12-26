// What members are told: that two things may conflict, and that two the team holds do and are to be resolved.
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
import { type CandidateToActOn, candidatesToTell, type Side, type SideStanding } from "@civicsmith/slice-contradiction";
import { reopenQuestion } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { isStoodOn } from "./deciding.ts";
import * as D from "./declare.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { readFrom } from "./reads.ts";
import { kindOf, NAMES, type SideKind, thingOf } from "./sides.ts";
import { type ActsState, isSession } from "./state.ts";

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
      resolves: [D.sayHowTheyDiffer, D.sayOneIsWrong, D.takeUpCandidate],
    }),
    `the kind of item ${name}`,
  );
const MACHINE_LEADS = leads(1, "machine_leads", true);
const MEMBER_LEADS = leads(2, "member_leads", false);
const MACHINE_DUTIES = duties(3, "machine_duties", true);
const MEMBER_DUTIES = duties(4, "member_duties", false);
export const CONTRADICTION_ITEMS: typeof C.CONTRADICTION_ITEMS = Object.freeze([
  MACHINE_LEADS,
  MEMBER_LEADS,
  MACHINE_DUTIES,
  MEMBER_DUTIES,
] as const);

/** The words a kind of thing an item names is told by. */
const REF: Readonly<Record<SideKind, string>> = {
  claim: "question",
  conclusion: "question",
  passage: "document",
  rule: "norm",
  amount: "money_fact",
};
const refTo = (side: Side): ItemRef => ({ kind: REF[kindOf(side)], id: thingOf(side) });
/** The most of a side's words an item quotes. */
const QUOTED_MOST = 200;
function quoted({ words }: SideStanding): string | null {
  const all = [...(words ?? "")];
  return all.length > QUOTED_MOST ? `${all.slice(0, QUOTED_MOST).join("")}…` : words;
}

type Doors = readonly [ItemAct<AnyOp>, ...ItemAct<AnyOp>[]];
const onIt = (op: AnyOp, on: ItemRef): ItemAct<AnyOp> => ({ op, on });

/** The acts that would not be refused for a duty's sides or where it stands: its question's, once it has one. */
function dutyDoors(one: CandidateToActOn): Doors {
  if (one.takenUp !== null) {
    const question = { kind: "question", id: one.takenUp.question };
    return [onIt(one.state === "explained" ? reopenQuestion : D.concludeCandidate, question)];
  }
  const on = { kind: "contradiction", id: one.candidate };
  return [
    onIt(D.sayHowTheyDiffer, on),
    ...(NAMES.some((name) => !isStoodOn(one, name)) ? [onIt(D.sayOneIsWrong, on)] : []),
    ...(one.a.held && one.b.held ? [onIt(D.takeUpCandidate, on)] : []),
  ];
}
/** The acts that would not be refused for a lead's sides: an amount read from no passage can be no leg of a question. */
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
function leadDoors(state: ActsState, ctx: CallContext, one: CandidateToActOn): Doors {
  const on = { kind: "contradiction", id: one.candidate };
  const dismissing = onIt(D.dismissLead, on);
  const areCitable = NAMES.every((name) => {
    const { side } = one[name];
    return !("amount" in side) || readFrom(state, ctx, side.amount) !== null;
  });
  return areCitable ? [onIt(D.takeUpCandidate, on), dismissing] : [dismissing];
}

/** The item of a candidate the caller sees whole, `null` where it asks nothing of them. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
function itemOf(state: ActsState, ctx: CallContext, one: CandidateToActOn): Item<C.CandidateCode> | null {
  const { weight, state: stands, madeDuty, raised, takenUp } = one;
  // A member, whom alone an item is for, is told of every raising.
  if (raised === null) return null;
  const isLead = weight === "lead" && stands === "open" && one.a.held && one.b.held;
  const isDuty = weight === "duty" && ["open", "explained", "taken_up"].includes(stands);
  if ((!isLead && !isDuty) || !one.told) return null;
  const isMachines = raised.machine && madeDuty === null;
  const values = { a: quoted(one.a), b: quoted(one.b), joined: one.joined?.key ?? null };
  const code: C.CandidateCode = isDuty
    ? madeDuty?.did === "no_difference_found"
      ? "no_difference_found"
      : "to_resolve"
    : raised.label === "undetermined"
      ? "cannot_tell"
      : "may_conflict";
  return {
    kind: isDuty ? (isMachines ? MACHINE_DUTIES : MEMBER_DUTIES) : isMachines ? MACHINE_LEADS : MEMBER_LEADS,
    key: `${one.candidate}${madeDuty === null ? "" : `:${madeDuty.act}`}`,
    subject: { kind: "contradiction", id: one.candidate, title: null },
    instances: [],
    case: takenUp === null ? null : { kind: "question", id: takenUp.question },
    summary: { code, values },
    detail: { code: isMachines && !one.touched ? "no_member_acted" : code, values },
    basis: { rests: [refTo(one.a.side), refTo(one.b.side)], derivation: null },
    door: isDuty ? dutyDoors(one) : leadDoors(state, ctx, one),
    options: [],
    raised: { at: madeDuty?.at ?? raised.at },
    deadline: null,
    addressed: isDuty ? "nobody_yet" : "all_who_see",
  };
}

/** The most candidates one asking reads at once. */
const PAGE = 50;
export const producer = (state: ActsState): ItemProducerSpec => ({
  name: "contradiction_acts",
  raises: CONTRADICTION_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx: CallContext, after, limit) => {
    const items: Item[] = [];
    for (let from = after; ; ) {
      const page = candidatesToTell(state.given.acting, ctx, from, Math.min(limit - items.length, PAGE));
      if (!page.ok) return refuse(page.code as string as ForeignCode);
      // Every item leads to an act a member takes in their session.
      if (!isSession(ctx)) return accept({ items: [], next: null });
      for (const one of page.value.items) {
        const item = itemOf(state, ctx, one);
        if (item !== null) items.push(item as unknown as Item);
      }
      from = page.value.next;
      if (from === null || items.length >= limit) return accept({ items, next: from });
    }
  },
});
