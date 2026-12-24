// One member as an administrator has them: where they came from, and every act on them. It opens beneath their row on
// Members, and is the page that their name leads to.

import { codeWord } from "@civicsmith/edge-words";
import type {
  AdditionStanding,
  Capability,
  Expertise,
  InvitationEntry,
  RemovalStanding,
  RosterEntry,
  WorkingCapability,
} from "@civicsmith/kernel-authority";
import type { KeyEntry } from "@civicsmith/kernel-credentials";
import type { IdentitySettings } from "@civicsmith/slice-public-read";
import {
  act,
  called,
  empty,
  facts,
  field,
  gap,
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
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { done, handed, line, memberNamed, orNull, space } from "./parts.ts";

type Projects = readonly Reading<Answer<"projectStanding">>[];
/** What an administrator's screen reads. */
export type AdministratorReads = {
  readonly roster: { readonly given: readonly RosterEntry[]; readonly each: Projects };
  readonly keys: readonly KeyEntry[];
  readonly invitations: readonly InvitationEntry[];
  readonly identity: IdentitySettings;
  /** What pauses if the member asked about leaves. */
  readonly pauses: { readonly given: Answer<"memberPauses">; readonly each: Projects };
};
/** What the acts on a member answered, which no read gives again. */
export type MemberMemory = {
  readonly reset: { readonly member: string; readonly link: string; readonly lapses: string } | null;
  /** How the addition and the removal of an administrator stood after this administrator's own word, by the member. */
  readonly additions: Readonly<Record<string, AdditionStanding>>;
  readonly removals: Readonly<Record<string, RemovalStanding>>;
  /** The member whose leaving is being looked at. */
  readonly leaving: string | null;
};
/** The screen, as far as one member's part needs it. */
export type Administering = Pick<ScreenView<unknown, MemberMemory>, "me" | "memory" | "remember"> & {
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
/** The boxes for what somebody may do, none ticked but those the record holds already. */
export const mayDo = (name: string, holds: readonly Capability[] = []): View =>
  field({
    name,
    label: "screen.setup.may",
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

/** Who has still to agree to an addition, by their handles. */
export const awaited = (addition: AdditionStanding, says: ViewPart): View =>
  together(paragraph(says), list(addition.outstanding.map((one) => memberNamed(one))));

/** How many votes take an administrator away: more than half of all, whoever faces it counted among them and not voting. */
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
export const votesFor = (administrators: number): { readonly needed: number; readonly eligible: number } => ({
  needed: Math.floor(administrators / 2) + 1,
  eligible: administrators - 1,
});
/** Those votes in words, for the number of administrators there are. */
export function votesSaid(administrators: number): View {
  const { needed, eligible } = votesFor(administrators);
  return needed > eligible
    ? said({ key: "screen.members.votes-never", values: { count: administrators } })
    : said({ key: "screen.members.votes", values: { count: administrators, needed, eligible } });
}

function administering({ me, memory, remember }: Administering, one: RosterEntry, administrators: number): View {
  const { member: who, administrator } = one;
  const addition = memory.additions[who];
  const removal = memory.removals[who];
  if (!administrator)
    return subsection(
      "screen.members.administering",
      layout("note", said(administrators > 1 ? "screen.members.endorse-all" : "screen.members.endorse-alone")),
      addition === undefined || addition.outstanding.length === 0
        ? null
        : awaited(addition, said("screen.members.endorse-awaits")),
      act(OPS.endorseAdministrator, {
        args: () => ({ candidate: { member: who } }),
        then: ({ written: now }) => remember({ additions: { ...memory.additions, [who]: now } }),
      }),
    );
  if (who === me?.member)
    return subsection(
      "screen.members.administering",
      // canon:2yqzb2 — Only the last administrator may not step down
      administrators > 1
        ? act(OPS.stepDown, { args: () => ({}) })
        : layout("note", said("screen.members.last-administrator")),
    );
  return subsection(
    "screen.members.administering",
    layout("note", votesSaid(administrators)),
    removal === undefined
      ? null
      : done("screen.members.vote-counted", said({ key: "screen.members.vote-stands", values: removal })),
    act(OPS.voteAdministratorRemoval, {
      // canon:xnd1m9 — A removal is recorded with the deciders and a reason
      reason: "asked",
      args: ({ reason }) => ({ member: who, reason }),
      then: ({ written: { votes, needed } }) =>
        remember({ removals: { ...memory.removals, [who]: { votes, needed, removed: false } } }),
    }),
  );
}

// ---- leaving, and coming back ----

const projectNamed = (project: string, standings: Projects): View => {
  const held = standings.find((one) => one.is === "read" && one.value.project === project);
  const name = held?.is === "read" ? called(held.value.name) : said("screen.ties.a-project");
  return thing({ kind: "project", id: project, name, card: [name] });
};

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

function membership(view: Administering, { member: who, active, administrator }: RosterEntry): View {
  const { memory, remember } = view;
  return subsection(
    "screen.members.membership",
    // canon:szpcqh — A member is never deleted
    layout("note", said(active ? "screen.members.never-deleted" : "screen.members.left-says")),
    !active
      ? act(OPS.reactivateMember, { args: () => ({ member: who }) })
      : administrator
        ? // canon:gxq6jx — Deactivating an administrator needs the removal vote
          layout("note", said("screen.members.leaves-by-vote"))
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

function wayBackIn(view: Administering, who: string): View {
  const { memory, remember } = view;
  const made = memory.reset?.member === who ? memory.reset : null;
  return subsection(
    "screen.members.way-back-in",
    layout("note", said("screen.members.reset-says")),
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

// ---- the whole ----

/** How a member came to be one. */
const cameBy = ({ through, invitedBy }: RosterEntry): View =>
  through === null
    ? quiet(said("screen.members.not-recorded"))
    : together(
        said(codeWord("authority", through)),
        invitedBy === null ? null : [called(" · "), said("screen.members.invited-by"), space, memberNamed(invitedBy)],
      );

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
      ["screen.members.cover", cover === null ? gap("withheld") : called(cover)],
      ["screen.members.came", cameBy(one)],
      [
        "screen.members.projects",
        projects.length === 0
          ? quiet(said("screen.members.projects-none"))
          : line(...projects.map((id) => projectNamed(id, roster.is === "read" ? roster.value.each : []))),
      ],
    ]),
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
    active ? wayBackIn(view, who) : null,
    active ? administering(view, one, administrators) : null,
    membership(view, one),
  );
}
