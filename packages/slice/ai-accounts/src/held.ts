// What this package answers to `slice/ai-use`, writing in that one's own transaction.
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import type { AccountsHeld, AccountToPay, KeptFromServing, WorkToPay } from "../contract.ts";
import { accountToSet } from "./access.ts";
import { type Account, healthOf, heldAccount, isWarningAccepted, lineOf, liveAccount, usesOf } from "./account.ts";
import { unitOf } from "./amounts.ts";
import { ruledOutOn } from "./catalog.ts";
import { freeOn, isMeasurable } from "./limits.ts";
import { isLentFor, loanTo, settleLoans } from "./loans.ts";
import { ofMember } from "./looks.ts";
import { putCall, putStop, putTrouble } from "./notes.ts";
import { putOpening } from "./openings.ts";
import { accept } from "./outcome.ts";
import { ownersNow, TEAM } from "./owners.ts";
import { presents } from "./presents.ts";
import { type Served, sequenceFor } from "./ranking.ts";
import { putChange, setting } from "./settings.ts";
import type { AiState } from "./state.ts";
import { TOLD } from "./tables.ts";
import { ofCaller, waitingOf } from "./waits.ts";

/** Whether an account pays for a use: for both the part and, where nobody asked at that moment, that use. A look
 *  through limited documents goes by its own switch alone. */
function pays(catalog: Catalog.CatalogNow, held: Account, { part, use }: WorkToPay): boolean {
  const uses = usesOf(catalog, held);
  if (use === "limited_look") return uses.limited_look;
  if (part === "explore" || use === "explore" || use === "connection_test") return true;
  return uses[part] && uses[use];
}

function* keptBy(catalog: Catalog.CatalogNow, held: Account, work: WorkToPay): Generator<KeptFromServing> {
  if (!held.isOn) yield { by: "off" };
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  if (held.stop !== null) yield { by: "stopped" };
  if (held.connection !== "held" && held.connection !== "not_needed") yield { by: "not_connected" };
  if (!isWarningAccepted(catalog, held)) yield { by: "warning_unaccepted" };
  if (!pays(catalog, held, work)) yield { by: "use_switched_off" };
  const words = work.unattended ? ruledOutOn(catalog, held) : null;
  if (words !== null) yield { by: "unattended_ruled_out", words };
}

function toPay(state: AiState, { held, of }: Served, work: WorkToPay): AccountToPay {
  const catalog = state.catalog.now();
  const isMeasured = (amount: C.Amount): boolean => isMeasurable(catalog, held, unitOf(amount));
  const { owner } = held;
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  const loan = isLentFor(held, work) && work.project !== null ? loanTo(state, held, work.project) : null;
  const free = freeOn(catalog, held);
  return {
    line: lineOf(catalog, held),
    of,
    way: held.way,
    connecting: held.generation,
    keptBy: [...keptBy(catalog, held, work)],
    exploring: held.exploring,
    health: healthOf(held, state.nowMs()),
    limits: held.limits.map((limit) => ({ ...limit, measurable: isMeasured(limit.amount) })),
    loan:
      loan === null || owner.kind !== "member"
        ? null
        : { limit: loan.limit, measurable: isMeasured(loan.limit.amount), lender: owner.member },
    free: free === null ? null : { ...free, measurable: isMeasured({ in: "money", most: free.most }) },
  };
}

function forWork(state: AiState, account: C.AiAccountId, work: WorkToPay): AccountToPay | null {
  const held = liveAccount(state, account);
  if (held === null) return null;
  const isTheirs = !isLentFor(held, work) || (work.project !== null && loanTo(state, held, work.project) !== null);
  if (!isTheirs) return null;
  const listed = sequenceFor(state, work).find((one) => one.held.account === held.account);
  // One on no list for the work is the member's where it is their own, as for a question that it explores by itself.
  return toPay(state, listed ?? { held, of: held.owner.kind === "member" ? "member" : "team" }, work);
}

/** Whether a recipient may be sent the work: the member it is for was told of it, or, for work of no one member's, one
 *  of the paying account's owners. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
function isTold(state: AiState, member: Actor | null, payer: C.AccountOwner, to: Catalog.Recipient): boolean {
  const who = member === null ? ownersNow(state, payer) : [member];
  return who.some(
    (one) =>
      state.row(
        sql`SELECT 1 AS held FROM ${TOLD} WHERE member = ${one} AND provider = ${to.provider} AND host = ${to.host}`,
      ) !== null,
  );
}

export const heldOf = (state: AiState): AccountsHeld =>
  Object.freeze({
    ready: () => settleLoans(state),
    mayPay: (work) => sequenceFor(state, work).map((one) => toPay(state, one, work)),
    forWork: (account, work) => forWork(state, account, work),
    latestConnecting: (account) => heldAccount(state, account)?.generation ?? null,
    told: (member, payer, recipient) => isTold(state, member, payer, recipient),
    prefers: (member) => setting(state, { kind: "member", member }, "prefers")?.value ?? null,
    maySet: async (ctx, account, orRemoved) => {
      const held = await accountToSet(state, ctx, account, { orRemoved });
      return held.ok ? accept(held.value.owner) : held;
    },
    presents: (ctx, account, work) => presents(state, ctx, account, work),
    noteCall: (tx, call) => state.join(tx, (put) => putCall(state, put, call)),
    noteTrouble: (tx, trouble) => state.join(tx, (put) => putTrouble(state, put, trouble)),
    stopAccount: (tx, stop) => state.join(tx, (put) => putStop(state, put, stop)),
    noteOpening: (tx, sent) =>
      state.join(tx, (put) => {
        const held = heldAccount(state, sent.account);
        if (held !== null) putOpening(state, put, held, sent);
      }),
    noteCountsShared: (tx, { on, by }) =>
      state.join(tx, (put) => putChange(state, put, TEAM, by, "counts_shared", null, { on })),
    ofMember: (ctx) => ofMember(state, ctx),
    ofCaller: (ctx) => ofCaller(state, ctx),
    waitingOf: (ctx) => waitingOf(state, ctx),
  } satisfies AccountsHeld);
