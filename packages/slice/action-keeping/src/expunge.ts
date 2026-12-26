// Removing words of one action for good: from the one table that holds them, and from the versions of its bundle that
// were made while it held one of the three texts a search may find.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import { expunge, type HoldAnswer, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { Eyes } from "./eyes.ts";
import { type HeldAction, heldAction } from "./held.ts";
import { wordsIn } from "./parts.ts";
import type { State } from "./state.ts";
import { SAID, UNDER_HOLD, WORDS } from "./tables.ts";
import { accept, jsonOf, must, refuse } from "./values.ts";
import { Act } from "./write.ts";

/** Everything stated of an action that names words, by whose they are: what they are of, and whether they still are. */
function wordsEver(state: State, held: HeldAction) {
  const of = (entry: string, part: string, value: unknown) =>
    wordsIn(value).map((one) => ({ act: String(one.act), entry, part }));
  return [
    ...held.deeds.flatMap((one) => of(one.entry ?? "", "wrote", one.wrote)),
    ...held.entries.flatMap((one) => of(one.entry, "", one.says)),
    ...state
      .rows(sql`SELECT entry, part, value FROM ${SAID} WHERE action = ${held.action}`)
      .flatMap((row) => of(String(row.entry), String(row.part), jsonOf(row.value))),
  ];
}
/** The parts whose words the bundle holds a copy of. */
const COPIED: ReadonlySet<string> = new Set(["name", "asks", "outcome"]);

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function expungeHeldWords(
  state: State,
  open: Transaction,
  ctx: CallContext,
  asked: C.ActionWordsAsked,
  hold: HoldAnswer,
): ReturnType<typeof C.expungeHeldWords> {
  const { action, ground } = asked;
  const tx = joinTransaction(open, state.given.store);
  const held = heldAction(state, action);
  if (held === null || Eyes.on(state, ctx, held)?.sight !== "sees")
    return refuse("nothing_there", { items: [...asked.acts, ...asked.entries] as Id<string>[] });
  const ever = wordsEver(state, held);
  const acts = new Set(asked.acts);
  const entries = new Set(asked.entries);
  const nothing = [
    ...[...acts].filter((act) => !ever.some((one) => one.act === act)),
    ...[...entries].filter((entry) => !ever.some((one) => one.entry === entry && entry !== "")),
  ];
  if (nothing.length > 0 || acts.size + entries.size === 0)
    return refuse("nothing_there", { items: nothing as Id<string>[] });

  /** The rows that are left of those, each by what a tombstone may name of it. */
  const keys: readonly Row[] = [...acts]
    .map((act): Row => ({ act, action }))
    .concat([...entries].map((entry): Row => ({ entry, action })));
  let removed = 0;
  for (const key of keys) {
    const gone = expunge(tx, WORDS, key, ground, ctx.caller, hold);
    if (gone.ok) removed += 1;
    // What a hold or an incomplete ground refuses, it refuses of the first row, before anything is written.
    else if (gone.code === "hold_in_place" || gone.code === "hold_unknown" || gone.code === "ground_incomplete")
      return refuse(gone.code, { items: [action] });
    else if (gone.code !== "nothing_to_expunge")
      throw new TypeError(`action-keeping: an expunging was refused (${gone.code})`);
  }
  if (removed === 0) return accept(true);

  const act = new Act(state, tx, ctx, action, held.deeds.length);
  const recorded = held.entries.filter((one) => entries.has(one.entry) || acts.has(one.act));
  for (const one of recorded) if (!one.expunged) act.sayOf(one.entry, "expunged", true);
  const [first, second] = new Set([
    ...entries,
    ...held.deeds.flatMap((one) => (acts.has(one.act) ? [one.entry ?? ""] : [])),
  ]);
  const wrote = act.keeping().kept<C.Written>("why", { words: asked.reason, drafted: null });
  act.did("expunged", { entry: second === undefined && first !== "" ? (first ?? null) : null, wrote });
  if (hold.stands !== false)
    act.add(UNDER_HOLD, { ground: ground.ground, hold: hold.stands === null ? "unknown" : "in_place" });
  act.follows();
  if (ever.some((one) => one.entry === "" && COPIED.has(one.part) && acts.has(one.act)))
    forgetVersions(state, tx, ctx, action, ground, hold);
  return accept(true);
}

/** Removes every version of the bundle but the live one, which holds none of the words any more. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function forgetVersions(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  action: C.ActionId,
  ground: C.ActionWordsAsked["ground"],
  hold: HoldAnswer,
): void {
  const { record, whole } = state.given;
  const live = must(readBundle(record, whole(), action), "an action's bundle").version;
  const versions: VersionKey[] = [];
  for (let after = 0; ; ) {
    const page = must(bundleHistory(record, whole(), action, after, 200), "an action's versions");
    versions.push(...page.revisions.map((one) => one.version).filter((one) => one !== live));
    if (page.revisions.length === 0 || page.next === after) break;
    after = page.next;
  }
  if (versions.length > 0)
    must(expungeHistory(record, tx, ctx, { bundle: action, versions, ground, hold }), "an action's earlier versions");
}
