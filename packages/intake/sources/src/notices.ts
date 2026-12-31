// What sources puts before members: that a consent of a source's is in doubt; and, to those who may read a stored detail,
// that another's act opened it. Each is worked out at each read, and says nothing of the source but their id.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemPage,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { ConsentEntry, DetailOpenedCode, WithdrawalFoundCode } from "../contract.ts";
import { seesConsent } from "./consent.ts";
import { recordWithdrawal, settleConsent } from "./declare.ts";
import { inDoubt } from "./doubts.ts";
import { detailRow, History } from "./history.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import type { SourcesState } from "./state.ts";
import { CONSENT, READER } from "./tables.ts";
import { json, textOrNull } from "./values.ts";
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

// canon:zy2aav — A stored detail names who may read it, and every read is logged
const DETAIL_OPENED: ItemKind<DetailOpenedCode> = must(
  declareItemKind<DetailOpenedCode>({
    owner: PACKAGE_NAME,
    name: "detail_opened",
    id: "sources-3",
    class: "status",
    aboutBody: false,
    machineWork: false,
    says: ["team_may_be_told", "public_may_be_told"],
  }),
  "the kind of item about a detail that was opened",
);

export const WITHDRAWAL_ITEMS = Object.freeze([WITHDRAWAL_FOUND, DETAIL_OPENED] as const);

const doubtItem = (key: string, source: string, since: string): Item => {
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

const doubted = (state: SourcesState): ItemProducerSpec => ({
  name: "consents_in_doubt",
  raises: [WITHDRAWAL_FOUND],
  read: async (ctx, after, limit): Promise<Outcome<ItemPage, ForeignCode>> => {
    if (!ownSession(state, ctx) || !state.given.contribute(ctx)) return accept({ items: [], next: null });
    const view = new View(state, ctx);
    const items = inDoubt(state)
      .filter(({ consent }) => view.source(String(consent.source)) && seesConsent(view, consent))
      .map(({ consent, since }) => {
        const item = doubtItem(String(consent.consent), String(consent.source), since);
        return { key: item.key, item };
      });
    const page = pageAfter(items, after, limit);
    return page.ok ? page : refuse(page.code as string as ForeignCode);
  },
});

/** What a consent shows of a stored detail now, or `null` for nothing: of one that is held still and counts as the
 *  source's, as `mayBeShown` judges it. */
function opensNow(view: View, row: Row): DetailOpenedCode | null {
  const of = json<ConsentEntry["of"]>(row.given_of);
  if (of === "everything" || !("detail" in of) || of.detail === "pseudonym") return null;
  const { entry } = of.detail;
  const history = new History(view, String(row.source));
  const isFirm = history.firm().some((one) => one.row.entry === entry);
  if (!isFirm || textOrNull(detailRow(view.state, entry)?.value) === null) return null;
  const opens = history.consents.opens(row);
  return opens.includes("public") ? "public_may_be_told" : opens.length > 0 ? "team_may_be_told" : null;
}

const openedItem = (row: Row, code: DetailOpenedCode, reader: Actor): Item => {
  const ref = { kind: "source", id: String(row.source) };
  const words = { code, values: { by: String(row.by_member) } };
  return {
    kind: DETAIL_OPENED,
    key: String(row.consent),
    subject: { ...ref, title: null },
    instances: [],
    case: null,
    summary: words,
    detail: words,
    basis: { rests: [ref], derivation: null },
    door: [{ op: recordWithdrawal, on: ref }],
    options: [],
    raised: { at: String(row.recorded) as Instant },
    deadline: null,
    addressed: [{ to: "member", member: reader }],
  };
};

/** The consents another member recorded here that show a detail the caller is named to read, the first recorded first. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
const openedFor = (state: SourcesState, ctx: CallContext): readonly Row[] =>
  state.rows(
    sql`SELECT c.* FROM ${CONSENT} c JOIN ${READER} r ON r.entry = c.entry WHERE r.member = ${ctx.caller} AND c.gives = 'consent' AND c.opened IS NULL AND c.by_member <> ${ctx.caller} ORDER BY c.recorded, c.seq`,
  );

const opened = (state: SourcesState): ItemProducerSpec => ({
  name: "details_opened",
  raises: [DETAIL_OPENED],
  read: async (ctx, after, limit): Promise<Outcome<ItemPage, ForeignCode>> => {
    if (!ownSession(state, ctx)) return accept({ items: [], next: null });
    const view = new View(state, ctx);
    const items = openedFor(state, ctx).flatMap((row) => {
      const code = view.source(String(row.source)) ? opensNow(view, row) : null;
      return code === null ? [] : [{ key: String(row.consent), item: openedItem(row, code, ctx.caller) }];
    });
    const page = pageAfter(items, after, limit);
    return page.ok ? page : refuse(page.code as string as ForeignCode);
  },
});

export const producersOf = (state: SourcesState): readonly ItemProducerSpec[] => [doubted(state), opened(state)];
