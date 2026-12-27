// What members are told: that a next stage is proposed (`ESCALATION_ITEMS`). It is worked out at each reading, under the
// caller's own sight, by the edges that the page shows.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { actionOf } from "@civicsmith/slice-action";
import { entityOf } from "@civicsmith/substrate-entities";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { attachedTo, waitingOf } from "./attached.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { type EdgeRead, edgesOf, type Fact, sameFact, sinceOf } from "./edges.ts";
import { type Seen, seenIn } from "./eyes.ts";
import { answerStage } from "./judging.ts";
import { type Line, normsOf, showsOf } from "./line.ts";
import { escalationRows } from "./listing.ts";
import { changePursuit, takeUpEscalation } from "./pursuing.ts";
import { pageOf, type State } from "./state.ts";
import { ACT, ANSWERED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";
import { whoseIs } from "./whole.ts";

const PROPOSED: ItemKind<C.StageProposedCode> = must(
  declareItemKind<C.StageProposedCode>({
    owner: PACKAGE_NAME,
    name: "escalation_stage_proposed",
    // Never given to another kind: what members did with items is kept under it.
    id: "escalation-1",
    aboutBody: true,
    machineWork: false,
    says: ["stage_proposed"],
    class: "to_do",
    resolves: [answerStage],
  }),
  "the kind of item for a stage proposed",
);
export const ESCALATION_ITEMS: typeof C.ESCALATION_ITEMS = Object.freeze([PROPOSED] as const);

// ---- what is asked ----

type Asked = { readonly to: C.Stage; readonly facts: readonly Fact[] };
/** Of an edge, the facts that no decline answers; none for the stage that a member passed over as they moved on. */
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
// canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
function askedBy({ stands }: Seen, { shown, facts }: EdgeRead): Asked {
  const isPassedOver = stands.stage === "legal_tools" && shown.to === "political_accountability";
  const answered = new Set(shown.declined.flatMap(({ of }) => of.map(sameFact)));
  const open = shown.proposed && !isPassedOver ? facts.filter(({ met }) => !answered.has(sameFact(met))) : [];
  return { to: shown.to, facts: open };
}
function refOf({ escalation }: Seen, { met }: Fact): ItemRef {
  if ("determination" in met) return { kind: "determination", id: met.determination };
  if ("entry" in met) return { kind: "action_entry", id: met.entry };
  return "clock" in met ? { kind: "action_date", id: met.clock } : { kind: "escalation", id: escalation };
}
/** Since when it is asked: the first of these facts to be held, and never before the stage was entered; not told where a
 *  date passed, which nothing records. */
function raisedAt({ stands }: Seen, facts: readonly Fact[]): Item<C.StageProposedCode>["raised"] {
  const known = facts.map((fact) => fact.known);
  if (known.includes(null)) return { at: null, why: "stage_proposed" };
  const first = (known as readonly Instant[]).reduce((early, at) => (at < early ? at : early));
  return { at: first < stands.since ? stands.since : first };
}

// ---- whom it asks ----

/** Each thing that how a norm of the line reads turns on: the norm, what was laid, left out or not read before its questions,
 *  and what its earlier outcomes went by, which whoever is told that it reads as not followed need not see. */
const restsOn = (line: Line): readonly Id<string>[] =>
  [...normsOf(line).values()].flatMap((one) => [
    one.norm,
    ...one.answers.flatMap(({ laid, leftOut, unread }) => [
      ...laid.flatMap(({ documents }) => documents.flatMap(({ document }) => document ?? [])),
      ...leftOut.flatMap(({ what }) =>
        "document" in what ? [what.document] : what.laid.documents.flatMap(({ document }) => document ?? []),
      ),
      ...unread,
    ]),
    ...(showsOf(one) === "not_followed" ? [] : one.had.flatMap(({ by }) => by.flatMap(({ documents }) => documents))),
  ]);
/** Whoever took it up last, whoever opened it, or the project's active owners: the first who take part in the project,
 *  and in that of an action that met it, where it is of one; and who may see how each norm of the line reads, since nothing
 *  is proposed to anybody else. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
function addressed(state: State, ctx: CallContext, one: Seen, facts: readonly Fact[]): Addressed {
  const { joined, owners, actions } = state.given;
  const projects = facts.map(({ action }): Id<string> | null => {
    const held = action === null ? null : actionOf(actions, ctx, action);
    return held?.ok ? held.value.project : null;
  });
  const limits = restsOn(one.line)
    .map((thing) => wholeRestriction(state.given.record, thing) ?? [])
    .filter((only) => only.length > 0);
  const takesPart = (member: Actor) =>
    joined(one.project, member) &&
    projects.some((project) => project === null || joined(project, member)) &&
    limits.every((only) => only.some((project) => joined(project, member)));
  const whose = whoseIs(state, one).find(takesPart);
  if (whose !== undefined) return [{ to: "member", member: whose }];
  const [first, ...others] = (owners(one.project)?.active ?? [])
    .filter(takesPart)
    .map((member) => ({ to: "member", member }) as const);
  return first === undefined ? "nobody_yet" : [first, ...others];
}

// ---- the item ----

/** The last act that answered a stage of it, or that opened it: once a stage is moved or declined, what is asked next is
 *  another item. */
function lastAnswer(state: State, { escalation }: Seen): string {
  const row = state.row(
    sql`SELECT a.act FROM ${ACT} a LEFT JOIN ${ANSWERED} m ON m.act = a.act WHERE a.over_bundle = ${escalation} AND (a.did = 'opened' OR m.act IS NOT NULL) ORDER BY a.n DESC LIMIT 1`,
  );
  if (row === null) throw new TypeError("escalation: one is held that no act opened");
  return String(row.act);
}
/** Whom a published case alone lets in may do nothing about it, and is shown none. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
function itemOf(state: State, ctx: CallContext, row: Row): Item<C.StageProposedCode> | null {
  const one = seenIn(state, ctx, row);
  if (one === null || one.reader.opened || one.stands.state !== "open") return null;
  const { attached } = attachedTo(state, one);
  const asked = edgesOf({ state, one, attached, waiting: waitingOf(state, one, attached) })
    .map((edge) => askedBy(one, edge))
    .filter(({ facts }) => facts.length > 0);
  const [first, second] = asked;
  if (first === undefined) return null;
  const facts = [...new Map(asked.flatMap((each) => each.facts.map((fact) => [sameFact(fact.met), fact]))).values()];
  const office = officeReadAs(state.given.organisations, one.office);
  const { label } = must(entityOf(state.given.entities, ctx, office), "the office an escalation presses");
  const { since, days } = sinceOf({ state, one }, facts);
  const says = {
    code: "stage_proposed",
    values: { office: label, stage: first.to, other: second?.to ?? null, since, days },
  } as const;
  const on: ItemRef = { kind: "escalation", id: one.escalation };
  const to = (op: AnyOp): ItemAct<AnyOp> => ({ op, on });
  return {
    kind: PROPOSED,
    key: `${one.escalation} ${lastAnswer(state, one)}`,
    subject: { ...on, title: null },
    instances: [],
    case: { kind: "project", id: one.project },
    summary: says,
    detail: says,
    basis: { rests: facts.map((fact) => refOf(one, fact)), derivation: { shown: true, how: says } },
    door: null,
    options: [to(takeUpEscalation), to(changePursuit)],
    raised: raisedAt(one, facts),
    deadline: null,
    addressed: addressed(state, ctx, one, facts),
  };
}

// canon:41geq4 — The feed is judged at the server's own time
export const producer = (state: State): ItemProducerSpec => ({
  name: "escalation_stages",
  raises: ESCALATION_ITEMS,
  async read(ctx, after, limit) {
    const page = pageOf(
      state,
      "items",
      { after, limit },
      (under, most) => escalationRows(state, { line: null, project: null }, under, most),
      (row) => itemOf(state.during(ctx), ctx, row),
    );
    return page.ok ? accept(page.value) : refuse(page.code as string as ForeignCode);
  },
});
