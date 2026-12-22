// The logins members give for a source: kept sealed by `kernel/credentials`, listed without the secret, and presented to
// their one host alone.
import {
  destroySecret,
  keepSecret,
  openSecret,
  type SealedSecret,
  sealedSecrets,
} from "@civicsmith/kernel-credentials";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type {
  Header,
  LoginAbsent,
  LoginGiven,
  LoginKind,
  LoginMalformed,
  LoginNotDirected,
  LoginsUnready,
  LoginUnreadable,
  SourceLogin,
  SourceLoginId,
} from "../contract.ts";
import { keepBrowserOf } from "./browsers.ts";
import { SOURCE_LOGIN } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { base64Of, utf8 } from "./platform.ts";
import type { FetchState } from "./state.ts";
import { LOGIN } from "./tables.ts";

/** The longest statement of what a source charges, in characters. */
const CHARGE_MAX = 2000;

const HEADER_NAME = /^[!#$%&'*+.^_`|~0-9a-z-]{1,200}$/;
const HEADER_VALUE = /^[\x20-\x7e\x80-\xff]*$/;
const TELLING =
  /^(?:user-agent|cookie2?|set-cookie2?|host|referer|origin|from|via|dnt|forwarded|x-forwarded-.*|sec-.*|x-requested-with)$/;

/** Whether a header may be sent by whoever asks for it: well formed, and none that tells of a browser, a cookie or a
 *  host. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export const headerAllowed = ({ name, value }: Header): boolean =>
  HEADER_NAME.test(name.toLowerCase()) && HEADER_VALUE.test(value) && !TELLING.test(name.toLowerCase());

/** A login's entry with the member whose own it is, `null` for the team's. */
type Entry = SourceLogin & { readonly member: Actor | null };

function entryOf(state: FetchState, kept: SealedSecret): Entry | null {
  const row = state.row(sql`SELECT kind, charge FROM ${LOGIN} WHERE login = ${kept.id}`);
  if (row === null) return null;
  return {
    id: kept.id,
    host: kept.subject,
    whose: kept.member === null ? "team" : "own",
    kind: String(row.kind) as LoginKind,
    charge: row.charge === null ? null : String(row.charge),
    givenBy: kept.keptBy,
    given: kept.kept,
    withdrawn: kept.destroyed,
    member: kept.member,
  };
}

/** A login's entry as this package keeps it, or `null`. It is read where a transaction may be open, in which the sealed
 *  secrets are not to be listed. A login destroyed because its member left is not told apart here: a fetch finds it so
 *  when it opens it. */
function entryKept(state: FetchState, login: SourceLoginId): Entry | null {
  const row = state.row(sql`SELECT * FROM ${LOGIN} WHERE login = ${String(login)}`);
  if (row === null) return null;
  const member = row.member === null ? null : (String(row.member) as Actor);
  return {
    id: login,
    host: String(row.host),
    whose: member === null ? "team" : "own",
    kind: String(row.kind) as LoginKind,
    charge: row.charge === null ? null : String(row.charge),
    givenBy: String(row.given_by) as Actor,
    given: String(row.given) as Instant,
    withdrawn: row.withdrawn === null ? null : (String(row.withdrawn) as Instant),
    member,
  };
}

const shown = ({ member: _member, ...entry }: Entry): SourceLogin => entry;

function entries(state: FetchState): readonly Entry[] {
  return sealedSecrets(state.secrets).flatMap((kept) => entryOf(state, kept) ?? []);
}

/** The login a member may use, withdrawn or not, or `null`: their own, or the team's while they hold contribute. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export function loginOf(state: FetchState, login: SourceLoginId, member: Actor, contributes: boolean): Entry | null {
  const found = entryKept(state, login);
  if (found === null) return null;
  return (found.member === null ? contributes : found.member === member) ? found : null;
}

// ---- presenting one ----

/** A login opened for one call: the headers it is presented by, on its own host alone, and the texts by which an answer
 *  that repeats it is known. It is never written, answered or logged. */
export type Presented = {
  readonly host: string;
  readonly whose: "own" | "team";
  readonly header: Header;
  readonly secrets: readonly string[];
  /** The account's name, `null` for a key, which has none. */
  readonly name: string | null;
};

/** A text as it is, and as an address would hold it. */
const spellings = (text: string): readonly string[] => [...new Set([text, encodeURIComponent(text)])];

type Sealed =
  | { readonly kind: "password"; readonly name: string; readonly password: string }
  | { readonly kind: "key"; readonly header: string; readonly key: string };

// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export async function openLogin(
  state: FetchState,
  ctx: CallContext,
  login: SourceLogin,
): Promise<Outcome<Presented, LoginUnreadable | LoginAbsent | LoginNotDirected>> {
  const opened = await openSecret(state.secrets, ctx, login.id);
  if (!opened.ok) {
    if (opened.code === "seal_key_missing" || opened.code === "secret_unreadable") return refuse("login_unreadable");
    // The session or the run ended since the order was judged: the member is no longer there to direct it.
    if (opened.code === "secret_not_callers" && ctx.class === "assistant") return refuse("login_not_directed");
    return refuse("login_absent");
  }
  const held = JSON.parse(opened.value.reveal()) as Sealed;
  const { host, whose } = login;
  if (held.kind === "key")
    return accept({
      host,
      whose,
      header: { name: held.header, value: held.key },
      secrets: spellings(held.key),
      name: null,
    });
  const pair = base64Of(utf8(`${held.name}:${held.password}`));
  return accept({
    host,
    whose,
    header: { name: "authorization", value: `Basic ${pair}` },
    secrets: [pair, ...spellings(held.password)],
    name: held.name,
  });
}

/** Whether a text stands in another by itself, whatever its case, and not as a part of a longer word. */
function standsIn(value: string, text: string): boolean {
  const [whole, part] = [value.toLowerCase(), text.toLowerCase()];
  for (let at = whole.indexOf(part); at >= 0; at = whole.indexOf(part, at + 1))
    if (!/[\p{L}\p{N}]$/u.test(whole.slice(0, at)) && !/^[\p{L}\p{N}]/u.test(whole.slice(at + part.length)))
      return true;
  return false;
}

/** Whether a header's value repeats any part of a login. An account's name may be a word as short as any, so it counts
 *  only where it stands by itself. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export const repeats = (login: Presented | null, value: string): boolean =>
  login !== null &&
  (login.secrets.some((secret) => value.includes(secret)) ||
    (login.name !== null && spellings(login.name).some((name) => standsIn(value, name))));

// ---- the acts ----

function sealable(login: LoginGiven["login"]): Sealed | null {
  if (login.kind === "password") {
    // The web's own sign-in ends the name at the first colon.
    if (login.name === "" || login.password === "" || login.name.includes(":")) return null;
    return /\p{Cc}/u.test(login.name + login.password)
      ? null
      : { kind: "password", name: login.name, password: login.password };
  }
  const header = { name: login.header.toLowerCase(), value: login.key };
  return login.key.trim() === "" || !headerAllowed(header)
    ? null
    : { kind: "key", header: header.name, key: login.key };
}

/** How long a sealed login with no entry of its own is left: long enough for the call that keeps it to write one. */
const ORPHAN_MS = 60_000;

// The secret is sealed in a commit of its own, before the entry that lists it: one whose keeping was stopped between
// the two is seen by no one, so it is destroyed at the next keeping.
function destroyOrphans(state: FetchState, ctx: CallContext): void {
  for (const kept of sealedSecrets(state.secrets))
    if (
      kept.destroyed === null &&
      Date.parse(kept.kept) + ORPHAN_MS < state.now() &&
      state.row(sql`SELECT 1 AS held FROM ${LOGIN} WHERE login = ${kept.id}`) === null
    )
      destroySecret(state.secrets, ctx, kept.id);
}

// canon:drdgpk — Supply your own source login so a refused capture can succeed
export async function supplyLogin(
  state: FetchState,
  ctx: CallContext,
  given: Omit<LoginGiven, "host">,
  host: string,
): Promise<Outcome<SourceLogin, LoginMalformed | LoginsUnready>> {
  const secret = sealable(given.login);
  const charge = given.charge?.trim() ? given.charge : null;
  if (secret === null || (charge !== null && charge.length > CHARGE_MAX)) return refuse("login_malformed");
  destroyOrphans(state, ctx);
  const kept = await keepSecret(state.secrets, ctx, {
    purpose: SOURCE_LOGIN,
    member: given.whose === "own" ? ctx.caller : null,
    subject: host,
    secret: JSON.stringify(secret),
  });
  if (!kept.ok) {
    if (kept.code === "seal_key_missing") return refuse("logins_unready");
    if (kept.code === "secret_malformed") return refuse("login_malformed");
    throw new TypeError(`fetch: a login was refused its keeping (${kept.code})`);
  }
  const { id, member, keptBy, kept: since } = kept.value;
  state.put(
    sql`INSERT INTO ${LOGIN} (login, host, member, kind, charge, given_by, given, withdrawn) VALUES (${id}, ${host}, ${member}, ${secret.kind}, ${charge}, ${keptBy}, ${since}, NULL)`,
    ctx.caller,
  );
  keepBrowserOf(state, ctx);
  const entry = entryOf(state, kept.value);
  if (entry === null) throw new TypeError("fetch: a login just kept has no entry");
  return accept(shown(entry));
}

// canon:drdgpk — Supply your own source login so a refused capture can succeed
export const listLogins = (state: FetchState, ctx: CallContext): readonly SourceLogin[] => {
  const contributes = state.contribute(ctx);
  return entries(state)
    .filter((entry) => (entry.member === null ? contributes : entry.member === ctx.caller))
    .map(shown);
};

export function withdrawLogin(
  state: FetchState,
  ctx: CallContext,
  login: SourceLoginId,
): Outcome<SourceLogin, LoginAbsent> {
  const held = loginOf(state, login, ctx.caller, state.contribute(ctx));
  if (held === null) return refuse("login_absent");
  if (held.withdrawn !== null) return accept(shown(held));
  const destroyed = destroySecret(state.secrets, ctx, login);
  if (!destroyed.ok) return refuse("login_absent");
  const withdrawn = destroyed.value.destroyed;
  state.put(sql`UPDATE ${LOGIN} SET withdrawn = ${withdrawn} WHERE login = ${login}`, ctx.caller);
  keepBrowserOf(state, ctx);
  return accept(shown({ ...held, withdrawn }));
}
