// What asking an address came to, as the log of looks has it. In the call of whoever looked it is written in the
// transaction that ends the capture; elsewhere it is kept there as owed, and given to the log at the next firing.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { type AlreadyHeld, addressServings, type Captured } from "@civicsmith/intake-capture";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { appendLook, carryLook, type LookGiven } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import type { Work } from "./consumers.ts";
import { GATHERING_PACKAGE } from "./declare.ts";
import { type Request, requestsOf, write } from "./requests.ts";
import { rowsIn, type State } from "./state.ts";
import { REQUEST } from "./tables.ts";
import { accept, must } from "./values.ts";

type Found = Pick<LookGiven, "at" | "state" | "governed" | "condition" | "bound" | "result" | "change" | "detail">;
/** A look owed to the log: what it found, `isThere` in place of the result where the file is at the address and wasn't
 *  taken, so that the address stands in its request alone; and the member who looked, `null` for a run's or an act's,
 *  which the system makes. */
export type LookOwed = Omit<Found, "result"> & { readonly isThere: boolean; readonly by: Actor | null };
const there = (r: Request) => ({ kind: "address", address: normalizeAddress(r.address) }) as const;

const code = (word: string): ForeignCode => word as ForeignCode;
const NOTHING = { governed: false, condition: null, bound: null, result: null, change: null, detail: null } as const;

/** Why nothing was captured, as a look. */
function lookOf(state: State, r: Request, said: C.NotCaptured, at: Instant): Found {
  const { why, reason, status, unprotected } = said;
  const isTold = reason !== null || status !== null || unprotected !== null;
  const values = { reason: reason === null ? null : code(reason), status, unprotected };
  const given = { ...NOTHING, at, detail: isTold ? { code: code("capture"), values } : null };
  const unsure = (condition: string) =>
    ({ ...given, state: "looked_indeterminate", condition: code(condition) }) as const;
  switch (why) {
    case "host_held":
      // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
      return { ...unsure(reason ?? why), governed: true };
    case "source_failed":
      return { ...unsure("source_unreachable") };
    case "source_refused": {
      if (reason !== "not_found") return unsure(reason ?? why);
      const wasThere = servedBefore(state, r.address).length > 0;
      return { ...given, state: "looked_absent", change: wasThere ? "gone" : null };
    }
    default:
      if (!why.startsWith("over_limit_") && why !== "format_not_taken") return unsure(why);
      // The file is there, and was not taken: only the address can be named.
      return {
        ...given,
        state: "present",
        result: there(r),
        bound: said.limitBytes === null ? null : { bound: code(why), limit: said.limitBytes },
      };
  }
}
/** The attempt ended with its request, before the source had answered. */
const unfinished = (at: Instant): Found => ({
  ...NOTHING,
  at,
  state: "looked_indeterminate",
  condition: code("capture_unfinished" satisfies C.CaptureUnfinished),
});
/** What a source, or an archive, served at an address before now, the last first: nothing that a member says of one. */
export const servedBefore = (state: State, address: string) =>
  addressServings(state.given.captureHold, { address }).filter(({ by }) => by !== "stated");

/** What the log is given of a look at the request's address, but for what it found. */
const about = (r: Request, authority: LookGiven["authority"]) =>
  ({ level: "internet", authority, subject: { kind: "address", address: normalizeAddress(r.address) } }) as const;
/** Under what a look that brought nothing in was made. */
function authorityOf(r: Request): LookGiven["authority"] {
  if (r.run !== null) return { kind: "run", act: r.run as never };
  if (r.look !== null) return r.look;
  return { kind: "capture", document: null, project: r.purpose.project };
}

/** Records that a capture brought a document in, or found it held. */
export function lookFiled(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  r: Request,
  filed: Captured | AlreadyHeld,
  before: ReturnType<typeof servedBefore>,
): void {
  const [last] = before;
  const change = last === undefined ? "first" : last.document === filed.document ? "unchanged" : "changed";
  const under = r.by === "member" ? ({ kind: "capture", document: filed.document } as const) : authorityOf(r);
  const result = { kind: "capture", capture: filed.capture } as const;
  const found: Found = { ...NOTHING, at: state.instant(), state: "present", result, change };
  must(appendLook(state.given.looks, tx, ctx, { ...about(r, under), ...found }), "a look");
}
/** Records what came of the last attempt of a request that ended with nothing in: `said`, or `null` where it came to no
 *  end before the request did. A request of which nothing was tried leaves none. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export function lookEnded(
  state: State,
  tx: Transaction,
  ctx: CallContext | null,
  r: Request,
  said: C.NotCaptured | null,
): void {
  if (r.attempted === null || r.document !== null) return;
  const found = said === null ? unfinished(r.attempted) : lookOf(state, r, said, r.attempted);
  const isTheirs =
    ctx !== null && (r.by === "member" ? ctx.caller === r.member : r.run === null || ctx.class !== "interface");
  if (isTheirs) must(appendLook(state.given.looks, tx, ctx, { ...about(r, authorityOf(r)), ...found }), "a look");
  else {
    const { result, ...rest } = found;
    r.looks = [...r.looks, { ...rest, isThere: result !== null, by: r.member }];
  }
  // It is told once: what comes after is another attempt's.
  Object.assign(r, { attempted: null, mayHaveAsked: false });
}

/** Gives the log the looks owed to it: a member's in their name. One given already is counted once, by its message. */
export const owedLooks: Work = {
  wake: (state) =>
    state.rows(sql`SELECT 1 FROM ${REQUEST} WHERE looks IS NOT NULL LIMIT 1`).length > 0 ? state.now() : null,
  run: async (state, ctx) => {
    const { looks } = state.given;
    const owing = requestsOf(state.rows(sql`SELECT * FROM ${REQUEST} WHERE looks IS NOT NULL ORDER BY n LIMIT 100`));
    for (const { request, looks: owed } of owing)
      for (const { by } of owed) {
        const [r] = requestsOf(state.rows(sql`SELECT * FROM ${REQUEST} WHERE request = ${request}`));
        const [first, ...rest] = r?.looks ?? [];
        if (r === undefined || first === undefined) continue;
        const { by: _, isThere, ...found } = first;
        const look = { ...about(r, authorityOf(r)), ...found, result: isThere ? there(r) : null };
        if (by !== null)
          must(
            carryLook(looks, GATHERING_PACKAGE, `${request}:${first.at}`, { by, class: "interface", run: null }, look),
            "a member's look",
          );
        state.transact(ctx, (tx) => {
          if (by === null) must(appendLook(looks, tx, ctx, look), "a look");
          const [now] = requestsOf(rowsIn(tx)(sql`SELECT * FROM ${REQUEST} WHERE request = ${request}`));
          if (now !== undefined) write(tx, Object.assign(now, { looks: rest }));
          return accept(true);
        });
      }
    return owing.length > 0;
  },
};
