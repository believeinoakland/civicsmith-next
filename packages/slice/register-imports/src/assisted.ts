// The assisted part: what a member asks for over the registers, what is proposed in answer, and a member's deciding it.
// Until it has come (`REGISTERS_WAIT` of `slice/register-list`), `State.assistedWaits` holds all of it back: nothing is
// asked for or held, so there is no proposal to list or to decide. One set aside is listed apart, and may be taken up.
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode, type OffendingItems } from "@civicsmith/kernel-ops";
import { forgetsWords } from "@civicsmith/kernel-passages";
import { type Actor, type Row, type Statement, sql } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  isMadeAbout,
  judgeUptake,
  newProposalId,
  newRequestId,
  type OpenProposal,
  type ProposalHeld,
  type ProposalSetAside,
  type ProposalsAsked,
  type Proposed,
  type SetAside,
  type SettingAside,
  type Uptake,
  uptakeKept,
  type WordsForgetter,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { FollowId } from "@civicsmith/slice-follow-readings";
import { followSubject } from "@civicsmith/slice-following";
import { registerOf, registerRead } from "@civicsmith/slice-register-list";
import {
  filterFor,
  matchRow,
  type RegisterId,
  type RegisterRow,
  type RegistersPage,
  type RowFilter,
  type RowMovePosition,
  readRow,
  rowsMovedAfter,
} from "@civicsmith/slice-registers";
import { REASON_MAX } from "@civicsmith/slice-standing-acts";
import { entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { isProposal, PRODUCED_BY, REGISTER_WORK } from "./declare.ts";
import { leftOf, tellingTo } from "./free-words.ts";
import { subjectOf } from "./numbers.ts";
import { lineRefused, reasonRefused } from "./settled.ts";
import { inSession, keepIn, mayAct, runIn, type State, sees } from "./state.ts";
import { PROPOSAL, WORK_ASKED } from "./tables.ts";
import { accept, lineOf, orNothing, parsed, refuse, refuseWith, textOrNull } from "./values.ts";

type Answered<T, K extends string> = Promise<Outcome<T, K, OffendingItems>>;

// ---- asked for ----

/** The most characters of what a member asks in their own words. */
const WORDS_MOST = REASON_MAX;
export async function askForRun(
  state: State,
  ctx: CallContext,
  asked: C.RegisterWork,
): Answered<
  { readonly request: WorkRequestId },
  | "arguments_malformed"
  | "not_a_session"
  | "capability_missing"
  | "assisted_waits"
  | "register_unknown"
  | "project_unknown"
  | "not_joined"
  | "reason_malformed"
  | "route_absent"
  | ForeignCode
> {
  const may = mayAct(state, ctx, null);
  if (!may.ok) return may;
  if (state.assistedWaits) return refuse("assisted_waits");
  const project = asked.want === "search" ? null : asked.project;
  const inProject = mayAct(state, ctx, project);
  if (!inProject.ok) return inProject;
  const registers = asked.want === "watches" ? null : asked.registers;
  if (!areKnown(state, ctx, registers)) return refuse("register_unknown");
  if (asked.want === "search" && lineOf(asked.words, WORDS_MOST) === null) {
    const size = [...asked.words].length;
    const isLong = size > WORDS_MOST;
    return refuseWith(
      "reason_malformed",
      isLong
        ? [
            { name: "size", value: size },
            { name: "bound", value: WORDS_MOST },
          ]
        : [],
    );
  }
  // Who asked is kept before anybody can have the request, so that no answer to it ever stands without them.
  const { work } = state.given;
  const request = newRequestId(work);
  state.transact(ctx, (tx) =>
    accept(
      runIn(
        tx,
        sql`INSERT INTO ${WORK_ASKED} (request, by_actor, project, want, at) VALUES (${request}, ${ctx.caller}, ${project}, ${asked.want}, ${state.instant()})`,
      ),
    ),
  );
  const taken = await askForWork(work, ctx, REGISTER_WORK, asked, project as Id<string> | null, request);
  if (taken.ok) return taken;
  state.transact(ctx, (tx) => accept(runIn(tx, sql`DELETE FROM ${WORK_ASKED} WHERE request = ${request}`)));
  if (taken.code === "kind_not_asked") throw new TypeError("register imports: the kind of work isn't its own");
  return refuse(taken.code);
}
const areKnown = (state: State, ctx: CallContext, registers: readonly string[] | null): boolean =>
  (registers ?? []).every((register) => registerOf(state.given.list, ctx, register) !== null);

// ---- judged, as the act it proposes would judge it ----

/** A heading as two are told to be one, as `matchRow` reads it. */
const folded = (heading: string): string => heading.trim().toLowerCase();
/** A proposal in the form it is held in, with what doing it takes. */
type Judged =
  | { readonly propose: "search"; readonly registers: readonly RegisterId[] | null; readonly filter: RowFilter }
  | { readonly propose: "match"; readonly row: string; readonly heading: string; readonly entity: string }
  | { readonly propose: "watch"; readonly subject: Awaited<ReturnType<typeof subjectOf>> & { readonly ok: true } };
async function judge(
  state: State,
  ctx: CallContext,
  proposal: C.RegisterProposal,
  isOwn: boolean,
): Answered<Judged, "arguments_malformed" | C.RegisterProposalRefused> {
  if (!isProposal(proposal)) return refuse("arguments_malformed");
  // What a member writes here nothing could cut later; the assistant's own words are taken as they are, as it proposes
  // them and as a member takes them up.
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // An AI may give no reason: if none could, one left out would tell that something is hidden.
  const refused = isOwn ? reasonRefused(proposal.why) : proposal.why === "" ? null : lineRefused(proposal.why);
  if (refused !== null) return refused;
  switch (proposal.propose) {
    case "search": {
      const { registers } = proposal;
      if (!areKnown(state, ctx, registers)) return refuse("register_unknown");
      const [only] = registers?.length === 1 ? registers : [];
      const read = only === undefined ? null : registerRead(state.given.list, only);
      const filter = filterFor(state.given.registers, read?.ok === true ? read.value : null, proposal.filter);
      return filter.ok
        ? accept({ propose: "search", registers: registers as readonly RegisterId[] | null, filter: filter.value })
        : filter;
    }
    case "match": {
      const { row, heading, entity } = proposal;
      const held = await call(state.given.ops, ctx, readRow, { row, after: null, limit: 1 });
      if (!held.ok) {
        const isTold = held.code === "row_unknown" || held.code === "row_removed" || held.code === "assisted_waits";
        return isTold ? { ...held, code: held.code } : refuse("arguments_malformed");
      }
      const columns = registerOf(state.given.list, ctx, held.value.row.register)?.columns ?? [];
      const column = columns.find((one) => folded(one.heading) === folded(heading));
      if (column?.keeps !== true || column.role.holds !== "identifier") return refuse("not_an_identifier");
      if (column.role.space === null) return refuse("name_alone");
      if (!entityOf(state.given.entities, ctx, entity).ok) return refuse("entity_unknown");
      return accept({ propose: "match", row, heading, entity });
    }
    default: {
      if (state.given.position(ctx, proposal.project as Id<string>) === null) return refuse("project_unknown");
      const subject = await subjectOf(state, ctx, proposal);
      return subject.ok ? accept({ propose: "watch", subject }) : subject;
    }
  }
}

// ---- held ----

/** How a member took a proposal up, as its row keeps it. */
export type HowTaken = Uptake<C.RegisterProposal>;
export type Held = {
  readonly n: number;
  readonly id: WorkProposalId;
  readonly request: WorkRequestId | null;
  readonly by: Actor;
  readonly machine: boolean;
  readonly forMember: Actor;
  readonly project: string | null;
  readonly proposal: C.RegisterProposal;
  readonly made: Instant;
  readonly state: "open" | "set_aside" | "taken";
  /** Whether an acceptance has it in hand. */
  readonly inHand: boolean;
  /** That it was set aside, before it was taken up too. */
  readonly aside: SetAside | null;
  readonly taken: Omit<SetAside, "reason"> | null;
  readonly how: HowTaken | null;
};
/** How a proposal was decided, as its row keeps it: set aside; or taken up and how, with the setting aside of one that
 *  had been set aside before. */
type Decided =
  | SetAside
  | {
      readonly taken: HowTaken;
      readonly by: Actor;
      readonly at: Instant;
      readonly aside?: SetAside;
    };
/** Whether an acceptance has it in hand, which ends by itself. */
const isTaken = (row: Row, now: Instant): boolean => row.claimed_until !== null && String(row.claimed_until) > now;
function decisionOf(row: Row): Pick<Held, "aside" | "taken" | "how"> {
  const decided = orNothing<Decided>(row.decided);
  if (decided === null) return { aside: null, taken: null, how: null };
  if (!("taken" in decided)) return { aside: decided, taken: null, how: null };
  return { aside: decided.aside ?? null, taken: { by: decided.by, at: decided.at }, how: decided.taken };
}
/** What a member wrote in a proposal's place, or `null`. */
const madeOf = (how: HowTaken | null): C.RegisterProposal | null =>
  how === null || how.uptake === "as_proposed" ? null : how.content;
/** A proposal by its row; `null` where nothing of it is left but who sent and decided it, which nobody is told. */
function heldFrom(row: Row, now: Instant): Held | null {
  const proposal = parsed<C.RegisterProposal | null>(row.content);
  return proposal === null ? null : { ...heldOf(row, now), proposal };
}
const heldOf = (row: Row, now: Instant): Omit<Held, "proposal"> => ({
  ...decisionOf(row),
  n: Number(row.n),
  id: String(row.proposal) as WorkProposalId,
  request: textOrNull(row.request) as WorkRequestId | null,
  by: String(row.by_actor) as Actor,
  machine: Number(row.machine) === 1,
  forMember: String(row.for_member) as Actor,
  project: textOrNull(row.project),
  made: String(row.made) as Instant,
  state: String(row.state) as Held["state"],
  inHand: isTaken(row, now),
});
/** Whether a call sees a proposal: its project; and of a search, that the caller asked for it or proposed it. */
// canon:m3nb22 — A count is a disclosure
const seenBy = (ctx: CallContext, held: Held): boolean =>
  sees(ctx, held.project) &&
  (held.proposal.propose !== "search" || held.forMember === ctx.caller || held.by === ctx.caller);
/** The only way from a proposal's id, as somebody names it, to the proposal: as it is held, and as the call is told of it
 *  now, which is anew after each wait. One that the call isn't told of is none. */
type Told = { readonly held: Held; readonly told: Held };
function proposalTold(state: State, ctx: CallContext, id: string): Told | null {
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${id}`);
  const held = row === undefined ? null : heldFrom(row, state.instant());
  if (held === null || !seenBy(ctx, held)) return null;
  const told = tellingTo(state, ctx)(held);
  return told === null ? null : { held, told };
}
/** What a proposal rests on, as a call finds it: `stands`, whether the row that a match names is there; and `own`, whether
 *  all is there that a member named who took it up otherwise, without which what they left in it is told as the AI's. */
type Ground = { readonly stands: boolean; readonly own: boolean };
async function groundOf(state: State, ctx: CallContext, { proposal, how }: Held): Promise<Ground> {
  if (proposal.propose !== "match") return { stands: true, own: true };
  const isThere = async (row: string) => {
    const held = await call(state.given.ops, ctx, readRow, { row, after: null, limit: 1 });
    return held.ok || (held.code !== "row_removed" && held.code !== "row_unknown");
  };
  const stands = await isThere(proposal.row);
  const own = madeOf(how);
  if (own?.propose !== "match") return { stands, own: true };
  const isRowThere = own.row === proposal.row ? stands : await isThere(own.row);
  return { stands, own: isRowThere && entityOf(state.given.entities, ctx, own.entity).ok };
}
/** That a member took it up in an edit, as a call is told it that may not see what that names: no word of it is theirs. */
const UNTOLD: Uptake<JsonValue> = { uptake: "own_words", content: null };
/** A proposal that the call is told of, and that nobody took up or has in hand; or `null`. */
function untaken(state: State, ctx: CallContext, id: string): Told | null {
  const one = proposalTold(state, ctx, id);
  return one === null || one.held.state === "taken" || one.held.inHand ? null : one;
}

/** The project that the assistant's run is over; `null` for a run over none, and for a member's own call. */
const projectOfRun = (ctx: CallContext): string | null =>
  ctx.class === "assistant" && ctx.run?.context.kind === "project" ? ctx.run.context.item : null;

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function proposeRun(
  state: State,
  ctx: CallContext,
  { request, proposal: sent }: Proposed<C.RegisterProposal>,
): Answered<ProposalHeld, "arguments_malformed" | C.RegisterProposalRefused> {
  if (state.assistedWaits) return refuse("assisted_waits");
  const isMember = ctx.class === "interface";
  if (isMember && !inSession(ctx)) return refuse("arguments_malformed");
  // What the assistant sends is its run's project's, by the run and never by what it says: its words may tell of it.
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  const over = projectOfRun(ctx);
  const proposal = sent.propose === "watch" && over !== null ? { ...sent, project: over } : sent;
  const judged = await judge(state, ctx, proposal, isMember);
  if (!judged.ok) return judged;
  const [asked] = request === null ? [] : state.rows(sql`SELECT * FROM ${WORK_ASKED} WHERE request = ${request}`);
  // One that the call may not see is no request, as one that was never made.
  if (request !== null && (asked === undefined || !sees(ctx, textOrNull(asked.project))))
    return refuse("arguments_malformed");
  // Of a search with no request, only a member's own session says whose it is: a run's call names no member.
  if (proposal.propose === "search" && asked === undefined && !isMember) return refuse("arguments_malformed");
  const askedFor = textOrNull(asked?.project);
  const project = proposal.propose === "watch" ? proposal.project : (over ?? askedFor);
  // What answers a request made for one project is for no other: whoever sees that one would learn of the request.
  if (askedFor !== null && project !== askedFor) return refuse("arguments_malformed");
  const id = newProposalId(state.given.work);
  state.transact(ctx, (tx) =>
    accept(
      runIn(
        tx,
        sql`INSERT INTO ${PROPOSAL} (proposal, request, by_actor, machine, for_member, project, content, made, state) VALUES (${id}, ${request}, ${ctx.caller}, ${isMember ? 0 : 1}, ${textOrNull(asked?.by_actor) ?? ctx.caller}, ${project}, ${JSON.stringify(proposal)}, ${state.instant()}, 'open')`,
      ),
    ),
  );
  return accept({ proposal: id });
}

export async function openProposalsRun(
  state: State,
  ctx: CallContext,
  asked: ProposalsAsked,
): Answered<RegistersPage<OpenProposal<C.RegisterProposal>>, "arguments_malformed" | "position_malformed"> {
  const { request, after, limit, aside = false, about = null } = asked;
  // A place that names a proposal the call isn't told of is none, though it stands there: else the refusal would tell
  // of it.
  const from = after === null ? null : (proposalTold(state, ctx, after)?.held ?? null);
  if (after !== null && from === null) return refuse("position_malformed");
  const isListed = (held: Held): boolean =>
    (aside ? held.aside !== null : held.state === "open") &&
    seenBy(ctx, held) &&
    isMadeAbout(state.given.work, ctx, held, about);
  const found: { readonly id: string; readonly how: Held["how"]; readonly ground: Ground }[] = [];
  const tells = tellingTo(state, ctx);
  for (const row of state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE ((${aside ? 1 : 0} = 0 AND state = 'open') OR (${aside ? 1 : 0} = 1 AND state <> 'open')) AND (${request} IS NULL OR request = ${request}) AND (${from?.n ?? null} IS NULL OR n < ${from?.n ?? null}) ORDER BY n DESC`,
  )) {
    const held = heldFrom(row, state.instant());
    if (held === null || !isListed(held) || tells(held) === null) continue;
    const ground = await groundOf(state, ctx, held);
    if (ground.stands) found.push({ id: held.id, how: held.how, ground });
    if (found.length > limit) break;
  }
  // Once nothing is waited for any more, all is read and told as it stands now: words may have gone meanwhile.
  const tellsNow = tellingTo(state, ctx);
  const items = found
    .flatMap(({ id, how, ground }) => {
      const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${id}`);
      const held = row === undefined ? null : heldFrom(row, state.instant());
      if (held === null || !isListed(held)) return [];
      // Taken up meanwhile, nobody looked at what the taker named.
      const isOwn = ground.own && canonicalJson(how) === canonicalJson(held.how);
      return tellsNow(held, isOwn ? held.how : UNTOLD) ?? [];
    })
    .slice(0, limit)
    .map((held) => ({
      id: held.id,
      request: held.request,
      proposal: held.proposal,
      by: held.by,
      machine: held.machine,
      at: held.made,
      ...(held.aside === null ? {} : { aside: held.aside }),
      ...(held.taken === null ? {} : { taken: held.taken }),
    }));
  const last = items.at(-1);
  if (found.length <= limit) return accept({ items, next: null });
  // All of a page went at once, as one run's may: with no place to read on from, the older ones would never be told.
  return last === undefined ? openProposalsRun(state, ctx, asked) : accept({ items, next: last.id });
}

// ---- decided ----

/** After longer than the platform would let an act run. */
const CLAIM_MS = 15 * 60_000;
/** Takes a proposal in hand, set aside or not, so that while its act is done nobody else takes it up or sets it aside;
 *  answers the claim, or `null` where somebody took it up. It stands as it stood until its act is done. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
function takesInHand(state: State, ctx: CallContext, id: string): string | null {
  const claim = state.drawn(32);
  return writes(
    state,
    ctx,
    sql`UPDATE ${PROPOSAL} SET claim = ${claim}, claimed_until = ${state.instant(CLAIM_MS)} WHERE proposal = ${id} AND state <> 'taken' AND (claimed_until IS NULL OR claimed_until <= ${state.instant()}) RETURNING n`,
  )
    ? claim
    : null;
}
/** Writes how a proposal was decided; answers whether it still could be, and was in nobody else's hand: only an open
 *  one is set aside, and one taken up keeps beside that how it had been set aside. */
function decides(state: State, ctx: CallContext, id: string, claim: string | null, decided: Decided): boolean {
  const as = "taken" in decided ? "taken" : "set_aside";
  // By the row, whoever is told what: the taker may not be told why another set it aside, and it stays kept.
  const [row] = state.rows(sql`SELECT decided FROM ${PROPOSAL} WHERE proposal = ${id}`);
  const aside = row === undefined ? null : decisionOf(row).aside;
  const kept = as === "taken" && aside !== null ? { ...decided, aside } : decided;
  return writes(
    state,
    ctx,
    sql`UPDATE ${PROPOSAL} SET state = ${as}, decided = ${JSON.stringify(kept)}, claim = NULL, claimed_until = NULL WHERE proposal = ${id} AND (state = 'open' OR (state = 'set_aside' AND ${as} = 'taken')) AND (claim IS ${claim} OR claimed_until <= ${state.instant()}) RETURNING n`,
  );
}
function writes(state: State, ctx: CallContext, statement: Statement): boolean {
  const done = state.transact(ctx, (tx) => accept(runIn(tx, statement).length > 0));
  return done.ok && done.value;
}
type Took =
  | { readonly took: "search"; readonly registers: readonly RegisterId[] | null; readonly filter: RowFilter }
  | { readonly took: "match"; readonly row: RegisterRow }
  | { readonly took: "watch"; readonly follow: FollowId };

/** Does what a proposal says as the member's own act, which is judged and refused as that act is; only then is the
 *  proposal decided, so that one whose act was refused, or never came to be, stays as it stood. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function acceptRun(
  state: State,
  ctx: CallContext,
  { proposal: id, taken }: Acceptance<C.RegisterProposal>,
): Answered<
  Took,
  | "arguments_malformed"
  | "not_a_session"
  | "capability_missing"
  | "proposal_unknown"
  | "not_joined"
  | C.RegisterProposalRefused
  | ForeignCode
> {
  const may = mayAct(state, ctx, null);
  if (!may.ok) return may;
  if (state.assistedWaits) return refuse("assisted_waits");
  const first = untaken(state, ctx, id);
  if (first === null || !(await groundOf(state, ctx, first.held)).stands) return refuse("proposal_unknown");
  // What is taken up is what the member is told, which may be without why.
  const offered = first.told.proposal;
  const uptake = judgeUptake(REGISTER_WORK, taken);
  if (!uptake.ok) throw new TypeError("register imports: taking up a proposal here vouches for nothing");
  const content = uptake.value.uptake === "as_proposed" ? offered : uptake.value.content;
  const judged = await judge(state, ctx, content, content.why !== offered.why);
  if (!judged.ok) return judged;
  // Another kind, or another project, is another proposal: one that others see would else leave their list for it.
  const isSame =
    content.propose === offered.propose &&
    (content.propose !== "watch" || offered.propose !== "watch" || content.project === offered.project);
  if (!isSame) return refuse("arguments_malformed");
  // Judging it took its time: words that went meanwhile, or that the member may no longer be told, are not taken up.
  const now = untaken(state, ctx, id);
  if (now === null || canonicalJson(now.told.proposal) !== canonicalJson(offered)) return refuse("proposal_unknown");
  const claim = takesInHand(state, ctx, id);
  if (claim === null) return refuse("proposal_unknown");
  let done: Awaited<ReturnType<typeof does>> | null = null;
  try {
    done = await does(state, ctx, judged.value, content);
    if (done.ok) {
      const how = uptakeKept(now.held.proposal, offered, uptake.value);
      decides(state, ctx, id, claim, { taken: how, by: ctx.caller, at: state.instant() });
    }
    return done;
  } finally {
    if (done?.ok !== true)
      writes(state, ctx, sql`UPDATE ${PROPOSAL} SET claim = NULL, claimed_until = NULL WHERE claim = ${claim}`);
  }
}
async function does(
  state: State,
  ctx: CallContext,
  judged: Judged,
  content: C.RegisterProposal,
): Answered<Took, "project_unknown" | "not_joined" | "not_a_session" | "capability_missing" | ForeignCode> {
  const { ops } = state.given;
  if (judged.propose === "search")
    return accept({ took: "search", registers: judged.registers, filter: judged.filter });
  if (judged.propose === "match") {
    const { row, heading, entity } = judged;
    const matched = await call(ops, ctx, matchRow, { row, heading, entity });
    return matched.ok ? accept({ took: "match", row: matched.value.written }) : foreign(matched);
  }
  const project = content.propose === "watch" ? content.project : null;
  const may = mayAct(state, ctx, project);
  if (!may.ok) return may;
  const followed = await call(ops, ctx, followSubject, {
    subject: judged.subject.value,
    settings: { every: "daily", page: "as_served", access: "open", archiveSave: "team_setting" },
    project,
    until: null,
  });
  return followed.ok ? accept({ took: "watch", follow: followed.value.written.follow.follow }) : foreign(followed);
}
/** Another package's refusal, passed on with all it told. */
const foreign = <R extends { readonly ok: false; readonly code: string } & OffendingItems>(refused: R) => ({
  ...refused,
  code: refused.code as ForeignCode,
});

export async function declineRun(
  state: State,
  ctx: CallContext,
  { proposal: id, reason }: SettingAside,
): Answered<
  ProposalSetAside,
  "arguments_malformed" | "not_a_session" | "capability_missing" | "proposal_unknown" | "reason_malformed"
> {
  const may = mayAct(state, ctx, null);
  if (!may.ok) return may as Outcome<never, "not_a_session" | "capability_missing">;
  const first = untaken(state, ctx, id);
  const isOpen = first?.held.state === "open" && (await groundOf(state, ctx, first.held)).stands;
  // Read again after the wait, or a reason would be kept on words that went meanwhile.
  if (!isOpen || untaken(state, ctx, id)?.held.state !== "open") return refuse("proposal_unknown");
  const refused = reason === null ? null : reasonRefused(reason);
  if (refused !== null) return refused;
  const at = state.instant();
  if (!decides(state, ctx, id, null, { by: ctx.caller, at, reason })) return refuse("proposal_unknown");
  return accept({ proposal: id, by: ctx.caller, at, reason });
}

// ---- a row removed ----

/** Up to where the feed of rows was read for what is proposed of them. */
const ROWS_READ = "rows_read_for_proposals";
const FEED_PAGE = 200;
/** The matches proposed that still say something of a row: why one was proposed, set aside, or taken up otherwise. */
const spoken = (state: State): readonly Row[] =>
  state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE json_extract(content, '$.propose') = 'match' AND (ifnull(json_extract(content, '$.why'), '') <> '' OR ifnull(json_extract(decided, '$.reason'), '') <> '' OR ifnull(json_extract(decided, '$.aside.reason'), '') <> '' OR ifnull(json_extract(decided, '$.taken.content.why'), '') <> '')`,
  );
const movedSince = (state: State, limit: number) =>
  rowsMovedAfter(state.given.registers, orNothing<RowMovePosition>(state.kept(ROWS_READ)), limit);
/** Whether rows moved that a proposal may say something of. */
export const isRowOwed = (state: State): boolean => movedSince(state, 1).moved.length > 0 && spoken(state).length > 0;
/** Once a row is removed, takes what was said of it out of each match proposed: why it was proposed, taken up
 *  otherwise, or set aside, any of which may quote it. That it was, by whom and when stays. Answers how many it
 *  emptied. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetRowWords(state: State, ctx: CallContext): number {
  if (!isRowOwed(state)) return 0;
  const { moved, next } = movedSince(state, FEED_PAGE);
  const removed = new Set(moved.flatMap(({ row, did }): string[] => (did === "removed" ? [row] : [])));
  const isGone = (content: C.RegisterProposal | null): boolean =>
    content?.propose === "match" && removed.has(content.row);
  const done = state.transact(ctx, (tx) => {
    let emptied = 0;
    for (const row of spoken(state)) {
      const content = parsed<C.RegisterProposal>(row.content);
      const decided = orNothing<Decided>(row.decided);
      const own = madeOf(decisionOf(row).how);
      if (!isGone(content) && !isGone(own)) continue;
      emptied += 1;
      runIn(
        tx,
        sql`UPDATE ${PROPOSAL} SET content = ${JSON.stringify({ ...content, why: "" })}, decided = ${decided === null ? null : JSON.stringify(wordless(decided))} WHERE n = ${Number(row.n)}`,
      );
    }
    if (next !== null) keepIn(tx, ROWS_READ, JSON.stringify(next));
    return accept(emptied);
  });
  return done.ok ? done.value : 0;
}
const wordless = (decided: Decided): Decided => {
  const silent = reasonless(decided);
  if (!("taken" in silent) || silent.taken.uptake === "as_proposed") return silent;
  const { taken } = silent;
  return { ...silent, taken: { ...taken, content: { ...taken.content, why: "" } } };
};
/** A decision without why a member had set the proposal aside. */
const reasonless = (decided: Decided): Decided => {
  if (!("taken" in decided)) return { ...decided, reason: null };
  return decided.aside === undefined ? decided : { ...decided, aside: { ...decided.aside, reason: null } };
};

// ---- a document that an AI had read expunged ----

/** Removes for good what an AI said in its proposals from an instant on, and why members set them aside, which may quote
 *  it: an open one that is its words goes whole; of any other its row stays, with who did what and when. Where somebody
 *  just has one in hand its row stays too, and takes what that member makes of it. What a member made theirs stays. */
// canon:2fvj3r — Expunging
export const forgetProposedWords = (state: State): WordsForgetter =>
  forgetsWords({
    store: state.given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, { take, put }) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PROPOSAL} WHERE by_actor = ${by} AND machine = 1 AND made >= ${from} ORDER BY n`,
      )) {
        const key = { proposal: String(row.proposal) };
        const said = parsed<C.RegisterProposal | null>(row.content);
        const decided = orNothing<Decided>(row.decided);
        const left = said === null ? null : leftOf(said, decisionOf(row).how);
        if (said !== null && left === null && decided === null && row.claim === null) {
          take(PROPOSAL, key);
          continue;
        }
        const silent = decided === null ? null : reasonless(decided);
        const now = { content: canonicalJson(left), decided: silent === null ? null : canonicalJson(silent) };
        if (now.content === canonicalJson(said) && (decided === null || now.decided === canonicalJson(decided)))
          continue;
        put(PROPOSAL, key, row, now);
      }
    },
  });
