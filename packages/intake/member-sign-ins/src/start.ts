// Starting this package: fetch's slot filled, every op provided, the consumer registered, and its handle made.
import type { SiteName } from "@civicsmith/fleet-browser";
import { type MemberPlacesRegistered, registerMemberPlaces } from "@civicsmith/intake-fetch";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type { ConsumerUnregistered, MemberSignIns, MemberSignInsStart } from "../contract.ts";
import { hostName } from "./address.ts";
import * as D from "./declare.ts";
import { beginOwnBrowser, judgeOwnBrowser } from "./hand-over.ts";
import { accept, refuse } from "./outcome.ts";
import { memberPlaces } from "./places.ts";
import {
  beginSignIn,
  browserNamed,
  forgetConsumer,
  forgetSaved,
  giveUp,
  listLogins,
  mend,
  withdrawLogin,
} from "./sign-ins.ts";
import { MemberSignInsState, ownSession } from "./state.ts";

/** A site's name from outside, in the one form a place has here; `null` for what is no public host's. */
const siteOf = (given: string): SiteName | null => hostName(given) as SiteName | null;

// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startMemberSignIns(
  start: MemberSignInsStart,
): Outcome<
  MemberSignIns,
  ConsumerUnregistered | MemberPlacesRegistered | OpNotOwned | OpNameTaken,
  { readonly schedulerCode?: string }
> {
  const state = new MemberSignInsState(start);
  const held: object = state;

  type Run<A, T extends JsonValue, C extends string> = (
    ctx: CallContext,
    args: A,
  ) => Promise<Outcome<T, C, OffendingItems>>;
  const provide = <A, T extends JsonValue, C extends string, N extends Nature>(op: Op<A, T, C, N>, run: Run<A, T, C>) =>
    provideOp(state.ops, op, run, null, null);

  const provisions = [
    provide(D.ownBrowserName, async (ctx) =>
      ownSession(state, ctx) ? accept({ owner: await browserNamed(state, ctx) }) : refuse("not_a_session"),
    ),
    provide(D.beginSourceSignIn, async (ctx, { site: given, ...asked }) => {
      if (!ownSession(state, ctx)) return refuse("not_a_session");
      if (!state.contribute(ctx)) return refuse("capability_missing");
      const site = siteOf(given);
      return site === null ? refuse("host_malformed") : beginSignIn(state, ctx, { ...asked, site });
    }),
    provide(D.sourceLogins, async (ctx) => (ownSession(state, ctx) ? listLogins(state, ctx) : refuse("not_a_session"))),
    provide(D.withdrawSourceLogin, async (ctx, { site: given, whose }) => {
      if (!ownSession(state, ctx)) return refuse("not_a_session");
      const site = siteOf(given);
      return site === null ? refuse("host_malformed") : accept(await withdrawLogin(state, ctx, { site, whose }));
    }),
    provide(D.giveUpTeamAccount, async (ctx, { site: given }) => {
      if (!ownSession(state, ctx)) return refuse("not_a_session");
      if (!state.contribute(ctx)) return refuse("capability_missing");
      const site = siteOf(given);
      if (site === null) return refuse("host_malformed");
      await giveUp(state, ctx, site);
      return accept({ site: String(site) });
    }),
    provide(D.forgetSavedPassword, async (ctx, { site: given, whose }) => {
      if (!ownSession(state, ctx)) return refuse("not_a_session");
      const site = siteOf(given);
      return site === null ? refuse("host_malformed") : forgetSaved(state, ctx, { site, whose });
    }),
    provide(D.mendSourceSignIns, async (ctx, secrets) =>
      ownSession(state, ctx) ? mend(state, ctx, secrets) : refuse("not_a_session"),
    ),
    provide(D.judgeOwnBrowserAddress, async (_ctx, { address }) => judgeOwnBrowser(state, address)),
    provide(D.beginOwnBrowserFetch, async (ctx, { address, costsShown }) =>
      ownSession(state, ctx) ? beginOwnBrowser(state, ctx, address, costsShown) : refuse("not_a_session"),
    ),
    provide(D.beginHeldCopy, async (ctx, { address, costsShown }) =>
      ownSession(state, ctx) ? beginOwnBrowser(state, ctx, address, costsShown) : refuse("not_a_session"),
    ),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    if (provided.code === "op_not_owned" || provided.code === "op_name_taken") return refuse(provided.code);
    throw new TypeError(`member-sign-ins: an op's provision does not match its declaration (${provided.code})`);
  }
  const registered = registerConsumer(state.scheduler, forgetConsumer(state));
  if (!registered.ok) return refuse("consumer_unregistered", { schedulerCode: registered.code });
  // Filled last, so that fetch asks nothing of a start that was refused.
  const filled = registerMemberPlaces(state.fetching, memberPlaces(state));
  return filled.ok ? accept(held as MemberSignIns) : filled;
}
