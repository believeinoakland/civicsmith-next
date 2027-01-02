// Judging a pair: what whoever judges it is shown, the asking for it, and a judgment held as a candidate; and a
// member's own word that two things conflict, which needs neither a key nor an AI.
import type { ArgumentsMalformed, CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, type ForeignCode, sightWithin } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { askForWork, newProposalId, type Proposed } from "@civicsmith/kernel-work";
import {
  type CandidateId,
  type CandidateRaised,
  candidateToActOn,
  type JudgmentLabel,
  keepAct,
  type QuoteAbsent,
  raiseCandidate,
  type Side,
  type SideAsked,
  type SideShown,
  type SidesOne,
  type SideUnknown,
  type TextMalformed,
} from "@civicsmith/slice-contradiction";
import { entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { JUDGMENT_WORK } from "./declare.ts";
import { KEYS_AWAITING_TEST } from "./keys.ts";
import { PAIRS_MAX } from "./limits.ts";
import { isTested } from "./measured.ts";
import { type Answer, accept, type Judged, passOn, refuse } from "./outcome.ts";
import { type Formed, formedBy } from "./pairing.ts";
import { Reads } from "./reads.ts";
import { askedOf, isTeams } from "./sides.ts";
import { ActsState, actRefused, positionRefused } from "./state.ts";

type Worded = SideShown & { readonly words: string };
/** The pair a key forms for the call now of two sides as they were asked for, with what each says; `null` where it
 *  forms none, or no words of a side can be given to judge it by. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
async function toJudge(
  reads: Reads,
  asked: C.PairAsked,
): Promise<{ readonly formed: Formed; readonly a: Worded; readonly b: Worded } | null> {
  if (KEYS_AWAITING_TEST.includes(asked.key)) return null;
  const formed = await formedBy(reads, asked);
  if (formed === null) return null;
  const worded = async (side: Side): Promise<Worded | null> => {
    const shown = await reads.side(side);
    return shown === null || shown.words === null ? null : { ...shown, words: shown.words };
  };
  const [a, b] = [await worded(formed.a), await worded(formed.b)];
  return a === null || b === null ? null : { formed, a, b };
}

// ---- what is judged ----

// canon:qtt0qv — The judgment sees only the two sides and their immediate context
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
const judgedSide = (side: Side, shown: Worded, role: C.JudgedSide["role"]): C.JudgedSide => ({
  side: askedOf(side),
  words: shown.words,
  ...(shown.date !== null && "value" in shown.date ? { date: shown.date.value.value } : {}),
  ...(shown.kind !== null && "value" in shown.kind ? { kind: shown.kind.value } : {}),
  ...(shown.standing !== null && "value" in shown.standing ? { standing: shown.standing.value } : {}),
  ...(role === undefined ? {} : { role }),
  ...(shown.readInPart ? { inPart: true } : {}),
});
// canon:8ghvb1 — Undetermined is a first-class answer
async function throughWords(
  reads: Reads,
  { through }: Formed,
): Promise<Pick<C.PairToJudge, "through" | "throughInPart">> {
  if ("question" in through) return { through: reads.question(through.question)?.words ?? null };
  if ("entity" in through) {
    const read = entityOf(reads.state.given.entities, reads.ctx, through.entity);
    return { through: read.ok ? read.value.label : null };
  }
  const shown = await reads.side({ passage: through.passage });
  return { through: shown?.words ?? null, ...(shown?.readInPart === false ? {} : { throughInPart: true }) };
}

export async function toJudgeRun(
  state: ActsState,
  ctx: CallContext,
  { pairs }: { readonly pairs: readonly C.PairAsked[] },
): Answer<readonly (C.PairToJudge | null)[], ArgumentsMalformed | C.PairsOver> {
  if (pairs.length === 0 || pairs.length > PAIRS_MAX) return refuse("pairs_over");
  const reads = new Reads(state, ctx);
  const answered: (C.PairToJudge | null)[] = [];
  for (const asked of pairs) {
    const found = await toJudge(reads, asked);
    if (found === null) {
      answered.push(null);
      continue;
    }
    const { formed } = found;
    const a = judgedSide(formed.a, found.a, formed.roles?.a);
    const b = judgedSide(formed.b, found.b, formed.roles?.b);
    answered.push({ key: formed.key, a, b, ...(await throughWords(reads, formed)) });
  }
  return accept(answered);
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export async function askRun(
  state: ActsState,
  ctx: CallContext,
  { pairs }: { readonly pairs: readonly C.PairAsked[] },
): Answer<
  { readonly request: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | C.PairsOver | C.PairUnformed | C.PairMembersOnly | ForeignCode
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  if (pairs.length === 0 || pairs.length > PAIRS_MAX) return refuse("pairs_over");
  const reads = new Reads(state, ctx);
  for (const pair of pairs) if ((await toJudge(reads, pair)) === null) return refuse("pair_unformed");
  // The request may be handed to the assistant, and names each pair with its key.
  for (const pair of pairs) if ((await formedBy(reads, pair, true)) === null) return refuse("pair_members_only");
  const concerned = await concernedBy(state, ctx, { pairs });
  const asked = await askForWork(state.given.work, ctx, JUDGMENT_WORK, { pairs }, concerned);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
}

type Asked = Parameters<typeof C.mayHandOver>[3];
/** Whether every pair a request names, or the candidate it names, is there in one project's sight alone, or in none's,
 *  for a caller that is no member. It is put for whoever works over that project, which so is in the sight whether or not
 *  the call sees it; one that the call only reads is only read still. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
async function isSeenIn(
  state: ActsState,
  ctx: CallContext,
  project: Id<string> | null,
  asked: Asked,
): Promise<boolean> {
  const projects = project === null ? [] : [project];
  const sight = { ...sightWithin(ctx.sight, projects), projects };
  const alone = { ...ctx, sight } as unknown as CallContext;
  if ("candidate" in asked)
    return candidateToActOn(state.given.acting, alone, { candidate: asked.candidate, forAnyone: true }) !== null;
  const reads = new Reads(state, alone);
  for (const pair of asked.pairs) if ((await formedBy(reads, pair, true)) === null) return false;
  return true;
}
/** The project a request concerns: the first that the member has joined in whose sight alone all it names is there; `null` where it
 *  is in none's, or where no one project is enough. */
export async function concernedBy(state: ActsState, ctx: CallContext, asked: Asked): Promise<Id<string> | null> {
  const { projects } = ctx.sight;
  if (projects === "all" || (await isSeenIn(state, ctx, null, asked))) return null;
  for (const project of projects)
    if (positionRefused(state, ctx, project) === null && (await isSeenIn(state, ctx, project, asked))) return project;
  return null;
}
export const mayHandOver: typeof C.mayHandOver = (acts, ctx, project, asked) =>
  isSeenIn(ActsState.of(acts), ctx, project, asked);

// ---- a judgment held ----

/** Keeps a member's word that two things already set side by side do conflict: one dismissed is reopened first; and a
 *  lead between two things of the team's, which could not be told, is a duty from then on. Nothing is written of any
 *  other. */
// canon:034d87 — Duty, in a contradiction
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
function sayTheyConflict(
  { given }: ActsState,
  tx: Transaction,
  ctx: CallContext,
  candidate: CandidateId,
  words: string,
): Judged<true, TextMalformed> {
  const say = (did: "reopened" | "said_to_conflict"): Judged<true, TextMalformed> => {
    const kept = keepAct(given.acting, tx, ctx, candidate, { did, words });
    if (kept.ok) return accept(true);
    if (kept.code === "text_malformed") return passOn(kept.code, kept);
    throw new TypeError("contradiction-acts: a candidate just answered is not there");
  };
  const now = () => candidateToActOn(given.acting, ctx, { candidate });
  if (now()?.state === "dismissed") {
    const reopened = say("reopened");
    if (!reopened.ok) return reopened;
  }
  const one = now();
  const isUntold = one !== null && one.weight === "lead" && isTeams(one.a.side) && isTeams(one.b.side);
  return isUntold && ["open", "explained"].includes(one.state) && one.takenUp === null
    ? say("said_to_conflict")
    : accept(true);
}

type JudgeRefused =
  | ArgumentsMalformed
  | CapabilityMissing
  | C.PairUnformed
  | C.LabelMisplaced
  | QuoteAbsent
  | TextMalformed
  | C.JudgeUntested;
type JudgmentHeld = CandidateRaised;

/** Whether a label cannot be what two such sides are. */
// canon:66gtrm — The three cases of contradiction: in the world, in the record, and neither
const isMisplaced = (label: JudgmentLabel, areTeams: boolean): boolean =>
  label === "record" ? !areTeams : label === "world" && areTeams;

// canon:2kffvd — Pairing and judging are separate
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function proposeRun(
  state: ActsState,
  ctx: CallContext,
  { proposal }: Proposed<C.JudgmentProposal>,
): Answer<JudgmentHeld, JudgeRefused> {
  const isMember = ctx.class === "interface";
  if (isMember && !state.given.contribute(ctx)) return refuse("capability_missing");
  const { pair, label, quoted, reason } = proposal;
  const found = await toJudge(new Reads(state, ctx), pair);
  if (found === null) return refuse("pair_unformed");
  const { a, b, key, through, roles } = found.formed;
  if (isMisplaced(label, isTeams(a) && isTeams(b))) return refuse("label_misplaced");
  if (!isTested(state, ctx, "judgment", key)) return refuse("judge_untested");
  const done = state.transact(ctx, (tx): Judged<JudgmentHeld, JudgeRefused> => {
    const raised = raiseCandidate(state.given.acting, tx, ctx, {
      a: askedOf(a),
      b: askedOf(b),
      joined: { key, through, roles },
      judged: { label, quoted, proposal: newProposalId(state.given.work) },
      reason,
    });
    if (!raised.ok) {
      const { code } = raised;
      // What was formed before has moved since.
      return code === "side_unknown" || code === "sides_one" ? refuse("pair_unformed") : passOn(code, raised);
    }
    if (raised.value.already && isMember && label === "record") {
      const said = sayTheyConflict(state, tx, ctx, raised.value.candidate, reason);
      if (!said.ok) return said;
    }
    return raised;
  });
  if (done.ok) await state.armed();
  return done;
}

// canon:njqjbe — Contradiction is something the system exists to find, drawn attention to and never "fixed"
// canon:kd939c — Tools are advisory, transparent and optional
export async function flagRun(
  state: ActsState,
  ctx: CallContext,
  { a, b, reason }: { readonly a: SideAsked; readonly b: SideAsked; readonly reason: string },
): Answer<
  { readonly candidate: CandidateId; readonly already: boolean },
  ArgumentsMalformed | NotASession | CapabilityMissing | SideUnknown | SidesOne | TextMalformed
> {
  type Refused = NotASession | CapabilityMissing | SideUnknown | SidesOne | TextMalformed;
  const done = state.transact(
    ctx,
    (tx): Judged<{ readonly candidate: CandidateId; readonly already: boolean }, Refused> => {
      const refused = actRefused(state, ctx);
      if (refused !== null) return refuse(refused);
      const raised = raiseCandidate(state.given.acting, tx, ctx, { a, b, joined: null, judged: null, reason });
      if (!raised.ok) {
        const { code } = raised;
        if (code === "quote_absent") throw new TypeError("contradiction-acts: a quotation nobody gave was refused");
        return passOn(code, raised);
      }
      const { candidate, already } = raised.value;
      if (candidate === null)
        throw new TypeError("contradiction-acts: a candidate wasn't told to the member who flagged it");
      const said = already ? sayTheyConflict(state, tx, ctx, candidate, reason) : accept(true);
      return said.ok ? accept({ candidate, already }) : said;
    },
  );
  if (done.ok) await state.armed();
  return done;
}
