// Sessions and passwords: the seam of member secrets authority registers, confirming a caller's own password, signing
// in and out, changing a password, the administrator's reset link, and recovery codes. Every secret is answered once
// and kept only as its digest.
import type { MemberSecrets, NotASession, PasswordWeak } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  PasswordConfirmer,
  PasswordWrong,
  RecoveryCode,
  ResetExpired,
  ResetIssued,
  ResetSecret,
  ResetUnknown,
  ResetUsed,
  ResetWithdrawn,
  SessionId,
  SessionIssued,
  SessionSecret,
  SignInPaused,
} from "../contract.ts";
import * as args from "./args.ts";
import { handleOf } from "./args.ts";
import { type Credentials, DAY, exec, type Session } from "./credentials.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { STRANGER } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { digestOf, drawHex, matches } from "./secrets.ts";
import { RECOVERY_CODES, RESET_LINKS, SESSIONS } from "./tables.ts";
import { settle } from "./tally.ts";
import { admit, claim, FOUNDER_CLAIM, releaseNow } from "./window.ts";

/** The fewest characters a password kept may have. */
// canon:xg0af9 — A password has at least 12 characters
export const PASSWORD_LEAST = 12;

/** How long a session lasts after its last use, and the longest it lasts after sign-in however much it is used. */
export const SESSION_IDLE = 12 * 3_600_000;
export const SESSION_MOST = 30 * DAY;
/** How often a session's use is written: a session used again within this time is not renewed again. */
export const SESSION_GRAIN = 60_000;

/** How many days a reset link stays usable. */
export const RESET_DAYS = 7;

/** How many recovery codes a set holds. */
export const RECOVERY_COUNT = 10;

// The form of each secret this package issues: a prefix naming what it is, then 32 random bytes in hexadecimal, so
// the resolver tells a session from an AI credential before looking either up, and a reset link is never taken for
// either.
export const SESSION_FORM = /^css_[0-9a-f]{64}$/;
export const AI_FORM = /^csa_[0-9a-f]{64}$/;
const RESET_FORM = /^csr_[0-9a-f]{64}$/;

const strong = (password: unknown): password is string =>
  typeof password === "string" && password.length >= PASSWORD_LEAST;

/** The account an attempt names, by its handle as a member would hold it, or as typed where no member could. */
const accountOf = (handle: string): string => handleOf(handle) ?? handle;

/** The pause of an attempt with a password: one derivation spent, as judging one spends whatever it finds, and nothing
 *  judged. A reset link's pause spends none, as a refused link spends none. */
// canon:vb18n4 — A paused attempt is told only that signing in is paused, never when it ends, which count was full, or whether the handle exists
async function paused(password: unknown): Promise<Outcome<never, SignInPaused>> {
  await matches(null, password);
  return refuse("sign_in_paused");
}

/** A session whose member's password was given again and matched, and the hash it matched, by which an act that awaits
 *  anything more tells whether the password was replaced meanwhile. */
type Confirmed = Session & { readonly hash: string };

/** Judges a password presented as the caller's own, under the counts signing in is counted by. As at signing in, the
 *  attempt is counted as refused before the derivation is awaited and taken back once it matched. A session ended, or a
 *  password replaced, meanwhile confirms nothing. Not for use inside a transaction. */
// canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
async function confirmOwn(
  cr: Credentials,
  ctx: CallContext,
  presented: unknown,
): Promise<Outcome<Confirmed, NotASession | PasswordWrong | SignInPaused>> {
  const session = cr.session(ctx);
  if (!session.ok) return session;
  const { member, session: id } = session.value;
  const claimed = claim(cr, ctx, accountOf(member));
  if (claimed.paused) return paused(presented);
  const kept = cr.password(member);
  const right = await matches(kept, presented);
  if (right) {
    cr.write(member, (tx) => {
      admit(cr, tx, claimed, false);
      return accept(true);
    });
  }
  if (!cr.sessionLive(id, (handle) => cr.stillActive(handle))) return refuse("not_a_session");
  if (!right || kept === null || cr.password(member)?.hash !== kept.hash) return refuse("password_wrong");
  return accept({ ...session.value, hash: kept.hash });
}

/** Asks again, inside the transaction of an act that awaited more since the password was given, whether what was
 *  confirmed still stands: a session ended meanwhile, as a reset link or a recovery ends it, or a password replaced,
 *  no longer lets the act through. */
function stillConfirmed(cr: Credentials, confirmed: Confirmed): Outcome<true, NotASession | PasswordWrong> {
  if (!cr.sessionLive(confirmed.session)) return refuse("not_a_session");
  return cr.password(confirmed.member)?.hash === confirmed.hash ? accept(true) : refuse("password_wrong");
}

/** The confirmer of a caller's own password, given to packages whose acts ask for it again. */
export const passwordConfirmer =
  (cr: Credentials): PasswordConfirmer =>
  async (ctx, password) => {
    const confirmed = await confirmOwn(cr, ctx, password);
    return confirmed.ok ? accept(true) : confirmed;
  };

/** What the seam of member secrets is given to authority as. */
export function memberSecrets(cr: Credentials): MemberSecrets {
  return {
    keep: async (member: Actor, presented: unknown): Promise<Outcome<true, PasswordWeak>> => {
      if (!strong(presented)) return refuse("password_weak");
      // Authority holds the handle, no member holding it, while the password is kept; a password kept over a member's
      // own would let enrollment replace it, so that is a defect in the caller.
      if (cr.held(member)) throw new TypeError("credentials: keep was asked for a handle a member holds");
      const kept = await cr.prepare(presented);
      return cr.write(member, (tx) => {
        cr.keepPassword(tx, member, kept);
        return accept(true as const);
      });
    },
    confirm: async (ctx, presented) => {
      const confirmed = await confirmOwn(cr, ctx, presented);
      if (confirmed.ok) return accept(true);
      return refuse(confirmed.code === "password_wrong" ? "password_unconfirmed" : confirmed.code);
    },
    // A wrong one-time password is refused with no derivation, so a paused claim spends none.
    // canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
    claiming: (ctx) => {
      const claimed = claim(cr, ctx, FOUNDER_CLAIM);
      if (claimed.paused) return refuse("sign_in_paused");
      return accept({
        accepted: () => {
          cr.write(STRANGER, (tx) => {
            admit(cr, tx, claimed, true);
            return accept(true);
          });
        },
        unjudged: () => releaseNow(cr, claimed),
      });
    },
  };
}

/** Writes a session for the member and answers its secret, this once. */
function issueSession(cr: Credentials, tx: Transaction, member: Actor): SessionIssued {
  const id = drawHex(cr.randomness, 8) as SessionId;
  const session = `css_${drawHex(cr.randomness, 32)}` as SessionSecret;
  const now = cr.now();
  const ends = cr.ahead(SESSION_IDLE);
  exec(
    tx,
    sql`INSERT INTO ${SESSIONS} (session, digest, member, issued_at, used_at, ends_at) VALUES (${id},
      ${digestOf(session)}, ${member}, ${now}, ${now}, ${ends})`,
  );
  return { session, id, member, ends };
}

/** Renews a live session's term by its use, at most once in `SESSION_GRAIN`, and never past `SESSION_MOST` after it
 *  was issued. */
export function renewSession(cr: Credentials, session: string, member: Actor, issued: string, used: string): void {
  const now = cr.clock.now();
  if (now - Date.parse(used) < SESSION_GRAIN) return;
  const ends = Math.min(now + SESSION_IDLE, Date.parse(issued) + SESSION_MOST);
  cr.write(member, (tx) => {
    exec(
      tx,
      sql`UPDATE ${SESSIONS} SET used_at = ${cr.now()}, ends_at = ${cr.ahead(ends - now)} WHERE session = ${session}
        AND ended_at IS NULL`,
    );
    settle(cr, tx);
    return accept(true);
  });
}

/** Writes a reset link for the member, once any open one is withdrawn, and answers its secret, this once. */
export function openLink(cr: Credentials, tx: Transaction, member: Actor, by: Actor): ResetIssued {
  const link = `csr_${drawHex(cr.randomness, 32)}` as ResetSecret;
  const lapses = cr.ahead(RESET_DAYS * DAY);
  exec(
    tx,
    sql`INSERT INTO ${RESET_LINKS} (link, digest, member, issued_by, issued_at, lapses_at, state) VALUES
      (${drawHex(cr.randomness, 8)}, ${digestOf(link)}, ${member}, ${by}, ${cr.now()}, ${lapses}, 'open')`,
  );
  return { link, lapses };
}

type LinkCode = ResetUsed | ResetExpired | ResetWithdrawn | ResetUnknown;

/** The link a presented secret names, in whatever state, or `null`. */
const linkRow = (cr: Credentials, presented: string) =>
  RESET_FORM.test(presented)
    ? cr.one(
        sql`SELECT link, member, state, issued_at, lapses_at FROM ${RESET_LINKS} WHERE digest = ${digestOf(presented)}`,
      )
    : null;
type LiveLink = { readonly link: string; readonly member: Actor };

/** The open link a presented secret names, or why it cannot be used. A link whose member is no longer active cannot
 *  be used either: deactivation withdraws it, and `inactive` (which outside a transaction withdraws it for good) says
 *  whether the member is; nor can one issued before the member's latest deactivation. */
// canon:91cyry — Choose a new password
// canon:szpcqh — A member is never deleted
function liveLink(
  cr: Credentials,
  presented: string,
  inactive: (member: string) => boolean,
): Outcome<LiveLink, LinkCode> {
  if (!RESET_FORM.test(presented)) return refuse("reset_unknown");
  const row = linkRow(cr, presented);
  if (row === null) return refuse("reset_unknown");
  if (row.state === "used") return refuse("reset_used");
  if (row.state === "withdrawn") return refuse("reset_withdrawn");
  if (cr.past(row.lapses_at)) return refuse("reset_expired");
  if (inactive(String(row.member))) return refuse("reset_withdrawn");
  if (cr.issuedBefore(String(row.member), row.issued_at)) return refuse("reset_withdrawn");
  return accept({ link: String(row.link), member: row.member as Actor });
}

// Twenty characters of a thirty-two letter alphabet that has no 0, 1, I or O: a hundred bits, read aloud without
// confusion.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function newCode(cr: Credentials): RecoveryCode {
  const drawn = new Uint8Array(20);
  cr.randomness.fill(drawn);
  const letters = [...drawn].map((byte) => CODE_ALPHABET[byte & 31]).join("");
  return [0, 5, 10, 15].map((at) => letters.slice(at, at + 5)).join("-") as RecoveryCode;
}

/** The digest a code is kept by, read as typed: case, spaces and hyphens do not matter. */
const codeDigest = (code: string): string => digestOf(code.toUpperCase().replace(/[^A-Z0-9]/gu, ""));

export function provideSessions(cr: Credentials, ops: PackageOps): Unprovided | null {
  return (
    // canon:p6kewz — You are who you signed in as: no screen asks who you are, and no one acts as anyone else
    provide(ops, H.signIn, args.unknownArgs("handle", "password"), async (ctx, input) => {
      if (typeof input.handle !== "string" || typeof input.password !== "string") return refuse("arguments_malformed");
      const member = handleOf(input.handle);
      // Counted as refused before the derivation is awaited, and taken back on acceptance.
      const claimed = claim(cr, ctx, accountOf(input.handle));
      // The password is derived whatever the handle names, and when the attempt is paused, so a refusal costs what an
      // acceptance does and says nothing of which part did not match.
      if (claimed.paused) return paused(input.password);
      const right = await matches(member === null ? null : cr.password(member), input.password);
      if (!right || member === null || !cr.active(member)) return refuse("sign_in_refused");
      return cr.write(member, (tx) => {
        admit(cr, tx, claimed, true);
        return accept(issueSession(cr, tx, member));
      });
    }) ??
    provide(ops, H.signOut, args.noArgs, (ctx) => {
      const session = cr.session(ctx);
      if (!session.ok) return session;
      return cr.write(ctx.caller, (tx) => {
        const ended = exec(
          tx,
          sql`UPDATE ${SESSIONS} SET ended_at = ${cr.now()} WHERE session = ${session.value.session}
            AND ended_at IS NULL RETURNING session`,
        ).length;
        return accept({ ended });
      });
    }) ??
    provide(ops, H.signOutEverywhere, args.noArgs, (ctx) => {
      const session = cr.session(ctx);
      if (!session.ok) return session;
      return cr.write(ctx.caller, (tx) => accept({ ended: cr.endSessions(tx, session.value.member) }));
    }) ??
    provide(ops, H.changePassword, args.unknownArgs("current", "password"), async (ctx, input) => {
      const caller = cr.session(ctx);
      if (!caller.ok) return caller;
      if (typeof input.current !== "string" || typeof input.password !== "string") return refuse("arguments_malformed");
      if (!strong(input.password)) return refuse("password_weak");
      const confirmed = await confirmOwn(cr, ctx, input.current);
      if (!confirmed.ok) return confirmed;
      const { member, session } = confirmed.value;
      const kept = await cr.prepare(input.password);
      return cr.write(member, (tx) => {
        const stands = stillConfirmed(cr, confirmed.value);
        if (!stands.ok) return stands;
        cr.keepPassword(tx, member, kept);
        cr.endSessions(tx, member, session);
        return accept({ member });
      });
    }) ??
    // canon:rj5yxh — Civicsmith sends no email
    // canon:4bdaaa — Forgot your password
    // canon:2dn2ej — An administrator's powers over membership
    // canon:0ww3af — Changing administrators always asks for the member's password again
    provide(ops, H.issueResetLink, args.memberAndPassword, async (ctx, { member, password }) => {
      const admin = cr.administrator(ctx);
      if (!admin.ok) return admin;
      if (typeof password !== "string") return refuse("arguments_malformed");
      if (!cr.active(member)) return refuse("member_absent");
      const confirmed = await confirmOwn(cr, ctx, password);
      if (!confirmed.ok) return confirmed;
      return cr.write(ctx.caller, (tx) => {
        const stands = stillConfirmed(cr, confirmed.value);
        if (!stands.ok) return stands;
        if (!cr.active(member)) return refuse("member_absent");
        exec(
          tx,
          sql`UPDATE ${RESET_LINKS} SET state = 'withdrawn', closed_by = ${ctx.caller}, closed_at = ${cr.now()}
            WHERE member = ${member} AND state = 'open'`,
        );
        return accept(openLink(cr, tx, member, ctx.caller));
      });
    }) ??
    // canon:91cyry — Choose a new password
    // canon:2dn2ej — An administrator's powers over membership
    provide(ops, H.withdrawResetLink, args.memberArg, (ctx, { member }) => {
      const admin = cr.administrator(ctx);
      if (!admin.ok) return admin;
      // A deactivated member's link was withdrawn with their access, so none is left to withdraw.
      // canon:szpcqh — A member is never deleted
      cr.stillActive(member);
      // A link issued before the member's latest deactivation was withdrawn with their access too.
      const open = cr
        .rows(
          sql`SELECT link, issued_at FROM ${RESET_LINKS} WHERE member = ${member} AND state = 'open'
            AND lapses_at > ${cr.now()}`,
        )
        .filter((row) => !cr.issuedBefore(member, row.issued_at));
      return cr.write(ctx.caller, (tx) => {
        const now = cr.now();
        const withdrawn = open.flatMap((row) =>
          exec(
            tx,
            sql`UPDATE ${RESET_LINKS} SET state = 'withdrawn', closed_by = ${ctx.caller}, closed_at = ${now}
              WHERE link = ${String(row.link)} AND state = 'open' RETURNING link`,
          ),
        );
        return withdrawn.length === 0 ? refuse("reset_absent") : accept({ member });
      });
    }) ??
    // canon:91cyry — Choose a new password
    provide(ops, H.resetPassword, args.unknownArgs("link", "password"), async (ctx, input) => {
      if (typeof input.link !== "string" || typeof input.password !== "string") return refuse("arguments_malformed");
      // A link names its member's account, whatever its state; an unknown one counts only for its caller.
      const named = linkRow(cr, input.link);
      const claimed = claim(cr, ctx, named === null ? null : accountOf(String(named.member)));
      // Paused without a derivation, as a refused link is refused before any: it takes as long as either.
      if (claimed.paused) return refuse("sign_in_paused");
      const found = liveLink(cr, input.link, (member) => !cr.stillActive(member));
      if (!found.ok) return found;
      if (!strong(input.password)) {
        releaseNow(cr, claimed);
        return refuse("password_weak");
      }
      const kept = await cr.prepare(input.password);
      const { member } = found.value;
      return cr.write(member, (tx) => {
        // Asked again in the one transaction that spends it, so a link is spent once whatever ran meanwhile; one spent
        // meanwhile stays counted, as it would be had it come after.
        const live = liveLink(cr, String(input.link), (member) => !cr.active(member));
        if (!live.ok) return live;
        admit(cr, tx, claimed, true);
        cr.keepPassword(tx, member, kept);
        exec(
          tx,
          sql`UPDATE ${RESET_LINKS} SET state = 'used', closed_by = ${member}, closed_at = ${cr.now()}
            WHERE link = ${live.value.link}`,
        );
        cr.endSessions(tx, member);
        return accept({ member });
      });
    }) ??
    // canon:0ww3af — Changing administrators always asks for the member's password again
    provide(ops, H.issueRecoveryCodes, args.unknownArgs("password"), async (ctx, { password }) => {
      const session = cr.session(ctx);
      if (!session.ok) return session;
      if (typeof password !== "string") return refuse("arguments_malformed");
      const confirmed = await confirmOwn(cr, ctx, password);
      if (!confirmed.ok) return confirmed;
      const { member } = confirmed.value;
      const codes = Array.from({ length: RECOVERY_COUNT }, () => newCode(cr));
      return cr.write(member, (tx) => {
        const stands = stillConfirmed(cr, confirmed.value);
        if (!stands.ok) return stands;
        const now = cr.now();
        exec(tx, sql`UPDATE ${RECOVERY_CODES} SET spent_at = ${now} WHERE member = ${member} AND spent_at IS NULL`);
        for (const code of codes)
          exec(
            tx,
            sql`INSERT INTO ${RECOVERY_CODES} (digest, member, issued_at) VALUES (${codeDigest(code)}, ${member},
              ${now})`,
          );
        return accept({ codes });
      });
    }) ??
    // canon:btggfk — Recovery codes
    provide(ops, H.recoveryCodesLeft, args.noArgs, (ctx) => {
      const session = cr.session(ctx);
      if (!session.ok) return session;
      const row = cr.one(
        sql`SELECT COUNT(*) AS n FROM ${RECOVERY_CODES} WHERE member = ${session.value.member} AND spent_at IS NULL`,
      );
      return accept({ left: Number(row?.n ?? 0) });
    }) ??
    // canon:4bdaaa — Forgot your password
    provide(ops, H.recover, args.unknownArgs("handle", "code", "password"), async (ctx, input) => {
      const { handle, code, password } = input;
      if (typeof handle !== "string" || typeof code !== "string" || typeof password !== "string")
        return refuse("arguments_malformed");
      const claimed = claim(cr, ctx, accountOf(handle));
      if (claimed.paused) return paused(password);
      if (!strong(password)) {
        releaseNow(cr, claimed);
        return refuse("password_weak");
      }
      // The new password is derived before anything is judged, so a refusal costs what a recovery does.
      const kept = await cr.prepare(password);
      const member = handleOf(handle);
      const unspent = (): boolean =>
        member !== null &&
        cr.one(
          sql`SELECT digest FROM ${RECOVERY_CODES} WHERE digest = ${codeDigest(code)} AND member = ${member}
            AND spent_at IS NULL`,
        ) !== null;
      if (member === null || !unspent() || !cr.active(member)) return refuse("recovery_refused");
      return cr.write(member, (tx) => {
        if (!unspent()) return refuse("recovery_refused");
        admit(cr, tx, claimed, true);
        cr.keepPassword(tx, member, kept);
        exec(tx, sql`UPDATE ${RECOVERY_CODES} SET spent_at = ${cr.now()} WHERE digest = ${codeDigest(code)}`);
        cr.endSessions(tx, member);
        return accept({ member });
      });
    })
  );
}
