// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`), the held
// packages of actions over it (`family.ts`), and itself. No letters are started: whose words a passage is, a test says.

import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Transaction, transact } from "@civicsmith/kernel-store";
import { ACTION_PACKAGE } from "@civicsmith/slice-action";
import { type ActionId, type ActionSays, openAction } from "@civicsmith/slice-action-keeping";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, id, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { captureFamilyOf } from "@civicsmith/world/intake-capture";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { lettersOf } from "@civicsmith/world/letters";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { aboveOf, breachEffectsOf, determinationsOf, importingOf, stancesOf } from "@civicsmith/world-actions";
import { answersOf } from "@civicsmith/world-determinations";
import { DRAFTS_FORGETTERS, publicReadOf, renditionsOf } from "@civicsmith/world-drafts";
import { likeCasesOf } from "@civicsmith/world-stances/like-cases";
import { type ColumnDeclared, FILING_FACTS_PACKAGE, startFilingFacts } from "../../contract.ts";
import { actionsOf, datesOf, keepingOf } from "./family.ts";

/** A column as the root would give it, all of one table: its heading, and every cell beneath it, `null` where they can't be
 *  read. */
export const column = (heading: string, values: readonly string[] | null = null): ColumnDeclared => ({
  ...{ key: `${heading} ${values?.join()}`, table: "the table", heading },
  values: async () => values,
});
/** The columns of the tables declared from a document that a call sees, which a test says, since the root alone gives them. */
export const columnsOf = starter(
  "the columns of tables",
  (): { of: (ctx: CallContext, document: string) => readonly ColumnDeclared[] } => ({ of: () => [] }),
);
export const factsOf = starter("slice-filing-facts", (w) => {
  const own = w.holds(FILING_FACTS_PACKAGE);
  const columns = columnsOf(w);
  const { authority } = w;
  return startFilingFacts({
    ops: own.ops,
    record: own.record([]),
    actions: actionsOf(w),
    dates: datesOf(w),
    determinations: determinationsOf(w),
    answers: answersOf(w),
    sources: sourcesOf(w),
    effects: breachEffectsOf(w),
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
    analysis: analysisOf(w),
    likeCases: likeCasesOf(w),
    // Which documents were public is known where a test's world has what forgets their copies, and else of none.
    ...(DRAFTS_FORGETTERS.every((one) => w.forgetters.includes(one)) && { renditions: renditionsOf(w) }),
    tableColumns: (ctx, document) => columns.of(ctx, document),
    obligations: obligationsOf(w),
    entities: entitiesOf(w),
    organisations: organisationsOf(w),
    profiles: () => w.jurisdiction(),
    contribute: authority.contribute,
    stake: () => ({ stake: null, since: null }),
    cover: authority.cover as never,
    jurisdiction: () => w.jurisdiction() as never,
    whole: w.whole,
    clock: w.clock,
  });
});
/** A call that first has what was written before it stored. The platform allows one storage operation thirty seconds, and
 *  the calls of a case would otherwise be one, where in production each request is apart. */
const apart = <Call extends (...given: never[]) => Promise<unknown>>(state: DurableObjectState, call: Call): Call =>
  (async (...given: Parameters<Call>) => {
    await state.storage.sync();
    return call(...given);
  }) as unknown as Call;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  factsOf(w);
  // Which documents are letters sent is a test's to say.
  lettersOf(w);
  aboveOf(w);
  const [ask, done, refused] = [apart(state, w.ask), apart(state, w.done), apart(state, w.refused)];
  return Object.assign(w, { ask, done, refused, pass: apart(state, w.pass) });
}

// ---- what `slice/action` does, in a transaction of its own ----

type Answer = { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string };
function acting<R extends Answer>(w: World, ctx: CallContext, work: (tx: Transaction) => R): R {
  const by = { producedBy: { component: ACTION_PACKAGE.name, version: "0.1.0" }, actor: ctx.caller };
  return transact(w.holds(ACTION_PACKAGE).store, by as never, work as never) as R;
}
const words = (text: string) => ({ words: text, drafted: null });
/** Has a member start an action to an office, as far as a test says nothing else, and answers its id. */
export async function opened(
  w: World,
  office: string,
  says: Partial<ActionSays> = {},
  {
    project = TIPS as Id<string> | null,
    who = "ann" as Who,
    kind = "records_request",
    follows = null as ActionId | null,
  } = {},
): Promise<ActionId> {
  const ctx = await w.as(who);
  const made = acting(w, ctx, (tx) => ({
    ok: true as const,
    value: openAction(keepingOf(w).writing, tx, ctx, {
      ...{
        project,
        kind: kind as never,
        follows: follows === null ? null : { action: follows, entry: null },
        step: null,
        from: null,
      },
      says: {
        ...{ name: words("The lease of the pier"), to: { is: "office", office: id(office) as never } },
        ...{ asks: null, copied: [], partners: [], contact: null, press: null, confidential: false, stake: null },
        ...{
          laws: [],
          rests: [],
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
