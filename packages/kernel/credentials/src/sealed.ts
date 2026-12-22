// The outside secrets kept sealed for the packages that must present them again: each package's hold and purposes, and
// keeping, listing, opening, replacing and destroying a secret through it.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, CallerClass } from "@civicsmith/kernel-ops";
import { type Actor, type PackageName, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type {
  OpenedSecret,
  PasswordConfirmer,
  SealedSecret,
  SealedSecretId,
  SealedSecrets,
  SecretPurpose,
  SecretsHold,
  SessionId,
} from "../contract.ts";
import { live } from "./ai.ts";
import { type Credentials, exec } from "./credentials.ts";
import { aiCredentialOf, CREDENTIALS } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { Seal } from "./seal.ts";
import { drawHex, matches } from "./secrets.ts";
import { AI_CREDENTIALS, RUNS, SEALED_SECRETS, SESSIONS } from "./tables.ts";

/** The fewest characters the key outside secrets are sealed under may have. */
export const SEAL_KEY_LEAST = 32;
const SECRET_MOST = 16_384;
const SUBJECT_MOST = 500;

const PURPOSE_NAME = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
const SECRET_ID = /^sealed_[0-9a-f]{32}$/;

/** Every class of caller, by the compiler's own reckoning: one added to the type and not here does not build. */
const CALLER_CLASSES: Readonly<Record<CallerClass, true>> = {
  interface: true,
  assistant: true,
  stranger: true,
  scheduler: true,
  operator: true,
};

/** The sealed secrets at run time: credentials' hold on its rows, the seal, or `null` where no key is set, and the
 *  packages bound. */
type SealedParts = { readonly cr: Credentials; readonly seal: Seal | null; readonly bound: Set<PackageName> };

/** One package's hold at run time: the sealed secrets, the package's name and its purposes by name. */
type HoldParts = {
  readonly sealed: SealedParts;
  readonly owner: PackageName;
  readonly purposes: ReadonlyMap<string, SecretPurpose>;
};

/** Which secret was opened, and the nonce it was sealed under: a nonce is never used twice, so it tells the encryption
 *  opened from any that replaced it. */
type OpenedParts = { readonly id: SealedSecretId; readonly nonce: string };

// What each object below holds is private at run time too, and read only by the functions their static blocks give this
// module: a package that casts its hold still reaches neither credentials' rows nor another package's secrets.
let sealedParts: (value: unknown) => SealedParts;
let holdParts: (value: unknown) => HoldParts;
let declaredHere: (value: unknown) => boolean;
let openedParts: (value: unknown) => OpenedParts;

class Sealed {
  readonly #parts: SealedParts;

  constructor(parts: SealedParts) {
    this.#parts = parts;
  }

  static {
    sealedParts = (value) => {
      if (value instanceof Sealed && #parts in value) return value.#parts;
      throw new TypeError("credentials: sealed secrets are made only by startCredentials");
    };
  }
}

class Hold {
  readonly #parts: HoldParts;

  constructor(parts: HoldParts) {
    this.#parts = parts;
  }

  static {
    holdParts = (value) => {
      if (value instanceof Hold && #parts in value) return value.#parts;
      throw new TypeError("credentials: a hold on sealed secrets is made only by bindSecretsPackage");
    };
  }
}

/** A purpose made by `declareSecretPurpose`. */
class Purpose {
  readonly #declared = true;
  readonly owner: PackageName;
  readonly name: string;
  readonly opensFor: readonly CallerClass[];

  constructor(owner: PackageName, name: string, opensFor: readonly CallerClass[]) {
    this.owner = owner;
    this.name = name;
    this.opensFor = Object.freeze([...opensFor]);
    Object.freeze(this);
  }

  static {
    declaredHere = (value) => value instanceof Purpose && #declared in value && value.#declared;
  }
}

/** Takes credentials at run time and the live key, or `null` when none is set, and returns the sealed secrets. */
export const sealedSecretsUnder = (cr: Credentials, key: string | null): SealedSecrets =>
  new Sealed({ cr, seal: key === null ? null : new Seal(key), bound: new Set() }) as unknown as SealedSecrets;

export function declareSecretPurpose(
  owner: PackageName,
  name: string,
  opensFor: readonly CallerClass[],
): Outcome<SecretPurpose, C.SecretPurposeMalformed> {
  if (!PURPOSE_NAME.test(name) || opensFor.length === 0) return refuse("secret_purpose_malformed");
  if (!opensFor.every((named) => Object.hasOwn(CALLER_CLASSES, named))) return refuse("secret_purpose_malformed");
  return accept(new Purpose(owner, name, opensFor) as unknown as SecretPurpose);
}

export function bindSecretsPackage(
  secrets: SealedSecrets,
  owner: PackageName,
  purposes: readonly SecretPurpose[],
): Outcome<SecretsHold, C.SecretsPackageBound | C.SecretPurposeNotOwned | C.SecretPurposeDuplicated> {
  const sealed = sealedParts(secrets);
  if (!purposes.every(declaredHere))
    throw new TypeError("credentials: a secret's purpose is made only by declareSecretPurpose");
  if (sealed.bound.has(owner)) return refuse("secrets_package_bound");
  if (purposes.some((purpose) => purpose.owner !== owner)) return refuse("secret_purpose_not_owned");
  const byName = new Map(purposes.map((purpose) => [purpose.name, purpose]));
  if (byName.size !== purposes.length) return refuse("secret_purpose_duplicated");
  sealed.bound.add(owner);
  return accept(new Hold({ sealed, owner, purposes: byName }) as unknown as SecretsHold);
}

export function parseSealedSecretId(value: unknown): Outcome<SealedSecretId, C.SealedSecretIdMalformed> {
  return typeof value === "string" && SECRET_ID.test(value)
    ? accept(value as SealedSecretId)
    : refuse("sealed_secret_id_malformed");
}

// The secret itself, its nonce and its encryption stay out of what is listed.
// canon:drdgpk — Supply your own source login so a refused capture can succeed
function entryOf(row: Row): SealedSecret {
  return {
    id: row.secret as SealedSecretId,
    purpose: String(row.purpose),
    member: (row.member ?? null) as Actor | null,
    subject: String(row.subject),
    keptBy: row.kept_by as Actor,
    kept: row.kept_at as SealedSecret["kept"],
    replaced: (row.replaced_at ?? null) as SealedSecret["replaced"],
    replacedBy: (row.replaced_by ?? null) as Actor | null,
    destroyed: (row.destroyed_at ?? null) as SealedSecret["destroyed"],
    destroyedBy: (row.destroyed_by ?? null) as Actor | null,
  };
}

/** What a sealed text is bound to: everything its entry states but its destruction. A text moved to another
 *  row, or whose row was altered, does not open. */
const identityOf = (owner: PackageName, entry: SealedSecret): string =>
  JSON.stringify([
    entry.id,
    owner,
    entry.purpose,
    entry.member,
    entry.subject,
    entry.keptBy,
    entry.kept,
    entry.replaced,
    entry.replacedBy,
  ]);

/** Whether the session a call was admitted under is still open: signing out, or its member's deactivation, may have
 *  ended it since. Not for use inside a transaction. */
// canon:szpcqh — A member is never deleted
function sessionOpen(cr: Credentials, session: SessionId): boolean {
  const row = cr.one(sql`SELECT member, issued_at, ended_at FROM ${SESSIONS} WHERE session = ${session}`);
  if (row === null || row.ended_at !== null) return false;
  const member = String(row.member);
  return cr.stillActive(member) && !cr.issuedBefore(member, row.issued_at);
}

/** Whether the call may use the member's own secret now: it is that member's session, or an AI credential minted for
 *  them delivers it, and neither, nor the credential's run, has ended since the call was admitted. The scheduler acts
 *  for no one, so the purpose that names it answers for that use. Not for use inside a transaction. */
// canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
// canon:szpcqh — A member is never deleted
function callersOwn(cr: Credentials, ctx: CallContext, member: Actor): boolean {
  if (ctx.class === "interface") return ctx.caller === member && ctx.session !== null && sessionOpen(cr, ctx.session);
  if (ctx.class === "scheduler") return true;
  const credential = aiCredentialOf(ctx);
  if (credential === null) return false;
  const row = cr.one(
    sql`SELECT c.principal, c.minted_at, c.expires_at, c.revoked_at, r.closed_at
      FROM ${AI_CREDENTIALS} c JOIN ${RUNS} r ON r.credential = c.credential WHERE c.credential = ${credential}`,
  );
  return row !== null && row.principal === member && row.closed_at === null && live(cr, row);
}

/** Destroys what is held of a secret, by the caller whose act it is, or by `null` where a deactivation ended it. */
// canon:mva30j — A write names its author: the deciding member, or the mechanical writer
const destroyRow = (cr: Credentials, by: Actor | null, secret: string): void => {
  cr.write(by ?? CREDENTIALS, (tx) => {
    exec(
      tx,
      sql`UPDATE ${SEALED_SECRETS} SET nonce = NULL, sealed = NULL, destroyed_at = ${cr.now()}, destroyed_by = ${by}
        WHERE secret = ${secret} AND destroyed_at IS NULL`,
    );
    return accept(true);
  });
};

/** Destroys a member's own secret that their deactivation ended and nothing has destroyed yet: that of a member who is
 *  not active, or who came back since the secret was kept. */
// canon:szpcqh — A member is never deleted
function settle(cr: Credentials, row: Row): boolean {
  if (row.member === null || row.destroyed_at !== null) return false;
  const member = row.member as Actor;
  if (cr.stillActive(member) && !cr.issuedBefore(member, row.kept_at)) return false;
  destroyRow(cr, null, String(row.secret));
  return true;
}

/** The package's row of the id as it stands, a deactivated member's own destroyed first, or `null`. */
function rowOf({ sealed: { cr }, owner }: HoldParts, secret: string): Row | null {
  const read = (): Row | null =>
    cr.one(sql`SELECT * FROM ${SEALED_SECRETS} WHERE secret = ${secret} AND owner = ${owner}`);
  const row = read();
  return row !== null && settle(cr, row) ? read() : row;
}

const wellFormed = (text: unknown, most: number): text is string =>
  // A lone surrogate has no UTF-8 form, so what was opened would differ from what was kept. A character is a code
  // point, of two units at most: longer text is refused before its characters are counted.
  typeof text === "string" &&
  text.length > 0 &&
  text.length <= most * 2 &&
  [...text].length <= most &&
  !/\p{Surrogate}/u.test(text);

export async function keepSecret(
  secrets: SecretsHold,
  ctx: CallContext,
  given: C.SecretToKeep,
): Promise<
  Outcome<
    SealedSecret,
    C.ArgumentsMalformed | C.SecretPurposeNotOwned | C.SecretNotCallers | C.SecretMalformed | C.SealKeyMissing
  >
> {
  const hold = holdParts(secrets);
  const { cr, seal } = hold.sealed;
  const { purpose, member, subject, secret } = given;
  if (hold.purposes.get(purpose.name) !== purpose) return refuse("secret_purpose_not_owned");
  // Whose the secret is must be said: a member left out would otherwise be kept as the team's.
  if (member === undefined || !wellFormed(subject, SUBJECT_MOST)) return refuse("arguments_malformed");
  if (member !== null && (ctx.class !== "interface" || ctx.caller !== member)) return refuse("secret_not_callers");
  if (!wellFormed(secret, SECRET_MOST)) return refuse("secret_malformed");
  if (seal === null) return refuse("seal_key_missing");
  const entry: SealedSecret = {
    id: `sealed_${drawHex(cr.randomness, 16)}` as SealedSecretId,
    purpose: purpose.name,
    member,
    subject,
    keptBy: ctx.caller,
    kept: cr.now(),
    replaced: null,
    replacedBy: null,
    destroyed: null,
    destroyedBy: null,
  };
  const { nonce, sealed } = await seal.close(cr.randomness, hold.owner, identityOf(hold.owner, entry), secret);
  // Asked after the encryption was awaited: a member deactivated or signed out meanwhile keeps nothing.
  if (member !== null && !callersOwn(cr, ctx, member)) return refuse("secret_not_callers");
  return cr.write(ctx.caller, (tx) => {
    exec(
      tx,
      sql`INSERT INTO ${SEALED_SECRETS} (secret, owner, purpose, member, subject, kept_by, kept_at, nonce, sealed)
        VALUES (${entry.id}, ${hold.owner}, ${entry.purpose}, ${member}, ${subject}, ${entry.keptBy}, ${entry.kept},
        ${nonce}, ${sealed})`,
    );
    return accept(entry);
  });
}

export function sealedSecrets(secrets: SecretsHold): readonly SealedSecret[] {
  const hold = holdParts(secrets);
  const { cr } = hold.sealed;
  const read = (): readonly Row[] =>
    cr.rows(sql`SELECT * FROM ${SEALED_SECRETS} WHERE owner = ${hold.owner} ORDER BY position`);
  let rows = read();
  if (rows.filter((row) => settle(cr, row)).length > 0) rows = read();
  return rows.map(entryOf);
}

/** A secret opened. Its text is private at run time too, so logging it or turning it into JSON shows nothing. */
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
class Opened implements OpenedSecret {
  readonly #text: string;
  readonly #parts: OpenedParts;

  constructor(text: string, parts: OpenedParts) {
    this.#text = text;
    this.#parts = parts;
  }

  reveal(): string {
    return this.#text;
  }

  static {
    openedParts = (value) => {
      if (value instanceof Opened && #parts in value) return value.#parts;
      throw new TypeError("credentials: a secret is opened only by openSecret");
    };
  }
}

/** The package's row of the secret where the call may open it now, or why it may not. Not for use inside a
 *  transaction. */
function openable(
  hold: HoldParts,
  ctx: CallContext,
  secret: SealedSecretId,
): Outcome<Row, C.SecretAbsent | C.SecretClassRefused | C.SecretNotCallers | C.SecretDestroyed> {
  const row = rowOf(hold, secret);
  if (row === null) return refuse("secret_absent");
  const { purpose, member, destroyed } = entryOf(row);
  // A purpose the package no longer declares names no class.
  if (!hold.purposes.get(purpose)?.opensFor.includes(ctx.class)) return refuse("secret_class_refused");
  if (member !== null && !callersOwn(hold.sealed.cr, ctx, member)) return refuse("secret_not_callers");
  return destroyed === null ? accept(row) : refuse("secret_destroyed");
}

export async function openSecret(
  secrets: SecretsHold,
  ctx: CallContext,
  secret: SealedSecretId,
): Promise<
  Outcome<
    OpenedSecret,
    | C.SecretAbsent
    | C.SecretClassRefused
    | C.SecretNotCallers
    | C.SecretDestroyed
    | C.SealKeyMissing
    | C.SecretUnreadable
  >
> {
  const hold = holdParts(secrets);
  const { seal } = hold.sealed;
  const row = openable(hold, ctx, secret);
  if (!row.ok) return row;
  if (seal === null) return refuse("seal_key_missing");
  const kept = { nonce: String(row.value.nonce), sealed: String(row.value.sealed) };
  const text = await seal.open(hold.owner, identityOf(hold.owner, entryOf(row.value)), kept);
  // Judged again after the decryption was awaited: a secret destroyed meanwhile, or whose caller's session or
  // credential ended, is not handed over.
  const still = openable(hold, ctx, secret);
  if (!still.ok) return still;
  // Replaced meanwhile: what was decrypted may already be traded at its other end, so what stands is opened instead.
  if (still.value.nonce !== kept.nonce) return openSecret(secrets, ctx, secret);
  return text === null ? refuse("secret_unreadable") : accept(new Opened(text, { id: secret, nonce: kept.nonce }));
}

export async function replaceSecret(
  secrets: SecretsHold,
  ctx: CallContext,
  opened: OpenedSecret,
  replacement: unknown,
): Promise<
  Outcome<
    SealedSecret,
    | C.SecretAbsent
    | C.SecretClassRefused
    | C.SecretNotCallers
    | C.SecretDestroyed
    | C.SecretReplaced
    | C.SecretMalformed
    | C.SealKeyMissing
  >
> {
  const hold = holdParts(secrets);
  const { cr, seal } = hold.sealed;
  const { id, nonce: openedUnder } = openedParts(opened);
  const judged = () => {
    const row = openable(hold, ctx, id);
    return row.ok && row.value.nonce !== openedUnder ? refuse("secret_replaced") : row;
  };
  const row = judged();
  if (!row.ok) return row;
  if (!wellFormed(replacement, SECRET_MOST)) return refuse("secret_malformed");
  if (seal === null) return refuse("seal_key_missing");
  const entry: SealedSecret = { ...entryOf(row.value), replaced: cr.now(), replacedBy: ctx.caller };
  const { nonce, sealed } = await seal.close(cr.randomness, hold.owner, identityOf(hold.owner, entry), replacement);
  // Judged again after the encryption was awaited: nothing replaces a secret destroyed or replaced meanwhile, or whose
  // caller's session or credential ended.
  const still = judged();
  if (!still.ok) return still;
  return cr.write(ctx.caller, (tx) => {
    exec(
      tx,
      sql`UPDATE ${SEALED_SECRETS} SET nonce = ${nonce}, sealed = ${sealed}, replaced_at = ${entry.replaced},
        replaced_by = ${entry.replacedBy} WHERE secret = ${id}`,
    );
    return accept(entry);
  });
}

export function destroySecret(
  secrets: SecretsHold,
  ctx: CallContext,
  secret: SealedSecretId,
): Outcome<SealedSecret, C.SecretAbsent> {
  const hold = holdParts(secrets);
  const row = rowOf(hold, secret);
  if (row === null) return refuse("secret_absent");
  if (row.destroyed_at === null) destroyRow(hold.sealed.cr, ctx.caller, secret);
  return accept(entryOf(rowOf(hold, secret) ?? row));
}

/** The confirmer of a caller's own password, given to packages whose acts ask for it again. */
export const passwordConfirmer =
  (cr: Credentials): PasswordConfirmer =>
  async (ctx, password) => {
    const session = cr.session(ctx);
    if (!session.ok) return session;
    const { member, session: id } = session.value;
    const kept = cr.password(member);
    const right = await matches(kept, password);
    // Asked after the derivation was awaited: a session ended, or a password replaced, meanwhile confirms nothing.
    if (!sessionOpen(cr, id)) return refuse("not_a_session");
    return right && cr.password(member)?.hash === kept?.hash ? accept(true) : refuse("password_wrong");
  };
