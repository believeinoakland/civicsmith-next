// Proposals: what a machine or a member proposes about norms, held apart under its own id, labeled with its
// proposer and whether it is machine work, and never read as what it proposes; the member's act that takes one up as
// their own, at most once, with their own reason; and the reads of proposals, each answered only to a viewer who may
// see it (`proposal-sight.ts`).
import { parsePortionPath } from "@civicsmith/found-passages";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { joinTransaction, type Row, sql } from "@civicsmith/kernel-store";
import {
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type ProposalSetAside,
  parseProposed,
  parseSettingAside,
  uptakeKept,
} from "@civicsmith/kernel-work";
import { type CitedPassage, entityOf, type PositionMalformed } from "@civicsmith/substrate-entities";
import {
  type ArgumentsMalformed,
  actCiting,
  type CitationRefused,
  type CitingAct,
  type DetailNotTaken,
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
  portionOf,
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
import { eventsKnown, named, proposalHeld, proposalRow, proposalsSeen } from "./proposal-sight.ts";
import { textRefused } from "./refusals.ts";
import {
  CITATION_MAX,
  calendarDate,
  canonical,
  isObject,
  json,
  keysAre,
  LINE_BREAK,
  memberReason,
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
import {
  adopted,
  decidedBy,
  decidedNow,
  type ProposalClosed,
  type ProposalDecided,
  type Taking,
  takeUp,
} from "./uptake.ts";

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
 *  writes it when it is taken up. Why it is proposed may be left out where it `mayBeSilent`, as a machine may. */
// canon:b3280c — The machine proposes laws with their captured text, and never states the law
function judged(
  state: BindingState,
  ctx: CallContext,
  value: unknown,
  mayBeSilent: boolean,
): Outcome<C.NormsProposal, Judged, OffendingItems> {
  if (!isObject(value) || Object.keys(value).length !== 1) return refuse("arguments_malformed");
  const seen = (one: CitedPassage) => state.sees(ctx, one.document);
  const why = (p: { readonly why?: unknown }) => (mayBeSilent && p.why === "" ? "" : memberText(p.why, REASON_MAX));
  if (isObject(value.norm)) {
    const p = value.norm;
    if (!keysAre(p, ["citation", "kind", "issuer", "text", "why", "project"])) return refuse("arguments_malformed");
    const citation = memberText(p.citation, CITATION_MAX);
    const reason = why(p);
    if (citation === null || LINE_BREAK.test(citation)) return textRefused("citation", p.citation, CITATION_MAX);
    if (reason === null) return textRefused("why", p.why, REASON_MAX);
    if (p.kind !== null && (typeof p.kind !== "string" || kindHeld(state.given.norms, p.kind) === null))
      return refuse("kind_unregistered");
    const issuer = p.issuer;
    if (issuer !== null) {
      const entity = isObject(issuer) && keysAre(issuer, ["entity"]) && typeof issuer.entity === "string";
      const name = isObject(issuer) && keysAre(issuer, ["name"]);
      if (!entity && !name) return refuse("arguments_malformed");
      if (name && memberText(issuer.name, NAME_MAX) === null) return textRefused("issuer_name", issuer.name, NAME_MAX);
    }
    const text = passages(p.text);
    if (text === null || text.length > PASSAGES_MAX) return refuse("arguments_malformed");
    if (!text.every(seen)) return refuse("passage_unknown");
    if (p.project !== null && (typeof p.project !== "string" || !fullySees(ctx, p.project)))
      return refuse("arguments_malformed");
    return accept({
      norm: {
        citation,
        kind: p.kind as NormKind | null,
        issuer: issuer as Issuer | null,
        text,
        why: reason,
        project: p.project as Id<string> | null,
      },
    });
  }
  if (isObject(value.force)) {
    const p = value.force;
    if (!keysAre(p, ["norm", "path", "force", "cites", "why"])) return refuse("arguments_malformed");
    const path = parsePortionPath(p.path);
    const cites = passage(p.cites);
    if (!path.ok || cites === null || typeof p.force !== "string" || !(FORCES as readonly string[]).includes(p.force))
      return refuse("arguments_malformed");
    const reason = why(p);
    if (reason === null) return textRefused("why", p.why, REASON_MAX);
    if (state.norm(ctx, p.norm) === null) return refuse("norm_unknown");
    if (!seen(cites)) return refuse("passage_unknown");
    return accept({ force: { norm: p.norm as NormId, path: path.path, force: p.force as Force, cites, why: reason } });
  }
  if (isObject(value.relation)) {
    const p = value.relation;
    if (!keysAre(p, ["write", "why"]) || !isObject(p.write)) return refuse("arguments_malformed");
    const w = p.write;
    if (!keysAre(w, ["kind", "from", "to", "cites", "effective", "detail", "reason", "proposal"]))
      return refuse("arguments_malformed");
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
      return refuse("arguments_malformed");
    const reason = why(p);
    if (reason === null) return textRefused("why", p.why, REASON_MAX);
    return accept({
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
    });
  }
  if (isObject(value.adoption)) {
    const p = value.adoption;
    if (!keysAre(p, ["norm", "act", "cites", "why"]) || !isObject(p.act)) return refuse("arguments_malformed");
    const cites = passage(p.cites);
    const act = p.act;
    const actNorm = keysAre(act, ["norm"]) && typeof act.norm === "string";
    const actEvent = keysAre(act, ["event"]) && typeof act.event === "string";
    if (cites === null || (!actNorm && !actEvent)) return refuse("arguments_malformed");
    const reason = why(p);
    if (reason === null) return textRefused("why", p.why, REASON_MAX);
    if (state.norm(ctx, p.norm) === null || (actNorm && state.norm(ctx, act.norm) === null))
      return refuse("norm_unknown");
    if (!seen(cites)) return refuse("passage_unknown");
    return accept({
      adoption: {
        norm: p.norm as NormId,
        act: actNorm ? { norm: act.norm as NormId } : { event: act.event as never },
        cites,
        why: reason,
      },
    });
  }
  if (isObject(value.imposition)) {
    const p = value.imposition;
    if (!keysAre(p, ["norm", "body", "by", "cites", "why"]) || typeof p.body !== "string")
      return refuse("arguments_malformed");
    const by = endOf(p.by);
    const cites = passage(p.cites);
    if (by === null || cites === null) return refuse("arguments_malformed");
    const reason = why(p);
    if (reason === null) return textRefused("why", p.why, REASON_MAX);
    if (state.norm(ctx, p.norm) === null || state.norm(ctx, by.norm) === null) return refuse("norm_unknown");
    if (!seen(cites)) return refuse("passage_unknown");
    return accept({
      imposition: { norm: p.norm as NormId, body: p.body as C.Imposition["body"], by, cites, why: reason },
    });
  }
  return refuse("arguments_malformed");
}

/** Refuses a proposal's own reasons where a member gives them and one begins with a web address, since each is kept as
 *  given: its `why`, or the reason a relation is to be written with. What the proposal taken up says already is its
 *  proposer's, so words that stand in it unchanged are taken. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function memberWords(
  proposal: C.NormsProposal,
  held: C.NormsProposal | null,
): Outcome<C.NormsProposal, TextMalformed, OffendingItems> {
  const before = held === null ? [] : reasonsOf(held).map(([, words]) => words);
  for (const [field, words] of reasonsOf(proposal))
    if (beginsWithAddress(words) && !before.includes(words)) return textRefused(field, words, REASON_MAX);
  return accept(proposal);
}

const reasonsOf = (proposal: C.NormsProposal): readonly (readonly ["why" | "reason", string])[] => [
  ...Object.values(proposal).map(({ why }: { readonly why: string }) => ["why", why] as const),
  ...("relation" in proposal ? [["reason", proposal.relation.write.reason] as const] : []),
];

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
    taken: madeSeen
      ? { by: text(row.taken_by) as ProposalSetAside["by"], at: text(row.taken_at) as ProposalSetAside["at"] }
      : null,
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
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export async function proposeToNormsRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly proposal: ProposalId }, ProposalCodes | CitationRefused> {
  return actCiting(state.given.norms, ctx, () => proposalJudged(state, ctx, given));
}

/** Whether a proposal's date is one, and each body it names by its id, and each portion by its path, is one that the call
 *  sees: any other text there would be a machine's own words, told as if they were none. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function areNamesOfThings(state: BindingState, ctx: CallContext, proposal: C.NormsProposal): boolean {
  const isHeld = (entity: unknown) => entityOf(state.given.entities, ctx, entity).ok;
  if ("norm" in proposal) {
    const { issuer } = proposal.norm;
    return issuer === null || "name" in issuer || isHeld(issuer.entity);
  }
  const isPortion = ({ norm, path }: RelationWrite["from"]) =>
    path === null || portionOf(state.given.norms, ctx, norm, path).ok;
  if ("force" in proposal) return isPortion(proposal.force);
  if ("imposition" in proposal) return isHeld(proposal.imposition.body) && isPortion(proposal.imposition.by);
  if (!("relation" in proposal)) return true;
  const { effective, from, to } = proposal.relation.write;
  return (effective === null || !("date" in effective) || calendarDate(effective.date)) && [from, to].every(isPortion);
}

type ProposalCodes = Judged | EventUnknown | RelationKindUnregistered | DetailRefused | DetailNotTaken;

/** What is proposed as it is held, and the project it is made for: the assistant's is made for the project its run is
 *  over, by the run and never by what it says, since its words may tell of that project; a member's own as they say. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function heldFor(ctx: CallContext, sent: C.NormsProposal) {
  if (ctx.class !== "assistant") return { proposal: sent, project: "norm" in sent ? sent.norm.project : null };
  const project = ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
  return { proposal: "norm" in sent ? { norm: { ...sent.norm, project } } : sent, project };
}

function proposalJudged(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): ReturnType<CitingAct<{ readonly proposal: ProposalId }, ProposalCodes>> {
  const args = parseProposed<C.NormsProposal>(given);
  if (!args.ok) return args;
  const isMachine = ctx.class !== "interface";
  const read = judged(state, ctx, args.value.proposal, isMachine);
  if (!read.ok) return read;
  const { proposal, project } = heldFor(ctx, read.value);
  const words = isMachine ? read : memberWords(proposal, null);
  if (!words.ok) return words;
  const parts =
    "relation" in proposal ? relationToPropose(state.given.norms, ctx, proposal.relation.write) : accept([]);
  if (!parts.ok) return parts;
  if (isMachine && !areNamesOfThings(state, ctx, proposal)) return refuse("arguments_malformed");
  const names = named(proposal, parts.value);
  // Held with an event its proposer can't see, or that nobody holds, it would be answered to nobody, them included.
  if (!names.events.every((one) => state.isEvent(ctx, one))) return refuse("event_unknown");
  const sent = canonical(eventsKnown(state, ctx, proposal, names.events));
  const itsParts = canonical(eventsKnown(state, ctx, parts.value, names.events));
  return accept({
    cites: names.passages,
    write: (undetermined) => {
      const id = newProposalId(state.given.work);
      return state.transact(ctx, (tx) => {
        runIn(
          tx,
          sql`INSERT INTO ${PROPOSAL} (id, request, proposal, names, project, proposer, machine, made_at) VALUES (${id}, ${args.value.request}, ${sent}, ${parts.value.length === 0 ? null : itsParts}, ${project}, ${ctx.caller}, ${isMachine ? 1 : 0}, ${state.nowOf(
            names.passages.map(({ document }) => document),
            ctx,
            names.events,
          )})`,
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
  if (memberReason(args.value.reason) === null) return textRefused("reason", args.value.reason, REASON_MAX);
  const row = proposalRow(state, ctx, args.value.proposal);
  if (row === null) return refuse("proposal_unknown");
  const already = adopted(row);
  if (already !== null) return refuse(already);
  const uptake = judgeUptake(NORMS_WORK_KIND, args.value.taken);
  if (!uptake.ok) return refuse(uptake.code);
  const held = json<C.NormsProposal>(row.proposal);
  // What is taken up is what the member was told, a reason that they weren't told among it.
  const isSilent = reasonsOf(held).some(([, words]) => words === "");
  const read =
    uptake.value.uptake === "as_proposed" ? accept(held) : judged(state, ctx, uptake.value.content, isSilent);
  if (!read.ok) return read;
  const content = read.value;
  // An edit is of what was proposed: a norm stays a norm, and an adoption an adoption.
  if (Object.keys(content)[0] !== Object.keys(held)[0]) return refuse("arguments_malformed");
  const words = memberWords(content, held);
  if (!words.ok) return words;
  const kept = uptakeKept(proposalHeld(state, ctx, text(row.id)), held, uptake.value);
  const taking: Taking = { id: text(row.id) as ProposalId, uptake: kept as unknown as JsonValue };
  const reason = args.value.reason;
  const d = fieldsOf(args.value.declaration);
  const inNorms = (makes: NormTaking<ProposalClosed>["makes"]) =>
    takeUpInNorms<ProposalClosed>(state.hold, ctx, {
      proposal: taking.id,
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
        corrects: d.corrects ?? null,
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
        takes: d.takes,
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
    { norm: p.norm, body: p.body, by: p.by, takes: d.takes, cites: p.cites, reason },
    taking,
  );
  return recorded.ok ? accept({ made: recorded.value.id }) : recorded;
}

/** Sets a proposal aside as the member's own act, writing nothing it proposes. A member may take it up later. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideNormsProposalRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<ProposalSetAside, ArgumentsMalformed | TextMalformed | NotAMember | C.ProposalUnknown | ProposalDecided> {
  const args = parseSettingAside(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { proposal, reason } = args.value;
  if (reason !== null && memberReason(reason) === null) return textRefused("reason", reason, REASON_MAX);
  const row = proposalRow(state, ctx, proposal);
  if (row === null) return refuse("proposal_unknown");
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
  const row = proposalRow(state, ctx, args.value.proposal);
  if (row === null) return refuse("proposal_unknown");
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
  const { project, about, after, limit } = args.value;
  const which = args.value.state;
  if (!["open", "adopted", "set_aside", "all"].includes(which)) return refuse("arguments_malformed");
  if (limit < 1 || limit > PROPOSALS_PAGE_MAX) return refuse("arguments_malformed");
  let position = 0;
  if (after !== null) {
    const row = proposalRow(state, ctx, after);
    if (row === null) return refuse("position_malformed");
    position = Number(row.seq);
  }
  const seen = proposalsSeen(state, ctx);
  const rows = (
    about !== null
      ? state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE seq > ${position} ORDER BY seq`)
      : project === null
        ? state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE project IS NULL AND seq > ${position} ORDER BY seq`)
        : state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE project = ${project} AND seq > ${position} ORDER BY seq`)
  ).flatMap((row) => {
    const made = { by: text(row.proposer), project: textOrNull(row.project) };
    const told = isMadeAbout(state.given.work, ctx, made, about) ? seen(row) : null;
    if (told === null) return [];
    const one = proposalFrom(state, ctx, told);
    const { adoptedAs, setAside } = one;
    // One set aside and adopted since is both, with both acts told.
    if (which === "set_aside") return setAside !== null ? [one] : [];
    if (which === "adopted") return adoptedAs !== null ? [one] : [];
    return which === "all" || (setAside === null && adoptedAs === null) ? [one] : [];
  });
  const items = rows.slice(0, limit);
  return accept({ items, next: rows.length > limit ? (items.at(-1)?.id ?? null) : null });
}
