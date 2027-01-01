// Connecting an account: by a key entered in a form or in the gateway's dashboard, a federated account, a sign-in in
// the provider's own program or with the keyholder, a reference, or nothing; connecting it again; and removing it. No
// key and no provider's token comes here. What an act makes outside the tables is recorded before it is made, or sealed
// as soon as it is, so an act cut short leaves nothing that the upkeep does not find.
import type { ConnectionName, Held, KeyholderLimit, ProviderId, Receipt } from "@civicsmith/fleet-keyholder";
import {
  type ProgramId,
  type ProviderPrograms,
  programCatalog,
  type SignInRef,
} from "@civicsmith/fleet-provider-programs";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, acquireClaim, type Row, releaseClaim, sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { accountToSet, answered, change, wake } from "./access.ts";
import { type Account, federatedAs, liveAccount, type Presents, putAccount, putLeft, putPresents } from "./account.ts";
import { catalogNow } from "./catalog.ts";
import { instantOf } from "./instants.ts";
import { dropLoansOf, endUnlendable, isLent } from "./loans.ts";
import { accept, refuse } from "./outcome.ts";
import {
  destroyForLoans,
  type Ended,
  forgotten,
  keepNamed,
  keyholderOf,
  newConnection,
  openSignIn,
  programsOf,
  sealForLoans,
  sealSignIn,
  secretId,
  WITHDRAWN,
  worse,
} from "./outside.ts";
import { keyOf, maySet, memberOf } from "./owners.ts";
import { emptyPlace, keepPlace, keyForm, placeAtGateway } from "./places.ts";
import { json, type Put } from "./running.ts";
import { putChange } from "./settings.ts";
import { said } from "./shapes.ts";
import type { AiState } from "./state.ts";
import { ACCOUNT, LISTED, SIGN_IN, TOLD } from "./tables.ts";
import { ACCOUNT_NAME_MAX, hasEnded, isTold } from "./words.ts";

/** How long one caller has to finish a sign-in before another may try. */
const FINISH_TERM = 2 * 60_000;
/** How long after a sign-in with the keyholder was to be given its receipt may still be brought, by which the keyholder
 *  itself judges. */
const CONFIRM_TERM = 15 * 60_000;

const nameFrom = (given: string): string | null => said(ACCOUNT_NAME_MAX)(given.trim()) ?? null;

/** Records that a member was told of recipients. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export function putTold(state: AiState, put: Put, member: Actor, told: readonly Catalog.Recipient[]): void {
  for (const { provider, host } of told)
    put(
      sql`INSERT INTO ${TOLD} (member, provider, host, told_at) VALUES (${member}, ${provider}, ${host}, ${state.now()}) ON CONFLICT (member, provider, host) DO NOTHING`,
    );
}

type PlanCode = Catalog.PlanUnknown | C.PlanNotOffered | C.WayNotOffered;

/** The plan, if an account may be connected to it that way; one that ended takes no new account, and connects again one
 *  it has. */
function planFor(
  catalog: Catalog.CatalogNow,
  id: Catalog.AiPlanId,
  way: Catalog.ConnectWay,
  isNew: boolean,
): Outcome<Catalog.ListedPlan, PlanCode> {
  const plan = catalog.plan(id);
  if (plan === null) return refuse("plan_unknown");
  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  if (isNew && hasEnded(plan.standing.standing)) return refuse("plan_not_offered");
  return plan.ways.includes(way) ? accept(plan) : refuse("way_not_offered");
}

type GivenCode =
  C.KeyStoreUnavailable | C.KeyStoreNotSetUp | C.FederationAbsent | C.FederationTaken | C.ReferenceUnreachable;
type Placed = { readonly presents: Presents; readonly give: Catalog.SecretForm | null };

/** Readies what was given, and answers what the account will present and the form its key is entered in. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
async function placed(
  state: AiState,
  by: Actor,
  owner: C.AccountOwner,
  plan: Catalog.ListedPlan,
  given: C.ConnectionGiven,
): Promise<Outcome<Placed, GivenCode>> {
  switch (given.way) {
    case "key": {
      const made = await keyForm(state, by, plan);
      return made.ok ? accept({ presents: { way: "key", due: made.value.place }, give: made.value.give }) : made;
    }
    case "key_at_gateway": {
      const made = await placeAtGateway(state, by, plan.plan);
      return made.ok ? accept({ presents: { way: "key_at_gateway", due: made.value }, give: null }) : made;
    }
    case "federated":
      return federatedAs(state, owner, given.name)?.provider === plan.provider
        ? accept({ presents: { way: "federated", federated: given.name }, give: null })
        : refuse("federation_absent");
    case "reference": {
      // Asked now, so that a reference that names nothing is not first found at a piece of work.
      const isHeld = (await state.given.reach.references?.(given.reference)) ?? null;
      return isHeld === true
        ? accept({ presents: { way: "reference", reference: given.reference }, give: null })
        : refuse("reference_unreachable");
    }
    case "built_in":
      return accept({ presents: { way: "built_in" }, give: null });
  }
}

/** Why what was readied for a plan can be presented no longer, or `null`: a place that took too long was emptied
 *  meanwhile, a key for the door the plan had then would go by none it has now, and a federated account serves one
 *  account of this copy's. */
function overtaken(
  state: AiState,
  presents: Presents,
  { plan, keyDoor }: Catalog.ListedPlan,
  by: C.AiAccountId | null,
): GivenCode | null {
  if ("due" in presents) {
    const isSameDoor = JSON.stringify(state.catalog.now().plan(plan)?.keyDoor) === JSON.stringify(keyDoor);
    return isSameDoor && keepPlace(state, presents.due) ? null : "key_store_unavailable";
  }
  if (!("federated" in presents)) return null;
  const other = state.row(
    sql`SELECT 1 AS held FROM ${ACCOUNT} WHERE federated = ${presents.federated} AND removed_at IS NULL AND account <> ${by ?? ""}`,
  );
  return other === null ? null : "federation_taken";
}

// ---- connecting ----

// canon:7gsw18 — Connect an AI
// canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict only what they unambiguously rule out
export async function connectAccount(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly owner: Catalog.OwnerGiven;
    readonly plan: Catalog.AiPlanId;
    readonly name: string;
    readonly given: C.ConnectionGiven;
    readonly told: readonly Catalog.Recipient[];
    readonly limitsTold: readonly KeyholderLimit[];
  },
): Promise<Outcome<C.Connecting, C.ConnectCode>> {
  const may = await maySet(state, ctx, args.owner);
  if (!may.ok) return may;
  const name = nameFrom(args.name);
  if (name === null) return refuse("name_malformed");
  const catalog = await catalogNow(state);
  const plan = planFor(catalog, args.plan, args.given.way, true);
  if (!plan.ok) return plan;
  if (!args.told.every((recipient) => catalog.knows(recipient))) return refuse("arguments_malformed");
  if (!isTold(args.given.way, args.limitsTold)) return refuse("limits_not_told");
  const readied = await placed(state, ctx.caller, may.value, plan.value, args.given);
  if (!readied.ok) return readied;
  const { presents, give } = readied.value;
  const stillMay = await maySet(state, ctx, args.owner);
  if (!stillMay.ok) return stillMay;
  // A team's own AI may have been removed while the rest was waited for, and its plan with it.
  const still = planFor(state.catalog.now(), args.plan, args.given.way, true);
  if (!still.ok) return still;
  const no = overtaken(state, presents, plan.value, null);
  if (no !== null) return refuse(no);
  const account = connectNew(state, ctx, { owner: stillMay.value, name, plan: args.plan, presents, told: args.told });
  await wake(state);
  return accept({ account: await answered(state, ctx, account), give });
}

function connectNew(
  state: AiState,
  ctx: CallContext,
  one: {
    readonly owner: C.AccountOwner;
    readonly name: string;
    readonly plan: Catalog.AiPlanId;
    readonly presents: Presents;
    readonly told: readonly Catalog.Recipient[];
  },
  also: (put: Put) => void = () => undefined,
): C.AiAccountId {
  return state.write(ctx.caller, (put) => {
    const account = putAccount(state, put, { ...one, by: ctx.caller, isOn: false });
    putTold(state, put, ctx.caller, one.told);
    putChange(state, put, one.owner, ctx.caller, "connected", account, {
      plan: one.plan,
      way: one.presents.way,
      name: one.name,
    });
    also(put);
    return account;
  });
}

/** Puts new in place of what an account presented, and then does away with the old. */
async function replaced(
  state: AiState,
  ctx: CallContext,
  held: Account,
  presents: Presents,
  told: readonly Catalog.Recipient[],
  also: (put: Put) => void = () => undefined,
  what: "reconnected" | "key_entered" = "reconnected",
): Promise<{ readonly account: C.AiAccount; readonly before: C.AtProvider }> {
  const kind = state.catalog.now().plan(held.plan)?.kind;
  const still = "connectionName" in presents ? presents.connectionName : null;
  change(state, ctx, held, what, { way: presents.way }, (put) => {
    putPresents(state, put, held.account, presents, ctx.caller);
    // A key still to be entered changes nothing yet.
    if (!("due" in presents)) {
      endUnlendable(state, put, held, kind, presents.way, ctx.caller);
      // The keyholder is about to undo the connection it had, so a sign-in begun for that brings nothing.
      if (held.connectionName !== still)
        put(sql`DELETE FROM ${SIGN_IN} WHERE connection_name = ${held.connectionName}`);
    }
    putTold(state, put, ctx.caller, told);
    also(put);
  });
  let before: C.AtProvider = "nothing";
  if ("due" in presents) await emptyPlace(state, held.keyDue);
  else before = (await forgotten(state, ctx, held, still)).atProvider;
  await wake(state);
  return { account: await answered(state, ctx, held.account), before };
}

// canon:7gsw18 — Connect an AI
export async function reconnectAccount(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly account: C.AiAccountId;
    readonly given: C.ConnectionGiven;
    readonly limitsTold: readonly KeyholderLimit[];
  },
): Promise<Outcome<C.Connecting, C.AccountCode | C.ConnectCode>> {
  const held = await accountToSet(state, ctx, args.account);
  if (!held.ok) return held;
  const plan = planFor(await catalogNow(state), held.value.plan, args.given.way, false);
  if (!plan.ok) return plan;
  if (!isTold(args.given.way, args.limitsTold)) return refuse("limits_not_told");
  const readied = await placed(state, ctx.caller, held.value.owner, plan.value, args.given);
  if (!readied.ok) return readied;
  const { presents, give } = readied.value;
  const now = await accountToSet(state, ctx, args.account);
  if (!now.ok) return now;
  const no = overtaken(state, presents, plan.value, args.account);
  if (no !== null) return refuse(no);
  return accept({ account: (await replaced(state, ctx, now.value, presents, [])).account, give });
}

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export async function confirmKeyEntered(
  state: AiState,
  ctx: CallContext,
  args: { readonly account: C.AiAccountId },
): Promise<
  Outcome<C.AiAccount, C.AccountCode | C.WayNotOffered | C.KeyStoreUnavailable | C.KeyStoreNotSetUp | C.KeyNotFound>
> {
  const held = await accountToSet(state, ctx, args.account);
  if (!held.ok) return held;
  const { keyDue, dueWay, plan } = held.value;
  if (keyDue === null || dueWay === null) {
    const ways = (await catalogNow(state)).plan(plan)?.ways ?? [];
    return refuse(ways.includes("key") || ways.includes("key_at_gateway") ? "key_not_found" : "way_not_offered");
  }
  const { keys } = state.given.reach;
  if (keys === null) return refuse("key_store_unavailable");
  const isHeld = await keys.held(keyDue);
  // Nobody could look: that is never told as no key, which a member would enter again.
  if (isHeld === null) return refuse("key_store_unavailable");
  if (isHeld === "key_store_not_set_up") return refuse(isHeld);
  if (!isHeld) return refuse("key_not_found");
  const now = await accountToSet(state, ctx, args.account);
  if (!now.ok) return now;
  // The account may have been connected otherwise, or waits for a key at another place now.
  if (now.value.keyDue !== keyDue) return refuse("key_not_found");
  const presents: Presents = { way: dueWay, place: keyDue };
  const { account } = await replaced(
    state,
    ctx,
    { ...now.value, keyDue: null },
    presents,
    [],
    () => undefined,
    "key_entered",
  );
  return accept(account);
}

// ---- beginning a sign-in ----

/** What a sign-in begun is for, as its row keeps it: whose, and what the account is to be, or which it is. */
type For = { readonly owner: Catalog.OwnerGiven; readonly name: string } | { readonly account: C.AiAccountId };

/** The ways that go by a provider's own program. */
type ProgramWay = Extract<C.SignInWay, "program" | "program_key">;

type BeginCode = C.ProviderUnavailable | C.RouteNotInstalled | "seal_key_missing" | "not_a_session";

/** A sign-in begun outside: what the member is shown, and what its row keeps of it. */
type Opened = {
  readonly shown: Omit<C.SignInShown, "signIn">;
  readonly secret: string | null;
  readonly inProgram: string | null;
  readonly connection: ConnectionName | null;
  /** The instant from which it cannot be finished. */
  readonly over: number;
};

const ENDS = {
  "code-shown": "code_shown",
  "code-pasted": "code_pasted",
  "address-pasted": "address_pasted",
  "page-only": "page_only",
} as const;

/** What the member is shown of what was begun in a program, but for when it lapses. */
type InProgram = Pick<C.SignInShown, "ends" | "page" | "codeToType" | "give">;

/** Has a program ready for a sign-in, or for the key it runs by. */
async function beginIn(programs: ProviderPrograms, way: ProgramWay, request: Parameters<typeof programs.openKey>[0]) {
  if (way === "program_key") {
    const begun = await programs.openKey(request);
    if (!begun.ok) return begun;
    const shows: InProgram = { ends: "token_entered", page: null, codeToType: null, give: begun.give };
    return { ...begun, shows };
  }
  const ends = programCatalog.find(({ program }) => program === request.program)?.signInEnds ?? null;
  if (ends === null) return { ok: false, code: "way-not-offered" } as const;
  const begun = await programs.openSignIn(request);
  if (!begun.ok) return begun;
  const { page, codeToType, give } = begun;
  const shows: InProgram = { ends: ENDS[ends], page, codeToType, give };
  return { ...begun, shows };
}

/** Begins a sign-in in the provider's own program, run for whoever the account is for, or the giving of a key to it, and
 *  seals what opens it. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
async function openInProgram(
  state: AiState,
  ctx: CallContext,
  owner: C.AccountOwner,
  plan: Catalog.AiPlanId,
  program: ProgramId,
  way: ProgramWay,
): Promise<Outcome<Opened, BeginCode>> {
  const programs = programsOf(state);
  const member = keyOf(owner);
  const opened = await beginIn(programs, way, { program, member });
  if (!opened.ok)
    switch (opened.code) {
      case "worker-unreachable":
      case "container-unavailable":
      case "no-sign-in-page":
        return refuse("provider_unavailable");
      case "request-malformed":
        throw new TypeError("ai-accounts: the keyholder did not take a sign-in it was asked for");
      default:
        return refuse("route_not_installed");
    }
  const { signIn, holder, shows } = opened;
  const ref = { signIn, member, holder };
  const sealed = await sealSignIn(state, ctx, { owner, plan, ref });
  if (!sealed.ok) {
    await programs.signOut(ref);
    return sealed;
  }
  keepNamed(state, ctx.caller, ref, sealed.value);
  const over = Date.parse(opened.lapses);
  const shown = { ...shows, lapses: instantOf(over) };
  return accept({ shown, secret: sealed.value, inProgram: signIn, connection: null, over });
}

/** The code of a keyholder that gave no answer to what was asked: one that may answer later, or one that is not there
 *  or is not set for this. */
const unanswered = ({ code }: { readonly code: string }): C.ProviderUnavailable | C.RouteNotInstalled =>
  code === "keyholder-unreachable" ? "provider_unavailable" : "route_not_installed";

/** Begins a sign-in with the keyholder, or the giving of a token to it: under the connection an account already has
 *  with the provider, which serves until the new token is confirmed, or under a new one. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
async function openWithKeyholder(
  state: AiState,
  ctx: CallContext,
  provider: ProviderId,
  way: C.SignInWay,
  held: Account | null,
): Promise<Outcome<Opened, BeginCode>> {
  const has = held?.route === provider ? held.connectionName : null;
  const connection = has ?? (await newConnection(state, ctx.caller));
  const begun = await keyholderOf(state).begin({
    connection,
    provider,
    way: way === "keyholder_token" ? "entered" : "sign-in",
  });
  if (!begun.ok)
    switch (begun.code) {
      case "provider-unknown":
      case "way-not-offered":
      case "not-registered":
        return refuse("route_not_installed");
      case "connection-malformed":
      case "other-provider":
        throw new TypeError(`ai-accounts: the keyholder did not take a connection of this package's (${begun.code})`);
      default:
        return refuse(unanswered(begun));
    }
  const lapses = Date.parse(begun.lapsesAt);
  const shown = {
    ends:
      begun.way === "entered" ? "token_entered" : begun.ends === "returned" ? "returned" : ("address_pasted" as const),
    page: begun.way === "entered" ? null : begun.page,
    codeToType: null,
    give: begun.give,
    lapses: instantOf(lapses),
  } as const;
  return accept({ shown, secret: null, inProgram: null, connection, over: lapses + CONFIRM_TERM });
}

// canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
export async function beginSignIn(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly for: C.SignInFor;
    readonly way: C.SignInWay;
    readonly told: readonly Catalog.Recipient[];
    readonly limitsTold: readonly KeyholderLimit[];
  },
): Promise<
  Outcome<
    C.SignInShown,
    C.AccountCode | Catalog.OwnerCode | Catalog.NameMalformed | PlanCode | Catalog.LimitsNotTold | BeginCode
  >
> {
  const wanted = args.for;
  let made: For;
  let planId: Catalog.AiPlanId;
  let owner: C.AccountOwner;
  let held: Account | null = null;
  if ("account" in wanted) {
    const theirs = await accountToSet(state, ctx, wanted.account);
    if (!theirs.ok) return theirs;
    held = theirs.value;
    made = { account: held.account };
    planId = held.plan;
    owner = held.owner;
  } else {
    const may = await maySet(state, ctx, wanted.owner);
    if (!may.ok) return may;
    const name = nameFrom(wanted.name);
    if (name === null) return refuse("name_malformed");
    made = { owner: wanted.owner, name };
    planId = wanted.plan;
    owner = may.value;
  }
  const catalog = await catalogNow(state);
  const plan = planFor(catalog, planId, args.way, held === null);
  if (!plan.ok) return plan;
  const { signIn: by } = plan.value;
  if (by === null) return refuse("way_not_offered");
  if (!args.told.every((recipient) => catalog.knows(recipient))) return refuse("arguments_malformed");
  if (!isTold(args.way, args.limitsTold)) return refuse("limits_not_told");
  // A list is read only where each way of a plan is one of what the plan is signed in to by.
  const opened =
    by.by === "program"
      ? await openInProgram(state, ctx, owner, planId, by.program, args.way as ProgramWay)
      : await openWithKeyholder(state, ctx, by.provider, args.way, held);
  if (!opened.ok) return opened;
  const { shown, secret, inProgram, connection, over } = opened.value;
  const signIn = state.draw("signin") as C.SignInId;
  const route = by.by === "program" ? by.program : by.provider;
  state.write(ctx.caller, (put) => {
    // The keyholder lets one begun earlier for a connection lapse.
    put(sql`DELETE FROM ${SIGN_IN} WHERE connection_name = ${connection}`);
    put(
      sql`INSERT INTO ${SIGN_IN} (sign_in, member, made_for, plan, told, lapses, secret, in_program, connection_name, way, route, begun_ms)
        VALUES (${signIn}, ${ctx.caller}, ${JSON.stringify(made)}, ${planId}, ${JSON.stringify(args.told)}, ${instantOf(over)}, ${secret}, ${inProgram}, ${connection}, ${args.way}, ${route}, ${state.nowMs()})`,
    );
  });
  await wake(state);
  return accept({ signIn, ...shown });
}

// ---- finishing it ----

type FinishCode =
  | C.SignInAbsent
  | C.SignInLapsed
  | C.SignInWaiting
  | C.SignInRefusedByProvider
  | C.ProviderUnavailable
  | C.RouteNotInstalled
  | "seal_key_missing"
  | "secret_unreadable"
  | "not_a_session";

/** What a sign-in ended in: what the account presents now; and what the keyholder says became of the token it held for
 *  the same connection, `null` where there is none to say it of. */
type Finished = {
  readonly presents: Presents;
  readonly before: C.AtProvider | null;
  /** What opens it where it is in a provider's program. */
  readonly ref: SignInRef | null;
};

/** Has the provider's program finish a sign-in. One it finished before goes on, since a stop may have come between that
 *  and its being recorded here. */
async function finishInProgram(state: AiState, ctx: CallContext, row: Row): Promise<Outcome<Finished, FinishCode>> {
  const secret = String(row.secret);
  const opened = await openSignIn(state, ctx, secretId(secret));
  if (!opened.ok) {
    if (opened.code === "not_the_calls") return refuse("not_a_session");
    return refuse(opened.code === "gone" ? "sign_in_absent" : opened.code);
  }
  const ended = await programsOf(state).finishSignIn(opened.value);
  if (ended.ok || ended.code === "sign-in-finished")
    return accept({
      presents: { way: row.way as ProgramWay, route: String(row.route), secret, loanSecret: null },
      before: null,
      ref: opened.value,
    });
  // What opened it is then a stray, which the upkeep destroys.
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  const over = async (refused: FinishCode): Promise<Outcome<Finished, FinishCode>> => {
    state.write(ctx.caller, (put) => put(sql`DELETE FROM ${SIGN_IN} WHERE sign_in = ${row.sign_in ?? null}`));
    await wake(state);
    return refuse(refused);
  };
  switch (ended.code) {
    case "sign-in-waiting":
    // The code the page gave has not come by the form yet.
    case "code-needed":
      return refuse("sign_in_waiting");
    case "sign-in-refused":
      return over("sign_in_refused_by_provider");
    case "sign-in-lapsed":
      return over("sign_in_lapsed");
    case "sign-in-unknown":
      return over("sign_in_absent");
    case "busy":
    case "container-unavailable":
    case "worker-unreachable":
      return refuse("provider_unavailable");
    case "code-by-form":
    case "request-malformed":
      throw new TypeError(`ai-accounts: the keyholder did not take what finishes a sign-in (${ended.code})`);
    default:
      return refuse("route_not_installed");
  }
}

/** Has the keyholder put in use the token a receipt stands for. One it confirmed before goes on, as in a program: it
 *  then holds a token that came since the sign-in began. */
async function finishWithKeyholder(
  state: AiState,
  row: Row,
  connection: ConnectionName,
  receipt: Receipt,
): Promise<Outcome<Finished, FinishCode>> {
  const presents = {
    way: row.way as Extract<C.SignInWay, "keyholder" | "keyholder_token">,
    route: String(row.route),
    connectionName: connection,
  } as const;
  const after = (held: Held): Presents => ({
    ...presents,
    endsAt: held.endsAt === null ? null : instantOf(Date.parse(held.endsAt)),
  });
  const keyholder = keyholderOf(state);
  const confirmed = await keyholder.confirm({ connection, receipt });
  if (confirmed.ok)
    return accept({ presents: after(confirmed.held), before: WITHDRAWN[confirmed.replaced], ref: null });
  if (confirmed.code === "connection-malformed")
    throw new TypeError("ai-accounts: the keyholder did not take a connection of this package's");
  if (confirmed.code !== "receipt-unknown") return refuse(unanswered(confirmed));
  const now = await keyholder.state(connection);
  return now.ok && now.state === "held" && Date.parse(now.held.connectedAt) >= Number(row.begun_ms)
    ? accept({ presents: after(now.held), before: null, ref: null })
    : refuse("sign_in_absent");
}

// canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
export async function finishSignIn(
  state: AiState,
  ctx: CallContext,
  args: C.SignInBrought,
): Promise<
  Outcome<
    { readonly account: C.AiAccount; readonly before: C.AtProvider },
    C.AccountCode | Catalog.OwnerCode | C.PlanNotOffered | FinishCode
  >
> {
  const row =
    "receipt" in args
      ? state.row(sql`SELECT * FROM ${SIGN_IN} WHERE connection_name = ${args.connection} AND member = ${ctx.caller}`)
      : "inProgram" in args
        ? state.row(sql`SELECT * FROM ${SIGN_IN} WHERE in_program = ${args.inProgram} AND member = ${ctx.caller}`)
        : state.row(
            sql`SELECT * FROM ${SIGN_IN} WHERE sign_in = ${args.signIn} AND secret IS NOT NULL AND member = ${ctx.caller}`,
          );
  if (row === null) return refuse("sign_in_absent");
  if (Date.parse(String(row.lapses)) <= state.nowMs()) return refuse("sign_in_lapsed");
  const plan = (await catalogNow(state)).plan(row.plan as Catalog.AiPlanId);
  if (plan === null) return refuse("sign_in_absent");
  const made = json<For>(row.made_for);
  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  if (!("account" in made) && hasEnded(plan.standing.standing)) return refuse("plan_not_offered");
  const before = await target(state, ctx, made);
  if (!before.ok) return before;
  // Two finishing at once would have one of them told it was refused, since what it brings is taken once.
  const claim = acquireClaim(state.given.store, `finish ${row.sign_in}`, ctx.caller, FINISH_TERM);
  if (!claim.ok) return refuse("sign_in_waiting");
  try {
    const ended =
      "receipt" in args
        ? await finishWithKeyholder(state, row, args.connection, args.receipt)
        : await finishInProgram(state, ctx, row);
    if (!ended.ok) return ended;
    return await connected(state, ctx, made, plan.plan, ended.value, {
      signIn: row.sign_in as C.SignInId,
      told: json<readonly Catalog.Recipient[]>(row.told),
      was: isAccount(before.value) ? before.value : null,
    });
  } finally {
    releaseClaim(state.given.store, claim.value);
  }
}

/** Whom a sign-in connects for, judged as it stands now: an owner to make an account for, or an account. */
async function target(
  state: AiState,
  ctx: CallContext,
  made: For,
): Promise<Outcome<C.AccountOwner | Account, C.AccountCode | Catalog.OwnerCode>> {
  return "account" in made ? accountToSet(state, ctx, made.account) : maySet(state, ctx, made.owner);
}
const isAccount = (one: C.AccountOwner | Account): one is Account => "account" in one;

/** The account whose connection the keyholder has just put a new token in use under, in place of the one it held, or
 *  `null` where the account was removed or connected anew meanwhile, or its member left. */
function servedAnew(state: AiState, was: Account | null, presents: Presents): Account | null {
  if (was === null || !("connectionName" in presents) || presents.connectionName !== was.connectionName) return null;
  const { owner } = was;
  if (owner.kind === "member" && !memberOf(state, owner.member).active) return null;
  const now = liveAccount(state, was.account);
  return now?.generation === was.generation ? now : null;
}

/** Connects the account a sign-in was for, the sign-in ending with it. `was` is the account as it stood before the
 *  sign-in was asked to end. */
async function connected(
  state: AiState,
  ctx: CallContext,
  made: For,
  plan: Catalog.AiPlanId,
  finished: Finished,
  from: { readonly signIn: C.SignInId; readonly told: readonly Catalog.Recipient[]; readonly was: Account | null },
): Promise<
  Outcome<
    { readonly account: C.AiAccount; readonly before: C.AtProvider },
    C.AccountCode | Catalog.OwnerCode | C.PlanNotOffered | C.SignInAbsent | "seal_key_missing"
  >
> {
  const { before, ref } = finished;
  let { presents } = finished;
  let now = await target(state, ctx, made);
  const over = (put: Put) => put(sql`DELETE FROM ${SIGN_IN} WHERE sign_in = ${from.signIn}`);
  // The new token serves the account already, so its row says so, whatever became meanwhile of the sign-in or of the
  // caller's place among the account's owners.
  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  const served = servedAnew(state, from.was, presents);
  if (served !== null) {
    const done = await replaced(state, ctx, served, presents, from.told, over);
    return now.ok ? accept({ account: done.account, before: worse(before ?? "may_stay", done.before) }) : now;
  }
  // Another call may have finished the sign-in while this one waited, or the upkeep dropped it as it lapsed and ended
  // what was kept for it.
  const isOver = () => state.row(sql`SELECT 1 AS held FROM ${SIGN_IN} WHERE sign_in = ${from.signIn}`) === null;
  if (!now.ok) return now;
  if (isOver()) return refuse("sign_in_absent");
  // A key given to a program leaves the account's loans standing, and those it is lent to must open it.
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  if (isAccount(now.value) && presents.way === "program_key" && ref !== null && isLent(state, now.value.account)) {
    const sealed = await sealForLoans(state, ctx, { plan, ref });
    if (!sealed.ok) return sealed;
    presents = { ...presents, loanSecret: sealed.value };
    now = await target(state, ctx, made);
    if (!now.ok || isOver()) {
      destroyForLoans(state, ctx, sealed.value);
      return now.ok ? refuse("sign_in_absent") : now;
    }
  }
  if (isAccount(now.value)) return accept(await replaced(state, ctx, now.value, presents, from.told, over));
  // The list may have changed while the rest was waited for.
  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  const still = state.catalog.now().plan(plan);
  if (still === null) return refuse("sign_in_absent");
  if (hasEnded(still.standing.standing)) return refuse("plan_not_offered");
  const name = "name" in made ? made.name : "";
  const account = connectNew(state, ctx, { owner: now.value, name, plan, presents, told: from.told }, over);
  await wake(state);
  return accept({ account: await answered(state, ctx, account), before: "nothing" });
}

// ---- removing ----

/** Takes accounts off every list of their owner's and ends them; what they paid for stays recorded. */
export function putRemoved(state: AiState, put: Put, held: Account, by: Actor, ownAi: string | null): void {
  put(
    sql`UPDATE ${ACCOUNT} SET removed_at = ${state.now()}, removed_with = ${ownAi}, is_on = 0, place = NULL, key_due = NULL, secret = NULL, loan_secret = NULL, connection_name = NULL WHERE account = ${held.account}`,
  );
  put(
    sql`DELETE FROM ${LISTED} WHERE account = ${held.account} AND owner = (SELECT owner FROM ${ACCOUNT} WHERE account = ${held.account})`,
  );
  dropLoansOf(put, held.account);
  putLeft(put, held.account, by);
  putChange(state, put, held.owner, by, "removed", held.account, { name: held.name, plan: held.plan });
}

// canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
// canon:9wkf8f — The member can disconnect at any time
export async function removeAccount(
  state: AiState,
  ctx: CallContext,
  args: { readonly account: C.AiAccountId },
): Promise<Outcome<{ readonly account: C.AiAccountId } & Ended, C.AccountCode>> {
  const held = await accountToSet(state, ctx, args.account);
  if (!held.ok) return held;
  state.write(ctx.caller, (put) => putRemoved(state, put, held.value, ctx.caller, null));
  const ended = await forgotten(state, ctx, held.value);
  await wake(state);
  return accept({ account: held.value.account, ...ended });
}
