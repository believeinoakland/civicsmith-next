// The website key and the join link: an administrator issues them, and the team's website, or a person following the
// link, asks with one for a one-time invitation, under the daily cap the administrator set.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { DailyCapReached, InvitationMade, IssuedKey, IssuedKeyUnusable, WorkingCapability } from "../contract.ts";
import * as args from "./args.ts";
import { type Authority, digestOf, exec, workingIn } from "./authority.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { INVITATION_DAYS, issueInvitation, type Through } from "./members.ts";
import { accept, refuse } from "./outcome.ts";
import { DOORS, INVITATIONS } from "./tables.ts";
import { coverOf } from "./values.ts";

type Kind = "website" | "join_link";

/** Switches off every live door of the kind, then, when settings are given, issues a new one and answers its secret
 *  once; only its digest is kept. */
function replaceDoor(
  auth: Authority,
  by: Actor,
  kind: Kind,
  settings: {
    readonly capabilities: readonly WorkingCapability[];
    readonly dailyCap: number;
    readonly days: number;
  } | null,
): IssuedKey | null {
  const replaced = auth.write(by, (tx) => {
    exec(tx, sql`UPDATE ${DOORS} SET live = 0 WHERE kind = ${kind} AND live = 1`);
    if (settings === null) return accept(null);
    const key = auth.secret() as IssuedKey;
    exec(
      tx,
      sql`INSERT INTO ${DOORS} (door, kind, digest, capabilities, daily_cap, days, set_by, at, live) VALUES
        (${auth.entry()}, ${kind}, ${digestOf(key)}, ${JSON.stringify(settings.capabilities)}, ${settings.dailyCap},
        ${settings.days}, ${by}, ${auth.now()}, 1)`,
    );
    return accept(key);
  });
  return replaced.ok ? replaced.value : null;
}

/** Makes the invitation a live door asks for, recorded as made through it by the administrator who issued it. */
// canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
// canon:dbway1 — Joins by website or link are listed for the administrators
function inviteThrough(
  auth: Authority,
  kind: Kind,
  secret: unknown,
  cover: unknown,
): Outcome<InvitationMade, IssuedKeyUnusable | DailyCapReached | "arguments_malformed"> {
  const label = coverOf(cover);
  if (label === null) return refuse("arguments_malformed");
  const door =
    typeof secret === "string" && secret !== ""
      ? auth.one(sql`SELECT * FROM ${DOORS} WHERE kind = ${kind} AND live = 1 AND digest = ${digestOf(secret)}`)
      : null;
  if (door === null) return refuse("issued_key_unusable");
  const id = String(door.door);
  const made = auth.one(
    sql`SELECT count(*) AS n FROM ${INVITATIONS} WHERE door = ${id} AND made_at > ${auth.before(86_400_000)}`,
  );
  if (Number(made?.n ?? 0) >= Number(door.daily_cap)) return refuse("daily_cap_reached");
  const by = door.set_by as Actor;
  const through: Through = kind;
  return auth.write(by, (tx) =>
    accept(
      issueInvitation(auth, tx, {
        cover: label,
        capabilities: workingIn(door.capabilities),
        administrator: false,
        invitedBy: by,
        through,
        door: id,
        days: Number(door.days),
      }),
    ),
  );
}

export function provideDoors(auth: Authority, pkg: PackageOps): Unprovided | null {
  return (
    // canon:waw3dw — An administrator may create a website key
    // canon:xegkes — A website invitation expires after seven days and can be withdrawn
    provide(pkg, H.createWebsiteKey, args.websiteKeyArgs, (ctx, { capabilities, dailyCap, invitationDays }) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      const days = invitationDays ?? INVITATION_DAYS;
      const key = replaceDoor(auth, admin.value.member.member, "website", { capabilities, dailyCap, days });
      if (key === null) throw new Error("authority: a website key was not issued");
      return accept({ key });
    }) ??
    // canon:waw3dw — An administrator may create a website key
    provide(pkg, H.withdrawWebsiteKey, args.noArgs, (ctx) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      return auth.write(admin.value.member.member, (tx) => {
        const closed = exec(tx, sql`UPDATE ${DOORS} SET live = 0 WHERE kind = 'website' AND live = 1 RETURNING door`);
        return accept({ withdrawn: closed.length > 0 });
      });
    }) ??
    // canon:je0x6v — An administrator may enable one reusable join link
    provide(pkg, H.setJoinLink, args.joinLinkArgs, (ctx, settings) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      const by = admin.value.member.member;
      const link = settings.on
        ? replaceDoor(auth, by, "join_link", {
            capabilities: settings.capabilities,
            dailyCap: settings.dailyCap,
            days: INVITATION_DAYS,
          })
        : replaceDoor(auth, by, "join_link", null);
      return accept({ link });
    }) ??
    // canon:bc22ad — Using the website key or the join link is a member-side act
    provide(pkg, H.inviteThroughWebsite, args.doorArgs("key"), (_ctx, { key, cover }) =>
      inviteThrough(auth, "website", key, cover),
    ) ??
    // canon:bc22ad — Using the website key or the join link is a member-side act
    provide(pkg, H.inviteThroughJoinLink, args.doorArgs("link"), (_ctx, { link, cover }) =>
      inviteThrough(auth, "join_link", link, cover),
    )
  );
}
