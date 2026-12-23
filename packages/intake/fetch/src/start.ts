// Starting fetch: the archive's figure stated, every op provided, the consumers registered, and its handle made.
import type { SiteName } from "@civicsmith/fleet-browser";
import { ownFacts } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  call,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type { ConsumerUnregistered, Fetching, FetchStart } from "../contract.ts";
import { hostName } from "./address.ts";
import { attestConsumer, requestArchiveSaveRun, requestTimestampRun } from "./attest.ts";
import { keepBrowserOf } from "./browsers.ts";
import * as D from "./declare.ts";
import { beginOwnBrowser, judgeOwnBrowser } from "./hand-over.ts";
import { ARCHIVE } from "./memento.ts";
import { accept, must, refuse } from "./outcome.ts";
import { hostPacesRun, setAppetite, stateAppetite } from "./pace.ts";
import { archiveSavingNow, setSaving } from "./saving.ts";
import { beginSignIn, forgetConsumer, forgetSaved, giveUp, listLogins, mend, withdrawLogin } from "./sign-ins.ts";
import { FetchState, ownSession } from "./state.ts";

/** A site's name from outside, in the one form a place has here; `null` for what is no public host's. */
const siteOf = (given: string): SiteName | null => hostName(given) as SiteName | null;

/** Whether the call may set a host's figure: the founder's own session's, or the operator's credential's. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
// canon:tw15x6 — Administrators do not run the copy
async function figureOf(state: FetchState, ctx: CallContext): Promise<"founder" | "operator" | null> {
  if (ctx.class === "operator") return "operator";
  const facts = await call(state.ops, ctx, ownFacts, {});
  return facts.ok && facts.value.founder ? "founder" : null;
}

// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startFetch(
  start: FetchStart,
): Outcome<Fetching, ConsumerUnregistered | OpNotOwned | OpNameTaken, { readonly schedulerCode?: string }> {
  const state = new FetchState(start);
  const held: object = state;
  const fetching = held as Fetching;
  must(stateAppetite(fetching, ARCHIVE.name, ARCHIVE.perMinute), "the archive's figure");

  type Run<A, T extends JsonValue, C extends string> = (
    ctx: CallContext,
    args: A,
  ) => Promise<Outcome<T, C, OffendingItems>>;
  const provide = <A, T extends JsonValue, C extends string, N extends Nature>(op: Op<A, T, C, N>, run: Run<A, T, C>) =>
    provideOp(state.ops, op, run, null, null);

  const provisions = [
    provide(D.hostPaces, async () => accept(hostPacesRun(state))),
    provide(D.setHostAppetite, async (ctx, { host, perMinute }) => {
      const by = await figureOf(state, ctx);
      if (by === null) return refuse("not_the_founder");
      const set = setAppetite(state, host, perMinute, by);
      if (!set.ok) return set;
      const pace = state.write(ctx.caller, set.value);
      keepBrowserOf(state, ctx);
      return accept(pace);
    }),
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
    provide(D.beginOwnBrowserFetch, async (ctx, { address, costsShown }) =>
      ownSession(state, ctx) ? beginOwnBrowser(state, ctx, address, costsShown) : refuse("not_a_session"),
    ),
    provide(D.judgeOwnBrowserAddress, async (_ctx, { address }) => judgeOwnBrowser(state, address)),
    provide(D.archiveSaving, async () => accept(archiveSavingNow(state))),
    // canon:y830vm — An administrator's powers beyond membership, and nothing else
    provide(D.setArchiveSaving, async (ctx, { on }) => {
      if (!ownSession(state, ctx)) return refuse("not_a_session");
      if (!ctx.sight.administers) return refuse("not_an_administrator");
      const saving = state.write(ctx.caller, (tx) => setSaving(state, tx, ctx.caller, on));
      keepBrowserOf(state, ctx);
      return accept(saving);
    }),
    provide(D.requestTimestamp, async (ctx, { capture }) =>
      ownSession(state, ctx) ? requestTimestampRun(state, ctx, capture) : refuse("not_a_session"),
    ),
    provide(D.requestArchiveSave, async (ctx, { capture }) =>
      ownSession(state, ctx) ? requestArchiveSaveRun(state, ctx, capture) : refuse("not_a_session"),
    ),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    if (provided.code === "op_not_owned" || provided.code === "op_name_taken") return refuse(provided.code);
    throw new TypeError(`fetch: an op's provision does not match its declaration (${provided.code})`);
  }
  for (const consumer of [attestConsumer(state), forgetConsumer(state)]) {
    const registered = registerConsumer(state.scheduler, consumer);
    if (!registered.ok) return refuse("consumer_unregistered", { schedulerCode: registered.code });
  }
  return accept(fetching);
}
