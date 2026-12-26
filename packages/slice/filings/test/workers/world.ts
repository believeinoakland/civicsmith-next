// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`), the held
// packages of actions over it (`family.ts`), and itself.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Transaction, transact } from "@civicsmith/kernel-store";
import { ACTION_PACKAGE } from "@civicsmith/slice-action";
import {
  type ActionId,
  type ActionSays,
  type ActionWrite,
  openAction,
  writeAction,
} from "@civicsmith/slice-action-keeping";
import { PUBLIC_READ_ITEMS, PUBLIC_READ_PACKAGE, startPublicRead } from "@civicsmith/slice-public-read";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { at, world as begin, DUES, id, START, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { captureFamilyOf } from "@civicsmith/world/intake-capture";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf, publicDocketOf } from "@civicsmith/world/slice-publication";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { aboveOf, determinationsOf, importingOf, stancesOf } from "@civicsmith/world-actions";
import { FILINGS_ITEMS, FILINGS_PACKAGE, FILINGS_TYPES, FILINGS_WORK, startFilings } from "../../contract.ts";
import { actionsOf, datesOf, holdsOf, keepingOf } from "./family.ts";

/** What a test says of the stake a project declares in its matter. */
export const givenOf = starter("what a test gives", (): { stake: string | null; unread: boolean } => ({
  ...{ stake: null, unread: false },
}));
const TEAM = "pier-watch" as never;
/** Public-read, by which a stamp says who the team is. Nothing is fetched or checked by it here. */
export const publicReadOf = starter("slice-public-read", (w) => {
  const own = w.holds(PUBLIC_READ_PACKAGE);
  return value(
    startPublicRead({
      ...{ store: own.store, ops: own.ops, scheduler: own.scheduler, clock: w.clock },
      items: own.items([...PUBLIC_READ_ITEMS]),
      ...{ publication: publicationOf(w), docket: publicDocketOf(w), network: {} as never },
      ...{ fetching: {} as never, checker: {} as never, team: () => TEAM },
      keys: { owners: () => [], revoked: () => false } as never,
      origin: () => null,
    }),
  );
});

export const filingsOf = starter("slice-filings", (w) => {
  const own = w.holds(FILINGS_PACKAGE);
  const { authority } = w;
  return value(
    startFilings({
      store: own.store,
      ops: own.ops,
      record: own.record(FILINGS_TYPES),
      work: own.work([FILINGS_WORK]),
      items: own.items(FILINGS_ITEMS),
      actions: actionsOf(w),
      dates: datesOf(w),
      holds: holdsOf(w),
      determinations: determinationsOf(w),
      stances: stancesOf(w),
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      publication: publicationOf(w),
      importing: importingOf(w),
      publicRead: publicReadOf(w),
      capturing: captureFamilyOf(w).capturing,
      texts: textKeepingOf(w),
      contents: contentsOf(w),
      norms: normsOf(w),
      time: timeOf(w),
      entities: entitiesOf(w),
      organisations: organisationsOf(w),
      profiles: () => w.jurisdiction(),
      contribute: authority.contribute,
      ownMatter: authority.ownMatter,
      stake: (project) => {
        if (project !== TIPS && project !== DUES) return null;
        const { stake, unread } = givenOf(w);
        if (unread) return null;
        return { stake: stake as never, since: stake === null ? null : (at(START) as never) };
      },
      cover: authority.cover as never,
      demandKinds: w.demandKinds,
      jurisdiction: () => w.jurisdiction() as never,
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  givenOf(w);
  filingsOf(w);
  aboveOf(w);
  return w;
}

// ---- what `slice/action` does, in a transaction of its own ----

type Answer = { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string };
export function acting<R extends Answer>(w: World, ctx: CallContext, work: (tx: Transaction) => R): R {
  const by = { producedBy: { component: ACTION_PACKAGE.name, version: "0.1.0" }, actor: ctx.caller };
  return transact(w.holds(ACTION_PACKAGE).store, by as never, work as never) as R;
}
export const words = (text: string) => ({ words: text, drafted: null });
/** Has a member start an action to an office, as far as a test says nothing else, and answers its id. */
export async function opened(
  w: World,
  office: string,
  says: Partial<ActionSays> = {},
  { project = TIPS as Id<string> | null, who = "ann" as Who } = {},
): Promise<ActionId> {
  const ctx = await w.as(who);
  const made = acting(w, ctx, (tx) => ({
    ok: true as const,
    value: openAction(keepingOf(w).writing, tx, ctx, {
      ...{ project, kind: "records_request" as never, follows: null, step: null, from: null },
      says: {
        ...{ name: words("The lease of the pier"), to: { is: "office", office: id(office) as never } },
        ...{ asks: null, copied: [], partners: [], contact: null, press: null, confidential: false, stake: null },
        ...{
          laws: [],
          rests: [],
          claimsBreach: false,
          override: null,
          tier: "undetermined",
          seeks: [],
          replyOwed: null,
        },
        ...says,
      },
    }),
  }));
  return value(made).action;
}
/** Has a member write to an action, and answers what came of it. */
export async function wrote(w: World, action: ActionId, write: ActionWrite, who: Who = "ann") {
  const ctx = await w.as(who);
  return acting(w, ctx, (tx) => writeAction(keepingOf(w).writing, tx, ctx, action, write));
}
export { actionsOf } from "./family.ts";
