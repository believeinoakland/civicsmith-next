// What is proposed for an action, held apart until a member decides. How a proposal stands is the table in `state.ts`.
import { lawLevels } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode, type OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  type DraftMark,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type OpenProposalsAsked,
  type Proposed,
  parseDraftMark,
  type SettingAside,
  type Uptake,
} from "@civicsmith/kernel-work";
import { ACTION_MAX, ACTION_TEXT_MAX, type ChangeIn, changeIn, kindNow, type Wording } from "@civicsmith/slice-action";
import { readProgression } from "@civicsmith/substrate-calendar";
import { entityOf } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { ACTION_WORK, type CodesOf } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { actionWhole } from "./page.ts";
import { actRefused, isSession, runIn, type State } from "./state.ts";
import { PROPOSAL, PROPOSED, TAKEN } from "./tables.ts";
import { accept, asJson, type Field, inField, jsonOf, limitOf, must, refuse, textOf } from "./values.ts";
import { judgeStating, stateIn, wordsRefused } from "./write.ts";

// ---- whether what is proposed could be done ----

/** The flows that records are sought for, each with the keys of its stages, or `null` for none such. */
type Flows = ReadonlyMap<string, readonly string[] | null>;
/** Reads the flows that some proposals name. A definition has to be waited for, so it comes before any transaction. */
async function flowsOf(state: State, ctx: CallContext, proposals: readonly C.ActionProposal[]): Promise<Flows> {
  const named = proposals.flatMap((one) =>
    one.propose === "seeks" ? one.seeks.slice(0, ACTION_MAX.seeks).map(({ progression }) => progression) : [],
  );
  const flows = new Map<string, readonly string[] | null>();
  for (const key of new Set(named)) {
    const read = await call(state.given.ops, ctx, readProgression, { key, version: null });
    flows.set(key, read.ok ? read.value.stages.map((stage) => stage.key) : null);
  }
  return flows;
}

type ProposedRefused = Exclude<CodesOf<typeof C.proposeForAction>, "arguments_malformed">;
type Judged = Outcome<true, ProposedRefused, OffendingItems>;
/** Why a list can't be kept, or `null`: it holds more than its bound, or one thing twice. */
function listRefused(field: Field, spelled: readonly JsonValue[], bound: number) {
  const size = spelled.length;
  if (size > bound) return refuse("too_many", inField(field, { size, bound }));
  return new Set(spelled.map((one) => canonicalJson(one))).size < size ? refuse("too_many", inField(field)) : null;
}
const plain = (words: string): Wording => ({ words, drafted: null });

/** Judges what is proposed as the call sees the record now, and writes nothing. It is asked as a proposal is held, and
 *  again whenever one is read or decided on, since what it names may be gone or be kept from whoever asks. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
function judged(eyes: Eyes, proposal: C.ActionProposal, flows: Flows): Judged {
  const { state, ctx } = eyes;
  const { entities, norms, actions } = state.given;
  const action = eyes.sight(proposal.action) === "sees" ? eyes.action(proposal.action) : null;
  if (action === null) return refuse("action_unknown");
  const own = kindNow(actions, action.kind)?.own ?? null;
  if ("why" in proposal) {
    const why = wordsRefused("why", plain(proposal.why), ACTION_TEXT_MAX.long);
    if (why !== null) return why;
  }
  switch (proposal.propose) {
    case "tier":
      return accept(true);
    case "laws": {
      const spelled = proposal.laws.map(({ level, citation, norm }) => [level, citation.trim(), norm]);
      const wrong = listRefused("laws", spelled, ACTION_MAX.laws);
      if (wrong !== null) return wrong;
      for (const { level, citation, norm } of proposal.laws) {
        if (!lawLevels.includes(level)) return refuse("level_unknown", inField("level"));
        const cited = wordsRefused("citation", plain(citation), ACTION_TEXT_MAX.name);
        if (cited !== null) return cited;
        if (norm !== null && !normOf(norms, ctx, norm as Parameters<typeof normOf>[2]).ok)
          return refuse("norm_unknown", inField("norm"));
      }
      return accept(true);
    }
    case "seeks": {
      if (own !== "records_request") return refuse("not_for_this_kind", inField("seeks"));
      const spelled = proposal.seeks.map(({ progression, of, stage }) => [progression, of, stage]);
      const wrong = listRefused("seeks", spelled, ACTION_MAX.seeks);
      if (wrong !== null) return wrong;
      for (const { progression, of, stage } of proposal.seeks) {
        const stages = flows.get(progression) ?? null;
        if (stages === null) return refuse("progression_unknown", inField("progression"));
        if (!stages.includes(stage)) return refuse("stage_unknown", inField("stage"));
        if (!entityOf(entities, ctx, of).ok) return refuse("entity_unknown", inField("of"));
      }
      return accept(true);
    }
    case "clock": {
      const { entry, says, basis, owedBy, law } = proposal;
      const states = { says: plain(says), basis, owedBy, law, proposed: null };
      const stated = judgeStating(eyes, { action: proposal.action, entry, states });
      return stated.ok ? accept(true) : stated;
    }
    // canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
    case "layout": {
      const reply = eyes.entry(proposal.entry);
      if (reply === null || reply.action !== action.action || !reply.stands)
        return refuse("entry_unknown", inField("entry"));
      if (reply.is !== "received" || own !== "request_for_comment") return refuse("not_a_reply_to_comment");
      const wrong = listRefused(
        "claims",
        proposal.claims.map(({ claim }) => claim),
        ACTION_MAX.claims,
      );
      if (wrong !== null) return wrong;
      const claims = action.rests.flatMap(({ on }) => ("question" in on ? [on.question as string] : []));
      for (const { claim, note } of proposal.claims) {
        if (!claims.includes(claim)) return refuse("claim_unknown", inField("claims"));
        const noted = note === null ? null : wordsRefused("note", plain(note), ACTION_TEXT_MAX.note);
        if (noted !== null) return noted;
      }
      return accept(true);
    }
  }
}

// ---- asking for it, and holding what comes ----

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askAboutRun(
  state: State,
  ctx: CallContext,
  { action, about }: { readonly action: string; readonly about: C.ActionProposal["propose"] },
) {
  const refused = actRefused(state, ctx, action);
  if (refused !== null) return refuse(refused);
  const { action: subject } = must(actionSeen(new Eyes(state, ctx), action), "an action just seen");
  const asked = await askForWork(state.given.work, ctx, ACTION_WORK, { action, about }, subject);
  return asked.ok ? accept({ request: asked.value.request as string }) : refuse(asked.code as string as ForeignCode);
}
const actionSeen = (eyes: Eyes, id: string) => {
  const action = eyes.action(id);
  return action === null ? refuse("action_unknown") : accept(action);
};

export async function proposeRun(state: State, ctx: CallContext, sent: Proposed<C.ActionProposal>) {
  const flows = await flowsOf(state, ctx, [sent.proposal]);
  return state.transact(ctx, (tx) => {
    const could = judged(new Eyes(state, ctx), sent.proposal, flows);
    if (!could.ok) return could;
    const proposal = newProposalId(state.given.work);
    const { action } = sent.proposal;
    // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
    const machine = ctx.class === "assistant" ? 1 : 0;
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (proposal, action, machine, request, by_actor, at, state) VALUES (${proposal}, ${action}, ${machine}, ${sent.request}, ${ctx.caller}, ${state.instant()}, 'held')`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSED} (proposal, action, content) VALUES (${proposal}, ${action}, ${canonicalJson(asJson(sent.proposal))})`,
    );
    return accept({ proposal });
  });
}

type Held = OpenProposal<C.ActionProposal> & { readonly n: number };
const heldIn = (row: Row): Held =>
  ({
    ...{ n: Number(row.n), id: row.proposal, request: textOf(row.request), by: row.by_actor, at: row.at },
    proposal: jsonOf<C.ActionProposal>(row.content),
    machine: Number(row.machine) === 1,
  }) as unknown as Held;
const heldNow = (state: State, proposal: string): Held | null => {
  const [row] = state.rows(
    sql`SELECT p.*, d.content FROM ${PROPOSAL} p JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.proposal = ${proposal} AND p.state = 'held'`,
  );
  return row === undefined ? null : heldIn(row);
};

export async function openRun(state: State, ctx: CallContext, { request, after, limit }: OpenProposalsAsked) {
  const [from] = after === null ? [] : state.rows(sql`SELECT n FROM ${PROPOSAL} WHERE proposal = ${after}`);
  const held = state
    .rows(
      sql`SELECT p.*, d.content FROM ${PROPOSAL} p JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.state = 'held' AND p.n > ${Number(from?.n ?? 0)} ORDER BY p.n`,
    )
    .map(heldIn)
    .filter((one) => request === null || one.request === request);
  const flows = await flowsOf(
    state,
    ctx,
    held.map((one) => one.proposal),
  );
  const eyes = new Eyes(state, ctx);
  return accept(
    held
      .filter((one) => judged(eyes, one.proposal, flows).ok)
      .slice(0, limitOf(limit, 200))
      .map(({ n: _, ...open }) => open),
  );
}

// ---- deciding on it ----

/** The mark that words taken up carry: that they began as the machine's draft, and whether the member changed them;
 *  none where a member proposed them or wrote their own. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const markedBy = (held: Held, { uptake }: Uptake<C.ActionProposal>) => {
  const began = new Set(textsIn(held.proposal));
  return (words: string): Wording => {
    if (!held.machine || uptake === "own_words") return plain(words);
    const draft = held.id.replace(/^proposal-/, "draft-");
    const mark = must(parseDraftMark({ draft, edited: !began.has(words.trim()) }), "a proposal's mark");
    return { words, drafted: mark as DraftMark };
  };
};
/** The words a proposal would put on an action. */
function textsIn(proposal: C.ActionProposal): readonly string[] {
  const texts =
    proposal.propose === "laws"
      ? proposal.laws.map(({ citation }) => citation)
      : proposal.propose === "layout"
        ? proposal.claims.flatMap(({ note }) => note ?? [])
        : proposal.propose === "clock"
          ? [proposal.says]
          : [];
  return texts.map((one) => one.trim());
}
type Change = Exclude<C.ActionProposal, { readonly propose: "clock" }>;
/** The change of the action by which what is proposed is taken up. */
function changeOf(proposal: Change, marked: (words: string) => Wording): ChangeIn {
  switch (proposal.propose) {
    case "laws":
      return { set: "laws", laws: proposal.laws.map((law) => ({ ...law, citation: marked(law.citation) })) };
    case "tier":
      return { set: "tier", tier: proposal.tier };
    case "seeks":
      return { set: "seeks", seeks: proposal.seeks };
    case "layout":
      return {
        set: "layout",
        entry: proposal.entry,
        claims: proposal.claims.map((one) => ({ ...one, note: one.note === null ? null : marked(one.note) })),
      };
  }
}
const decide = (tx: Transaction, proposal: string, as: "taken" | "aside"): void =>
  void runIn(tx, sql`UPDATE ${PROPOSAL} SET state = ${as} WHERE proposal = ${proposal}`);

type Accepting = {
  readonly proposal: string;
  readonly taken: Uptake<C.ActionProposal>;
  readonly seen: string;
  readonly reason: Wording | null;
};
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:6yerxn — A member takes every act that commits the team
export async function acceptRun(state: State, ctx: CallContext, { proposal, taken, seen, reason }: Accepting) {
  const before = heldNow(state, proposal);
  const flows = before === null ? new Map() : await flowsOf(state, ctx, [before.proposal]);
  const done = state.transact(ctx, (tx) => {
    if (!isSession(ctx)) return refuse("not_a_session");
    if (!state.given.contribute(ctx)) return refuse("capability_missing");
    const held = heldNow(state, proposal);
    if (held === null || !judged(new Eyes(state, ctx), held.proposal, flows).ok) return refuse("proposal_unknown");
    const { action, propose } = held.proposal;
    const refused = actRefused(state, ctx, action);
    if (refused !== null) return refuse(refused);
    must(judgeUptake(ACTION_WORK, taken), "how a proposal is taken up");
    const content = "content" in taken ? taken.content : held.proposal;
    // What is taken up in its place is of the same thing about the same action.
    if (content.action !== action || content.propose !== propose) return refuse("arguments_malformed");
    const marked = markedBy(held, taken);
    if (content.propose === "clock") {
      if (reason !== null) return refuse("arguments_malformed");
      const { entry, says, basis, owedBy, law } = content;
      const states = { says: marked(says), basis, owedBy, law, proposed: null };
      const from =
        taken.uptake === "own_words" ? {} : { from: held.machine ? ("machine" as const) : ("member" as const) };
      const stated = stateIn(state, tx, ctx, { action, entry, states, ...from });
      if (!stated.ok) return stated;
    } else {
      const change = changeOf(content, marked);
      const changed = changeIn(state.given.actions, tx, ctx, { action, seen, change, reason });
      if (!changed.ok) return narrowed(changed);
    }
    decide(tx, proposal, "taken");
    // Its words are the member's now, held where they were written: a copy kept here would outlive their removal there.
    runIn(tx, sql`DELETE FROM ${PROPOSED} WHERE proposal = ${proposal}`);
    const project = new Eyes(state, ctx).action(action)?.project ?? null;
    must(
      append(tx, TAKEN, {
        ...{ proposal, action, project, propose, machine: held.machine ? 1 : 0, uptake: taken.uptake },
        ...{ by_actor: ctx.caller, at: state.instant() },
      }),
      "how a proposal was taken up",
    );
    return accept(action);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept({ action: must(await actionWhole(state, ctx, done.value), "an action just changed") });
}
type Changed = Extract<ReturnType<typeof changeIn>, { readonly ok: false }>;
/** The codes of a change that nothing here can propose. */
type Never =
  | "contact_unknown"
  | "addressee_refused"
  | "addressee_fixed"
  | "determination_unknown"
  | "success_unknown"
  | "question_unknown"
  | "document_unknown"
  | "breach_ungrounded"
  | "breach_needs_office"
  | "day_malformed";
const narrowed = (refused: Changed) => refused as Changed & { readonly code: Exclude<Changed["code"], Never> };

export async function setAsideRun(state: State, ctx: CallContext, { proposal, reason }: SettingAside) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const before = heldNow(state, proposal);
  const flows = before === null ? new Map() : await flowsOf(state, ctx, [before.proposal]);
  return state.transact(ctx, (tx) => {
    const held = heldNow(state, proposal);
    // Whoever may not act on its action may not decide on it either, and is told no more than that there is none.
    const isOpen =
      held !== null &&
      judged(new Eyes(state, ctx), held.proposal, flows).ok &&
      actRefused(state, ctx, held.proposal.action) === null;
    if (!isOpen) return refuse("proposal_unknown");
    decide(tx, proposal, "aside");
    if (reason !== null) runIn(tx, sql`UPDATE ${PROPOSED} SET why = ${reason} WHERE proposal = ${proposal}`);
    return accept({ proposal, by: ctx.caller, at: state.instant(), reason });
  });
}
