// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`), and itself
// over it, with a stand-in for `slice/action`, whose transactions every write joins.
import type { CallContext } from "@civicsmith/kernel-ops";
import { askHold, type PackageDeclaration, type Transaction, transact } from "@civicsmith/kernel-store";
import { registerOwnActs } from "@civicsmith/slice-success-records";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, id, packageName, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { casesOf } from "@civicsmith/world/stated-cases";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { determinationsOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TYPES,
  type ActionId,
  type ActionOpening,
  type ActionSays,
  type ActionWordsAsked,
  type ActionWrite,
  actionOf,
  type EntryId,
  type EntryKept,
  type EntryShown,
  expungeHeldWords,
  openAction,
  ownActsReader,
  startActionKeeping,
  writeAction,
} from "../../contract.ts";

/** What a test says was taken out of a document of a letter sent, by the document. */
export const removedFrom = starter(
  "what was taken out of letters",
  () => new Map<string, EntryShown["passageRemoved"]>(),
);
const started = starter("slice-action-keeping", (w) => {
  const own = w.holds(ACTION_KEEPING_PACKAGE);
  const { authority } = w;
  const successes = successesOf(w);
  const made = value(
    startActionKeeping({
      store: own.store,
      ops: own.ops,
      record: own.record(ACTION_TYPES),
      determinations: determinationsOf(w),
      successes,
      steps: stepsOf(w),
      obligations: obligationsOf(w),
      entities: entitiesOf(w),
      organisations: organisationsOf(w),
      sources: sourcesOf(w),
      cases: casesOf(w),
      stances: stancesOf(w),
      joined: authority.joined,
      owners: authority.owners,
      activeMember: authority.activeMember,
      counselMatter: authority.counselMatter,
      passagesRemoved: (_ctx, document) => removedFrom(w).get(document) ?? null,
      profiles: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerOwnActs(successes, ownActsReader(made.held)));
  return made;
});
export const heldOf = (w: World) => started(w).held;
export const writingOf = (w: World) => started(w).writing;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  removedFrom(w);
  started(w);
  w.holds(ABOVE).store;
  return w;
}

// ---- what `slice/action` does ----

const ABOVE: PackageDeclaration<"meaning"> = {
  name: packageName("slice-action"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [],
};
type Answer = { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string };
/** Runs an act as the package above does: in a transaction of its own, undone where it refuses. */
export function acting<R extends Answer>(w: World, ctx: CallContext, work: (tx: Transaction) => R): R {
  const by = { producedBy: { component: ABOVE.name, version: "0.1.0" }, actor: ctx.caller };
  return transact(w.holds(ABOVE).store, by as never, work as never) as R;
}

export const words = (text: string) => ({ words: text, drafted: null });
export const NOTHING_SAID = {
  ...{ asks: null, copied: [], partners: [], contact: null, press: null, confidential: false, stake: null },
  ...{
    laws: [],
    rests: [],
    claimsBreach: false,
    override: null,
    tier: "undetermined" as const,
    seeks: [],
    replyOwed: null,
  },
} satisfies Partial<ActionSays>;
type Opening = Partial<Omit<ActionOpening, "says">> & Partial<ActionSays>;
/** Has a member start an action to an office, as far as a test says nothing else, and answers its id. */
export async function opened(w: World, office: string, given: Opening = {}, who: Who = "ann"): Promise<ActionId> {
  const ctx = await w.as(who);
  const { project = TIPS, kind = "records_request", follows = null, step = null, from = null, ...says } = given;
  const made = acting(w, ctx, (tx) => ({
    ok: true as const,
    value: openAction(writingOf(w), tx, ctx, {
      ...({ project, kind, follows, step, from } as Omit<ActionOpening, "says">),
      says: {
        name: words("The lease of the pier"),
        to: { is: "office", office: id(office) as never },
        ...NOTHING_SAID,
        ...says,
      },
    }),
  }));
  return value(made).action;
}
/** Has a member write to an action, and answers what came of it. */
export async function wrote(w: World, action: ActionId, write: ActionWrite, who: Who = "ann") {
  const ctx = await w.as(who);
  return acting(w, ctx, (tx) => writeAction(writingOf(w), tx, ctx, action, write));
}
export const DAY_ZONE = "America/Halifax";
export const day = (text: string) => ({ value: text, precision: "day", zone: DAY_ZONE }) as const;
const ENTRY: EntryKept = {
  ...{ is: "sent", at: day("2026-05-01"), by: null, held: null, note: null, stage: null, answers: null },
  ...{ spokenBy: null, receipt: null, saidBy: null, came: null, decided: null, fee: null, pressure: null },
};
/** Records a letter, a reply or a silence of a day, and answers its entry. */
export async function recorded(
  w: World,
  action: ActionId,
  is: EntryKept["is"],
  on: string,
  given: Partial<EntryKept> = {},
  who: Who = "ann",
): Promise<EntryId> {
  const own = is === "received" ? ({ saidBy: "addressee", came: "to_us" } as const) : {};
  const done = value(
    await wrote(w, action, { write: "entry", entry: { ...ENTRY, is, at: day(on), ...own, ...given } }, who),
  );
  if (done.entry === null) throw new TypeError("no entry was made");
  return done.entry;
}
/** An action as a member sees it. */
export const shown = async (w: World, action: string, who: Who = "ann") =>
  value(actionOf(heldOf(w), await w.as(who), action));
/** Moves an action, or says something of it, over what the member read of it a moment before. */
export async function moved(w: World, action: ActionId, to: Extract<ActionWrite, { write: "move" }>["to"]) {
  const { seen } = await shown(w, action);
  const ends =
    to === "resolved"
      ? ({ as: "completed", outcome: words("It was carried out.") } as const)
      : { as: null, outcome: null };
  return wrote(w, action, { write: "move", to, ...ends, seen, why: words("So it goes on.") });
}
export async function said(
  w: World,
  action: ActionId,
  set: Extract<ActionWrite, { write: "says" }>["set"],
  says: Partial<ActionSays>,
  why: string | null = null,
) {
  const { seen } = await shown(w, action);
  return wrote(w, action, { write: "says", set, says, seen, why: why === null ? null : words(why) });
}
/** Has a member remove words of an action for good, under whatever hold stands over it. */
export async function expunged(
  w: World,
  asked: Partial<ActionWordsAsked> & { readonly action: ActionId },
  who: Who = "ann",
) {
  const ctx = await w.as(who);
  const all = {
    acts: [],
    entries: [],
    ground: { ground: "unlawful_to_hold" },
    reason: "It names a child.",
    ...asked,
  } as const;
  return askHold(w.holds(ACTION_KEEPING_PACKAGE).store, { form: "bundle", bundle: asked.action }, (hold) =>
    acting(w, ctx, (tx) => expungeHeldWords(writingOf(w), tx, ctx, all, hold)),
  );
}
