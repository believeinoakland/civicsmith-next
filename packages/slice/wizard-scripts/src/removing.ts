// Removing words for good: the text of a version or of all, a reason, or a proposal's. The rows that say who did what,
// and when, stay, and so does the store's tombstone.

import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, ExpungeGround, HoldAnswer, Row, TableDeclaration, Transaction } from "@civicsmith/kernel-store";
import { askHoldOf, expunge, sql } from "@civicsmith/kernel-store";
import { askedToForget, type WordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type ArgsOf, note } from "./acts.ts";
import { isTheAis } from "./free-words.ts";
import { heldOver, kept, proposalSeen } from "./proposals.ts";
import { actRefused, hasVersion, runIn, State, standingOf } from "./state.ts";
import {
  ACT,
  ASIDE_REASON,
  ASKED,
  BODY,
  DECISION,
  PROPOSAL,
  PROPOSED,
  REASON,
  SOURCE,
  TAKEN,
  UNDER_HOLD,
  VERSION,
} from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

/** One row to remove: a version's text, a reason or a proposal's words. */
type Piece = { readonly table: TableDeclaration; readonly key: Row };
/** What an item names: its rows, and the project whose hold covers them, or `null` for any in the team. */
type Named = { readonly pieces: readonly Piece[]; readonly project: string | null };
type Tied = { readonly scripts: ReadonlySet<string>; readonly proposals: ReadonlySet<string> };

// ---- what holds the words ----

/** What an item names, some of its rows gone already, it may be; or why it names none. */
function piecesOf(state: State, ctx: CallContext, item: C.ScriptWordsItem) {
  if ("proposal" in item) {
    const one = proposalSeen(state, ctx, item.proposal);
    if (one === null) return refuse("proposal_unknown");
    const key = { proposal: one.id };
    return accept<Named>({
      pieces: [PROPOSED, ASIDE_REASON].map((table) => ({ table, key })),
      project: heldOver(state, one),
    });
  }
  const one = standingOf(state, item.script);
  if (one === null) return refuse("script_unknown");
  const { script, newest } = one;
  if ("act" in item) {
    const found = state.rows(sql`SELECT n FROM ${ACT} WHERE script = ${script} AND n = ${item.act}`);
    if (found.length === 0) return refuse("act_absent");
    return accept<Named>({ pieces: [{ table: REASON, key: { script, n: item.act } }], project: null });
  }
  const { version } = item;
  if (version !== null && !hasVersion(one, version)) return refuse("version_unknown");
  const versions = version === null ? Array.from({ length: newest }, (_, at) => at + 1) : [version];
  return accept<Named>({
    pieces: versions.map((one) => ({ table: BODY, key: { script, version: one } })),
    project: null,
  });
}

/** Every script and proposal that a copy or a proposal ties to the one given, however far. */
function tiedTo(tx: Transaction, start: string): Tied {
  const ties = new Map<string, Set<string>>();
  const tie = (a: string, b: string) => {
    for (const [from, to] of [
      [a, b],
      [b, a],
    ] as const)
      ties.set(from, (ties.get(from) ?? new Set()).add(to));
  };
  for (const { script, of_name } of runIn(tx, sql`SELECT script, of_name FROM ${VERSION} WHERE how = 'copied'`))
    tie(String(script), String(of_name));
  for (const { script, source } of runIn(tx, sql`SELECT script, source FROM ${SOURCE}`))
    tie(String(script), String(source));
  const proposals = new Set<string>();
  for (const { proposal, script, asked, became } of runIn(
    tx,
    sql`SELECT p.proposal, p.script, a.script AS asked, ifnull(d.script, t.script) AS became FROM ${PROPOSAL} p LEFT JOIN ${ASKED} a ON a.request = p.request LEFT JOIN ${DECISION} d ON d.proposal = p.proposal LEFT JOIN ${TAKEN} t ON t.proposal = p.proposal`,
  )) {
    proposals.add(String(proposal));
    for (const one of [script, asked, became]) if (one !== null) tie(String(proposal), String(one));
  }
  const met = new Set([start]);
  // A set is walked past what is added to it on the way.
  for (const one of met) for (const next of ties.get(one) ?? []) met.add(next);
  return {
    scripts: new Set([...met].filter((one) => !proposals.has(one))),
    proposals: new Set([...met].filter((one) => proposals.has(one))),
  };
}
function stillHeld(state: State, tx: Transaction, ctx: CallContext, start: string): readonly C.TextHeld[] {
  const { scripts, proposals } = tiedTo(tx, start);
  const versions = [...scripts].flatMap((script) =>
    runIn(tx, sql`SELECT version FROM ${BODY} WHERE script = ${script} ORDER BY version`).map(({ version }) => ({
      script: script as C.ScriptId,
      version: Number(version),
    })),
  );
  const proposed = [...proposals].flatMap((proposal) => {
    const one = proposalSeen(state, ctx, proposal);
    return one === null || one.proposal === null ? [] : [{ proposal: one.id }];
  });
  return [...versions, ...proposed];
}

// ---- the act ----

/** Removes one piece: `false` where it was gone already. */
function remove(tx: Transaction, { table, key }: Piece, ground: ExpungeGround, by: Actor, hold: HoldAnswer) {
  const left = expunge(tx, table, key, ground, by, hold);
  if (left.ok) return accept(true);
  const { code } = left;
  if (code === "nothing_to_expunge") return accept(false);
  if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
  throw new TypeError(`wizard-scripts: an expunging was refused (${code})`);
}

/** Keeps, for the feed below, that a removal went on under a hold, or while none could be asked of. */
function noteHold(state: State, tx: Transaction, { ground }: ExpungeGround, by: Actor, { stands }: HoldAnswer): void {
  if (stands === false) return;
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (ground, by_actor, at, hold) VALUES (${ground}, ${by}, ${state.instant()}, ${stands === null ? "unknown" : "in_place"})`,
  );
}

/** That no hold could be told, with the project that it was asked over, where the call may name that: a member's answer
 *  whether it bears on a dispute goes by it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const unknown = ({ sight: { projects } }: CallContext, project: string | null) =>
  refuse(
    "hold_unknown",
    project !== null && (projects === "all" || (projects as readonly string[]).includes(project))
      ? { items: [project as Id<string>] }
      : {},
  );
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.expungeScriptWords>) {
  const { item, ground } = args;
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const named = piecesOf(state, ctx, item);
    if (!named.ok) return named;
    return ground.ground === "lawful_demand" && !state.given.demandKind(ground.demandKind)
      ? refuse("demand_kind_unlisted")
      : named;
  };
  const first = judge();
  if (!first.ok) return first;
  // A script belongs to no project, so any hold in the team covers it, and an AI's own words; a proposal may be of one.
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  const { project } = first.value;
  const over =
    project === null ? ({ form: "whole" } as const) : ({ form: "bundle", bundle: project as Id<string> } as const);
  const done = await askHoldOf(state.given.store, { over, ground: ground.ground }, (hold) =>
    state.transact(ctx, (tx) => {
      const named = judge();
      if (!named.ok) return named;
      const { pieces } = named.value;
      let removed = 0;
      for (const piece of pieces) {
        const done = remove(tx, piece, ground, ctx.caller, hold);
        if (!done.ok) return done;
        if (!done.value) continue;
        removed += 1;
        if (piece.table === BODY)
          note(state, tx, ctx, String(piece.key.script), "text_expunged", Number(piece.key.version));
      }
      if (removed === 0) return refuse("nothing_to_expunge");
      noteHold(state, tx, ground, ctx.caller, hold);
      const start = "proposal" in item ? item.proposal : "act" in item ? null : String(pieces[0]?.key.script);
      return accept({
        expunged: true as const,
        stillHeld: start === null ? [] : stillHeld(state, tx, ctx, start),
      });
    }),
  );
  return done.ok || done.code !== "hold_unknown" ? done : unknown(ctx, project);
}

/** Removes for good what an AI proposed from an instant on, since something that its run had read is expunged, with why
 *  members set it aside, which may quote it: all in one commit, or nothing goes. What a member took up as it was stays,
 *  and so does every script. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetProposedWords =
  (state: State): WordsForgetter =>
  ({ by, from }, on) => {
    const { ground, by: actor } = on;
    return askHoldOf(state.given.store, askedToForget(on), (hold) =>
      state.transactAs(actor, (tx): Awaited<ReturnType<WordsForgetter>> => {
        let went = false;
        for (const row of runIn(
          tx,
          sql`SELECT p.*, t.body FROM ${PROPOSAL} p LEFT JOIN ${PROPOSED} t ON t.proposal = p.proposal WHERE p.by_actor = ${by} AND p.machine = 1 AND p.at >= ${from} ORDER BY p.write_order`,
        )) {
          const one = kept(row);
          for (const table of isTheAis(state, one) ? [PROPOSED, ASIDE_REASON] : [ASIDE_REASON]) {
            const done = remove(tx, { table, key: { proposal: one.id } }, ground, actor, hold);
            if (!done.ok) return done;
            went ||= done.value;
          }
        }
        if (went) noteHold(state, tx, ground, actor, hold);
        return accept(went);
      }),
    );
  };

export const scriptWordsExpungedUnderHold: typeof C.scriptWordsExpungedUnderHold = (handle, after, limit) => {
  const expunged = State.of(handle)
    .rows(
      sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, 200)}`,
    )
    .map((row) => ({
      position: Number(row.position),
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by_actor) as Actor,
      at: String(row.at) as ReturnType<typeof C.scriptWordsExpungedUnderHold>["expunged"][number]["at"],
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
