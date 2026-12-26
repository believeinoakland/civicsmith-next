// One act of three packages: every text kept in a project, and the removing of any of them for good. All that can refuse
// is asked of the three before any removes a word. Given again after a stop, it passes over what is gone and goes on.
import { compareInstants } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { askJournalWords, expungeJournalWords, journalWords } from "@civicsmith/slice-project-journal";
import {
  type ActId,
  askStanceWords,
  expungeStanceWords,
  stanceWords,
  TEXT_MAX,
  type WordsNamed,
} from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { actingIn, eyesOf } from "./eyes.ts";
import { joinedPage, type Part } from "./joined.ts";
import type { Asked } from "./pages.ts";
import type { State } from "./state.ts";
import { askWorkWords, expungeWorkWords, workWords } from "./texts.ts";
import { accept, facts, refuse, textOf } from "./values.ts";

/** Every text of the three packages, the newest first; of one instant, this package's before the others'. */
export function wordsKeptRun(state: State, ctx: CallContext, asked: { readonly project: string } & Asked) {
  const entry = eyesOf(state, ctx, asked.project);
  if (!entry.ok) return entry;
  const eyes = entry.value;
  const { stancesJoining, journalJoining } = state.given;
  const parts: readonly Part<C.WordsKept>[] = [
    (after, limit) => workWords(eyes, after, limit),
    (after, limit) => {
      const { words, ...page } = stanceWords(stancesJoining, ctx, eyes.project, after, limit);
      return { items: words, ...page };
    },
    (after, limit) => {
      const { words, ...page } = journalWords(journalJoining, ctx, eyes.project, after, limit);
      return { items: words, ...page };
    },
  ];
  return joinedPage(
    parts,
    asked,
    (a, b) => compareInstants(a.at, b.at) > 0,
    ({ on, written: { act, words } }) => `${act} ${on} ${words}`,
  );
}

export type ExpungeAsked = {
  readonly project: string;
  readonly what: WordsNamed;
  readonly ground: ExpungeGround;
  readonly reason: string;
};
/** What a ground names, blank where it says nothing. */
const namedBy = (ground: ExpungeGround): readonly string[] =>
  ground.ground === "court_order"
    ? [ground.order]
    : ground.ground === "lawful_demand"
      ? [ground.demandKind, ground.demand]
      : [];

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(state: State, ctx: CallContext, asked: ExpungeAsked) {
  const { what, ground } = asked;
  const eyes = actingIn(state, ctx, asked.project);
  if (!eyes.ok) return eyes;
  const { project } = eyes.value;
  const why = textOf("reason", asked.reason, TEXT_MAX.reason);
  if (!why.ok) return why;
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  if (beginsWithAddress(asked.reason)) return refuse("text_malformed", facts({ field: { code: "reason" } }));
  if (namedBy(ground).some((one) => one.trim() === "")) return refuse("ground_incomplete");
  if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted", facts({ kind: ground.demandKind }));

  const { stancesJoining, journalJoining } = state.given;
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  const isPurged = "purged" in what;
  const work = await askWorkWords(state, ctx, project, what, ground);
  const stances = work.ok ? await askStanceWords(stancesJoining, ctx, project, what, ground) : work;
  const journal = stances.ok ? await askJournalWords(journalJoining, ctx, project, what, ground) : stances;
  if (!work.ok || !stances.ok || !journal.ok) {
    // Of something purged it isn't told that a hold keeps its words.
    return isPurged || journal.ok ? accept({ expunged: "not_said" as const }) : journal;
  }
  if (!isPurged) {
    const known = new Set([work, stances, journal].flatMap(({ value }) => [...value.held, ...value.gone]));
    const unknown = [...new Set(what.acts)].filter((act) => !known.has(act as ActId));
    if (unknown.length > 0 || what.acts.length === 0)
      return refuse("nothing_there", { facts: unknown.map((act) => ({ name: "act", value: act })) });
  }
  const { reason } = asked;
  const removed =
    (await failed(expungeJournalWords(journalJoining, ctx, project, journal.value.held, ground, reason))) ??
    (await failed(expungeStanceWords(stancesJoining, ctx, project, stances.value.held, ground, reason))) ??
    (await failed(expungeWorkWords(state, ctx, project, work.value.held, ground, why.value)));
  if (removed !== null && !isPurged) return removed;
  return accept({ expunged: isPurged ? ("not_said" as const) : (true as const) });
}
/** The refusal, where there is one. */
async function failed<R extends { readonly ok: boolean }>(
  answer: Promise<R>,
): Promise<Extract<R, { readonly ok: false }> | null> {
  const done = await answer;
  return done.ok ? null : (done as Extract<R, { readonly ok: false }>);
}
