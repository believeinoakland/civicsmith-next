// What asking an address came to, as the log of looks has it. In the call of whoever looked it is written in the
// transaction that ends the capture; elsewhere it is kept there as owed, and given to the log at the next firing.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import {
  type AlreadyHeld,
  addressServings,
  CAPTURE_PAGE_MAX,
  type Captured,
  documentFacts,
} from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { appendLook, carryLook, type LookGiven } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { ownAddress } from "./attempt.ts";
import type { Work } from "./consumers.ts";
import { GATHERING_PACKAGE } from "./declare.ts";
import { type Request, requestsOf, type Source, write } from "./requests.ts";
import { rowsIn, type State } from "./state.ts";
import { REQUEST } from "./tables.ts";
import { accept, must } from "./values.ts";

type Found = Pick<
  LookGiven,
  "at" | "level" | "state" | "governed" | "condition" | "bound" | "result" | "change" | "detail"
>;
/** A look owed to the log: what it found, `isThere` in place of the result where the file is at the address and wasn't
 *  taken, so that the address stands in its request alone; and the member who looked, `null` for a run's or an act's,
 *  which the system makes. */
export type LookOwed = Omit<Found, "result"> & { readonly isThere: boolean; readonly by: Actor | null };
const there = (r: Request) => ({ kind: "address", address: normalizeAddress(r.address) }) as const;

const code = (word: string): ForeignCode => word as ForeignCode;
/** Whether the record holds, open to the team, what an address served before now: a look says nothing of a document that
 *  is limited to projects, since it may be shown to who can't see that. */
function isHeldFrom(state: State, r: Request): boolean {
  const brought = broughtBefore(state, r);
  const held = [
    ...(brought === null ? [] : [brought]),
    ...servedBefore(state, r.address).map(({ document }) => document),
  ];
  const asked = [...new Set(held)].slice(0, CAPTURE_PAGE_MAX) as Id<string>[];
  return documentFacts(state.given.capturing, asked).some((facts) => facts !== null && facts.limitedTo === null);
}
/** A capture is a look among the documents; so is an attempt that brought nothing in, where something is held from its
 *  address. Any other is a look on the internet. */
// canon:arfq6z — What each level's looks record
const levelOf = (state: State, r: Request): Found["level"] => (isHeldFrom(state, r) ? "documents" : "internet");
const NOTHING = { governed: false, condition: null, bound: null, result: null, change: null, detail: null } as const;

/** Why nothing was captured, as a look. */
function lookOf(state: State, r: Request, said: C.NotCaptured, at: Instant): Found {
  const { why, reason, status, unprotected } = said;
  const isTold = reason !== null || status !== null || unprotected !== null;
  const values = { reason: reason === null ? null : code(reason), status, unprotected };
  const level = levelOf(state, r);
  const given = { ...NOTHING, at, level, detail: isTold ? { code: code("capture"), values } : null };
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
      return { ...given, state: "looked_absent", change: level === "documents" ? "gone" : null };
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
const unfinished = (state: State, r: Request, at: Instant): Found => ({
  ...NOTHING,
  at,
  level: levelOf(state, r),
  state: "looked_indeterminate",
  condition: code("capture_unfinished" satisfies C.CaptureUnfinished),
});
/** What a source, or an archive, served at an address before now, the last first: nothing that a member says of one. */
export const servedBefore = (state: State, address: string) =>
  addressServings(state.given.captureHold, { address }).filter(({ by }) => by !== "stated");

/** The document that the last request of the same address brought in before this one, `null` for none. By that alone is
 *  it known what came of an archive's address, since such a copy is filed under the address of the page it is of. */
function broughtBefore(state: State, r: Request): string | null {
  const [last] = state.rows(
    sql`SELECT document FROM ${REQUEST} WHERE address = ${r.address} AND request <> ${r.request} AND address_cut = 0 AND document IS NOT NULL ORDER BY n DESC LIMIT 1`,
  );
  return last === undefined ? null : String(last.document);
}
/** The document that an address was last seen to have before a file that now came from there, `null` for none. */
export function seenBefore(state: State, r: Request, source: Pick<Source, "through" | "observed">): string | null {
  const own = ownAddress(r, source);
  const servings = servedBefore(state, own);
  if (own === r.address) return servings[0]?.document ?? null;
  const { through } = source;
  // The same archive's copy of the same instant is one copy, whoever asked for it.
  const isIt = ({ by, at }: (typeof servings)[number]) =>
    by === "archive" && at !== null && through.route === "archive" && Date.parse(at) === Date.parse(through.archivedAt);
  return broughtBefore(state, r) ?? servings.find(isIt)?.document ?? null;
}

/** What the log is given of a look at the request's address, but for what it found. */
const about = (r: Request, authority: LookGiven["authority"]) =>
  ({ authority, subject: { kind: "address", address: normalizeAddress(r.address) } }) as const;
/** Under what a look that brought nothing in was made. */
function authorityOf(r: Request): LookGiven["authority"] {
  if (r.run !== null) return { kind: "run", act: r.run as never };
  if (r.look !== null) return r.look;
  return { kind: "capture", document: null, project: r.purpose.project };
}

/** Records that a capture brought a document in, or found it held: `at` is when the source was asked for it, and
 *  `before` the document the address had until then. */
export function lookFiled(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  r: Request,
  filed: Captured | AlreadyHeld,
  at: Instant,
  before: string | null,
): void {
  const change = before === null ? "first" : before === filed.document ? "unchanged" : "changed";
  const under = r.by === "member" ? ({ kind: "capture", document: filed.document } as const) : authorityOf(r);
  const result = { kind: "capture", capture: filed.capture } as const;
  const found: Found = { ...NOTHING, at, level: "documents", state: "present", result, change };
  must(appendLook(state.given.looks, tx, ctx, { ...about(r, under), ...found }), "a look");
}
/** Records what came of the last attempt of a request that ended with nothing in: what it `said`, and when it was made;
 *  or `null` where it came to no end before the request did, and then the last that may have asked the source is told
 *  of. A request of which nothing was tried leaves none. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export function lookEnded(
  state: State,
  tx: Transaction,
  ctx: CallContext | null,
  r: Request,
  came: { readonly said: C.NotCaptured; readonly at: Instant } | null,
): void {
  if (r.attempted === null || r.document !== null) return;
  const { refusal } = r;
  // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
  const isHeldBack = !r.mayHaveAsked && typeof refusal === "object" && refusal?.why === "host_held";
  const ended = came ?? (isHeldBack ? { said: refusal, at: r.attempted } : null);
  const found = ended === null ? unfinished(state, r, r.attempted) : lookOf(state, r, ended.said, ended.at);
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
