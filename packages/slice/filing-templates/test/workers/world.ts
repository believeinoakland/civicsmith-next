// The world of this package's tests: what stands beneath the actions (`tools/world-actions`), the actions, of which it asks
// what a kind is, itself, and the texts that templates are made from, which a test states.
import { asItCame } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { ACTION_ITEMS, ACTION_PACKAGE, startActions } from "@civicsmith/slice-action";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TYPES,
  ownActsReader,
  requestsSent,
  startActionKeeping,
} from "@civicsmith/slice-action-keeping";
import { registerOwnActs } from "@civicsmith/slice-success-records";
import { registerTriggerSource } from "@civicsmith/substrate-obligations";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
import { withholdingOf } from "@civicsmith/world/intake-capture";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { citingOf, inquiriesOf, openerOf } from "@civicsmith/world/slice-inquiry";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { aboveOf, determinationsOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";
import {
  FILING_TEMPLATES_PACKAGE,
  FILING_TEMPLATES_TYPES,
  registerApprovedTexts,
  startFilingTemplates,
  type TemplateNamed,
} from "../../contract.ts";

/** The held actions. */
const keepingOf = starter("slice-action-keeping", (w) => {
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
      stances: stancesOf(w),
      joined: authority.joined,
      owners: authority.owners,
      activeMember: authority.activeMember,
      counselMatter: authority.counselMatter,
      passagesRemoved: (ctx, document) => {
        const came = asItCame(withholdingOf(w), ctx, document);
        return came.ok && came.value !== null ? { came: came.value.came, removedOn: came.value.removedOn } : null;
      },
      profiles: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerOwnActs(successes, ownActsReader(made.held)));
  value(registerTriggerSource(obligationsOf(w), "requests_sent", requestsSent(made.held)));
  return made;
});
/** The actions. */
const actionsOf = starter("slice-action", (w) => {
  const own = w.holds(ACTION_PACKAGE);
  return value(
    startActions({
      ...keepingOf(w),
      ...{ store: own.store, ops: own.ops, record: own.record([]), scheduler: own.scheduler },
      ...{ items: own.items(ACTION_ITEMS), opener: openerOf(w, ACTION_PACKAGE.name), citing: citingOf(w) },
      ...{ determinations: determinationsOf(w), successes: successesOf(w), inquiries: inquiriesOf(w) },
      ...{ steps: stepsOf(w), norms: normsOf(w), calendar: calendarOf(w), entities: entitiesOf(w) },
      ...{ organisations: organisationsOf(w), stances: stancesOf(w) },
      ...{ contribute: w.authority.contribute, activeMember: w.authority.activeMember, lastDeparture: () => null },
      ...{ profiles: () => w.jurisdiction(), jurisdiction: () => w.jurisdiction() },
      ...{ whole: w.whole, clock: w.clock, randomness: w.randomness },
    }),
  );
});

/** A text as `slice/filings` answers of it: who wrote each version, and from what; and who sees it, where not everybody
 *  does. Its last version is the approved one, or none is. */
export type TextGiven = {
  readonly wrote: readonly { readonly by: string; readonly template: TemplateNamed | null }[];
  readonly approved: boolean;
  readonly starterBorn: boolean;
  readonly seenBy: string | null;
};
export const textsOf = starter("the texts a test gives", (): Map<string, TextGiven> => new Map());
export const templatesOf = starter("slice-filing-templates", (w) => {
  const own = w.holds(FILING_TEMPLATES_PACKAGE);
  const made = value(
    startFilingTemplates({
      ...{ store: own.store, ops: own.ops, record: own.record(FILING_TEMPLATES_TYPES), actions: actionsOf(w) },
      ...{ profiles: () => w.jurisdiction(), contribute: w.authority.contribute },
      ...{ jurisdiction: () => w.jurisdiction() as never, whole: w.whole, clock: w.clock, randomness: w.randomness },
    }),
  );
  const texts = textsOf(w);
  const seen = (caller: string, text: string) => {
    const one = texts.get(text);
    return one === undefined || (one.seenBy !== null && one.seenBy !== caller) ? null : one;
  };
  value(
    registerApprovedTexts(made, {
      approved: (ctx, id) => {
        const text = id as Id<string>;
        const one = seen(ctx.caller, id);
        if (one === null) return { ok: false, code: "text_unknown", items: [text] };
        if (!one.approved) return { ok: false, code: "not_approved", items: [text] };
        const { starterBorn, wrote } = one;
        return { ok: true, value: { text, version: wrote.length, purpose: "action", starterBorn } };
      },
      wrote: (ctx, text, version) => (seen(ctx.caller, text)?.wrote.slice(0, version) as never) ?? null,
    }),
  );
  return made;
});

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  templatesOf(w);
  aboveOf(w);
  return w;
}
export const words = (text: string) => ({ words: text, drafted: null });
