// Members: invitations, enrollment and the founder's claim, capabilities and status, expertise, the pairing, the
// hosting account's holder, and what a caller may read of a member and of being one.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, parseActor, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AdministratorNeedsVote,
  Confirmation,
  Cover,
  Expertise,
  ExpertiseLabel,
  HostingHolder,
  InvitationEntry,
  InvitationId,
  InvitationMade,
  InvitationSecret,
  MemberAbsent,
  MemberFacts,
  MemberSettings,
  Membership,
  MembersRoot,
  NotAnAdministrator,
  NotASession,
  Remark,
  StatusUnchanged,
  UnconfirmedExpertiseReader,
  WorkingCapability,
} from "../contract.ts";
import * as args from "./args.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { mustBeSeen, pausesOf } from "./pauses.ts";
import { add, capabilitiesOf, digestOf, exec, type MemberRow, Members, workingIn } from "./state.ts";
import {
  ADDITIONS,
  CANDIDATES,
  CLAIM,
  COVERS,
  EXPERTISE,
  HOSTING,
  INVITATIONS,
  MEMBER_EVENTS,
  MEMBER_SETTINGS,
  MEMBERS,
} from "./tables.ts";
import { HANDLE_MAX, labelKey, parseFounderHandle, parseHandle, WORKING } from "./values.ts";

/** How many days an invitation an administrator makes stays usable; an invitation through the join link lapses so too,
 *  and a website key's unless it carries its own term. */
// canon:xegkes — A website invitation expires after seven days and can be withdrawn
export const INVITATION_DAYS = 7;

/** How an invitation came: an administrator's or the operator's own, the website key, the join link. */
export type Through = "invitation" | "website" | "join_link";

export type NewInvitation = {
  readonly cover: string;
  readonly capabilities: readonly WorkingCapability[];
  readonly administrator: boolean;
  readonly invitedBy: Actor;
  /** Whether the operator's class made it: its name alone doesn't say. */
  readonly byOperator: boolean;
  readonly through: Through;
  readonly door: string | null;
  readonly days: number;
};

/** Writes a one-time invitation and answers its secret, this once; only the secret's digest is kept. */
// canon:r78066 — An invitation is a one-time link, sent by the administrator's own channel
export function issueInvitation(auth: Members, tx: Transaction, made: NewInvitation): InvitationMade {
  const invitation = auth.draw(8) as InvitationId;
  const secret = auth.secret() as InvitationSecret;
  exec(
    tx,
    sql`INSERT INTO ${INVITATIONS} (invitation, digest, cover, capabilities, administrator, invited_by, through, door,
      made_at, expires_at, state, by_operator) VALUES (${invitation}, ${digestOf(secret)}, ${made.cover},
      ${JSON.stringify(made.capabilities)}, ${made.administrator ? 1 : 0}, ${made.invitedBy}, ${made.through},
      ${made.door}, ${auth.now()}, ${auth.daysAhead(made.days)}, 'open',
      ${made.byOperator ? 1 : 0})`,
  );
  return { invitation, secret };
}

/** Withdraws the open invitations of administrators once somebody else has become one, and opens their additions again,
 *  with the endorsements they have: they wait for the newcomer's too. A cover proposed anew meanwhile keeps the
 *  addition it has. */
// canon:xr00fe — A later administrator needs the endorsement of every existing one
// canon:bge0y3 — Unanimous addition, majority removal: built against capture
export function awaitNewcomer(auth: Members, tx: Transaction, by: Actor): void {
  const now = auth.now();
  const withdrawn = exec(
    tx,
    sql`UPDATE ${INVITATIONS} SET state = 'withdrawn', digest = NULL, closed_by = ${by}, closed_at = ${now}
      WHERE administrator = 1 AND state = 'open' AND expires_at > ${now} RETURNING invitation`,
  );
  for (const { invitation } of withdrawn)
    exec(
      tx,
      sql`UPDATE ${ADDITIONS} SET state = 'open', closed_at = NULL, invitation = NULL
        WHERE invitation = ${String(invitation)} AND NOT EXISTS (SELECT 1 FROM ${ADDITIONS} AS other
          JOIN ${CANDIDATES} AS theirs ON theirs.addition = other.addition
          JOIN ${CANDIDATES} AS its ON its.cover = theirs.cover
          WHERE its.addition = ${ADDITIONS}.addition AND other.state = 'open')`,
    );
}

type LiveInvitation = {
  readonly invitation: string;
  readonly cover: string;
  readonly capabilities: readonly WorkingCapability[];
  readonly administrator: boolean;
  readonly invitedBy: string;
  readonly through: string;
  readonly expiresAt: Instant;
};

/** The open, unlapsed invitation a secret opens, or `null`: used, withdrawn, lapsed and never issued answer alike. */
// canon:f726xp — A used or leaked invitation link reveals nothing
function liveInvitation(auth: Members, secret: unknown): LiveInvitation | null {
  if (typeof secret !== "string" || secret === "") return null;
  const row = auth.one(
    sql`SELECT * FROM ${INVITATIONS} WHERE digest = ${digestOf(secret)} AND state = 'open'
      AND expires_at > ${auth.now()}`,
  );
  return row === null
    ? null
    : {
        invitation: String(row.invitation),
        cover: String(row.cover),
        capabilities: workingIn(row.capabilities),
        administrator: Number(row.administrator) === 1,
        invitedBy: String(row.invited_by),
        through: String(row.through),
        expiresAt: row.expires_at as Instant,
      };
}

/** Records one change to a member's status, with its actor. */
// canon:n7b2zp — Every change to a member's status records its actor
export function recordEvent(
  auth: Members,
  tx: Transaction,
  member: string,
  event: string,
  by: string,
  reason: string | null = null,
  deciders: readonly string[] | null = null,
): void {
  const at = auth.now();
  add(tx, MEMBER_EVENTS, {
    entry: auth.entry(),
    member,
    event,
    by,
    deciders: deciders === null ? null : JSON.stringify(deciders),
    reason,
    at,
  });
  exec(tx, sql`UPDATE ${MEMBERS} SET status_by = ${by}, status_at = ${at} WHERE member = ${member}`);
}

type NewMember = {
  readonly member: Actor;
  /** `null` for the founder, who goes by their own handle. */
  readonly cover: string | null;
  readonly administrator: boolean;
  readonly founder: boolean;
  readonly capabilities: readonly WorkingCapability[];
  readonly invitedBy: string | null;
  readonly through: string;
};

function writeMember(auth: Members, tx: Transaction, made: NewMember): void {
  exec(
    tx,
    sql`INSERT INTO ${MEMBERS} (member, active, cover, administrator, founder, capabilities, invited_by, through,
      joined_at) VALUES (${made.member}, 1, '', ${made.administrator ? 1 : 0},
      ${made.founder ? 1 : 0}, ${JSON.stringify(made.administrator ? WORKING : made.capabilities)}, ${made.invitedBy},
      ${made.through}, ${auth.now()})`,
  );
  if (made.cover !== null) exec(tx, sql`INSERT INTO ${COVERS} (member, cover) VALUES (${made.member}, ${made.cover})`);
  recordEvent(auth, tx, made.member, made.founder ? "claimed" : "enrolled", made.member);
}

/** Three free handles close to a taken one: the handle with `-2`, `-3` and so on, its end cut where the two together would
 *  be too long. */
// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
function suggestionsFor(auth: Members, handle: string): readonly Actor[] {
  const found: Actor[] = [];
  for (let n = 2; found.length < 3; n++) {
    const end = `-${n}`;
    const candidate = `${handle.slice(0, HANDLE_MAX - end.length)}${end}`;
    const parsed = parseHandle(candidate);
    if (parsed.ok && auth.member(candidate) === null) found.push(parsed.value);
  }
  return found;
}

// ---- expertise ----

type ExpertiseEntry = { readonly label: string; readonly key: string; readonly event: string; by: Actor; at: Instant };

function expertiseEntries(auth: Members, member: string, key: string | null): readonly ExpertiseEntry[] {
  const rows =
    key === null
      ? auth.rows(sql`SELECT * FROM ${EXPERTISE} WHERE member = ${member} ORDER BY write_order`)
      : auth.rows(sql`SELECT * FROM ${EXPERTISE} WHERE member = ${member} AND label_key = ${key} ORDER BY write_order`);
  return rows.map((row) => ({
    label: String(row.label),
    key: String(row.label_key),
    event: String(row.event),
    by: row.by as Actor,
    at: row.at as Instant,
  }));
}

/** A member's expertise, each label as first declared, with every confirmation and its withdrawal. */
// canon:m4mjfe — Withdrawing a confirmation adds an entry; the original stays readable
function expertiseOf(entries: readonly ExpertiseEntry[]): readonly Expertise[] {
  const byKey = new Map<string, { label: ExpertiseLabel; confirmations: Confirmation[] }>();
  for (const entry of entries) {
    if (entry.event === "declared" && !byKey.has(entry.key))
      byKey.set(entry.key, { label: entry.label as ExpertiseLabel, confirmations: [] });
    const held = byKey.get(entry.key);
    if (held === undefined) continue;
    if (entry.event === "confirmed")
      held.confirmations.push({ by: entry.by, at: entry.at, withdrawnBy: null, withdrawnAt: null });
    if (entry.event === "withdrawn") {
      const index = held.confirmations.findLastIndex((c) => c.by === entry.by && c.withdrawnBy === null);
      const open = held.confirmations[index];
      if (open !== undefined) held.confirmations[index] = { ...open, withdrawnBy: entry.by, withdrawnAt: entry.at };
    }
  }
  return [...byKey.values()];
}

const confirmedBy = (expertise: Expertise | undefined, by: Actor): boolean =>
  expertise?.confirmations.some((c) => c.by === by && c.withdrawnBy === null) ?? false;

// A label is declared once by a member, so its declaration's row stands for it.
// canon:87rkyy — Expertise is declared by the member and confirmed by an administrator
export function unconfirmedExpertiseReader(root: MembersRoot): UnconfirmedExpertiseReader {
  const auth = Members.of(root);
  return (ctx) =>
    auth.administrator(ctx).ok
      ? auth
          .rows(
            sql`SELECT e.member AS member, e.label AS label, e.at AS at FROM ${EXPERTISE} AS e
              JOIN ${MEMBERS} AS m ON m.member = e.member
              WHERE e.event = 'declared' AND m.active = 1 AND NOT EXISTS (SELECT 1 FROM ${EXPERTISE} AS c
                WHERE c.member = e.member AND c.label_key = e.label_key AND c.event = 'confirmed')
              ORDER BY e.write_order`,
          )
          .map((row) => ({
            member: row.member as Actor,
            label: row.label as ExpertiseLabel,
            at: row.at as Instant,
          }))
      : [];
}

// ---- facts ----

/** Whether the member's pairing of cover and handle is published: the member's own choice, else an administrator's. */
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
export const pairingPublished = (member: MemberRow): boolean =>
  member.pairingMember ?? member.pairingAdministrator ?? false;

/** A member as a caller sees them, with the cover where the caller may see it or the pairing is published. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
// canon:t9bwdt — The record shows handles
export function factsOf(auth: Members, member: MemberRow, seesCover: boolean): MemberFacts {
  return {
    member: member.member,
    active: member.active,
    administrator: member.administrator,
    founder: member.founder,
    capabilities: capabilitiesOf(member),
    expertise: expertiseOf(expertiseEntries(auth, member.member, null)),
    cover: seesCover || pairingPublished(member) ? (member.cover as MemberFacts["cover"]) : null,
  };
}

/** What a member and the administrators read of that person's being a member. */
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
const membershipOf = (member: MemberRow): Membership => {
  const byAdministrator = member.pairingAdministrator === null ? null : "administrator";
  return {
    member: member.member,
    pairingPublished: pairingPublished(member),
    decidedBy: member.pairingMember === null ? byAdministrator : "member",
    since: member.joinedAt,
  };
};

/** Who holds the hosting account, as it was last recorded. */
// canon:yxpsw8 — Setup asks who holds the hosting account and records it
function hostingHolderOf(auth: Members): HostingHolder | null {
  const row = auth.one(sql`SELECT holder, by, at FROM ${HOSTING} ORDER BY write_order DESC LIMIT 1`);
  return row === null ? null : { holder: row.holder as Remark, by: row.by as Actor, at: row.at as Instant };
}

/** A member's settings: what they chose, and for the rest what a member starts with. */
// canon:4v1g1z — Sounds are each member's own choice and are off to start
function settingsOf(auth: Members, member: string): MemberSettings {
  const row = auth.one(sql`SELECT * FROM ${MEMBER_SETTINGS} WHERE member = ${member}`);
  if (row === null) return { language: null, pace: "promptly", theme: "device", sounds: false };
  return {
    language: row.language as string | null,
    pace: row.pace as MemberSettings["pace"],
    theme: row.theme as MemberSettings["theme"],
    sounds: Number(row.sounds) === 1,
  };
}

// ---- the ops ----

/** The codes a deactivation refuses with before what pauses is read. */
type DeactivationCode = NotASession | NotAnAdministrator | MemberAbsent | AdministratorNeedsVote | StatusUnchanged;

export function provideMembers(auth: Members, pkg: PackageOps): Unprovided | null {
  // The custodial acts the operator's class reaches are recorded as the operator's; any other caller must be an
  // administrator's session.
  // canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
  const custodial = (ctx: CallContext): Outcome<Actor, NotASession | NotAnAdministrator> => {
    if (ctx.class === "operator") return accept(ctx.caller);
    const admin = auth.administrator(ctx);
    return admin.ok ? accept(admin.value.member.member) : admin;
  };

  return (
    // canon:x29w33 — A cover is required and assigned at invitation
    // canon:nymgbb — An administrator sets capabilities at invitation and may change them
    provide(pkg, H.inviteMember, args.coverAndCapabilities, (ctx, { cover, capabilities }) => {
      const by = custodial(ctx);
      if (!by.ok) return by;
      return auth.write(by.value, (tx) =>
        accept(
          issueInvitation(auth, tx, {
            cover,
            capabilities,
            administrator: false,
            invitedBy: by.value,
            byOperator: ctx.class === "operator",
            through: "invitation",
            door: null,
            days: INVITATION_DAYS,
          }),
        ),
      );
    }) ??
    provide(pkg, H.withdrawInvitation, args.invitationArg, (ctx, { invitation }) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      const by = admin.value.member.member;
      return auth.write(by, (tx) => {
        const closed = exec(
          tx,
          sql`UPDATE ${INVITATIONS} SET state = 'withdrawn', digest = NULL, closed_by = ${by}, closed_at = ${auth.now()}
            WHERE invitation = ${invitation} AND state = 'open' AND expires_at > ${auth.now()} RETURNING invitation`,
        );
        return closed.length === 0 ? refuse("invitation_absent") : accept({ invitation });
      });
    }) ??
    // canon:dbway1 — Joins by website or link are listed for the administrators
    provide(pkg, H.invitations, args.noArgs, (ctx) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      const now = auth.now();
      const rows = auth.rows(sql`SELECT * FROM ${INVITATIONS} ORDER BY made_at, rowid`);
      return accept(
        rows.map(
          (row): InvitationEntry => ({
            invitation: row.invitation as InvitationId,
            cover: row.cover as Cover,
            through: row.through as InvitationEntry["through"],
            invitedBy: row.invited_by as Actor,
            capabilities: workingIn(row.capabilities),
            administrator: Number(row.administrator) === 1,
            madeAt: row.made_at as Instant,
            expiresAt: row.expires_at as Instant,
            state:
              row.state === "open" && String(row.expires_at) <= now
                ? "lapsed"
                : (row.state as InvitationEntry["state"]),
            member: (row.member ?? null) as Actor | null,
          }),
        ),
      );
    }) ??
    // The cover stays unsaid, though the invitee is who it was given to: whoever else came by the link reads the same.
    // canon:f726xp — A used or leaked invitation link reveals nothing
    provide(pkg, H.readInvitation, args.unknownArgs("invitation"), (_ctx, { invitation }) => {
      const live = liveInvitation(auth, invitation);
      if (live === null) return refuse("invitation_unusable");
      const { administrator, expiresAt } = live;
      return accept({ capabilities: administrator ? WORKING : live.capabilities, administrator, expiresAt });
    }) ??
    provide(pkg, H.checkHandle, args.unknownArgs("invitation", "handle"), (_ctx, { invitation, handle }) => {
      if (liveInvitation(auth, invitation) === null) return refuse("invitation_unusable");
      const parsed = parseHandle(handle);
      if (!parsed.ok) return parsed;
      if (auth.member(parsed.value) === null) return accept({ handle: "free", suggestions: [] });
      return accept({ handle: "taken", suggestions: suggestionsFor(auth, parsed.value) });
    }) ??
    // canon:6ztvcj — At enrollment the member chooses a handle and a password
    // canon:a6c3f3 — A member chooses a handle, unique across the copy
    provide(
      pkg,
      H.enroll,
      args.unknownArgs("invitation", "handle", "password"),
      async (_ctx, { invitation, handle, password }) => {
        const live = liveInvitation(auth, invitation);
        if (live === null) return refuse("invitation_unusable");
        const parsed = parseHandle(handle);
        if (!parsed.ok) return parsed;
        const member = parsed.value;
        const secrets = auth.secrets;
        if (secrets === null) return refuse("secrets_unready");
        // The password is kept before the member is written, so a refused or failed enrollment leaves no member; the
        // handle is held meanwhile, so no other enrollment keeps a password for it.
        const answer = await auth.holding(member, async () => {
          const kept = await secrets.keep(member, password);
          if (!kept.ok) return kept;
          return auth.write(member, (tx) => {
            const used = exec(
              tx,
              sql`UPDATE ${INVITATIONS} SET state = 'used', digest = NULL, member = ${member}, closed_by = ${member},
              closed_at = ${auth.now()} WHERE invitation = ${live.invitation} AND state = 'open' RETURNING invitation`,
            );
            if (used.length === 0) return refuse("invitation_unusable");
            if (auth.member(member) !== null) return refuse("handle_taken");
            writeMember(auth, tx, {
              member,
              cover: live.cover,
              administrator: live.administrator,
              founder: false,
              capabilities: live.capabilities,
              invitedBy: live.invitedBy,
              through: live.through,
            });
            if (live.administrator) {
              // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
              exec(
                tx,
                sql`DELETE FROM ${CANDIDATES} WHERE addition IN (SELECT a.addition FROM ${ADDITIONS} AS a
                  WHERE a.invitation = ${live.invitation})`,
              );
              recordEvent(auth, tx, member, "administrator_added", live.invitedBy);
              awaitNewcomer(auth, tx, member);
            }
            return accept({ member });
          });
        });
        return answer ?? refuse("handle_taken");
      },
    ) ??
    // canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
    // canon:mxzd2f — Claim it with the one-time password, choosing your handle and your own password
    // canon:hd52ne — One administrator is enough
    provide(pkg, H.claim, args.unknownArgs("oneTime", "handle", "password"), async (ctx, input) => {
      const secrets = auth.secrets;
      if (secrets === null) return refuse("secrets_unready");
      const attempt = secrets.claiming(ctx);
      if (!attempt.ok) return attempt;
      const open = (): boolean =>
        typeof input.oneTime === "string" &&
        input.oneTime !== "" &&
        !isFounded(auth) &&
        auth.one(sql`SELECT slot FROM ${CLAIM} WHERE digest = ${digestOf(input.oneTime)} AND spent = 0`) !== null;
      // A wrong one-time password stays counted as the refusal it was counted as before it was judged.
      if (!open()) return refuse("claim_unusable");
      const parsed = parseFounderHandle(input.handle);
      if (!parsed.ok) {
        attempt.value.unjudged();
        return parsed;
      }
      const member = parsed.value;
      const answer = await auth.holding(member, async () => {
        const kept = await secrets.keep(member, input.password);
        if (!kept.ok) return kept;
        return auth.write(member, (tx) => {
          if (!open()) return refuse("claim_unusable");
          if (auth.member(member) !== null) return refuse("handle_taken");
          exec(tx, sql`UPDATE ${CLAIM} SET spent = 1`);
          writeMember(auth, tx, {
            member,
            cover: null,
            administrator: true,
            founder: true,
            capabilities: WORKING,
            invitedBy: null,
            through: "claim",
          });
          auth.founding?.(tx, member);
          return accept({ member });
        });
      });
      if (answer?.ok) attempt.value.accepted();
      // One spent meanwhile stays counted, as it would be had it come after.
      else if (answer?.code !== "claim_unusable") attempt.value.unjudged();
      return answer ?? refuse("handle_taken");
    }) ??
    // canon:ghzhnq — An administrator holds every working capability, and nobody edits it
    provide(pkg, H.setCapabilities, args.memberAndCapabilities, (ctx, { member, capabilities }) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      const target = auth.member(member);
      if (target === null) return refuse("member_absent");
      if (target.administrator) return refuse("capabilities_fixed");
      const by = admin.value.member.member;
      return auth.write(by, (tx) => {
        exec(tx, sql`UPDATE ${MEMBERS} SET capabilities = ${JSON.stringify(capabilities)} WHERE member = ${member}`);
        recordEvent(auth, tx, member, "capabilities_set", by, JSON.stringify(capabilities));
        return accept({ member, capabilities });
      });
    }) ??
    // canon:szpcqh — A member is never deleted
    // canon:gxq6jx — Deactivating an administrator needs the removal vote
    // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
    provide(pkg, H.deactivateMember, args.deactivationArgs, async (ctx, { member, reason, seen }) => {
      const judge = (): Outcome<Actor, DeactivationCode> => {
        const by = custodial(ctx);
        if (!by.ok) return by;
        const target = auth.member(member);
        if (target === null) return refuse("member_absent");
        if (target.administrator) return refuse("administrator_needs_vote");
        return target.active ? by : refuse("status_unchanged");
      };
      const before = judge();
      if (!before.ok) return before;
      const first = await pausesOf(auth, ctx, member);
      if (!first.ok) return first;
      if (mustBeSeen(first.value) && seen !== first.value.seen) return refuse("pauses_unseen");
      // The readers answer in turn, so what one keeps may change while the other answers: a second reading that agrees
      // shows that nothing did.
      const pauses = await pausesOf(auth, ctx, member);
      if (!pauses.ok) return pauses;
      if (pauses.value.seen !== first.value.seen) return refuse("pauses_unseen");
      // The caller and the member are judged again, since either may have changed while the readers answered.
      const by = judge();
      if (!by.ok) return by;
      const deactivated = auth.write(by.value, (tx) => {
        // The instant lets credentials refuse what it issued the member before, presented or not meanwhile.
        exec(tx, sql`UPDATE ${MEMBERS} SET active = 0, deactivated_at = ${auth.now()} WHERE member = ${member}`);
        recordEvent(auth, tx, member, "deactivated", by.value, reason);
        return accept({ member, pauses: pauses.value });
      });
      if (deactivated.ok) await tellDeparture(auth, member);
      return deactivated;
    }) ??
    provide(pkg, H.memberPauses, args.memberArg, async (ctx, { member }) => {
      const by = custodial(ctx);
      if (!by.ok) return by;
      return auth.member(member) === null ? refuse("member_absent") : pausesOf(auth, ctx, member);
    }) ??
    provide(pkg, H.reactivateMember, args.memberArg, (ctx, { member }) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      const target = auth.member(member);
      if (target === null) return refuse("member_absent");
      if (target.active) return refuse("status_unchanged");
      const by = admin.value.member.member;
      return auth.write(by, (tx) => {
        exec(tx, sql`UPDATE ${MEMBERS} SET active = 1, administrator = 0 WHERE member = ${member}`);
        recordEvent(auth, tx, member, "reactivated", by);
        return accept({ member });
      });
    }) ??
    // canon:3praea — A member writes the label, an administrator the confirmation
    // canon:87rkyy — Expertise is declared by the member and confirmed by an administrator
    provide(pkg, H.declareExpertise, args.labelArg, (ctx, { label }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const member = session.value.member.member;
      const key = labelKey(label);
      if (expertiseEntries(auth, member, key).some((e) => e.event === "declared")) return refuse("expertise_declared");
      return auth.write(member, (tx) => {
        add(tx, EXPERTISE, {
          entry: auth.entry(),
          member,
          label,
          label_key: key,
          event: "declared",
          by: member,
          at: auth.now(),
        });
        return accept({ label, confirmations: [] });
      });
    }) ??
    // canon:cr8wwr — Confirmation of expertise gates nothing
    provide(pkg, H.confirmExpertise, args.memberAndLabel, (ctx, { member, label }) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      if (auth.member(member) === null) return refuse("member_absent");
      const key = labelKey(label);
      const held = expertiseOf(expertiseEntries(auth, member, key))[0];
      if (held === undefined) return refuse("expertise_absent");
      const by = admin.value.member.member;
      if (confirmedBy(held, by)) return refuse("expertise_confirmed");
      return auth.write(by, (tx) => {
        add(tx, EXPERTISE, {
          entry: auth.entry(),
          member,
          label: held.label,
          label_key: key,
          event: "confirmed",
          by,
          at: auth.now(),
        });
        return accept(expertiseOf(expertiseEntries(auth, member, key))[0] ?? held);
      });
    }) ??
    // canon:m4mjfe — Withdrawing a confirmation adds an entry; the original stays readable
    provide(pkg, H.withdrawConfirmation, args.memberAndLabel, (ctx, { member, label }) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      if (auth.member(member) === null) return refuse("member_absent");
      const key = labelKey(label);
      const held = expertiseOf(expertiseEntries(auth, member, key))[0];
      const by = admin.value.member.member;
      if (held === undefined || !confirmedBy(held, by)) return refuse("expertise_absent");
      return auth.write(by, (tx) => {
        add(tx, EXPERTISE, {
          entry: auth.entry(),
          member,
          label: held.label,
          label_key: key,
          event: "withdrawn",
          by,
          at: auth.now(),
        });
        return accept(expertiseOf(expertiseEntries(auth, member, key))[0] ?? held);
      });
    }) ??
    // canon:v1cqjq — A project owner may ask for a check by naming an expertise
    provide(pkg, H.membersWithExpertise, args.labelArg, (ctx, { label }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const rows = auth.rows(
        sql`SELECT DISTINCT e.member AS member FROM ${EXPERTISE} AS e JOIN ${MEMBERS} AS m ON m.member = e.member
          WHERE e.label_key = ${labelKey(label)} AND e.event = 'declared' AND m.active = 1 ORDER BY e.member`,
      );
      return accept(rows.map((row) => row.member as Actor));
    }) ??
    // canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
    provide(pkg, H.setPairingPublished, args.pairingArgs, (ctx, { member, published }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const target = auth.member(member);
      if (target === null) return refuse("member_absent");
      const caller = session.value.member;
      const own = caller.member === member;
      if (!own && !caller.administrator) return refuse("not_yours");
      const value = published ? 1 : 0;
      return auth.write(caller.member, (tx) => {
        exec(
          tx,
          own
            ? sql`UPDATE ${MEMBERS} SET pairing_member = ${value} WHERE member = ${member}`
            : sql`UPDATE ${MEMBERS} SET pairing_administrator = ${value} WHERE member = ${member}`,
        );
        const now = auth.member(member);
        return accept({ member, published: now === null ? published : pairingPublished(now) });
      });
    }) ??
    // canon:yxpsw8 — Setup asks who holds the hosting account and records it
    provide(pkg, H.recordHostingHolder, args.holderArg, (ctx, { holder }) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      const by = admin.value.member.member;
      return auth.write(by, (tx) => {
        add(tx, HOSTING, { entry: auth.entry(), holder, by, at: auth.now() });
        return accept({ holder });
      });
    }) ??
    // canon:2hqff5 — Administrator settings carry a card: who controls this copy
    provide(pkg, H.hostingHolder, args.noArgs, (ctx) => {
      const admin = auth.administrator(ctx);
      return admin.ok ? accept(hostingHolderOf(auth)) : admin;
    }) ??
    // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
    provide(pkg, H.memberFacts, args.memberArg, (ctx, { member }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const target = auth.member(member);
      if (target === null) return refuse("member_absent");
      const caller = session.value.member;
      return accept(factsOf(auth, target, caller.administrator || caller.member === member));
    }) ??
    // canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
    provide(pkg, H.ownFacts, args.noArgs, (ctx) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      return accept(factsOf(auth, session.value.member, true));
    }) ??
    provide(pkg, H.ownSettings, args.noArgs, (ctx) => {
      const session = auth.session(ctx);
      return session.ok ? accept(settingsOf(auth, session.value.member.member)) : session;
    }) ??
    provide(pkg, H.setOwnSettings, args.settingsArgs, (ctx, given) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const member = session.value.member.member;
      return auth.write(member, (tx) => {
        const now = { ...settingsOf(auth, member), ...given };
        exec(
          tx,
          sql`INSERT INTO ${MEMBER_SETTINGS} (member, language, pace, theme, sounds)
            VALUES (${member}, ${now.language}, ${now.pace}, ${now.theme}, ${now.sounds ? 1 : 0})
            ON CONFLICT (member) DO UPDATE SET language = excluded.language, pace = excluded.pace,
              theme = excluded.theme, sounds = excluded.sounds`,
        );
        return accept(now);
      });
    }) ??
    // canon:5eypw9 — Your account
    provide(pkg, H.membership, args.memberArg, (ctx, { member }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const target = auth.member(member);
      if (target === null) return refuse("member_absent");
      const caller = session.value.member;
      return caller.member === member || caller.administrator ? accept(membershipOf(target)) : refuse("not_yours");
    }) ??
    // canon:t9bwdt — The record shows handles
    provide(pkg, H.membersByHandle, args.beginningArgs, (ctx, { beginning, after, limit }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const applied = Math.min(limit, args.MEMBERS_LIMIT);
      const begins = beginning ?? "";
      const rows = auth.rows(
        sql`SELECT member FROM ${MEMBERS} WHERE active = 1 AND member > ${after ?? ""}
          AND substr(member, 1, length(${begins})) = ${begins} ORDER BY member LIMIT ${applied + 1}`,
      );
      const page = rows.slice(0, applied).map((row) => row.member as Actor);
      return accept({ members: page, limit: applied, more: rows.length > applied, after: page.at(-1) ?? null });
    })
  );
}

/** Tells the watcher, if one is registered, that a member was deactivated. What it fails at is its own to make good. */
async function tellDeparture(auth: Members, member: Actor): Promise<void> {
  try {
    await auth.departures?.(member);
  } catch {
    // The member has left either way, and whoever keeps something for them compares their latest deactivation.
  }
}

/** Whether the team has its founder, who may have come with a copy put back: no claim then makes another. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
const isFounded = (auth: Members): boolean =>
  auth.one(sql`SELECT 1 AS held FROM ${MEMBERS} WHERE founder = 1 LIMIT 1`) !== null;

// The install act is the composition root's, for whoever installs the copy or holds the hosting account.
const INSTALLER: Actor = (() => {
  const named = parseActor("installer");
  if (!named.ok) throw new TypeError("members: the installer is not a name");
  return named.value;
})();

/** Keeps the one-time password's digest while the claim is unspent. */
// canon:ghdev7 — The founder claims it with the one-time password and chooses their own password
export function keepClaim(auth: Members, oneTime: unknown): Outcome<true, "claim_spent" | "claim_secret_empty"> {
  if (typeof oneTime !== "string" || oneTime.trim() === "") return refuse("claim_secret_empty");
  const held = auth.one(sql`SELECT spent FROM ${CLAIM} WHERE slot = 1`);
  if (isFounded(auth) || (held !== null && Number(held.spent) === 1)) return refuse("claim_spent");
  return auth.write(INSTALLER, (tx) => {
    exec(
      tx,
      sql`INSERT INTO ${CLAIM} (slot, digest, spent) VALUES (1, ${digestOf(oneTime)}, 0)
        ON CONFLICT (slot) DO UPDATE SET digest = excluded.digest`,
    );
    return accept(true as const);
  });
}
