// The theories proposed: asked for, held apart, listed, set aside, and taken into a packet by a member,
// set aside before or not.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  newProposalId,
  type OpenProposal,
  type ProposalsAsked,
  type Proposed,
  type SetAside,
  type SettingAside,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import { ACTION_TEXT_MAX } from "@civicsmith/slice-action";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { accusing } from "./accusing.ts";
import { THEORIES_WORK } from "./declare.ts";
import { Eyes, type Named, type Pin, wasOf } from "./eyes.ts";
import { actsIn, determinationsIn, mattersOf, normsOf, overOf, PACKET_MAX } from "./judge.ts";
import {
  inSession,
  type PacketRow,
  runIn,
  SLOTS,
  type State,
  type TheoryRow,
  type TheoryState,
  theoryMoved,
} from "./state.ts";
import { PROPOSAL, PROPOSAL_WORDS } from "./tables.ts";
import { accept, keyOf, refuse, refuseAt, spelled } from "./values.ts";

export type HeldProposal = {
  readonly n: number;
  readonly proposal: WorkProposalId;
  readonly request: string | null;
  readonly project: Id<string> | null;
  /** The matters it is about and the norms it rests on, each with whose it was as it was proposed. */
  readonly names: readonly Pick<Pin, "named" | "was">[];
  readonly state: TheoryState;
  /** The packet that took it, by whose hold and purge it goes from then on; `null` until then. */
  readonly packet: C.PacketId | null;
  readonly by: C.PacketShown["by"];
  readonly machine: boolean;
  readonly at: C.PacketShown["at"];
  /** Who set it aside and when, or `null`; and who took it into its packet and when, or `null`. */
  readonly aside: Omit<SetAside, "reason"> | null;
  readonly taken: Omit<SetAside, "reason"> | null;
};
const heldOf = (row: Row): HeldProposal =>
  ({
    n: Number(row.n),
    proposal: row.proposal,
    request: row.request,
    project: row.project,
    names: JSON.parse(String(row.names)),
    state: row.state,
    packet: row.packet,
    by: row.by_actor,
    machine: Number(row.machine) === 1,
    at: row.at,
    aside: row.aside_by === null ? null : { by: row.aside_by, at: row.aside_at },
    taken: row.taken_by === null ? null : { by: row.taken_by, at: row.taken_at },
  }) as unknown as HeldProposal;

/** What a proposal says, or `null` once that is expunged. */
const saidBy = (state: State, proposal: string) => {
  const [sent] = state.rows(
    sql`SELECT words FROM ${PROPOSAL_WORDS} WHERE proposal = ${proposal} AND slot = 'proposal'`,
  );
  return sent === undefined ? null : (JSON.parse(String(sent.words)) as C.TheoryProposal);
};
/** A proposal the call may see: its project by its own sight, and all it names, of what is held no longer by the rule of
 *  what a version holds, so that what it says can still be set aside and expunged; `null` for any other. */
export function proposalSeen(eyes: Eyes, proposal: string): HeldProposal | null {
  const [row] = eyes.state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${proposal}`);
  return row === undefined ? null : seen(eyes, heldOf(row));
}
function seen(eyes: Eyes, held: HeldProposal): HeldProposal | null {
  if (held.project !== null && !eyes.project(held.project)) return null;
  const made = held.by === eyes.ctx.caller;
  return held.names.every((one) => eyes.sees(one, made) !== "withheld") ? held : null;
}

/** Whose a theory of a packet is: the proposal's that it names, open, set aside or taken by this packet already; else
 *  that of the same words in an earlier version, so that a later one neither takes it from who wrote it nor drops the
 *  machine's label; else the caller's own. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function proposalFor(
  eyes: Eyes,
  packet: PacketRow | null,
  asked: {
    readonly says: string;
    readonly remedy: string | null;
    readonly norms: readonly string[];
    readonly proposal: string | null;
  },
) {
  type From = Pick<TheoryRow, "by" | "machine" | "proposal" | "uptake">;
  const { state } = eyes;
  const saysSame = (one: string | undefined, remedy: string | null | undefined) =>
    one === asked.says && (remedy ?? null) === asked.remedy;
  const onSame = (norms: readonly string[]) => keyOf([...norms].sort()) === keyOf([...asked.norms].sort());
  const earlier = packet === null ? [] : state.theories(packet.packet, null);
  const acts = new Map(packet === null ? [] : state.versions(packet.packet).map(({ version, act }) => [version, act]));
  const isSame = ({ version, n }: TheoryRow) => {
    const act = acts.get(version);
    const words = act === undefined ? undefined : state.words(act);
    return saysSame(words?.get(SLOTS.theory(n))?.words, words?.get(SLOTS.remedy(n))?.words);
  };
  // Taken again as an earlier version has it, it was taken up as it was there; else it is edited, if it was proposed.
  const from = ({ by, machine, proposal }: TheoryRow, again: TheoryRow | undefined): From => {
    const uptake = again !== undefined && onSame(again.norms) ? again.uptake : proposal === null ? null : "edited";
    return { by, machine, proposal, uptake };
  };
  if (asked.proposal === null) {
    const same = earlier.filter(isSame);
    const before = same.find(({ norms }) => onSame(norms)) ?? same[0];
    return accept(
      before === undefined
        ? ({ by: eyes.ctx.caller, machine: false, proposal: null, uptake: null } satisfies From)
        : from(before, before),
    );
  }
  const taken = earlier.filter(({ proposal }) => proposal === asked.proposal);
  const [last] = taken;
  if (last !== undefined) {
    return accept(
      from(
        last,
        taken.find((theory) => isSame(theory) && onSame(theory.norms)),
      ),
    );
  }
  const held = proposalSeen(eyes, asked.proposal);
  const sent = held === null || theoryMoved(held.state, "take") === null ? null : saidBy(state, held.proposal);
  if (held === null || sent === null) return refuseAt("proposal_unknown", asked.proposal);
  const uptake = saysSame(sent.says, sent.remedy) && onSame(sent.norms) ? "as_proposed" : "edited";
  return accept({ by: held.by, machine: held.machine, proposal: held.proposal, uptake } satisfies From);
}
/** Marks the proposals a version took as taken by its packet, those it had taken before left as they are. */
export function takeProposals(
  state: State,
  tx: Transaction,
  { packet, by, at }: Omit<SetAside, "reason"> & { readonly packet: C.PacketId },
  named: readonly (string | null)[],
) {
  for (const proposal of named) {
    const [row] = proposal === null ? [] : state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${proposal}`);
    const to = row === undefined ? null : theoryMoved(heldOf(row).state, "take");
    if (to === null) continue;
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET state = ${to}, packet = ${packet}, taken_by = ${by}, taken_at = ${at} WHERE proposal = ${proposal}`,
    );
    runIn(tx, sql`UPDATE ${PROPOSAL_WORDS} SET packet = ${packet} WHERE proposal = ${proposal}`);
  }
}

// ---- the ops ----

/** What is asked about, judged for an act: each matter seen, each once. */
const aboutOf = (eyes: Eyes, about: readonly C.PacketMatterAsked[]) =>
  overOf("about", about.map(keyOf), PACKET_MAX.matters) ?? mattersOf(eyes, about);

export async function askRun(state: State, ctx: CallContext, asked: C.TheoriesAsk) {
  if (!inSession(ctx)) return refuse("not_a_session");
  const eyes = new Eyes(state, ctx);
  const project = asked.project as Id<string> | null;
  const position = actsIn(state, ctx, project);
  if (project !== null && position !== null && !eyes.project(project)) return refuse(position);
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  if (position !== null) return refuse(position);
  if (asked.about.length === 0) return refuse("arguments_malformed");
  const about = aboutOf(eyes, asked.about);
  if (!about.ok) return about;
  const [first] = about.value;
  const only = about.value.length > 1 || first === undefined ? null : first;
  // A run over a matter alone would see no project, and so nothing that is the project's.
  const subject = project ?? (only === null ? null : only.is === "question" ? only.question : only.determination);
  const made = await askForWork(state.given.work, ctx, THEORIES_WORK, asked, subject);
  return made.ok ? made : refuse(made.code as ForeignCode);
}

/** Whose a theory proposed is: of the project that the assistant's run is over, by the run and never by what it says, since
 *  its words may tell of that project; a member's own as the member says. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function projectFor(ctx: CallContext, asked: string | null): Id<string> | null {
  if (ctx.class !== "assistant") return asked as Id<string> | null;
  return ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
}

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function proposeRun(state: State, ctx: CallContext, sent: Proposed<C.TheoryProposal>) {
  const { long } = ACTION_TEXT_MAX;
  const { proposal: asked, request } = sent;
  const eyes = new Eyes(state, ctx);
  const project = projectFor(ctx, asked.project);
  if (project !== null) {
    const read = gate(state.given.stances, ctx, project);
    if (!read.ok) return refuse(read.code);
    // A published case lets one read, and take no part.
    const { reads, acts } = read.value;
    if (reads === "opened") return refuse(acts.may || acts.why === "not_a_session" ? "not_a_participant" : acts.why);
  }
  if (asked.about.length === 0) return refuse("arguments_malformed");
  const about = aboutOf(eyes, asked.about);
  if (!about.ok) return about;
  const norms = normsOf(state, ctx, asked.norms);
  if (!norms.ok) return norms;
  const says = spelled(asked.says, "says", long);
  if (!says.ok) return says;
  const remedy = asked.remedy === null ? null : spelled(asked.remedy, "remedy", long);
  if (remedy !== null && !remedy.ok) return remedy;
  const why = spelled(asked.why, "why", long);
  if (!why.ok) return why;
  const accuses = accusing(eyes, null, determinationsIn(about.value), [
    ["says", says.value],
    ["remedy", remedy?.value],
    ["why", why.value],
  ]);
  if (accuses !== null) return accuses;
  const proposal = newProposalId(state.given.work);
  const held: C.TheoryProposal = { ...asked, project, says: says.value, remedy: remedy?.value ?? null, why: why.value };
  const open: TheoryState = "open";
  const named: readonly Named[] = [...about.value, ...norms.value.map((norm) => ({ is: "norm", norm }) as const)];
  const names = named.map((one) => ({ named: one, was: wasOf(state, one) }));
  return state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (proposal, request, project, names, state, by_actor, machine, at) VALUES (${proposal}, ${request}, ${project}, ${keyOf(names)}, ${open}, ${ctx.caller}, ${ctx.class === "assistant" ? 1 : 0}, ${state.instant()})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL_WORDS} (proposal, slot, words) VALUES (${proposal}, 'proposal', ${keyOf(held)})`,
    );
    return accept({ proposal });
  });
}

/** What became of a proposal that was set aside. */
const asideOf = (state: State, { proposal, aside, taken }: HeldProposal) => {
  const [why] = state.rows(sql`SELECT words FROM ${PROPOSAL_WORDS} WHERE proposal = ${proposal} AND slot = 'reason'`);
  return {
    aside: { ...aside, reason: why === undefined ? null : String(why.words) },
    ...(taken === null ? {} : { taken }),
  };
};

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function openRun(state: State, ctx: CallContext, asked: ProposalsAsked) {
  const eyes = new Eyes(state, ctx);
  const from = asked.after === null ? null : proposalSeen(eyes, asked.after);
  // After one that isn't held, nothing follows, nor after one the call may not see, which so answers alike.
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  if (asked.after !== null && from === null) return accept([]);
  const open: TheoryState = "open";
  const { aside = false, about = null } = asked;
  const isAbout = ({ project, names }: HeldProposal): boolean =>
    about === null ||
    [project, ...names.map(({ named }) => (named.is === "question" ? named.question : null))].some(
      (one) => one !== null && about.includes(one),
    );
  // One that a packet took is told of to whoever may know of that packet alone.
  const isTold = ({ packet }: HeldProposal): boolean => packet === null || eyes.packet(packet) !== null;
  const found: OpenProposal<C.TheoryProposal>[] = [];
  for (const row of state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE iif(${aside ? 1 : 0}, aside_by IS NOT NULL, state = ${open}) AND n > ${from?.n ?? 0} AND (${asked.request} IS NULL OR request = ${asked.request}) ORDER BY n`,
  )) {
    const held = seen(eyes, heldOf(row));
    const proposal = held === null ? null : saidBy(state, held.proposal);
    if (held === null || proposal === null || !isAbout(held) || !isTold(held)) continue;
    const { proposal: id, request, by, machine, at } = held;
    const became = aside ? asideOf(state, held) : {};
    found.push({ id, request, proposal, by, machine, at, ...became } as OpenProposal<C.TheoryProposal>);
    if (found.length === asked.limit) break;
  }
  return accept(found);
}

export async function asideRun(state: State, ctx: CallContext, asked: SettingAside) {
  return state.transact(ctx, (tx) => {
    if (!inSession(ctx)) return refuse("not_a_session");
    const held = proposalSeen(new Eyes(state, ctx), asked.proposal);
    if (held !== null && !state.given.contribute(ctx)) return refuse("capability_missing");
    const to = held === null || saidBy(state, held.proposal) === null ? null : theoryMoved(held.state, "set_aside");
    if (held === null || to === null || actsIn(state, ctx, held.project) !== null)
      return refuseAt("proposal_unknown", asked.proposal);
    const at = state.instant();
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET state = ${to}, aside_by = ${ctx.caller}, aside_at = ${at} WHERE proposal = ${held.proposal}`,
    );
    if (asked.reason !== null)
      runIn(
        tx,
        sql`INSERT INTO ${PROPOSAL_WORDS} (proposal, slot, words) VALUES (${held.proposal}, 'reason', ${asked.reason})`,
      );
    return accept({ proposal: held.proposal, by: ctx.caller, at, reason: asked.reason });
  });
}
