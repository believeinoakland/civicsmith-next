// Sign-ins kept outside this package: in providers' own programs, each opened by a sealed secret, and with the
// keyholder, each under a connection's name. A name is recorded before the keyholder is asked for it, and what opens a
// program's sign-in is sealed as soon as there is one, so whatever an act cut short leaves is found and ended.
import type { ConnectionName, Keyholder, KeyholderBinding, Withdrawal } from "@civicsmith/fleet-keyholder";
import { keyholder as keyholderOver } from "@civicsmith/fleet-keyholder";
import {
  type ProviderPrograms,
  providerPrograms,
  readSignInRef,
  type SignInId,
  type SignInRef,
} from "@civicsmith/fleet-provider-programs";
import {
  destroySecret,
  keepSecret,
  openSecret,
  parseSealedSecretId,
  type SealedSecret,
  type SealedSecretId,
  type SealKeyMissing,
  type SecretPurpose,
  type SecretUnreadable,
  sealedSecrets,
} from "@civicsmith/kernel-credentials";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { wake } from "./access.ts";
import type { Account } from "./account.ts";
import { AI_PROGRAM_LOAN_PURPOSE, AI_PROGRAM_SIGN_IN_PURPOSE } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { emptyPlace } from "./places.ts";
import { MACHINE } from "./running.ts";
import type { AiState } from "./state.ts";
import { ACCOUNT, KEYHOLDER_CONNECTION, LOAN, PROGRAM_SIGN_IN, SIGN_IN } from "./tables.ts";

/** The providers' programs and the keyholder of this copy; one it has not answers so to every call. */
export const programsOf = (state: AiState): ProviderPrograms => state.given.reach.programs ?? providerPrograms(null);
const NO_KEYHOLDER: KeyholderBinding | null = null;
export const keyholderOf = (state: AiState): Keyholder => state.given.reach.keyholder ?? keyholderOver(NO_KEYHOLDER);

// ---- what opens a sign-in in a provider's program ----

type Sealing = { readonly plan: Catalog.AiPlanId; readonly ref: SignInRef };
type SealCode = SealKeyMissing | "not_a_session";

/** Seals what opens a sign-in in a provider's program: to the member whose account it is for, or to the team where it
 *  is for an account of the team's or a project's. */
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export function sealSignIn(
  state: AiState,
  ctx: CallContext,
  of: Sealing & { readonly owner: C.AccountOwner },
): Promise<Outcome<SealedSecretId, SealCode>> {
  const { owner, ...given } = of;
  const to = owner.kind === "member" ? owner.member : null;
  return seal(state, ctx, AI_PROGRAM_SIGN_IN_PURPOSE, to, given);
}

/** Seals the same a second time, to the team, for the steps of those a member's account is lent to. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export const sealForLoans = (
  state: AiState,
  ctx: CallContext,
  given: Sealing,
): Promise<Outcome<SealedSecretId, SealCode>> => seal(state, ctx, AI_PROGRAM_LOAN_PURPOSE, null, given);

async function seal(
  state: AiState,
  ctx: CallContext,
  purpose: SecretPurpose,
  member: Actor | null,
  { plan, ref }: Sealing,
): Promise<Outcome<SealedSecretId, SealCode>> {
  const kept = await keepSecret(state.given.secrets, ctx, {
    purpose,
    member,
    subject: plan,
    secret: JSON.stringify(ref),
  });
  if (kept.ok) return accept(kept.value.id);
  if (kept.code === "seal_key_missing") return refuse(kept.code);
  // The session ended while the program was asked.
  if (kept.code === "secret_not_callers") return refuse("not_a_session");
  throw new TypeError(`ai-accounts: what opens a sign-in was not sealed (${kept.code})`);
}

export const secretId = (secret: string): SealedSecretId =>
  must(parseSealedSecretId(secret), "a sealed secret's id in a row");

type OpenCode = SealKeyMissing | SecretUnreadable | "not_the_calls" | "gone";

/** Opens what opens a sign-in in a provider's program, for this call alone. */
export async function openSignIn(
  state: AiState,
  ctx: CallContext,
  secret: SealedSecretId,
): Promise<Outcome<SignInRef, OpenCode>> {
  const opened = await openSecret(state.given.secrets, ctx, secret);
  if (!opened.ok)
    switch (opened.code) {
      case "seal_key_missing":
      case "secret_unreadable":
        return refuse(opened.code);
      case "secret_not_callers":
      case "secret_class_refused":
        return refuse("not_the_calls");
      default:
        return refuse("gone");
    }
  const ref = refIn(opened.value.reveal());
  return ref === null ? refuse("secret_unreadable") : accept(ref);
}

function refIn(text: string): SignInRef | null {
  try {
    return readSignInRef(JSON.parse(text));
  } catch {
    return null;
  }
}

/** Records what names a sign-in in a provider's program, beside the secret that opens it. */
export const keepNamed = (state: AiState, by: Actor, { signIn, member }: SignInRef, secret: SealedSecretId): void =>
  state.write(by, (put) =>
    put(
      sql`INSERT INTO ${PROGRAM_SIGN_IN} (in_program, member, secret, made_ms) VALUES (${signIn}, ${member}, ${secret}, ${state.nowMs()})`,
    ),
  );

// ---- ending what is kept ----

/** What became of something ended: whether whoever keeps it holds none of it any more, and how it stands with the
 *  provider. */
export type Ended = { readonly gone: boolean; readonly atProvider: C.AtProvider };

/** Ends a sign-in in a provider's program and destroys what opens it. What opens it is kept, for the upkeep to end it
 *  by, where the program's host does not answer, where the seal's key is missing, and where the session of this call
 *  ended meanwhile. What no longer opens at all is destroyed, and its sign-in is ended by its name. */
async function endInProgram(state: AiState, ctx: CallContext, secret: SealedSecretId): Promise<Ended> {
  const opened = await openSignIn(state, ctx, secret);
  if (!opened.ok && (opened.code === "seal_key_missing" || opened.code === "not_the_calls"))
    return { gone: false, atProvider: "may_stay" };
  let atProvider: C.AtProvider = "may_stay";
  if (opened.ok) {
    const out = await programsOf(state).signOut(opened.value);
    if (out.ok) atProvider = out.programSignedOut ? "withdrawn" : "may_stay";
    else if (out.code !== "sign-in-unknown" && out.code !== "worker-absent") return { gone: false, atProvider };
  }
  await destroySecret(state.given.secrets, ctx, secret);
  const named = state.row(sql`SELECT in_program, member FROM ${PROGRAM_SIGN_IN} WHERE secret = ${secret}`);
  if (named === null) return { gone: true, atProvider };
  if (!opened.ok) return { gone: await endClosed(state, named), atProvider };
  forgetNamed(state, named);
  return { gone: true, atProvider };
}

const forgetNamed = (state: AiState, { in_program }: Row): void =>
  state.write(MACHINE, (put) => put(sql`DELETE FROM ${PROGRAM_SIGN_IN} WHERE in_program = ${in_program ?? null}`));

/** Ends a sign-in in a provider's program that nothing opens any more, and answers whether it is over; one the
 *  program's host does not answer for is found again. */
// canon:szpcqh — A member is never deleted
export async function endClosed(state: AiState, named: Row): Promise<boolean> {
  const out = await programsOf(state).forget({ signIn: named.in_program as SignInId, member: String(named.member) });
  // A copy whose programs were taken away has nothing of it left to end.
  if (!out.ok && out.code !== "sign-in-unknown" && out.code !== "worker-absent") return false;
  forgetNamed(state, named);
  return true;
}

/** Every sign-in in a provider's program whose secret was destroyed, with when it was opened. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function closedSignIns(state: AiState): readonly { readonly named: Row; readonly made: number }[] {
  const rows = state.rows(sql`SELECT * FROM ${PROGRAM_SIGN_IN} ORDER BY made_ms, in_program`);
  if (rows.length === 0) return [];
  const kept = new Set<string>(
    sealedSecrets(state.given.secrets).flatMap(({ id, destroyed }) => (destroyed === null ? [id] : [])),
  );
  return rows.flatMap((named) => (kept.has(String(named.secret)) ? [] : [{ named, made: Number(named.made_ms) }]));
}

export const WITHDRAWN: { readonly [W in Withdrawal | "left"]: C.AtProvider } = {
  confirmed: "withdrawn",
  "not-confirmed": "may_stay",
  "not-offered": "may_stay",
  "nothing-held": "nothing",
  left: "lapses",
};

const FROM_BEST: readonly C.AtProvider[] = ["nothing", "withdrawn", "lapses", "may_stay"];
/** Of what became of two things, what leaves its owner more to see to. */
export const worse = (one: C.AtProvider, other: C.AtProvider): C.AtProvider =>
  FROM_BEST.indexOf(one) > FROM_BEST.indexOf(other) ? one : other;

/** Empties the place a key is still due in. One entered there and never confirmed may be good with its provider, as any
 *  key is, and so may one of which the store cannot say. */
// canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
async function giveUpDue(state: AiState, place: C.KeyPlace | null): Promise<Ended> {
  if (place === null) return { gone: true, atProvider: "nothing" };
  const isEntered = (await state.given.reach.keys?.held(place)) ?? null;
  return { gone: await emptyPlace(state, place), atProvider: isEntered === false ? "nothing" : "may_stay" };
}

/** Has the keyholder undo a connection, and forgets its name once it has. */
async function undo(state: AiState, connection: ConnectionName): Promise<Ended> {
  const undone = await keyholderOf(state).disconnect(connection);
  // A copy whose keyholder was taken away has nothing of it left to undo.
  if (!undone.ok && undone.code !== "keyholder-absent") return { gone: false, atProvider: "may_stay" };
  state.write(MACHINE, (put) => put(sql`DELETE FROM ${KEYHOLDER_CONNECTION} WHERE name = ${connection}`));
  return { gone: true, atProvider: undone.ok ? WITHDRAWN[undone.withdrawn] : "may_stay" };
}

/** Does away with what an account presented, `but` a connection that it still presents, and with a key still due, and
 *  answers what became of them. */
export async function forgotten(
  state: AiState,
  ctx: CallContext,
  held: Account,
  but: ConnectionName | null = null,
): Promise<Ended> {
  const due = await giveUpDue(state, held.keyDue);
  const ended = await endPresented(state, ctx, held, but);
  return { gone: ended.gone && due.gone, atProvider: worse(ended.atProvider, due.atProvider) };
}

async function endPresented(
  state: AiState,
  ctx: CallContext,
  { way, secret, loanSecret, connectionName, place }: Account,
  but: ConnectionName | null,
): Promise<Ended> {
  if (loanSecret !== null) destroySecret(state.given.secrets, ctx, secretId(loanSecret));
  if (secret !== null) {
    const ended = await endInProgram(state, ctx, secretId(secret));
    // A program's own sign-out withdraws no key: its owner does, with the provider.
    return way === "program_key" ? { ...ended, atProvider: "may_stay" } : ended;
  }
  if (connectionName !== null && connectionName !== but) return undo(state, connectionName);
  // A key taken out of the store, or in one of its owner's own, is good with its provider until they withdraw it there.
  if (place !== null) return { gone: await emptyPlace(state, place), atProvider: "may_stay" };
  if (way === "reference") return { gone: true, atProvider: "may_stay" };
  return { gone: true, atProvider: "nothing" };
}

/** Records a connection's name before the keyholder is asked for it, and has the alarm set for undoing it should
 *  nothing come of it. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function newConnection(state: AiState, by: Actor): Promise<ConnectionName> {
  const name = state.draw("connection") as ConnectionName;
  state.write(by, (put) =>
    put(sql`INSERT INTO ${KEYHOLDER_CONNECTION} (name, made_ms) VALUES (${name}, ${state.nowMs()})`),
  );
  await wake(state);
  return name;
}

/** Every connection no live account and no open sign-in names, with when it was made. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const strayConnections = (state: AiState): readonly { readonly name: ConnectionName; readonly made: number }[] =>
  state
    .rows(
      sql`SELECT name, made_ms FROM ${KEYHOLDER_CONNECTION} c WHERE NOT EXISTS (SELECT 1 FROM ${ACCOUNT} a WHERE a.removed_at IS NULL AND a.connection_name = c.name)
        AND NOT EXISTS (SELECT 1 FROM ${SIGN_IN} s WHERE s.connection_name = c.name) ORDER BY made_ms, name`,
    )
    .map((row) => ({ name: row.name as ConnectionName, made: Number(row.made_ms) }));

/** Every sealed secret no live account and no open sign-in names, with when it was kept. What is sealed for an account's
 *  loans counts as named only while it has one, however the last of them ended. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function straySecrets(state: AiState): readonly { readonly secret: SealedSecret; readonly made: number }[] {
  const named = new Set(
    state
      .rows(
        sql`SELECT secret FROM ${ACCOUNT} WHERE secret IS NOT NULL AND removed_at IS NULL UNION SELECT secret FROM ${SIGN_IN} WHERE secret IS NOT NULL
          UNION SELECT loan_secret FROM ${ACCOUNT} WHERE loan_secret IS NOT NULL AND removed_at IS NULL AND account IN (SELECT account FROM ${LOAN})`,
      )
      .map((row) => String(row.secret)),
  );
  return sealedSecrets(state.given.secrets).flatMap((secret) =>
    secret.destroyed === null && !named.has(secret.id) ? [{ secret, made: Date.parse(secret.kept) }] : [],
  );
}

/** Undoes a stray connection; one the keyholder does not answer for is found again. */
export const endConnection = (state: AiState, name: ConnectionName): Promise<Ended> => undo(state, name);

/** Ends the sign-in a stray secret opens, and destroys it; one sealed for loans, whose sign-in serves its owner still,
 *  or kept for a purpose this package no longer has, as a provider's token was, is only destroyed. One sealed for an
 *  account lent again since it was found stray is that loan's, and stays. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export async function endSecret(state: AiState, ctx: CallContext, { id, purpose }: SealedSecret): Promise<void> {
  if (purpose === AI_PROGRAM_SIGN_IN_PURPOSE.name) await endInProgram(state, ctx, id);
  else if (straySecrets(state).some(({ secret }) => secret.id === id)) destroyForLoans(state, ctx, id);
}

/** Destroys what was sealed for an account's loans, which has none any more. */
export function destroyForLoans(state: AiState, ctx: CallContext, id: SealedSecretId): void {
  state.write(MACHINE, (put) => put(sql`UPDATE ${ACCOUNT} SET loan_secret = NULL WHERE loan_secret = ${id}`));
  destroySecret(state.given.secrets, ctx, id);
}
