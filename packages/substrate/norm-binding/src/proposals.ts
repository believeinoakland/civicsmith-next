// Proposals: what a machine or a member proposes about norms, held apart under its own id, labeled with its
// proposer and whether it is machine work, and never read as what it proposes; the member's act that takes one up as
// their own, at most once, with their own reason; and the reads of proposals, each answered only to a viewer who may
// fully see its project and see every passage and norm it names.
import { parsePortionPath } from "@civicsmith/found-passages";
import { type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  judgeUptake,
  newProposalId,
  type ProposalSetAside,
  parseProposed,
  parseSettingAside,
} from "@civicsmith/kernel-work";
import type { CitedPassage, PositionMalformed } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { acted, holdUndetermined, type Ready, undeterminedOf } from "./cited.ts";
import {
  FORCES,
  NORMS_WORK_KIND,
  PASSAGES_MAX,
  parseAcceptance,
  parseProposals,
  parseReadProposal,
} from "./declare.ts";
import { declareNormRun } from "./declare-norm.ts";
import { factSeen, recordAdoptionRun, recordForceRun, recordImpositionRun } from "./facts.ts";
import { namedEvents, namedPassages } from "./named.ts";
import { accept, refuse } from "./outcome.ts";
import { relationDetailJudged, writeRelationAs } from "./relations.ts";
import {
  CITATION_MAX,
  canonical,
  isObject,
  json,
  keysAre,
  memberText,
  passage,
  passages,
  REASON_MAX,
  text,
  textOrNull,
} from "./shapes.ts";
import { fullySees, isMember, type NormsState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { decidedBy, type ProposalDecided, type Taking } from "./uptake.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

type Judged =
  | C.ArgumentsMalformed
  | C.TextMalformed
  | C.NormUnknown
  | C.PassageUnknown
  | C.KindUnregistered
  | C.RelationKindUnregistered;

/** An end of a relation proposed. */
function endOf(value: unknown): { readonly norm: C.NormId; readonly path: C.HeldPortion["path"] | null } | null {
  if (!isObject(value) || !keysAre(value, ["norm", "path"]) || typeof value.norm !== "string") return null;
  if (value.path === null) return { norm: value.norm as C.NormId, path: null };
  const path = parsePortionPath(value.path);
  return path.ok ? { norm: value.norm as C.NormId, path: path.path } : null;
}

/** A proposal from outside, judged: of one of the five shapes, every norm and passage it names held and seen. */
// canon:b3280c — The machine proposes laws with their captured text, and never states the law
function judged(state: NormsState, ctx: CallContext, value: unknown): C.NormsProposal | Judged {
  if (!isObject(value) || Object.keys(value).length !== 1) return "arguments_malformed";
  const seen = (one: CitedPassage) => state.sees(ctx, one.document);
  const why = (p: { readonly why?: unknown }) => memberText(p.why, REASON_MAX);
  if (isObject(value.norm)) {
    const p = value.norm;
    if (!keysAre(p, ["citation", "kind", "issuer", "text", "why", "project"])) return "arguments_malformed";
    const citation = memberText(p.citation, CITATION_MAX);
    const reason = why(p);
    if (citation === null || reason === null) return "text_malformed";
    if (p.kind !== null && (typeof p.kind !== "string" || !state.kinds.has(p.kind as C.NormKind)))
      return "kind_unregistered";
    const issuer = p.issuer;
    if (issuer !== null) {
      const entity = isObject(issuer) && keysAre(issuer, ["entity"]) && typeof issuer.entity === "string";
      const name = isObject(issuer) && keysAre(issuer, ["name"]) && memberText(issuer.name, 500) !== null;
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
        kind: p.kind as C.NormKind | null,
        issuer: issuer as C.Issuer | null,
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
    if (state.normRow(ctx, p.norm) === null) return "norm_unknown";
    if (!seen(cites)) return "passage_unknown";
    return { force: { norm: p.norm as C.NormId, path: path.path, force: p.force as C.Force, cites, why: reason } };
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
    if (!state.kindInfo.has(w.kind as never)) return "relation_kind_unregistered";
    if (state.normRow(ctx, from.norm) === null || state.normRow(ctx, to.norm) === null) return "norm_unknown";
    if (!seen(cites)) return "passage_unknown";
    return {
      relation: {
        write: {
          kind: w.kind as C.RelationWrite["kind"],
          from,
          to,
          cites,
          effective: effective as C.RelationWrite["effective"],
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
    if (state.normRow(ctx, p.norm) === null || (actNorm && state.normRow(ctx, act.norm) === null))
      return "norm_unknown";
    if (!seen(cites)) return "passage_unknown";
    return {
      adoption: {
        norm: p.norm as C.NormId,
        act: actNorm ? { norm: act.norm as C.NormId } : { event: act.event as never },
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
    if (state.normRow(ctx, p.norm) === null || state.normRow(ctx, by.norm) === null) return "norm_unknown";
    if (!seen(cites)) return "passage_unknown";
    return {
      imposition: { norm: p.norm as C.NormId, body: p.body as C.Imposition["body"], by, cites, why: reason },
    };
  }
  return "arguments_malformed";
}

/** The parts a proposal's detail names, as the layer's validator answers them; only a relation's proposal carries a
 *  detail. A detail the layer refuses, or one naming a passage the proposer may not see, is refused as the proposal. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function detailNames(
  state: NormsState,
  ctx: CallContext,
  proposal: C.NormsProposal,
): readonly C.DetailPart[] | C.PassageUnknown | C.DetailRefused | C.DetailNotTaken {
  if (!("relation" in proposal)) return [];
  const w = proposal.relation.write;
  const info = state.kindInfo.get(w.kind);
  const from = state.normRow(ctx, w.from.norm);
  const to = state.normRow(ctx, w.to.norm);
  if (info === undefined || from === null || to === null)
    throw new TypeError("norms: a relation proposed was judged without its kind or its ends");
  const judged = relationDetailJudged(state, info.layer, ctx, w.kind, from, to, w.detail);
  if (!judged.ok) return judged.code;
  const names = judged.value.names;
  return namedPassages(names).every((one) => state.sees(ctx, one.document)) ? names : "passage_unknown";
}

/** The norms, passages and events a proposal names, those its detail's parts name included. */
function named(
  proposal: C.NormsProposal,
  parts: readonly C.DetailPart[],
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
      passages: [w.cites, ...namedPassages(parts)],
      events: [...events, ...namedEvents(parts)],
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
function proposalSeen(state: NormsState, ctx: CallContext, row: Row): boolean {
  const project = textOrNull(row.project);
  if (project !== null && !fullySees(ctx, project)) return false;
  const parts = row.names === null ? [] : json<readonly C.DetailPart[]>(row.names);
  const names = named(json<C.NormsProposal>(row.proposal), parts);
  return (
    names.norms.every((norm) => state.normRow(ctx, norm) !== null) &&
    names.passages.every((one) => state.sees(ctx, one.document)) &&
    names.events.every((one) => state.seesEvent(ctx, one))
  );
}

/** A proposal as held, with who set it aside where one did, its adoption named only where the viewer may see what it
 *  made. */
function proposalFrom(state: NormsState, ctx: CallContext, row: Row): C.HeldProposal {
  const made = textOrNull(row.adopted_as);
  const madeSeen = made !== null && (state.normRow(ctx, made) !== null || factSeen(state, ctx, made) !== null);
  return {
    id: text(row.id) as C.ProposalId,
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
            proposal: text(row.id) as C.ProposalId,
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
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly proposal: C.ProposalId }, ProposalCodes | C.CitationRefused> {
  return acted(state, ctx, null, () => proposalJudged(state, ctx, given));
}

type ProposalCodes = Judged | C.DetailRefused | C.DetailNotTaken;

function proposalJudged(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Ready<{ readonly proposal: C.ProposalId }, ProposalCodes, OffendingItems> {
  const args = parseProposed<C.NormsProposal>(given);
  if (!args.ok) return args;
  const proposal = judged(state, ctx, args.value.proposal);
  if (typeof proposal === "string") return refuse(proposal);
  const parts = detailNames(state, ctx, proposal);
  if (typeof parts === "string") return refuse(parts);
  const names = parts.length === 0 ? null : canonical(parts);
  const project = "norm" in proposal ? proposal.norm.project : null;
  return accept({
    cites: named(proposal, parts).passages,
    write: (undetermined) => {
      const id = newProposalId(state.given.work);
      return state.transact(ctx, (tx) => {
        runIn(
          tx,
          sql`INSERT INTO ${PROPOSAL} (id, request, proposal, names, project, proposer, machine, made_at) VALUES (${id}, ${args.value.request}, ${canonical(proposal)}, ${names}, ${project}, ${ctx.caller}, ${ctx.class === "interface" ? 0 : 1}, ${state.now()})`,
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
  state: NormsState,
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
  const id = text(row.id);
  const taking: Taking = { id, uptake: uptake.value as unknown as JsonValue };
  const reason = args.value.reason;
  const d = fieldsOf(args.value.declaration);
  let made: Outcome<string, string, OffendingItems>;
  if ("norm" in content) {
    const p = content.norm;
    if (p.text.length === 0 && d.held === undefined) return refuse("text_unnamed");
    const declared = await declareNormRun(
      state,
      ctx,
      {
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
      taking,
    );
    made = declared.ok ? accept(declared.value.id) : declared;
  } else if ("force" in content) {
    const p = content.force;
    const recorded = await recordForceRun(
      state,
      ctx,
      { norm: p.norm, path: p.path, force: p.force, cites: p.cites, detail: d.detail ?? null, reason },
      taking,
    );
    made = recorded.ok ? accept(recorded.value.id) : recorded;
  } else if ("relation" in content) {
    const write = content.relation.write;
    const info = state.kindInfo.get(write.kind);
    if (info === undefined) return refuse("relation_kind_unregistered");
    const written = await writeRelationAs(
      state,
      info.layer,
      ctx,
      {
        ...write,
        detail: (d.detail ?? write.detail) as JsonValue,
        reason,
        proposal: id as C.ProposalId,
      },
      taking,
    );
    made = written.ok ? accept(written.value.id) : refuse(written.code);
  } else if ("adoption" in content) {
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
    made = recorded.ok ? accept(recorded.value.id) : recorded;
  } else {
    const p = content.imposition;
    const recorded = await recordImpositionRun(
      state,
      ctx,
      { norm: p.norm, body: p.body, by: p.by, cites: p.cites, reason },
      taking,
    );
    made = recorded.ok ? accept(recorded.value.id) : recorded;
  }
  if (!made.ok) return made;
  return accept({ made: made.value as Id<string> });
}

/** Sets a proposal aside as the member's own act, writing nothing it proposes. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideNormsProposalRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<ProposalSetAside, C.ArgumentsMalformed | C.NotAMember | C.ProposalUnknown | ProposalDecided> {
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
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.HeldProposal, C.ArgumentsMalformed | C.ProposalUnknown> {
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
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly items: readonly C.HeldProposal[]; readonly next: string | null },
  C.ArgumentsMalformed | PositionMalformed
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
