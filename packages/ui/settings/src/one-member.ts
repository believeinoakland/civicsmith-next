// One member as an administrator has them: where they came from, and every act on them. It opens beneath their row on
// Members, and is the page that their name leads to.

import { codeWord } from "@civicsmith/edge-words";
import type {
  AdministratorBallot,
  Capability,
  Expertise,
  InvitationEntry,
  RosterEntry,
  WorkingCapability,
} from "@civicsmith/kernel-authority";
import type { AdministratorLinkUsed, KeyEntry } from "@civicsmith/kernel-credentials";
import type { IdentitySettings } from "@civicsmith/slice-public-read";
import {
  act,
  called,
  empty,
  expunged,
  facts,
  field,
  form,
  identifier,
  layout,
  list,
  moment,
  type Phrase,
  paragraph,
  press,
  quiet,
  type Reading,
  row,
  type ScreenView,
  said,
  state,
  strong,
  subsection,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { asked, done, handed, line, memberNamed, orNull, projectNamed, type Standings, space } from "./parts.ts";
import { type TiesRead, theirTies } from "./ties.ts";

/** What an administrator's screen reads. */
export type AdministratorReads = {
  readonly roster: { readonly given: readonly RosterEntry[]; readonly each: Standings };
  readonly keys: readonly KeyEntry[];
  readonly invitations: readonly InvitationEntry[];
  readonly identity: IdentitySettings;
  /** The open votes on who administers. */
  readonly ballots: readonly AdministratorBallot[];
  /** The links by an administrator that were used lately, on anybody's account. */
  readonly linksUsed: readonly AdministratorLinkUsed[];
  /** The ties of the member whose page this is, or whose were asked for. */
  readonly ties: TiesRead;
  /** What pauses if the member asked about leaves. */
  readonly pauses: { readonly given: Answer<"memberPauses">; readonly each: Standings };
};
/** What the acts on a member answered, which no read gives again. */
export type MemberMemory = {
  readonly reset: { readonly member: string; readonly link: string; readonly lapses: string } | null;
  /** The member whose leaving is being looked at. */
  readonly leaving: string | null;
  /** The member whose ties were asked for in the roster. */
  readonly ties: string | null;
  /** Who stopped being an administrator by a vote given on this visit. */
  readonly removed: string | null;
};
/** The screen, as far as one member's part needs it. */
export type Administering = Pick<ScreenView<unknown, MemberMemory>, "address" | "me" | "memory" | "remember"> & {
  readonly readings: { readonly [K in keyof AdministratorReads]?: Reading<AdministratorReads[K] | undefined> };
};
/** A reading that is asked for whoever is shown it. */
export const read = <K extends keyof AdministratorReads>(
  { readings }: Pick<Administering, "readings">,
  name: K,
): Reading<AdministratorReads[K]> => (readings[name] ?? { is: "waiting" }) as Reading<AdministratorReads[K]>;

/** What a member is in the team, in a word. */
export const standing = ({ active, administrator }: Pick<RosterEntry, "active" | "administrator">): Phrase =>
  !active ? "screen.members.left" : administrator ? "screen.members.administrator" : "screen.members.member";

// ---- what a member may do ----

export const WORKING: readonly WorkingCapability[] = ["contribute", "publish", "create_projects"];
export const capabilitiesTicked = (all: readonly string[]): readonly WorkingCapability[] =>
  WORKING.filter((one) => all.includes(one));
/** The boxes for what somebody may do: those the record holds are ticked, and for somebody not yet a member contributing,
 *  which is the default of an invitation, to be seen and changed before it is made. */
// canon:bx2yc3 — What they may do
// canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
export const mayDo = (name: string, holds: readonly Capability[] = ["contribute"]): View =>
  field({
    name,
    label: "screen.setup.may",
    help: "screen.setup.may-help",
    takes: { any: WORKING.map((one) => ({ value: one, words: said(codeWord("authority", one)) })) },
    choices: "plain",
    held: holds,
  });
export const maySaid = ({
  active,
  administrator,
  capabilities,
}: Pick<RosterEntry, "active" | "administrator" | "capabilities">): View => {
  if (!active) return quiet(said("screen.members.may-nothing"));
  if (administrator) return said("screen.members.may-all");
  const may = WORKING.filter((one) => capabilities.includes(one));
  return may.length === 0
    ? quiet(said("screen.members.may-read"))
    : line(...may.map((one) => said(codeWord("authority", one))));
};

// ---- expertise ----

export const isConfirmed = ({ confirmations }: Expertise): boolean =>
  confirmations.some(({ withdrawnAt }) => withdrawnAt === null);

/** What a member says they are skilled in, and who stands behind it; what was taken back stays in sight. */
// canon:3praea — A member writes the label, an administrator the confirmation
// canon:m4mjfe — Withdrawing a confirmation adds an entry; the original stays readable
const expertiseRow = (me: string | null, of: string, one: Expertise): View => {
  const { label, confirmations } = one;
  const mine = confirmations.some(({ by, withdrawnAt }) => by === me && withdrawnAt === null);
  return row({
    key: label,
    mark: withIcon(isConfirmed(one) ? "accepted" : "subject"),
    words: [
      strong(written(label)),
      space,
      tag(isConfirmed(one) ? "screen.members.confirmed" : "screen.members.declared"),
    ],
    beneath:
      confirmations.length === 0
        ? null
        : line(
            ...confirmations.flatMap(({ by, at, withdrawnBy, withdrawnAt }) => [
              together(said({ key: "screen.members.confirmed-by", values: { member: by } }), space, moment(at)),
              withdrawnAt === null
                ? null
                : together(
                    said({ key: "screen.members.unconfirmed-by", values: { member: withdrawnBy ?? "" } }),
                    space,
                    moment(withdrawnAt),
                  ),
            ]),
          ),
    end: mine
      ? act(OPS.withdrawConfirmation, { args: () => ({ member: of, label }) })
      : act(OPS.confirmExpertise, { args: () => ({ member: of, label }) }),
  });
};

// ---- their signing keys ----

const STANDS = { pending: "attention", approved: "good", revoked: "plain" } as const;
/** The end of a key's public half, by which people tell one from another. */
const ENDING = 8;

/** A key as an administrator has it: whose act registered it, whether a signature under it would be accepted now and why
 *  not, and approving or revoking it, also one that its own member revoked. */
// canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
const keyRow = ({ key, kind, member, status, registeredBy, at, accepted, why }: KeyEntry, active: boolean): View => {
  const setting = (to: "approved" | "revoked", label: Phrase): View =>
    act(OPS.setKeyStatus, { key: to, label, args: () => ({ member, key, status: to }) });
  return row({
    key,
    mark: withIcon("signed"),
    words: [
      strong(said(codeWord("credentials", kind))),
      space,
      tag(codeWord("credentials", status), { as: STANDS[status] }),
    ],
    beneath: line(
      together(said("screen.account.key-ending"), space, identifier(key.replace(/=+$/, "").slice(-ENDING))),
      together(
        said(
          registeredBy === member
            ? "screen.members.key-by-self"
            : { key: "screen.account.key-registered-by", values: { member: registeredBy } },
        ),
        space,
        moment(at),
      ),
      accepted
        ? said("screen.members.key-signs")
        : why === null
          ? undetermined(said("screen.members.key-untold"))
          : said(codeWord("credentials", why)),
    ),
    end: layout(
      "acts",
      status === "approved" || !active
        ? null
        : setting("approved", status === "pending" ? "screen.members.key-approve" : "screen.members.key-again"),
      status === "revoked" ? null : setting("revoked", "screen.members.key-revoke"),
    ),
  });
};

// ---- administering ----

/** How many votes take an administrator away: more than half of all, whoever it is about counted and voting too; `null`
 *  where there is one, whom no vote removes. */
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
// canon:x2qz0s — With two administrators, removing one takes both
// canon:2yqzb2 — Only the last administrator may not step down
export const votesFor = (administrators: number): number | null =>
  administrators > 1 ? Math.floor(administrators / 2) + 1 : null;
/** Those votes in words, for the number of administrators there are. */
export function votesSaid(administrators: number): View {
  const needed = votesFor(administrators);
  return needed === null
    ? said("screen.members.votes-never")
    : said({ key: "screen.members.votes", values: { count: administrators, needed } });
}

/** An open vote on who administers: who began it, who has acted, and for whom it waits; of a removal also the reason
 *  given, or that it was removed for good. It reads as the one on a project's owners does. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
export function waiting(ballot: AdministratorBallot): View {
  const { by, tally } = ballot;
  const { acted, awaited, needed } = tally;
  const isRemoval = ballot.kind === "administrator_removal";
  const named = (all: readonly string[]): View =>
    together(...all.map((one, at) => (at === 0 ? memberNamed(one) : [called(", "), memberNamed(one)])));
  return layout(
    "note",
    said({
      key: isRemoval ? "screen.members.removal-open" : "screen.members.addition-open",
      values: { by, member: whoseBallot(ballot), acted: acted.length, needed },
    }),
    space,
    line(
      acted.length === 0
        ? null
        : together(said(isRemoval ? "screen.project.owner-voted" : "screen.project.owner-agreed"), space, named(acted)),
      awaited.length === 0
        ? null
        : together(
            said(acted.length >= needed ? "screen.project.owner-again" : "screen.project.owner-awaits"),
            space,
            named(awaited),
          ),
    ),
    isRemoval
      ? layout(
          "small",
          said("screen.project.owner-why"),
          space,
          ballot.reason === null ? expunged : written(ballot.reason),
        )
      : null,
  );
}
/** Whom an open vote is about: a member, or the cover of somebody to be invited. */
export const whoseBallot = (ballot: AdministratorBallot): string =>
  ballot.kind === "administrator_removal"
    ? ballot.member
    : "member" in ballot.candidate
      ? ballot.candidate.member
      : ballot.candidate.cover;

/** The open vote on a member, and the act on it where it is still the reader's to make: none is open, or it waits for
 *  them. On themself they vote only where a vote is open, since stepping down does the same alone and at once. */
function voting(view: Administering, { member: who, administrator }: RosterEntry): View {
  const isSelf = who === view.me?.member;
  return state(read(view, "ballots"), (all) => {
    const open = all.find((one) =>
      one.kind === "administrator_removal"
        ? one.member === who
        : "member" in one.candidate && one.candidate.member === who,
    );
    const mayAct = open === undefined ? !isSelf : open.tally.awaited.some((one) => one === view.me?.member);
    return together(
      open === undefined ? null : waiting(open),
      administrator ? layout("note", said("screen.members.removal-hosting")) : null,
      isSelf && open !== undefined && mayAct ? layout("note", said("screen.members.stop-administering-says")) : null,
      !mayAct
        ? null
        : administrator
          ? act(OPS.voteAdministratorRemoval, {
              ...(isSelf && { label: "screen.members.stop-administering" as const }),
              // canon:z6c0h1 — Removing an administrator also means replacing the hosting credential
              then: ({ written: { removed } }) => (removed ? view.remember({ removed: who }) : undefined),
              // canon:xnd1m9 — A removal is recorded with the deciders and a reason
              reason: "asked",
              args: ({ reason }) => ({ member: who, reason }),
            })
          : // Whoever is asked is told first (`linksUsed`).
            read(view, "linksUsed").is !== "read"
            ? null
            : act(OPS.endorseAdministrator, { args: () => ({ candidate: { member: who } }) }),
    );
  });
}

/** Each link by an administrator that was used lately on the account of a member who may be made one, with who made it and
 *  when it was used. It stops nothing: the act of agreeing waits only until this is read (`voting`). */
// canon:xr00fe — A later administrator needs the endorsement of every existing one
const linksUsed = (view: Administering, who: string): View =>
  state(read(view, "linksUsed"), (all) => {
    const theirs = all.filter(({ member }) => member === who);
    return theirs.length === 0
      ? null
      : together(
          list(
            theirs.map(({ by, at }) =>
              together(said({ key: "screen.members.link-used", values: { member: by } }), space, moment(at)),
            ),
          ),
          paragraph(said({ key: "screen.members.link-used-ask", values: { member: who } })),
        );
  });

/** What is still to be done once a vote has removed an administrator, since they may still hold the hosting account. */
// canon:z6c0h1 — Removing an administrator also means replacing the hosting credential
export const removedSaid = (member: string): View =>
  done({ key: "screen.members.removed", values: { member } }, said("screen.members.removed-hosting"));

function administering(view: Administering, one: RosterEntry, administrators: number): View {
  if (!one.administrator)
    return subsection(
      "screen.members.administering",
      view.memory.removed === one.member ? removedSaid(one.member) : null,
      layout("note", said(administrators > 1 ? "screen.members.endorse-all" : "screen.members.endorse-alone")),
      linksUsed(view, one.member),
      voting(view, one),
    );
  // canon:2yqzb2 — Only the last administrator may not step down
  if (administrators < 2)
    return subsection("screen.members.administering", layout("note", said("screen.members.last-administrator")));
  return subsection(
    "screen.members.administering",
    // canon:6gpj97 — Removing an administrator takes a majority of all administrators
    layout("note", one.founder ? said("screen.members.founder-stays") : votesSaid(administrators)),
    one.founder ? null : voting(view, one),
    one.member === view.me?.member ? act(OPS.stepDown, { args: () => ({}) }) : null,
  );
}

// ---- leaving, and coming back ----

/** What pauses if a member leaves, and what they alone can open, shown before anybody can deactivate them. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
function leaving(view: Administering, who: string): View {
  const reason = `why-${who}`;
  return state(read(view, "pauses"), ({ given, each: standings }) => {
    const { items, withheld, unread, confidential, seen } = given;
    return together(
      items.length === 0 && !withheld && unread.length === 0
        ? paragraph(said("screen.members.pauses-nothing"))
        : together(
            paragraph(said("screen.members.pauses")),
            list([
              ...items.map(({ kind, project }) =>
                line(said(codeWord("authority", kind)), project === null ? null : projectNamed(project, standings)),
              ),
              ...(withheld ? [said("screen.members.pauses-withheld")] : []),
              ...unread.map((kind) =>
                line(said(codeWord("authority", kind)), undetermined(said("screen.members.pauses-unread"))),
              ),
            ]),
          ),
      confidential === null
        ? paragraph(said("screen.members.confidential"), space, undetermined(said("screen.members.pauses-unread")))
        : confidential === 0
          ? null
          : paragraph(said({ key: "screen.members.confidential-held", values: { count: confidential } })),
      field({
        name: reason,
        label: "screen.members.why-leaves",
        help: "screen.members.why-leaves-help",
        takes: "lines",
        most: 2000,
        ownWords: true,
      }),
      act(OPS.deactivateMember, {
        args: ({ typed }) => ({ member: who, reason: orNull(typed(reason)), seen }),
        then: () => view.remember({ leaving: null }),
      }),
    );
  });
}

function membership(view: Administering, { member: who, active, administrator, founder }: RosterEntry): View {
  const { memory, remember } = view;
  return subsection(
    "screen.members.membership",
    // canon:szpcqh — A member is never deleted
    layout("note", said(active ? "screen.members.never-deleted" : "screen.members.left-says")),
    !active
      ? act(OPS.reactivateMember, { args: () => ({ member: who }) })
      : administrator
        ? // canon:gxq6jx — Deactivating an administrator needs the removal vote
          layout("note", said(founder ? "screen.members.founder-leaves" : "screen.members.leaves-by-vote"))
        : memory.leaving === who
          ? leaving(view, who)
          : press({
              label: "screen.members.look-at-leaving",
              means: "screen.members.look-at-leaving-means",
              tone: "quiet",
              does: () => remember({ leaving: who }),
            }),
  );
}

// ---- getting back in ----

// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
// canon:dn5rkf — A reset link that an administrator makes for another administrator works only for the one who lost their password
function wayBackIn(view: Administering, { member: who, administrator }: RosterEntry): View {
  const { memory, remember } = view;
  const made = memory.reset?.member === who ? memory.reset : null;
  return subsection(
    "screen.members.way-back-in",
    layout("note", said("screen.members.reset-says")),
    who === view.me?.member
      ? null
      : layout(
          "note",
          said({
            key: administrator ? "screen.members.reset-other" : "screen.members.reset-codes",
            values: { member: who },
          }),
        ),
    made === null
      ? null
      : handed(
          read(view, "identity"),
          "password_reset",
          made.link,
          said("screen.members.reset-made"),
          space,
          said("screen.members.works-until"),
          space,
          moment(made.lapses),
        ),
    layout(
      "acts",
      act(OPS.issueResetLink, {
        args: () => ({ member: who }),
        then: ({ written: { link, lapses } }) => remember({ reset: { member: who, link, lapses } }),
      }),
      act(OPS.withdrawResetLink, {
        tone: "quiet",
        label: "screen.members.reset-withdraw",
        args: () => ({ member: who }),
        then: () => remember({ reset: null }),
      }),
    ),
  );
}

// ---- their ties ----

/** The ties a member declared, asked for one member at a time. */
// canon:656s3h — Your ties
// canon:ttfbje — A member's ties are seen by that member and by administrators
const tiesOf = ({ address, memory, readings, remember }: Administering, who: string): View =>
  together(
    layout("note", said("screen.members.ties-says")),
    who === (address.subject ?? memory.ties)
      ? theirTies(asked(readings.ties))
      : press({
          label: "screen.members.ties-show",
          means: "screen.members.ties-show-means",
          tone: "quiet",
          does: () => remember({ ties: who }),
        }),
  );

// ---- the whole ----

/** How a member came to be one. */
const cameBy = ({ through, invitedBy }: RosterEntry): View =>
  through === null
    ? quiet(said("screen.members.not-recorded"))
    : together(
        said(codeWord("authority", through)),
        invitedBy === null ? null : [called(" · "), said("screen.members.invited-by"), space, memberNamed(invitedBy)],
      );

/** Giving a cover to a member who has none here, as after a reduced copy was put back. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
function givingCover(who: string): View {
  const name = `cover-${who}`;
  return subsection(
    "screen.members.cover-give",
    form(
      layout("note", said("screen.members.cover-give-before")),
      field({ name, label: "screen.members.cover-ask", help: "screen.members.cover-give-means", takes: "line" }),
      act(OPS.giveCover, {
        key: who,
        args: ({ typed }) =>
          typed(name).trim() === ""
            ? { missing: "screen.setup.cover-needed" }
            : { member: who, cover: typed(name).trim() },
      }),
    ),
  );
}

/** Everything an administrator is told of a member, and may do. */
// canon:3k91tn — Members
// canon:05dwjr — A row's name opens a panel beneath it: where it came from, what is undetermined, and every act on that row
export function oneMember(view: Administering, one: RosterEntry, administrators: number): View {
  const { member: who, active, administrator, capabilities, cover, expertise, projects } = one;
  const roster = read(view, "roster");
  const may = `may-${who}`;
  return together(
    facts([
      ["screen.members.is", said(standing(one))],
      // canon:0p9vnr — Names and the roster
      ["screen.members.cover", cover === null ? quiet(said("screen.members.cover-none")) : called(cover)],
      ["screen.members.came", cameBy(one)],
      [
        "screen.members.projects",
        projects.length === 0
          ? quiet(said("screen.members.projects-none"))
          : line(...projects.map((id) => projectNamed(id, roster.is === "read" ? roster.value.each : []))),
      ],
    ]),
    active && cover === null ? givingCover(who) : null,
    subsection(
      "screen.members.may",
      !active || administrator
        ? paragraph(maySaid(one))
        : together(
            mayDo(may, capabilities),
            act(OPS.setCapabilities, {
              label: "screen.members.may-save",
              args: ({ ticked }) => ({ member: who, capabilities: capabilitiesTicked(ticked(may)) }),
            }),
          ),
    ),
    subsection("screen.members.ties", tiesOf(view, who)),
    subsection(
      "screen.members.expertise",
      expertise.length === 0
        ? empty("screen.members.expertise-none")
        : layout("sheet", ...expertise.map((label) => expertiseRow(view.me?.member ?? null, who, label))),
    ),
    subsection(
      "screen.members.keys",
      state(read(view, "keys"), (all) => {
        const theirs = all.filter(({ member }) => member === who);
        return theirs.length === 0
          ? empty("screen.members.keys-none")
          : together(
              layout("sheet", ...theirs.map((key) => keyRow(key, active))),
              layout("note", said("screen.members.keys-when")),
            );
      }),
    ),
    active ? wayBackIn(view, one) : null,
    active ? administering(view, one, administrators) : null,
    membership(view, one),
  );
}
