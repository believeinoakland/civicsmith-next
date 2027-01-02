// What is proposed for an action, held apart until a member decides; one set aside may be taken up later. How a proposal stands is the table in `state.ts`.
import { lawLevels } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type ForeignCode, type OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { append, type Row, sql } from "@civicsmith/kernel-store";
import {
  askForWork,
  type DraftMark,
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type ProposalsAsked,
  type Proposed,
  parseDraftMark,
  proposalsTold,
  type SetAside,
  type SettingAside,
  type Uptake,
  uptakeKept,
  withoutFreeWords,
} from "@civicsmith/kernel-work";
import {
  ACTION_MAX,
  ACTION_TEXT_MAX,
  type ActionId,
  type ChangeIn,
  changeIn,
  deedsOf,
  kindNow,
  type Reason,
  type Wording,
} from "@civicsmith/slice-action";
import { dueDate, progressionOf } from "@civicsmith/substrate-calendar";
import { entityOf } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import { knownBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { basisKnown, citesOutside, citesRead, isFormed, namedIn } from "./basis.ts";
import { ACTION_FREE_WORDS, ACTION_WORK, type CodesOf } from "./declare.ts";
import { Eyes, isToldOf } from "./eyes.ts";
import { readingAll, wentTo } from "./gone.ts";
import { actionWhole } from "./page.ts";
import { actRefused, isSession, runIn, type State } from "./state.ts";
import { CLOCK, PROPOSAL, PROPOSED, TAKEN } from "./tables.ts";
import { accept, asJson, type Field, inField, jsonOf, limitOf, must, refuse, textOf } from "./values.ts";
import { judgeStating, stateIn, wordsRefused } from "./write.ts";

// ---- whether what is proposed could be done ----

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
 *  again whenever one is read or decided on, since what it names may be gone or be kept from whoever asks. Where it may be
 *  silent, as a machine may, a reason or a note may be a text of nothing. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
function judged(eyes: Eyes, proposal: C.ActionProposal, maybeSilent: boolean): Judged {
  const { state, ctx } = eyes;
  const { entities, norms, actions, calendar } = state.given;
  const action = eyes.sight(proposal.action) === "sees" ? eyes.action(proposal.action) : null;
  if (action === null) return refuse("action_unknown");
  const own = kindNow(actions, action.kind)?.own ?? null;
  const isSilent = (words: string) => maybeSilent && words === "";
  if ("why" in proposal && !isSilent(proposal.why)) {
    const why = wordsRefused("why", plain(proposal.why), ACTION_TEXT_MAX.long);
    if (why !== null) return why;
  }
  switch (proposal.propose) {
    case "tier":
      return accept(true);
    case "laws": {
      const spelled = proposal.laws.map((one) =>
        "law" in one ? [one.law] : [one.level, one.citation.trim(), one.norm],
      );
      const wrong = listRefused("laws", spelled, ACTION_MAX.laws);
      if (wrong !== null) return wrong;
      for (const one of proposal.laws) {
        if ("law" in one) {
          if (!action.laws.some(({ law }) => law === one.law)) return refuse("law_missing", inField("laws"));
          continue;
        }
        const { level, citation, norm } = one;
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
        const flow = progressionOf(calendar, progression);
        if (!flow.ok) return refuse("progression_unknown", inField("progression"));
        if (!flow.value.stages.some(({ key }) => key === stage)) return refuse("stage_unknown", inField("stage"));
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
        const noted = note === null || isSilent(note) ? null : wordsRefused("note", plain(note), ACTION_TEXT_MAX.note);
        if (noted !== null) return noted;
      }
      return accept(true);
    }
  }
}

type Seeing = (eyes: Eyes) => boolean;
/** What a proposal names beside its action, each as what tells whether some eyes find it there: by what `judged` refuses
 *  as unknown, or as on the action no more. */
function* namedBy(proposal: C.ActionProposal): Generator<Seeing> {
  const { action } = proposal;
  const law =
    (key: string): Seeing =>
    (eyes) =>
      eyes.action(action)?.laws.some((one) => one.law === key) === true;
  const entry =
    (id: string): Seeing =>
    (eyes) => {
      const held = eyes.entry(id);
      return held !== null && held.action === action && held.stands;
    };
  switch (proposal.propose) {
    case "tier":
      return;
    case "laws":
      for (const one of proposal.laws)
        if ("law" in one) yield law(one.law);
        else if (one.norm !== null) {
          const norm = one.norm as Parameters<typeof normOf>[2];
          yield ({ state, ctx }) => normOf(state.given.norms, ctx, norm).ok;
        }
      return;
    case "seeks":
      for (const { progression, of } of proposal.seeks) {
        yield ({ state }) => progressionOf(state.given.calendar, progression).ok;
        yield ({ state, ctx }) => entityOf(state.given.entities, ctx, of).ok;
      }
      return;
    case "clock": {
      const basis = proposal.basis as C.ClockBasis;
      const { document, said } = namedIn(basis);
      if (proposal.entry !== null) yield entry(proposal.entry);
      if (proposal.law !== null) yield law(proposal.law);
      if (said !== null) yield entry(said);
      if (document !== null) yield (eyes) => eyes.sees(document);
      if (basis.basis !== "other_side")
        yield ({ state, ctx }) => {
          const counted = dueDate(state.given.calendar, ctx, basis);
          return counted.ok || counted.code === "when_stale";
        };
      return;
    }
    case "layout":
      yield entry(proposal.entry);
      for (const { claim } of proposal.claims)
        yield (eyes) =>
          eyes.action(action)?.rests.some(({ on }) => "question" in on && (on.question as string) === claim) === true;
  }
}
/** Every proposal for an action whose words are held, open, set aside or taken up since, that names something since gone,
 *  so that not even whoever sees the whole record is told of it, and of which the call may see all the rest and be told
 *  whatever words it holds. What is hidden from the call alone is no such thing. A machine's that says nothing is judged
 *  as one that does, or that it went would tell the two apart. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function proposalsOfGone(eyes: Eyes, action: string) {
  const { state, ctx } = eyes;
  const whole = new Eyes(state, state.given.whole());
  const readsAll = readingAll(state, ctx);
  return state
    .rows(
      sql`SELECT p.*, d.content, d.why, d.made, d.is_left FROM ${PROPOSAL} p JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.action = ${action} ORDER BY p.n`,
    )
    .filter((row) => {
      if (!readsAll(row)) return false;
      const unseen = [...namedBy(jsonOf<C.ActionProposal>(row.content))].filter((isSeenBy) => !isSeenBy(eyes));
      return unseen.length > 0 && unseen.every((isSeenBy) => !isSeenBy(whole));
    })
    .map((row) => String(row.proposal));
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

/** What is proposed, with the passage that a date's basis cites as its place was read, and the event that it is counted
 *  from by the id that the call knows that by. Of a basis of no shape both are left to whoever judges it. */
function placed(state: State, ctx: CallContext, proposal: C.ActionProposal): C.ActionProposal {
  if (proposal.propose !== "clock") return proposal;
  const basis = citesRead(proposal.basis) as C.ClockBasis;
  return { ...proposal, basis: isFormed(basis) ? basisKnown({ state, ctx }, basis) : basis };
}

export async function proposeRun(
  state: State,
  ctx: CallContext,
  { request, proposal: given }: Proposed<C.ActionProposal>,
) {
  const sent = { request, proposal: placed(state, ctx, given) };
  return state.transact(ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const could = judged(eyes, sent.proposal, ctx.class === "assistant");
    if (!could.ok) return could;
    const outside = sent.proposal.propose === "clock" ? citesOutside(eyes, sent.proposal.basis) : null;
    if (outside !== null) return outside;
    const proposal = newProposalId(state.given.work);
    const { action } = sent.proposal;
    // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
    const machine = ctx.class === "assistant" ? 1 : 0;
    const project = machine === 1 && ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (proposal, action, machine, request, by_actor, at, state, project) VALUES (${proposal}, ${action}, ${machine}, ${sent.request}, ${ctx.caller}, ${state.instant()}, 'held', ${project})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSED} (proposal, action, content) VALUES (${proposal}, ${action}, ${canonicalJson(asJson(withoutSilent(sent.proposal)))})`,
    );
    return accept({ proposal });
  });
}

type Held = OpenProposal<C.ActionProposal>;
type Decided = Omit<SetAside, "reason">;
const heldIn = (row: Row): Held =>
  ({
    ...{ id: row.proposal, request: textOf(row.request), by: row.by_actor, at: row.at },
    proposal: jsonOf<C.ActionProposal>(row.content),
    machine: Number(row.machine) === 1,
    ...(row.aside === null ? {} : { aside: { ...jsonOf<Decided>(row.aside), reason: textOf(row.why) } }),
    ...(row.taken === null ? {} : { taken: jsonOf<Decided>(row.taken) }),
  }) as unknown as Held;
/** What is proposed, without each note that is a text of nothing: whether the machine said none or the call isn't told it,
 *  there is none. */
const withoutSilent = (proposal: C.ActionProposal): C.ActionProposal =>
  proposal.propose === "layout"
    ? { ...proposal, claims: proposal.claims.map((one) => (one.note === "" ? { ...one, note: null } : one)) }
    : proposal;
/** That a member took it up in an edit, as a call is told it that may not see what that names: no word of it is theirs. */
const UNTOLD: Uptake<JsonValue> = { uptake: "own_words", content: null };
/** What tells each proposal whose words are held, by its row, of one answer to a call: `null` where that may not be told of
 *  it, by the project of its run or since what the machine's words rest on is kept from the call and they are what is
 *  proposed; else as `proposalsTold` tells it, what a member left as it was in an edit being theirs only to whoever sees all
 *  that this names. What a hold kept as somebody removed the rest of one is as gone to the call, until it may be told all
 *  of it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function tellingTo(state: State, ctx: CallContext): (row: Row) => Held | null {
  const told = proposalsTold(state.given.work, ctx, ACTION_FREE_WORDS);
  const readsAll = readingAll(state, ctx);
  const eyes = new Eyes(state, ctx);
  /** Whether the call knew the event that a date is proposed to be counted from, as that was proposed (`knownBy`). */
  const knewEvent = (row: Row): boolean => {
    const proposal = jsonOf<C.ActionProposal>(row.content);
    const { event } = proposal.propose === "clock" ? namedIn(proposal.basis as C.ClockBasis) : { event: null };
    return event === null || knownBy(state.given.time, ctx, event, String(row.at) as Instant).length > 0;
  };
  // An edit may name what the call may not see, or what is gone since: it isn't told what a member made theirs by that.
  const madeTo = (row: Row): Uptake<JsonValue> | null => {
    const made = row.made === null ? null : jsonOf<Uptake<JsonValue>>(row.made);
    if (made === null || !("content" in made)) return made;
    const named = [...namedBy(made.content as unknown as C.ActionProposal)];
    return named.every((isSeenBy) => isSeenBy(eyes)) ? made : UNTOLD;
  };
  return (row) => {
    if (!isToldOf(ctx, row) || !knewEvent(row)) return null;
    if (Number(row.machine) === 1 && !readsAll(row) && Number(row.is_left) === 1) return null;
    const held = heldIn(row) as Held & { readonly proposal: JsonValue };
    const one = told(held, held, madeTo(row));
    return one === null ? null : { ...one, proposal: withoutSilent(one.proposal) };
  };
}
/** Whether a proposal, as a call is told it, says anything in words: a machine's own, a member's, or why it was set aside.
 *  Where it says none, the machine gave none or the call isn't told them, and neither is told from the other. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function saysWords({ proposal, aside }: Held): boolean {
  const said = asJson(proposal);
  return withoutFreeWords(ACTION_FREE_WORDS, said) !== said || (aside?.reason ?? "") !== "";
}

/** One that is to be decided on, open or set aside, whose words are held: as the call is told it, `null` where it may not
 *  be; and what it says as it is held. */
function heldNow(state: State, ctx: CallContext, proposal: string) {
  const [row] = state.rows(
    sql`SELECT p.*, d.content, d.why, d.made, d.is_left FROM ${PROPOSAL} p JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.proposal = ${proposal} AND p.state <> 'taken'`,
  );
  const held = row === undefined ? null : tellingTo(state, ctx)(row);
  return row === undefined || held === null ? null : { held, whole: withoutSilent(heldIn(row).proposal) };
}

/** Whether a proposal is about one of the ids asked: the project of its action, as far as the call sees that; or what the run
 *  that sent it was over, which work judges. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const isAbout = (eyes: Eyes, about: readonly string[] | null, row: Row): boolean => {
  const project = eyes.action(String(row.action))?.project ?? null;
  const isOfActions = project !== null && about?.includes(project) === true && isToldOf(eyes.ctx, { project });
  const made = { by: String(row.by_actor), project: textOf(row.project) };
  return isOfActions || isMadeAbout(eyes.state.given.work, eyes.ctx, made, about);
};

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function openRun(
  state: State,
  ctx: CallContext,
  { request, after, limit, aside = false, about = null }: ProposalsAsked,
) {
  const eyes = new Eyes(state, ctx);
  const told = tellingTo(state, ctx);
  // One taken up while it was open has no words left here, which could be kept from the call; any other without words, one
  // set aside before it was taken up too, had them removed, and is a place only for whoever may know that.
  const isPlace = (row: Row): boolean => {
    if (row.content !== null && told(row) !== null) return true;
    return row.state === "taken" && row.aside === null ? isToldOf(ctx, row) : wentTo(state, ctx)(row);
  };
  const [from] = (
    after === null
      ? []
      : state.rows(
          sql`SELECT p.*, d.content, d.why, d.made, d.is_left FROM ${PROPOSAL} p LEFT JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.proposal = ${after}`,
        )
  ).filter(isPlace);
  const held = state
    .rows(
      sql`SELECT p.*, d.content, d.why, d.made, d.is_left FROM ${PROPOSAL} p JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE iif(${aside ? 1 : 0}, p.aside IS NOT NULL, p.state = 'held') AND p.n > ${Number(from?.n ?? 0)} ORDER BY p.n`,
    )
    .filter((row) => (request === null || row.request === request) && isAbout(eyes, about, row))
    .flatMap((row) => told(row) ?? []);
  return accept(held.filter((one) => judged(eyes, one.proposal, one.machine).ok).slice(0, limitOf(limit, 200)));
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
      ? proposal.laws.flatMap((one) => ("citation" in one ? one.citation : []))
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
      return {
        set: "laws",
        laws: proposal.laws.map((one) => ("law" in one ? one : { ...one, citation: marked(one.citation) })),
      };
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

type Accepting = {
  readonly proposal: string;
  readonly taken: Uptake<C.ActionProposal>;
  readonly seen: string;
  readonly reason: Reason | null;
};
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:6yerxn — A member takes every act that commits the team
export async function acceptRun(state: State, ctx: CallContext, { proposal, taken: given, seen, reason }: Accepting) {
  const taken = "content" in given ? { ...given, content: placed(state, ctx, given.content) } : given;
  const done = state.transact(ctx, (tx) => {
    if (!isSession(ctx)) return refuse("not_a_session");
    if (!state.given.contribute(ctx)) return refuse("capability_missing");
    const found = heldNow(state, ctx, proposal);
    if (found === null) return refuse("proposal_unknown");
    // What is taken up is what the member was told.
    const { held, whole } = found;
    if (!judged(new Eyes(state, ctx), held.proposal, held.machine).ok) return refuse("proposal_unknown");
    const { action, propose } = held.proposal;
    const refused = actRefused(state, ctx, action);
    if (refused !== null) return refuse(refused);
    must(judgeUptake(ACTION_WORK, taken), "how a proposal is taken up");
    const content = "content" in taken ? taken.content : held.proposal;
    // What is taken up in its place is of the same thing about the same action.
    if (content.action !== action || content.propose !== propose) return refuse("arguments_malformed");
    const kept = uptakeKept(asJson(whole), asJson(held.proposal), taken as unknown as Uptake<JsonValue>);
    const marked = markedBy(held, taken);
    let wroteIt = (): string | null =>
      must(deedsOf(state.given.actions, ctx, action as ActionId, null, 1), "an action's history")[0]?.act ?? null;
    if (content.propose === "clock") {
      if (reason !== null) return refuse("arguments_malformed");
      const { entry, says, basis, owedBy, law } = content;
      const states = { says: marked(says), basis, owedBy, law, proposed: null };
      const from =
        taken.uptake === "own_words" ? {} : { from: held.machine ? ("machine" as const) : ("member" as const) };
      const stated = stateIn(state, tx, ctx, { action, entry, states, ...from });
      if (!stated.ok) return stated;
      wroteIt = () => textOf(runIn(tx, sql`SELECT act FROM ${CLOCK} WHERE clock = ${stated.value}`)[0]?.act);
    } else {
      const change = changeOf(content, marked);
      const changed = changeIn(state.given.actions, tx, ctx, { action, seen, change, reason });
      if (!changed.ok) return narrowed(changed);
    }
    if (held.aside === undefined) {
      runIn(tx, sql`UPDATE ${PROPOSAL} SET state = 'taken' WHERE proposal = ${proposal}`);
      // Its words are the member's now, held where they were written: a copy kept here would outlive their removal there.
      runIn(tx, sql`DELETE FROM ${PROPOSED} WHERE proposal = ${proposal}`);
    } else {
      // One set aside before is still told of with both acts, so its words stay, and go with those of the act that wrote
      // them on the action (`expunging.ts`).
      const by = JSON.stringify({ by: ctx.caller, at: state.instant() } satisfies Decided);
      runIn(
        tx,
        sql`UPDATE ${PROPOSAL} SET state = 'taken', taken = ${by}, wrote = ${wroteIt()} WHERE proposal = ${proposal}`,
      );
      runIn(tx, sql`UPDATE ${PROPOSED} SET made = ${JSON.stringify(kept)} WHERE proposal = ${proposal}`);
    }
    const project = new Eyes(state, ctx).action(action)?.project ?? null;
    must(
      append(tx, TAKEN, {
        ...{ proposal, action, project, propose, machine: held.machine ? 1 : 0, uptake: kept.uptake },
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
  | "statement_unknown"
  | "no_statement"
  | "breach_needs_office"
  | "day_malformed";
const narrowed = (refused: Changed) => refused as Changed & { readonly code: Exclude<Changed["code"], Never> };

export async function setAsideRun(state: State, ctx: CallContext, { proposal, reason }: SettingAside) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  return state.transact(ctx, (tx) => {
    const held = heldNow(state, ctx, proposal)?.held ?? null;
    // One set aside already is not open: the first setting aside stays.
    // Whoever may not act on its action may not decide on it either, and is told no more than that there is none.
    const isOpen =
      held !== null &&
      held.aside === undefined &&
      judged(new Eyes(state, ctx), held.proposal, held.machine).ok &&
      actRefused(state, ctx, held.proposal.action) === null;
    if (!isOpen) return refuse("proposal_unknown");
    const by = { by: ctx.caller, at: state.instant() };
    runIn(tx, sql`UPDATE ${PROPOSAL} SET state = 'aside', aside = ${JSON.stringify(by)} WHERE proposal = ${proposal}`);
    if (reason !== null) runIn(tx, sql`UPDATE ${PROPOSED} SET why = ${reason} WHERE proposal = ${proposal}`);
    return accept({ proposal, ...by, reason });
  });
}
