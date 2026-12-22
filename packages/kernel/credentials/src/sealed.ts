// The outside secrets kept sealed for the packages that must present them again: each package's hold and purposes, and
// keeping, listing, opening and destroying a secret through it.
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
} from "../contract.ts";
import { type Credentials, exec } from "./credentials.ts";
import { aiCredentialOf } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { Seal } from "./seal.ts";
import { drawHex, matches } from "./secrets.ts";
import { AI_CREDENTIALS, SEALED_SECRETS } from "./tables.ts";

/** The fewest characters the key outside secrets are sealed under may have. */
export const SEAL_KEY_LEAST = 32;
const SECRET_MOST = 16_384;
const SUBJECT_MOST = 500;

const PURPOSE_NAME = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
const SECRET_ID = /^sealed_[0-9a-f]{32}$/;

/** The sealed secrets at run time: credentials' hold on its rows, the seal, or `null` where no key is set, and the
 *  packages bound. */
class Sealed {
  readonly cr: Credentials;
  readonly seal: Seal | null;
  readonly bound = new Set<PackageName>();

  constructor(cr: Credentials, seal: Seal | null) {
    this.cr = cr;
    this.seal = seal;
  }
}

/** A purpose made by `declareSecretPurpose`. */
class Purpose {
  readonly owner: PackageName;
  readonly name: string;
  readonly opensFor: readonly CallerClass[];

  constructor(owner: PackageName, name: string, opensFor: readonly CallerClass[]) {
    this.owner = owner;
    this.name = name;
    this.opensFor = Object.freeze([...opensFor]);
    Object.freeze(this);
  }
}

/** One package's hold: the sealed secrets, the package's name and its purposes by name. */
class Hold {
  readonly sealed: Sealed;
  readonly owner: PackageName;
  readonly purposes: ReadonlyMap<string, SecretPurpose>;

  constructor(sealed: Sealed, owner: PackageName, purposes: ReadonlyMap<string, SecretPurpose>) {
    this.sealed = sealed;
    this.owner = owner;
    this.purposes = purposes;
  }

  /** Returns the value as a package's hold, or throws: one not made by `bindSecretsPackage` is a defect. */
  static of(value: unknown): Hold {
    if (value instanceof Hold) return value;
    throw new TypeError("credentials: a hold on sealed secrets is made only by bindSecretsPackage");
  }
}

/** Takes credentials at run time and the live key, or `null` when none is set, and returns the sealed secrets. */
export const sealedSecretsUnder = (cr: Credentials, key: string | null): SealedSecrets =>
  new Sealed(cr, key === null ? null : new Seal(key)) as unknown as SealedSecrets;

export function declareSecretPurpose(
  owner: PackageName,
  name: string,
  opensFor: readonly CallerClass[],
): Outcome<SecretPurpose, C.SecretPurposeMalformed> {
  if (!PURPOSE_NAME.test(name) || opensFor.length === 0) return refuse("secret_purpose_malformed");
  return accept(new Purpose(owner, name, opensFor) as unknown as SecretPurpose);
}

export function bindSecretsPackage(
  secrets: SealedSecrets,
  owner: PackageName,
  purposes: readonly SecretPurpose[],
): Outcome<SecretsHold, C.SecretsPackageBound | C.SecretPurposeNotOwned | C.SecretPurposeDuplicated> {
  const sealed: unknown = secrets;
  if (!(sealed instanceof Sealed)) throw new TypeError("credentials: sealed secrets are made only by startCredentials");
  if (sealed.bound.has(owner)) return refuse("secrets_package_bound");
  if (purposes.some((purpose) => purpose.owner !== owner)) return refuse("secret_purpose_not_owned");
  const byName = new Map(purposes.map((purpose) => [purpose.name, purpose]));
  if (byName.size !== purposes.length) return refuse("secret_purpose_duplicated");
  sealed.bound.add(owner);
  return accept(new Hold(sealed, owner, byName) as unknown as SecretsHold);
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
    destroyed: (row.destroyed_at ?? null) as SealedSecret["destroyed"],
  };
}

/** What a sealed text is bound to: everything its entry states but whether it is destroyed. A text moved to another
 *  row, or whose row was altered, does not open. */
const identityOf = (owner: PackageName, entry: SealedSecret): string =>
  JSON.stringify([entry.id, owner, entry.purpose, entry.member, entry.subject, entry.keptBy, entry.kept]);

/** Whether the call may use the member's own secret: it is that member's session, or an AI credential minted for them
 *  delivers it. The scheduler acts for no one, so the purpose that names it answers for that use. */
// canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
function callersOwn(cr: Credentials, ctx: CallContext, member: Actor): boolean {
  if (ctx.class === "interface") return ctx.caller === member;
  if (ctx.class === "scheduler") return true;
  const credential = aiCredentialOf(ctx);
  if (credential === null) return false;
  const row = cr.one(sql`SELECT principal FROM ${AI_CREDENTIALS} WHERE credential = ${credential}`);
  return row !== null && row.principal === member;
}

const destroyRow = (cr: Credentials, actor: Actor, secret: string): void => {
  cr.write(actor, (tx) => {
    exec(
      tx,
      sql`UPDATE ${SEALED_SECRETS} SET nonce = NULL, sealed = NULL, destroyed_at = ${cr.now()} WHERE secret = ${secret}
        AND destroyed_at IS NULL`,
    );
    return accept(true);
  });
};

/** Destroys a member's own secrets that their deactivation ended and nothing has destroyed yet: those of a member who
 *  is not active, or who came back since the secret was kept. */
// canon:szpcqh — A member is never deleted
function settle(cr: Credentials, row: Row): boolean {
  if (row.member === null || row.destroyed_at !== null) return false;
  const member = row.member as Actor;
  if (cr.stillActive(member) && !cr.issuedBefore(member, row.kept_at)) return false;
  destroyRow(cr, member, String(row.secret));
  return true;
}

/** The package's row of the id as it stands, a deactivated member's own destroyed first, or `null`. */
function rowOf(hold: Hold, secret: string): Row | null {
  const { cr } = hold.sealed;
  const read = (): Row | null =>
    cr.one(sql`SELECT * FROM ${SEALED_SECRETS} WHERE secret = ${secret} AND owner = ${hold.owner}`);
  const row = read();
  if (row === null || !hold.purposes.has(String(row.purpose))) return null;
  return settle(cr, row) ? read() : row;
}

const wellFormed = (text: unknown, most: number): text is string =>
  // A lone surrogate has no UTF-8 form, so what was opened would differ from what was kept.
  typeof text === "string" && text.length > 0 && text.length <= most && !/\p{Surrogate}/u.test(text);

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
  const hold = Hold.of(secrets);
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
    destroyed: null,
  };
  const { nonce, sealed } = await seal.close(cr.randomness, hold.owner, identityOf(hold.owner, entry), secret);
  return cr.write(ctx.caller, (tx) => {
    // Asked again after the encryption was awaited: a member deactivated meanwhile keeps nothing.
    if (member !== null && !cr.active(member)) return refuse("secret_not_callers");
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
  const hold = Hold.of(secrets);
  const { cr } = hold.sealed;
  const read = (): readonly Row[] =>
    cr.rows(sql`SELECT * FROM ${SEALED_SECRETS} WHERE owner = ${hold.owner} ORDER BY position`);
  let rows = read();
  if (rows.filter((row) => settle(cr, row)).length > 0) rows = read();
  return rows.filter((row) => hold.purposes.has(String(row.purpose))).map(entryOf);
}

/** A secret opened. Its text is private at run time too, so logging it or turning it into JSON shows nothing. */
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
class Opened implements OpenedSecret {
  readonly #text: string;

  constructor(text: string) {
    this.#text = text;
  }

  reveal(): string {
    return this.#text;
  }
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
  const hold = Hold.of(secrets);
  const { cr, seal } = hold.sealed;
  const row = rowOf(hold, secret);
  if (row === null) return refuse("secret_absent");
  const entry = entryOf(row);
  if (!hold.purposes.get(entry.purpose)?.opensFor.includes(ctx.class)) return refuse("secret_class_refused");
  if (entry.member !== null && !callersOwn(cr, ctx, entry.member)) return refuse("secret_not_callers");
  if (entry.destroyed !== null) return refuse("secret_destroyed");
  if (seal === null) return refuse("seal_key_missing");
  const kept = { nonce: String(row.nonce), sealed: String(row.sealed) };
  const text = await seal.open(hold.owner, identityOf(hold.owner, entry), kept);
  // Read again after the decryption was awaited: a secret destroyed meanwhile is not handed over.
  if (rowOf(hold, secret)?.destroyed_at !== null) return refuse("secret_destroyed");
  return text === null ? refuse("secret_unreadable") : accept(new Opened(text));
}

export function destroySecret(
  secrets: SecretsHold,
  ctx: CallContext,
  secret: SealedSecretId,
): Outcome<SealedSecret, C.SecretAbsent> {
  const hold = Hold.of(secrets);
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
    return (await matches(cr.password(session.value.member), password)) ? accept(true) : refuse("password_wrong");
  };
