// Signing keys: registering a member's own key or, for the operator, a member's; revoking and approving; the roster of
// keys and whether a signature under a key would be accepted now; the keys that wait for approval; and the keys of projects' owners, without names.
import { keyKind, type SshPublicKey } from "@civicsmith/found-signatures";
import type { ProjectReader } from "@civicsmith/kernel-authority";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  CredentialsRoot,
  KeyEntry,
  KeyStatus,
  KeyUnaccepted,
  OwnerKeyReader,
  PendingKeysReader,
  SigningKey,
  SIGNING_KEY_KINDS as SigningKeyKinds,
} from "../contract.ts";
import * as args from "./args.ts";
import { signingKeyOf } from "./args.ts";
import { Credentials, exec } from "./credentials.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { KEY_APPROVALS, KEYS } from "./tables.ts";

// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
export const SIGNING_KEY_KINDS: typeof SigningKeyKinds = Object.freeze([
  Object.freeze({ kind: "personal", canBeCopied: true, advised: false }),
  Object.freeze({ kind: "device", canBeCopied: false, advised: true }),
]);

// A signature is accepted only under an approved key whose member is active; where it would not be, the key's own
// standing is named before its member's.
// canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
function entryOf(cr: Credentials, row: Row): KeyEntry {
  const status = String(row.status) as KeyStatus;
  const member = row.member as Actor;
  const why: KeyUnaccepted | null =
    status === "revoked"
      ? "key_revoked"
      : status === "pending"
        ? "key_pending"
        : cr.active(member)
          ? null
          : "member_inactive";
  return {
    key: row.signing_key as SigningKey,
    kind: keyKind(row.signing_key as SshPublicKey),
    member,
    status,
    registeredBy: row.registered_by as Actor,
    at: row.at as Instant,
    accepted: why === null,
    why,
  };
}

function keyRow(cr: Credentials, member: string, key: string): Row | null {
  return cr.one(sql`SELECT * FROM ${KEYS} WHERE signing_key = ${key} AND member = ${member}`);
}

/** Registers a key to a member, pending an administrator's approval. It raises no item: the pending key stands on every
 *  administrator's roster, from which the task feed tells them. */
// canon:t9ncqh — A signing key is registered only to an enrolled, active member
function register(cr: Credentials, member: Actor, given: unknown, by: Actor) {
  const key = signingKeyOf(given);
  if (key === null) return refuse("key_malformed");
  if (!cr.active(member)) return refuse("member_not_active");
  return cr.write(by, (tx) => {
    // A key is held once, by one member, whatever its status: a held key is never rebound, so a member cannot bring
    // back their own revoked key by registering it again; only an administrator's `setKeyStatus` does.
    // canon:3k91tn — Members
    if (cr.one(sql`SELECT member FROM ${KEYS} WHERE signing_key = ${key}`) !== null) return refuse("key_held");
    const now = cr.now();
    const written = exec(
      tx,
      sql`INSERT INTO ${KEYS} (signing_key, member, status, registered_by, at, status_by, status_at) VALUES (${key},
        ${member}, 'pending', ${by}, ${now}, ${by}, ${now}) RETURNING *`,
    );
    return accept(entryOf(cr, written[0] as Row));
  });
}

/** Sets a key's status, writing only where it changes, and keeps each approval, which administrators are told of. */
function setStatus(cr: Credentials, row: Row, status: KeyStatus, by: Actor): KeyEntry {
  const member = row.member as Actor;
  const key = String(row.signing_key);
  if (row.status !== status)
    cr.write(by, (tx) => {
      const now = cr.now();
      exec(
        tx,
        sql`UPDATE ${KEYS} SET status = ${status}, status_by = ${by}, status_at = ${now} WHERE signing_key = ${key}`,
      );
      if (status === "approved")
        exec(
          tx,
          sql`INSERT INTO ${KEY_APPROVALS} (signing_key, member, by, at) VALUES (${key}, ${member}, ${by}, ${now})
            ON CONFLICT DO NOTHING`,
        );
      return accept(true);
    });
  return entryOf(cr, keyRow(cr, member, key) as Row);
}

// canon:t9ncqh — A signing key is registered only to an enrolled, active member
export function pendingKeysReader(root: CredentialsRoot): PendingKeysReader {
  const cr = Credentials.of(root);
  return (ctx) =>
    cr.administrator(ctx).ok
      ? cr
          .rows(sql`SELECT * FROM ${KEYS} WHERE status = 'pending' ORDER BY at, signing_key`)
          .filter((row) => cr.active(String(row.member)))
          .map((row) => entryOf(cr, row))
      : [];
}

// Sorted by the key's own text, which is as good as random, so the order says nothing of who holds a key or when it
// was registered. A `SigningKey` and an `SshPublicKey` are one text under two brands.
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export function ownerKeyReader(root: CredentialsRoot, projects: ProjectReader): OwnerKeyReader {
  const cr = Credentials.of(root);
  return {
    owners: (asked) => {
      const owners = new Set(asked.flatMap((project) => projects(project)?.owners ?? []));
      return [...owners]
        .flatMap((owner) => cr.rows(sql`SELECT * FROM ${KEYS} WHERE member = ${owner}`))
        .map((row) => entryOf(cr, row))
        .filter((entry) => entry.accepted)
        .map((entry) => entry.key as string as SshPublicKey)
        .sort();
    },
    revoked: (key) => {
      const row = cr.one(sql`SELECT status FROM ${KEYS} WHERE signing_key = ${key}`);
      return row === null ? null : row.status === "revoked";
    },
  };
}

export function provideKeys(cr: Credentials, ops: PackageOps): Unprovided | null {
  return (
    provide(ops, H.registerOwnKey, args.unknownArgs("key"), (ctx, input) => {
      const session = cr.session(ctx);
      if (!session.ok) return session;
      return register(cr, session.value.member, input.key, ctx.caller);
    }) ??
    // canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
    provide(ops, H.registerMemberKey, args.memberAndKey, (ctx, { member, key }) =>
      register(cr, member, key, ctx.caller),
    ) ??
    // A member's revocation of their own key is never refused for a key they hold, whatever its state; a key they do
    // not hold answers alike whoever holds it.
    provide(ops, H.revokeOwnKey, args.keyArg, (ctx, { key }) => {
      const session = cr.session(ctx);
      if (!session.ok) return session;
      const row = keyRow(cr, session.value.member, key);
      return row === null ? refuse("key_absent") : accept(setStatus(cr, row, "revoked", ctx.caller));
    }) ??
    // canon:2dn2ej — An administrator's powers over membership
    // canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
    // canon:ecaq42 — No operator bearer token delivers an authored act
    provide(ops, H.setKeyStatus, args.keyStatusArgs, (ctx, { member, key, status }) => {
      if (ctx.class === "operator") {
        if (status === "approved") return refuse("not_an_administrator");
      } else {
        const admin = cr.administrator(ctx);
        if (!admin.ok) return admin;
      }
      const row = keyRow(cr, member, key);
      if (row === null) return refuse("key_absent");
      // canon:t9ncqh — A signing key is registered only to an enrolled, active member
      if (status === "approved" && !cr.active(member)) return refuse("member_not_active");
      return accept(setStatus(cr, row, status, ctx.caller));
    }) ??
    // canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
    provide(ops, H.keyRoster, args.rosterArgs, (ctx, { member }) => {
      const session = cr.session(ctx);
      if (!session.ok) return session;
      const own = session.value.member;
      const asked = ctx.sight.administers ? member : (member ?? own);
      if (asked !== null && !ctx.sight.administers && asked !== own) return accept([]);
      const rows =
        asked === null
          ? cr.rows(sql`SELECT * FROM ${KEYS} ORDER BY member, at, signing_key`)
          : cr.rows(sql`SELECT * FROM ${KEYS} WHERE member = ${asked} ORDER BY at, signing_key`);
      return accept(rows.map((row) => entryOf(cr, row)));
    }) ??
    // canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
    provide(ops, H.keyStanding, args.standingArgs, (_ctx, { member, key }) => {
      const row = keyRow(cr, member, key);
      if (row === null) return accept({ accepted: false, why: "key_absent" as const });
      const entry = entryOf(cr, row);
      return accept({ accepted: entry.accepted, why: entry.why });
    })
  );
}
