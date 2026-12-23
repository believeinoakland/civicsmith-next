// The settings: which engine is the team's, which a member's own, and the key of an engine that takes one.
import {
  type ConnectionName,
  type GiveForm,
  type Keyholder,
  type KeyholderLimit,
  keyholderLimits,
  type ProviderId,
  type Receipt,
  type Withdrawal,
} from "@civicsmith/fleet-keyholder";
import type { NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { adapterOf, SEARCH_ENGINES } from "./engines.ts";
import { accept, refuse } from "./outcome.ts";
import { inTerm } from "./platform.ts";
import { standings } from "./standing.ts";
import type { EngineKey, SearchState } from "./state.ts";
import { ENGINE_KEY, ENGINE_TROUBLE, MEMBER_CHOICE, TEAM_CHOICE } from "./tables.ts";

const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** The code that refuses a caller who is not an administrator in their own session, or `null`. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
const notAdministrator = (ctx: CallContext): NotASession | NotAnAdministrator | null =>
  !isSession(ctx) ? "not_a_session" : ctx.sight.administers ? null : "not_an_administrator";

const standingsNow = (state: SearchState) => inTerm(state.term, (term) => standings(state, term));

async function shown(state: SearchState, ctx: CallContext): Promise<C.SearchSettings> {
  const standing = await standingsNow(state);
  return {
    engines: SEARCH_ENGINES.map((row) => ({ ...row, standing: standing.get(row.engine) ?? "not_set_up" })),
    team: state.teamChoice(),
    own: state.memberChoice(ctx.caller)?.engine ?? null,
    serves: state.serving(ctx.caller).engine,
  };
}

export const searchSettings = async (
  state: SearchState,
  ctx: CallContext,
): Promise<Outcome<C.SearchSettings, NotASession>> =>
  isSession(ctx) ? accept(await shown(state, ctx)) : refuse("not_a_session");

/** The engine of a name, if it can be chosen now. One can that last said it has no credit or is not set up as it must
 *  be: either is mended without a word to us, and only asking it tells. */
async function choosable(
  state: SearchState,
  engine: string | null,
): Promise<Outcome<C.EngineId | null, C.EngineUnknown | C.EngineUnready>> {
  if (engine === null) return accept(null);
  const row = adapterOf(engine)?.row;
  if (row === undefined) return refuse("engine_unknown");
  const standing = (await standingsNow(state)).get(row.engine);
  return standing === "ready" || standing === "no_credit" || standing === "set_up_refused"
    ? accept(row.engine)
    : refuse("engine_unready");
}

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export async function setTeamSearch(
  state: SearchState,
  ctx: CallContext,
  args: { readonly engine: string | null },
): Promise<Outcome<C.SearchSettings, NotASession | NotAnAdministrator | C.EngineUnknown | C.EngineUnready>> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const engine = await choosable(state, args.engine);
  if (!engine.ok) return engine;
  state.write(
    ctx.caller,
    engine.value === null
      ? sql`DELETE FROM ${TEAM_CHOICE}`
      : sql`INSERT INTO ${TEAM_CHOICE} (one, engine, chosen_by, chosen_at) VALUES (1, ${engine.value}, ${ctx.caller}, ${state.now()}) ON CONFLICT (one) DO UPDATE SET engine = excluded.engine, chosen_by = excluded.chosen_by, chosen_at = excluded.chosen_at`,
  );
  return accept(await shown(state, ctx));
}

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export async function chooseSearch(
  state: SearchState,
  ctx: CallContext,
  args: { readonly engine: string | null },
): Promise<Outcome<C.SearchSettings, NotASession | C.EngineUnknown | C.EngineUnready>> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const engine = await choosable(state, args.engine);
  if (!engine.ok) return engine;
  state.write(
    ctx.caller,
    sql`INSERT INTO ${MEMBER_CHOICE} (member, engine, chosen_at) VALUES (${ctx.caller}, ${engine.value}, ${state.now()}) ON CONFLICT (member) DO UPDATE SET engine = excluded.engine, chosen_at = excluded.chosen_at`,
  );
  return accept(await shown(state, ctx));
}

// ---- an engine's key ----

type KeyCode = NotASession | NotAnAdministrator | C.EngineUnknown | C.EngineTakesNoKey | C.EngineUnready;

/** The engine whose key an administrator may set, and the keyholder that would hold it. */
function keyed(
  state: SearchState,
  ctx: CallContext,
  engine: string,
): Outcome<
  {
    readonly engine: C.EngineId;
    readonly provider: string;
    readonly keyholder: NonNullable<C.WebSearchReach["keyholder"]>;
  },
  KeyCode
> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const adapter = adapterOf(engine);
  if (adapter === null) return refuse("engine_unknown");
  if (adapter.keyProvider === null) return refuse("engine_takes_no_key");
  const { keyholder } = state.reach;
  return keyholder === null
    ? refuse("engine_unready")
    : accept({ engine: adapter.row.engine, provider: adapter.keyProvider, keyholder });
}

/** What a keyholder that gave no answer to what was asked comes to: one that may answer later, or one that is not
 *  there, or is of a build that knows no such engine. */
const unanswered = (code: string): C.KeyholderUnreachable | C.EngineUnready =>
  code === "keyholder-unreachable" ? "keyholder_unreachable" : "engine_unready";

// canon:t0cxsk — No secret is ever written into the record
export async function beginSearchKey(
  state: SearchState,
  ctx: CallContext,
  args: { readonly engine: string; readonly limitsTold: readonly KeyholderLimit[] },
): Promise<
  Outcome<{ readonly give: GiveForm; readonly lapses: Instant }, KeyCode | C.LimitsNotTold | C.KeyholderUnreachable>
> {
  const may = keyed(state, ctx, args.engine);
  if (!may.ok) return may;
  if (!keyholderLimits.every((limit) => args.limitsTold.includes(limit))) return refuse("limits_not_told");
  const { engine, provider, keyholder } = may.value;
  // The connection is recorded before the keyholder hears of it, so that none is ever left there unknown to us.
  state.write(
    ctx.caller,
    sql`INSERT INTO ${ENGINE_KEY} (engine, connection, asked) VALUES (${engine}, ${state.drawConnection()}, 1) ON CONFLICT (engine) DO UPDATE SET asked = asked + 1`,
  );
  const { connection, asked } = state.key({ engine }) as EngineKey;
  const at = state.nowMs();
  const begun = await keyholder.begin({ connection, provider: provider as ProviderId, way: "entered" });
  if (!begun.ok) return refuse(unanswered(begun.code));
  if (begun.way !== "entered") throw new TypeError("web-search: the keyholder began another way than was asked");
  // Only now does it take the place of one begun before, which a keyholder that gave no answer may still finish. The row
  // is put back where the key was removed meanwhile, unless another giving began since.
  state.write(
    ctx.caller,
    sql`INSERT INTO ${ENGINE_KEY} (engine, connection, asked, begun, begun_by, begun_ms) VALUES (${engine}, ${connection}, ${asked}, ${asked}, ${ctx.caller}, ${at}) ON CONFLICT (engine) DO UPDATE SET begun = excluded.begun, begun_by = excluded.begun_by, begun_ms = excluded.begun_ms WHERE connection = excluded.connection AND begun < excluded.begun`,
  );
  return accept({ give: begun.give, lapses: instantAt(Date.parse(begun.lapsesAt), "millisecond") });
}

/** Whether the keyholder put the receipt's key in use, now or before, as when its first answer was lost. */
async function confirmed(
  keyholder: Pick<Keyholder, "confirm" | "state">,
  key: EngineKey,
  receipt: Receipt,
): Promise<Outcome<true, C.KeyNotGiven | C.EngineUnready | C.KeyholderUnreachable>> {
  const { connection } = key;
  const answer = await keyholder.confirm({ connection, receipt });
  if (answer.ok) return accept(true);
  if (answer.code !== "receipt-unknown") return refuse(unanswered(answer.code));
  const now = await keyholder.state(connection);
  if (!now.ok) return refuse(unanswered(now.code));
  return now.state === "held" && Date.parse(now.held.connectedAt) >= key.begunMs
    ? accept(true)
    : refuse("key_not_given");
}

export async function finishSearchKey(
  state: SearchState,
  ctx: CallContext,
  args: { readonly connection: ConnectionName; readonly receipt: Receipt },
): Promise<
  Outcome<C.SearchSettings, NotASession | NotAnAdministrator | C.KeyNotGiven | C.EngineUnready | C.KeyholderUnreachable>
> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const { keyholder } = state.reach;
  if (keyholder === null) return refuse("engine_unready");
  const key = state.key({ connection: args.connection });
  if (key === null || key.begunBy !== ctx.caller) return refuse("key_not_given");
  const done = await confirmed(keyholder, key, args.receipt);
  if (!done.ok) return done;
  // Finished again, it is the same key, and what was said against it since still stands.
  if (key.held !== key.begun)
    state.write(
      ctx.caller,
      sql`UPDATE ${ENGINE_KEY} SET held = ${key.begun} WHERE connection = ${key.connection}`,
      sql`DELETE FROM ${ENGINE_TROUBLE} WHERE engine = ${key.engine}`,
    );
  return accept(await shown(state, ctx));
}

export async function removeSearchKey(
  state: SearchState,
  ctx: CallContext,
  args: { readonly engine: string },
): Promise<
  Outcome<
    {
      readonly settings: C.SearchSettings;
      readonly withdrawn: Withdrawal;
    },
    KeyCode | C.KeyholderUnreachable
  >
> {
  const may = keyed(state, ctx, args.engine);
  if (!may.ok) return may;
  const { engine, keyholder } = may.value;
  const key = state.key({ engine });
  if (key === null) return accept({ settings: await shown(state, ctx), withdrawn: "nothing-held" });
  const gone = await keyholder.disconnect(key.connection);
  if (!gone.ok) return refuse(unanswered(gone.code));
  const now = state.key({ connection: key.connection });
  // What the keyholder erased is every key of a giving begun when it was asked. One begun since stays known here.
  if (now !== null && now.held <= key.begun)
    state.write(
      ctx.caller,
      now.begun === key.begun
        ? sql`DELETE FROM ${ENGINE_KEY} WHERE connection = ${key.connection}`
        : sql`UPDATE ${ENGINE_KEY} SET held = 0 WHERE connection = ${key.connection}`,
      sql`DELETE FROM ${ENGINE_TROUBLE} WHERE engine = ${engine}`,
    );
  return accept({ settings: await shown(state, ctx), withdrawn: gone.withdrawn });
}
