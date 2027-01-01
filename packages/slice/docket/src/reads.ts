// A filing as members see it: the pages of the team's own shelf, and one filing with everything done on it.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import {
  captureTold,
  contactsIn,
  type DocumentsKnown,
  type LookAsked,
  lookOf,
} from "@civicsmith/slice-docket-documents";
import type { CaseUnknown } from "@civicsmith/slice-public-docket";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { askedOf, barsOf, knownFor, saidOf } from "./bars.ts";
import {
  documentTold,
  filingSeen,
  filingsBefore,
  type Held,
  pressureNow,
  removedFrom,
  seesFiling,
  standing,
  statedShown,
  whyOf,
} from "./held.ts";
import { unknownFiling } from "./judge.ts";
import { isOwed } from "./stands.ts";
import { placeAt, positionAt, type State } from "./state.ts";
import { ACT } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";
import { withdrawalOf, withdrawnOnce } from "./withdrawal.ts";

/** What outlives an expunging of what came from outside; `null` for the team's own word, which keeps none of it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const keptOf = ({ who, received, goesOn, contests }: Held["stated"]): C.FilingKept | null =>
  who === null || received === null || goesOn === null || contests === null
    ? null
    : { who, received: received as C.FilingKept["received"], goes: goesOn, contests };

/** What is told of the capture of a filing that rests on no document, and of a look at one. */
const NO_CAPTURE = { grade: null, archived: null } as const;
const NO_LOOK: LookAsked = { lookWith: [], lookLacking: null, lookTold: [] };

/** A filing as the call is shown it, waiting for nothing; `known` as `knownFor` answered it. */
// canon:cn9keg — The docket has three shelves
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
function shown(state: State, ctx: CallContext, held: Held, known: DocumentsKnown): C.FilingShown {
  const { filing, kind, item, found, by, at, project, seen } = held;
  const { who } = held.stated;
  const { documents } = state.given;
  const asked = askedOf(state, ctx, held);
  const bars = barsOf(state, ctx, held, known);
  const document = documentTold(state, held);
  const states = statedShown(state, ctx, held);
  const removed = states === null ? removedFrom(state, held) : null;
  const stands = standing(state, ctx, held);
  const withdrawal = withdrawalOf(state, ctx, held);
  return {
    filing,
    kind,
    case: held.case,
    edition: held.stated.edition,
    states: states as C.FilingShown["states"],
    removed: removed as C.FilingShown["removed"],
    // What was said on a copy that a purge took is told to nobody.
    kept: removed === null || document !== held.stated.document ? null : keptOf(held.stated),
    document,
    item,
    ...(document === null ? NO_CAPTURE : captureTold(documents, ctx, document)),
    found,
    by,
    at,
    stands,
    bars,
    ...(asked === null ? NO_LOOK : lookOf(documents, ctx, asked, known, bars)),
    withdrawn: withdrawal?.day ?? null,
    senderUntold: withdrawal?.untold ?? false,
    withdrawnOnce: withdrawnOnce(state, ctx, held),
    owed: isOwed(kind, who, stands),
    pressure: pressureNow(state, ctx, filing),
    project,
    seen,
    contacts:
      asked === null || states === null || document === null ? null : contactsIn(asked, saidOf(held, states), known),
  };
}

/** How many filings are looked at in one go for a page. */
const BATCH = 200;
type Asked = { readonly case: string | null; readonly stands: C.FilingStands["is"] | null };
/** The filings of a page, and whether more follow that the call may see. */
function pageOf(state: State, ctx: CallContext, asked: Asked, start: number, limit: number) {
  const found: Held[] = [];
  for (let before = start; ; ) {
    const looked = filingsBefore(state, asked.case, before, BATCH);
    for (const held of looked) {
      if (!seesFiling(state, ctx, held)) continue;
      if (asked.stands !== null && standing(state, ctx, held).is !== asked.stands) continue;
      if (found.length === limit) return { found, more: true };
      found.push(held);
    }
    const last = looked.at(-1);
    if (last === undefined || looked.length < BATCH) return { found, more: false };
    before = last.n;
  }
}

export async function filingsRun(
  state: State,
  ctx: CallContext,
  args: Asked & { readonly after: string | null; readonly limit: number },
): Promise<Outcome<C.DocketPageOf<C.FilingShown>, CaseUnknown | C.PositionMalformed, OffendingItems>> {
  const { case: of, stands } = args;
  if (of !== null && editionsOf(state.given.publication, of as Held["case"]).length === 0)
    return refuse("case_unknown", { items: [of as Held["case"]] });
  // A position is good for the list it was given in: that case's, or that of those that stand so.
  const list = `filings\n${of}\n${stands}`;
  const start = placeAt(state, list, args.after, Number.MAX_SAFE_INTEGER);
  if (!start.ok) return start;
  const limit = limitOf(args.limit);
  const { selected, known } = await knownFor(
    state,
    ctx,
    () => pageOf(state, ctx, { case: of, stands }, start.value, limit),
    ({ found }) => found,
    false,
  );
  const last = selected.found.at(-1);
  return accept({
    items: selected.found.map((held) => shown(state, ctx, held, known)),
    next: selected.more && last !== undefined ? positionAt(state, list, last.n) : null,
  });
}

/** Everything done on a filing, the first first. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
function historyOf(state: State, ctx: CallContext, filing: C.FilingId): readonly C.FilingAct[] {
  const rows = state.rows(sql`SELECT act, did, by_actor, at FROM ${ACT} WHERE filing = ${filing} ORDER BY act`);
  return rows.map((row: Row) => {
    const did = String(row.did) as C.FilingAct["did"];
    const reason = whyOf(state, ctx, filing, Number(row.act), did);
    const by = row.by_actor === "" ? null : (String(row.by_actor) as Actor);
    return { did, by, at: String(row.at) as C.FilingAct["at"], reason };
  });
}

export async function readRun(
  state: State,
  ctx: CallContext,
  args: { readonly filing: string },
): Promise<Outcome<C.FilingShown & { readonly history: readonly C.FilingAct[] }, C.FilingUnknown, OffendingItems>> {
  const { selected: held, known } = await knownFor(
    state,
    ctx,
    () => filingSeen(state, ctx, args.filing),
    (one) => (one === null ? [] : [one]),
    true,
  );
  if (held === null) return unknownFiling(args.filing);
  return accept({ ...shown(state, ctx, held, known), history: historyOf(state, ctx, held.filing) });
}
