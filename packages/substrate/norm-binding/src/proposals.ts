// Proposals: what a machine or a member proposes about norms, held apart under its own id, labeled with its
// proposer and whether it is machine work, and never read as what it proposes; the member's act that takes one up as
// their own, at most once, with their own reason; and the reads of proposals, each answered only to a viewer who may
// fully see its project and see every passage and norm it names.
import { parsePortionPath } from "@civicsmith/found-passages";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { joinTransaction, type Row, sql } from "@civicsmith/kernel-store";
import {
  judgeUptake,
  newProposalId,
  type ProposalSetAside,
  parseProposed,
  parseSettingAside,
} from "@civicsmith/kernel-work";
import type { CitedPassage, PositionMalformed } from "@civicsmith/substrate-entities";
import {
  type ArgumentsMalformed,
  actCiting,
  type CitationRefused,
  type CitingAct,
  type DetailNotTaken,
  type DetailPart,
  type DetailRefused,
  type EventUnknown,
  type Force,
  type HeldPortion,
  type Issuer,
  type KindUnregistered,
  kindHeld,
  type NormId,
  type NormKind,
  type NormTaking,
  type NormUnknown,
  type NotAMember,
  PASSAGES_MAX,
  type PassageUnknown,
  type ProposalId,
  type RelationKindUnregistered,
  type RelationWrite,
  relationToPropose,
  type TextMalformed,
  takeUpInNorms,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { FORCES, NORMS_WORK_KIND, parseAcceptance, parseProposals, parseReadProposal } from "./declare.ts";
import { recordAdoptionRun, recordImpositionRun } from "./facts.ts";
import { accept, refuse } from "./outcome.ts";
import {
  CITATION_MAX,
  canonical,
  isObject,
  json,
  keysAre,
  memberText,
  NAME_MAX,
  passage,
  passages,
  REASON_MAX,
  text,
  textOrNull,
} from "./shapes.ts";
import { type BindingState, fullySees, isMember, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { holdUndetermined, undeterminedOf } from "./undetermined.ts";
import { decidedBy, decidedNow, type ProposalDecided, type Taking, takeUp } from "./uptake.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

type Judged = ArgumentsMalformed | TextMalformed | NormUnknown | PassageUnknown | KindUnregistered;

/** An end of a relation proposed. */
function endOf(value: unknown): { readonly norm: NormId; readonly path: HeldPortion["path"] | null } | null {
  if (!isObject(value) || !keysAre(value, ["norm", "path"]) || typeof value.norm !== "string") return null;
  if (value.path === null) return { norm: value.norm as NormId, path: null };
  const path = parsePortionPath(value.path);
  return path.ok ? { norm: value.norm as NormId, path: path.path } : null;
}

/** A proposal from outside, judged: of one of the five shapes, every norm and passage it names held and seen, but for a
 *  relation's, which `relationToPropose` judges with its kind and its detail when it is proposed, and the act that
 *  writes it when it is taken up. */
// canon:b3280c — The machine proposes laws with their captured text, and never states the law
function judged(state: BindingState, ctx: CallContext, value: unknown): C.NormsProposal | Judged {
  if (!isObject(value) || Object.keys(value).length !== 1) return "arguments_malformed";
  const seen = (one: CitedPassage) => state.sees(ctx, one.document);
  const why = (p: { readonly why?: unknown }) => memberText(p.why, REASON_MAX);
  if (isObject(value.norm)) {
    const p = value.norm;
    if (!keysAre(p, ["citation", "kind", "issuer", "text", "why", "project"])) return "arguments_malformed";
    const citation = memberText(p.citation, CITATION_MAX);
    const reason = why(p);
    if (citation === null || reason === null) return "text_malformed";
    if (p.kind !== null && (typeof p.kind !== "string" || kindHeld(state.given.norms, p.kind) === null))
      return "kind_unregistered";
    const issuer = p.issuer;
    if (issuer !== null) {
      const entity = isObject(issuer) && keysAre(issuer, ["entity"]) && typeof issuer.entity === "string";
      const name = isObject(issuer) && keysAre(issuer, ["name"]) && memberText(issuer.name, NAME_MAX) !== null;
      if (!entity && !name) return "arguments_malformed";
    }
    const text = passages(p.text);
    if (text === null || text.length > PASSAGES_MAX) return "arguments_malformed";
    if (!text.every(seen)) return "passage_unknown";
    if (p.project !== null && (typeof p.project !== "string" || !fullySees(ctx, p.project)))
      return "arguments_malformed";
    return {
      norm: {
        citation,
        kind: p.kind as NormKind | null,
        issuer: issuer as Issuer | null,
        text,
        why: reason,
        project: p.project as Id<string> | null,
      },
    };
  }
  if (isObject(value.force)) {
    const p = value.force;
    if (!keysAre(p, ["norm", "path", "force", "cites", "why"])) return "arguments_malformed";
    const path = parsePortionPath(p.path);
    const cites = passage(p.cites);
    if (!path.ok || cites === null || typeof p.force !== "string" || !(FORCES as readonly string[]).includes(p.force))
      return "arguments_malformed";
    const reason = why(p);
    if (reason === null) return "text_malformed";
    if (state.norm(ctx, p.norm) === null) return "norm_unknown";
    if (!seen(cites)) return "passage_unknown";
    return { force: { norm: p.norm as NormId, path: path.path, force: p.force as Force, cites, why: reason } };
  }
  if (isObject(value.relation)) {
    const p = value.relation;
    if (!keysAre(p, ["write", "why"]) || !isObject(p.write)) return "arguments_malformed";
    const w = p.write;
    if (!keysAre(w, ["kind", "from", "to", "cites", "effective", "detail", "reason", "proposal"]))
      return "arguments_malformed";
    const from = endOf(w.from);
    const to = endOf(w.to);
    const cites = passage(w.cites);
    const effective = w.effective;
    const effectiveOk =
      effective === null ||
      (isObject(effective) &&
        ((keysAre(effective, ["date"]) && typeof effective.date === "string") ||
          (keysAre(effective, ["event"]) && typeof effective.event === "string")));
    if (from === null || to === null || cites === null || !effectiveOk || typeof w.kind !== "string")
      return "arguments_malformed";
    const reason = why(p);
    if (reason === null) return "text_malformed";
    return {
      relation: {
        write: {
          kind: w.kind as RelationWrite["kind"],
          from,
          to,
          cites,
          effective: effective as RelationWrite["effective"],
          detail: (w.detail ?? null) as JsonValue,
          reason: typeof w.reason === "string" ? w.reason : reason,
          proposal: null,
        },
        why: reason,
      },
    };
  }
  if (isObject(value.adoption)) {
    const p = value.adoption;
    if (!keysAre(p, ["norm", "act", "cites", "why"]) || !isObject(p.act)) return "arguments_malformed";
    const cites = passage(p.cites);
    const act = p.act;
    const actNorm = keysAre(act, ["norm"]) && typeof act.norm === "string";
    const actEvent = keysAre(act, ["event"]) && typeof act.event === "string";
    if (cites === null || (!actNorm && !actEvent)) return "arguments_malformed";
    const reason = why(p);
    if (reason === null) return "text_malformed";
    if (state.norm(ctx, p.norm) === null || (actNorm && state.norm(ctx, act.norm) === null)) return "norm_unknown";
    if (!seen(cites)) return "passage_unknown";
    return {
      adoption: {
        norm: p.norm as NormId,
        act: actNorm ? { norm: act.norm as NormId } : { event: act.event as never },
        cites,
        why: reason,
      },
    };
  }
  if (isObject(value.imposition)) {
    const p = value.imposition;
    if (!keysAre(p, ["norm", "body", "by", "cites", "why"]) || typeof p.body !== "string") return "arguments_malformed";
    const by = endOf(p.by);
    const cites = passage(p.cites);
    if (by === null || cites === null) return "arguments_malformed";
    const reason = why(p);
    if (reason === null) return "text_malformed";
    if (state.norm(ctx, p.norm) === null || state.norm(ctx, by.norm) === null) return "norm_unknown";
    if (!seen(cites)) return "passage_unknown";
    return {
      imposition: { norm: p.norm as NormId, body: p.body as C.Imposition["body"], by, cites, why: reason },
    };
  }
  return "arguments_malformed";
}

/** The norms, passages and events a proposal names, those its detail's parts name included. */
function named(
  proposal: C.NormsProposal,
  parts: readonly DetailPart[],
): {
  readonly norms: string[];
  readonly passages: CitedPassage[];
  readonly events: string[];
} {
  if ("norm" in proposal) return { norms: [], passages: [...proposal.norm.text], events: [] };
  if ("force" in proposal) return { norms: [proposal.force.norm], passages: [proposal.force.cites], events: [] };
  if ("relation" in proposal) {
    const w = proposal.relation.write;
    const events = w.effective !== null && "event" in w.effective ? [w.effective.event] : [];
    return {
      norms: [w.from.norm, w.to.norm],
      passages: [w.cites, ...parts.flatMap((one) => one.rests)],
      events: [...events, ...parts.flatMap((one) => one.events ?? [])],
    };
  }
  if ("adoption" in proposal) {
    const a = proposal.adoption;
    return {
      norms: [a.norm, ...("norm" in a.act ? [a.act.norm] : [])],
      passages: [a.cites],
      events: "event" in a.act ? [a.act.event] : [],
    };
  }
  const i = proposal.imposition;
  return { norms: [i.norm, i.by.norm], passages: [i.cites], events: [] };
}

/** Whether the viewer may see the proposal's row: its project fully, and every passage, norm and event it names, its
 *  detail's included. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:p80hn5 — A fact from a public document follows that document's visibility
function proposalSeen(state: BindingState, ctx: CallContext, row: Row): boolean {
  const project = textOrNull(row.project);
  if (project !== null && !fullySees(ctx, project)) return false;
  const parts = row.names === null ? [] : json<readonly DetailPart[]>(row.names);
  const names = named(json<C.NormsProposal>(row.proposal), parts);
  return (
    names.norms.every((norm) => state.sees(ctx, norm)) &&
    names.passages.every((one) => state.sees(ctx, one.document)) &&
    names.events.every((one) => state.seesEvent(ctx, one))
  );
}

/** A proposal as held, with who set it aside where one did, its adoption named only where the viewer may see what it
 *  made. */
function proposalFrom(state: BindingState, ctx: CallContext, row: Row): C.HeldProposal {
  const made = textOrNull(row.adopted_as);
  const madeSeen = made !== null && heldAndVisible(state.given.record, ctx, made as Id<string>).ok;
  return {
    id: text(row.id) as ProposalId,
    request: textOrNull(row.request) as C.HeldProposal["request"],
    proposal: json(row.proposal),
    by: text(row.proposer) as C.HeldProposal["by"],
    machine: Number(row.machine) === 1,
    at: text(row.made_at) as C.HeldProposal["at"],
    placeUndetermined: undeterminedOf(state, ctx, text(row.id)),
    adoptedAs: madeSeen ? (made as Id<string>) : null,
    setAside:
      row.aside_by === null
        ? null
        : {
            proposal: text(row.id) as ProposalId,
            by: text(row.aside_by) as ProposalSetAside["by"],
            at: text(row.aside_at) as ProposalSetAside["at"],
            reason: textOrNull(row.aside_reason),
          },
  };
}

/** Receives a proposal and holds it apart under its own new id, labeled as its proposer's. */
// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export async function proposeToNormsRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly proposal: ProposalId }, ProposalCodes | CitationRefused> {
  return actCiting(state.given.norms, ctx, () => proposalJudged(state, ctx, given));
}

type ProposalCodes = Judged | EventUnknown | RelationKindUnregistered | DetailRefused | DetailNotTaken;

function proposalJudged(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): ReturnType<CitingAct<{ readonly proposal: ProposalId }, ProposalCodes>> {
  const args = parseProposed<C.NormsProposal>(given);
  if (!args.ok) return args;
  const proposal = judged(state, ctx, args.value.proposal);
  if (typeof proposal === "string") return refuse(proposal);
  const parts =
    "relation" in proposal ? relationToPropose(state.given.norms, ctx, proposal.relation.write) : accept([]);
  if (!parts.ok) return parts;
  const names = named(proposal, parts.value);
  // Held with an event its proposer can't see, or that nobody holds, it would be answered to nobody, them included.
  if (!names.events.every((one) => state.seesEvent(ctx, one))) return refuse("event_unknown");
  const project = "norm" in proposal ? proposal.norm.project : null;
  return accept({
    cites: names.passages,
    write: (undetermined) => {
      const id = newProposalId(state.given.work);
      return state.transact(ctx, (tx) => {
        runIn(
          tx,
          sql`INSERT INTO ${PROPOSAL} (id, request, proposal, names, project, proposer, machine, made_at) VALUES (${id}, ${args.value.request}, ${canonical(proposal)}, ${parts.value.length === 0 ? null : canonical(parts.value)}, ${project}, ${ctx.caller}, ${ctx.class === "interface" ? 0 : 1}, ${state.now()})`,
        );
        holdUndetermined(tx, id, undetermined);
        return accept({ proposal: id });
      });
    },
  });
}

/** The declaration's fields an acceptance gives, as an object. */
const fieldsOf = (value: JsonValue): { readonly [key: string]: unknown } => (isObject(value) ? value : {});

/** Takes a proposal up as the member's own act, as proposed, edited or in their own words, with their own reason, at
 *  most once; the uptake is kept with what it made. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
// canon:z4fbdh — A proposal with no captured text is adopted as a measure only once a member names its text
// canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
export async function acceptNormsProposalRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<{ readonly made: Id<string> }, string, OffendingItems>> {
  const args = parseAcceptance(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  if (memberText(args.value.reason, REASON_MAX) === null) return refuse("text_malformed");
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${args.value.proposal}`);
  if (row === undefined || !proposalSeen(state, ctx, row)) return refuse("proposal_unknown");
  const already = decidedBy(row);
  if (already !== null) return refuse(already);
  const uptake = judgeUptake(NORMS_WORK_KIND, args.value.taken);
  if (!uptake.ok) return refuse(uptake.code);
  const content =
    uptake.value.uptake === "as_proposed"
      ? json<C.NormsProposal>(row.proposal)
      : judged(state, ctx, uptake.value.content);
  if (typeof content === "string") return refuse(content);
  const taking: Taking = { id: text(row.id) as ProposalId, uptake: uptake.value as unknown as JsonValue };
  const reason = args.value.reason;
  const d = fieldsOf(args.value.declaration);
  // The project it was made for is the one it is held with, whatever an edit of it names.
  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  const project = textOrNull(row.project) as Id<string> | null;
  const inNorms = (makes: NormTaking<ProposalDecided>["makes"]) =>
    takeUpInNorms<ProposalDecided>(state.hold, ctx, {
      proposal: taking.id,
      project,
      makes,
      open: () => decidedNow(state, taking),
      mark: (tx, made) => takeUp(state, joinTransaction(tx, state.given.store), ctx, taking, made),
    });
  if ("norm" in content) {
    const p = content.norm;
    if (p.text.length === 0 && d.held === undefined) return refuse("text_unnamed");
    return inNorms({
      norm: {
        citation: p.citation,
        kind: p.kind ?? d.kind,
        issuer: p.issuer ?? d.issuer,
        held: p.text.length > 0 ? { state: "text", text: p.text } : d.held,
        copy: d.copy ?? { declared: "undetermined", saysOfItself: [], currentThrough: null },
        period: d.period ?? { start: { stated: false }, end: { stated: false } },
        basis: d.basis ?? null,
        supersedes: d.supersedes ?? null,
        reason,
        inquiry: d.inquiry ?? null,
        restrictedTo: d.restrictedTo ?? null,
        detail: d.detail ?? null,
      },
    });
  }
  if ("force" in content) {
    const p = content.force;
    return inNorms({
      force: { norm: p.norm, path: p.path, force: p.force, cites: p.cites, detail: d.detail ?? null, reason },
    });
  }
  if ("relation" in content) {
    const { proposal: _, ...write } = content.relation.write;
    return inNorms({ relation: { ...write, detail: (d.detail ?? write.detail) as JsonValue, reason } });
  }
  if ("adoption" in content) {
    const p = content.adoption;
    if (d.from === undefined) return refuse("arguments_malformed");
    const recorded = await recordAdoptionRun(
      state,
      ctx,
      {
        norm: p.norm,
        body: d.body ?? null,
        act: p.act,
        cites: p.cites,
        from: d.from,
        detail: d.detail ?? null,
        reason,
      },
      taking,
    );
    return recorded.ok ? accept({ made: recorded.value.id }) : recorded;
  }
  const p = content.imposition;
  const recorded = await recordImpositionRun(
    state,
    ctx,
    { norm: p.norm, body: p.body, by: p.by, cites: p.cites, reason },
    taking,
  );
  return recorded.ok ? accept({ made: recorded.value.id }) : recorded;
}

/** Sets a proposal aside as the member's own act, writing nothing it proposes. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideNormsProposalRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<ProposalSetAside, ArgumentsMalformed | NotAMember | C.ProposalUnknown | ProposalDecided> {
  const args = parseSettingAside(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { proposal, reason } = args.value;
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${proposal}`);
  if (row === undefined || !proposalSeen(state, ctx, row)) return refuse("proposal_unknown");
  const already = decidedBy(row);
  if (already !== null) return refuse(already);
  const at = state.now();
  return state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET aside_by = ${ctx.caller}, aside_at = ${at}, aside_reason = ${reason} WHERE id = ${proposal}`,
    );
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}

/** One proposal, answered as a proposal. */
export async function readProposalRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<C.HeldProposal, ArgumentsMalformed | C.ProposalUnknown> {
  const args = parseReadProposal(given);
  if (!args.ok) return args;
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${args.value.proposal}`);
  if (row === undefined || !proposalSeen(state, ctx, row)) return refuse("proposal_unknown");
  return accept(proposalFrom(state, ctx, row));
}

/** The most proposals one page holds, and the most a caller may ask for. */
const PROPOSALS_PAGE_MAX = 200;

/** A page of the proposals made for a project (or for none), in the state asked, oldest first. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function proposalsRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly items: readonly C.HeldProposal[]; readonly next: string | null },
  ArgumentsMalformed | PositionMalformed
> {
  const args = parseProposals(given);
  if (!args.ok) return args;
  const { project, after, limit } = args.value;
  const which = args.value.state;
  if (!["open", "adopted", "set_aside", "all"].includes(which)) return refuse("arguments_malformed");
  if (limit < 1 || limit > PROPOSALS_PAGE_MAX) return refuse("arguments_malformed");
  let position = 0;
  if (after !== null) {
    const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
    if (row === undefined || !proposalSeen(state, ctx, row)) return refuse("position_malformed");
    position = Number(row.seq);
  }
  const rows = (
    project === null
      ? state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE project IS NULL AND seq > ${position} ORDER BY seq`)
      : state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE project = ${project} AND seq > ${position} ORDER BY seq`)
  ).filter((row) => {
    if (!proposalSeen(state, ctx, row)) return false;
    const { adoptedAs, setAside } = proposalFrom(state, ctx, row);
    return which === "all" || which === (setAside !== null ? "set_aside" : adoptedAs !== null ? "adopted" : "open");
  });
  const page = rows.slice(0, limit);
  const items = page.map((row) => proposalFrom(state, ctx, row));
  return accept({ items, next: rows.length > limit ? (items.at(-1)?.id ?? null) : null });
}
