// What sources puts before members: that a consent of a source's is in doubt. It is worked out at each read, and says
// nothing of the source but their id.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemPage,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { WithdrawalFoundCode } from "../contract.ts";
import { seesConsent } from "./consent.ts";
import { settleConsent } from "./declare.ts";
import { inDoubt } from "./doubts.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import type { SourcesState } from "./state.ts";
import { ownSession, View } from "./view.ts";

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
const WITHDRAWAL_FOUND: ItemKind<WithdrawalFoundCode> = must(
  declareItemKind<WithdrawalFoundCode>({
    owner: PACKAGE_NAME,
    name: "consent_in_doubt",
    id: "sources-2",
    class: "to_do",
    resolves: [settleConsent],
    aboutBody: false,
    machineWork: false,
    says: ["earlier_withdrawal_found"],
  }),
  "the kind of item about a consent in doubt",
);

export const WITHDRAWAL_ITEMS = Object.freeze([WITHDRAWAL_FOUND] as const);

const itemOf = (key: string, source: string, since: string): Item => {
  const ref = { kind: "source", id: source };
  const words = { code: "earlier_withdrawal_found", values: {} };
  return {
    kind: WITHDRAWAL_FOUND,
    key,
    subject: { ...ref, title: null },
    instances: [],
    case: null,
    summary: words,
    detail: words,
    basis: { rests: [ref], derivation: null },
    door: [{ op: settleConsent, on: ref }],
    options: [],
    raised: { at: since as Instant },
    deadline: null,
    addressed: "nobody_yet",
  };
};

export const producerOf = (state: SourcesState): ItemProducerSpec => ({
  name: "consents_in_doubt",
  raises: [WITHDRAWAL_FOUND],
  read: async (ctx, after, limit): Promise<Outcome<ItemPage, ForeignCode>> => {
    if (!ownSession(state, ctx) || !state.given.contribute(ctx)) return accept({ items: [], next: null });
    const view = new View(state, ctx);
    const items = inDoubt(state)
      .filter(({ consent }) => view.source(String(consent.source)) && seesConsent(view, consent))
      .map(({ consent, since }) => {
        const item = itemOf(String(consent.consent), String(consent.source), since);
        return { key: item.key, item };
      });
    const page = pageAfter(items, after, limit);
    return page.ok ? page : refuse(page.code as string as ForeignCode);
  },
});
