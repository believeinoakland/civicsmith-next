// The members. An administrator has the roster, with every act on a member in that member's row, and below it whom to
// invite and how; any other member looks a member up by their handle.

import { codeWord } from "@civicsmith/edge-words";
import type {
  AdditionStanding,
  AdministratorBallot,
  InvitationEntry,
  InvitationMade,
  MemberFacts,
  RosterEntry,
} from "@civicsmith/kernel-authority";
import type { KeyEntry } from "@civicsmith/kernel-credentials";
import {
  type Ask,
  act,
  called,
  each,
  empty,
  facts,
  field,
  figure,
  fold,
  form,
  heading,
  layout,
  link,
  list,
  look,
  moment,
  type Phrase,
  paragraph,
  press,
  quiet,
  type Reading,
  type RowParts,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  searchBox,
  section,
  state,
  strong,
  table,
  tag,
  together,
  toKeep,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  type AdministratorReads,
  capabilitiesTicked,
  isConfirmed,
  type MemberMemory,
  mayDo,
  maySaid,
  oneMember,
  read,
  removedSaid,
  standing,
  votesFor,
  votesSaid,
  waiting,
  whoseBallot,
} from "./one-member.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, asked, done, handed, line, memberNamed, space, type Turned, turning, waysTo } from "./parts.ts";
import { tiesAsked } from "./ties.ts";

type Reads = Partial<AdministratorReads> & {
  /** The member asked about, as every member may see them. */
  readonly facts?: MemberFacts;
};
/** Links and a key made on this visit, each answered this once; and how many people were invited, so that the next
 *  one's fields begin blank. */
type Memory = MemberMemory & {
  readonly invitation: string | null;
  readonly invited: number;
  readonly administrator: Answer<"endorseAdministrator"> | null;
  /** What agreeing to an open proposal of somebody not yet a member answered. */
  readonly agreed: Answer<"endorseAdministrator"> | null;
  readonly joinLink: string | null;
  readonly websiteKey: string | null;
  readonly ended: Phrase | null;
  readonly past: Turned;
};
type Members = ScreenView<Reads, Memory>;

/** The most invitations that are no longer open shown at once. */
const PAGE = 20;

// ---- the roster ----

const names = ({ member, active, administrator, founder }: MemberFacts): View =>
  together(
    memberNamed(member, said(standing({ active, administrator }))),
    active && administrator ? [space, tag("screen.members.administrator", { as: "strong" })] : null,
    founder ? [space, tag("screen.members.founder")] : null,
    active ? null : [space, tag("screen.members.left", { as: "faint" })],
  );

const expertiseSaid = ({ expertise }: MemberFacts): View =>
  expertise.length === 0
    ? quiet(said("screen.members.expertise-none"))
    : line(
        ...expertise.map((one) =>
          together(
            written(one.label),
            space,
            tag(isConfirmed(one) ? "screen.members.confirmed" : "screen.members.declared"),
          ),
        ),
      );

/** How a member's keys stand, in a word: one that waits for an administrator before one that signs. */
const keysSaid = (keys: Reading<readonly KeyEntry[]>, who: string): View =>
  state(keys, (all) => {
    const theirs = all.filter(({ member }) => member === who);
    return theirs.some(({ status }) => status === "pending")
      ? tag("screen.members.key-waits", { as: "attention" })
      : theirs.some(({ accepted }) => accepted)
        ? tag("screen.members.key-signs", { as: "good" })
        : quiet(said("screen.members.key-none"));
  });

// canon:be8w1b — A table's rows are acted on where they are
const roster = (view: Members, all: readonly RosterEntry[], administrators: number): View =>
  table({
    name: "roster",
    rows: all,
    key: ({ member }) => member,
    columns: [
      { heading: "screen.members.member", cell: names, sortedBy: ({ member }) => member },
      {
        heading: "screen.members.cover",
        means: "screen.members.cover-means",
        cell: ({ cover }) => (cover === null ? quiet(said("screen.members.cover-none")) : called(cover)),
      },
      { heading: "screen.members.may", cell: maySaid },
      { heading: "screen.members.expertise", cell: expertiseSaid },
      { heading: "screen.members.keys", cell: ({ member }) => keysSaid(read(view, "keys"), member) },
    ],
    panel: (one) => oneMember(view, one, administrators),
  });

// ---- the open votes on who administers ----

/** Every vote that is open on who administers, the oldest first, for whoever has voted already too; nothing where none is.
 *  One on a member is acted on in their row; a proposal of somebody not yet a member, here, where the link is handed over
 *  that the last one's word makes. */
// canon:3k91tn — Members
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
const openVotes = (view: Members): View =>
  together(
    state(read(view, "ballots"), (all) =>
      all.length === 0
        ? null
        : section("screen.members.votes-open", layout("sheet", ...all.map((one) => row(ballotRow(view, one))))),
    ),
    view.memory.agreed?.invitation ? linkMade(view, view.memory.agreed.invitation) : null,
  );
const ballotRow = (view: Members, one: AdministratorBallot): RowParts => {
  const who = whoseBallot(one);
  const isMember = one.kind === "administrator_removal" || "member" in one.candidate;
  const made = read(view, "invitations");
  // canon:zypght — An administrator's unused invitation stops working once somebody else becomes an administrator
  const stopped =
    !isMember && made.is === "read" && made.value.some((invited) => hasStopped(invited) && invited.cover === who);
  return {
    key: `${one.kind}-${isMember}-${who}`,
    mark: withIcon("clock"),
    words: strong(isMember ? memberNamed(who) : called(who)),
    end:
      isMember || !one.tally.awaited.some((name) => name === view.me?.member)
        ? null
        : act(OPS.endorseAdministrator, {
            key: who,
            label: "screen.members.administrator-invite",
            args: () => ({ candidate: { cover: who } }),
            then: ({ written: standing }) => view.remember({ agreed: standing }),
          }),
    says: together(waiting(one), stopped ? layout("small", said("screen.members.link-dead")) : null),
  };
};

// ---- invitations ----

/** Whether it was to make an administrator and is over unused before its time: withdrawn, or by somebody else's becoming
 *  one, which the record doesn't tell apart here. */
const hasStopped = ({ administrator, state: stands }: Pick<InvitationEntry, "administrator" | "state">): boolean =>
  administrator && stands === "withdrawn";

const invitationRow = ({
  invitation,
  cover,
  through,
  invitedBy,
  capabilities,
  administrator,
  madeAt,
  expiresAt,
  state: stands,
  member,
}: InvitationEntry): RowParts => ({
  key: invitation,
  mark: withIcon(stands === "used" ? "accepted" : "clock"),
  words: [
    strong(called(cover)),
    space,
    hasStopped({ administrator, state: stands })
      ? tag("screen.members.invitation-stopped")
      : tag(codeWord("authority", stands)),
    member === null ? null : [space, said("screen.members.joined-as"), space, memberNamed(member)],
  ],
  beneath: line(
    together(
      said(codeWord("authority", through)),
      space,
      said("screen.members.invited-by"),
      space,
      memberNamed(invitedBy),
    ),
    moment(madeAt),
    maySaid({ active: true, administrator, capabilities }),
    stands === "open" ? together(said("screen.members.works-until"), space, moment(expiresAt)) : null,
  ),
  says: hasStopped({ administrator, state: stands })
    ? layout("small", said("screen.members.invitation-stopped-says"))
    : null,
  end: stands === "open" ? act(OPS.withdrawInvitation, { args: () => ({ invitation }) }) : null,
});

/** The invitations nobody has used yet, each to be withdrawn; and the rest, newest first. */
// canon:xegkes — A website invitation expires after seven days and can be withdrawn
const invitations = (view: Members): View =>
  state(read(view, "invitations"), (all) => {
    const newest = all.toReversed();
    const [open, past] = [newest.filter((one) => one.state === "open"), newest.filter((one) => one.state !== "open")];
    const from = Number(view.memory.past.at(-1) ?? 0);
    const next = from + PAGE < past.length ? String(from + PAGE) : null;
    return together(
      open.length === 0
        ? empty("screen.members.invitations-none")
        : layout("sheet", ...open.map((one) => row(invitationRow(one)))),
      past.length === 0
        ? null
        : fold(
            "past-invitations",
            "screen.members.invitations-past",
            together(
              layout("sheet", ...past.slice(from, from + PAGE).map((one) => row(invitationRow(one)))),
              turning("past-invitations", view.memory.past, next, (to) => view.remember({ past: to })),
            ),
          ),
    );
  });

// canon:x29w33 — A cover is required and assigned at invitation
// canon:rj5yxh — Civicsmith sends no email
const inviting = (view: Members): View => {
  const { memory, remember } = view;
  const [cover, may] = [`cover-${memory.invited}`, `may-invited-${memory.invited}`];
  return section(
    "screen.members.invite",
    form(
      field({ name: cover, label: "screen.members.cover-ask", help: "screen.members.cover-help", takes: "line" }),
      mayDo(may),
      act(OPS.inviteMember, {
        label: "screen.members.invite-make",
        tone: "primary",
        args: ({ typed, ticked }) =>
          typed(cover).trim() === ""
            ? { missing: "screen.setup.cover-needed" }
            : { cover: typed(cover).trim(), capabilities: capabilitiesTicked(ticked(may)) },
        then: ({ written: { secret } }) => remember({ invitation: secret, invited: memory.invited + 1 }),
      }),
      memory.invitation === null
        ? layout("note", said("screen.members.invite-says"))
        : handed(read(view, "identity"), "invitation", memory.invitation, said("screen.setup.link-made")),
    ),
  );
};

const capField = (name: string): View =>
  field({ name, label: "screen.setup.cap", help: "screen.setup.cap-help", takes: "number" });

/** Letting people in without an administrator each time: by one link, or by a key that the team's website holds. Nothing
 *  tells whether either is in use now, so each can be ended whatever was made here. */
// canon:je0x6v — An administrator may enable one reusable join link
// canon:waw3dw — An administrator may create a website key
// canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
const throughWebsite = (view: Members): View => {
  const { memory, remember } = view;
  return section(
    "screen.members.by-themselves",
    together(
      layout("note", said("screen.members.by-themselves-says")),
      // canon:cxqzk2 — Enabling the key or link warns once that anyone let through sees shared work
      layout("note", said("screen.setup.let-in-sees")),
      memory.ended === null ? null : done(memory.ended),
      fold(
        "join-link",
        "screen.setup.join-link",
        together(
          layout("note", said("screen.members.join-link-says")),
          mayDo("link-may"),
          capField("link-cap"),
          memory.joinLink === null
            ? null
            : handed(read(view, "identity"), "join_link", memory.joinLink, said("screen.setup.join-link-made")),
          layout(
            "acts",
            act(OPS.setJoinLink, {
              key: "on",
              label: "screen.setup.join-link-make",
              args: ({ typed, ticked }) =>
                typed("link-cap") === ""
                  ? { missing: "screen.setup.cap-needed" }
                  : {
                      on: true,
                      capabilities: capabilitiesTicked(ticked("link-may")),
                      dailyCap: Number(typed("link-cap")),
                    },
              then: ({ written: { link } }) => remember({ joinLink: link, ended: null }),
            }),
            act(OPS.setJoinLink, {
              key: "off",
              label: "screen.members.join-link-off",
              tone: "quiet",
              args: () => ({ on: false }),
              then: () => remember({ joinLink: null, ended: "screen.members.join-link-ended" }),
            }),
          ),
        ),
      ),
      fold(
        "website-key",
        "screen.setup.website-key",
        together(
          layout("note", said("screen.members.website-key-says")),
          mayDo("key-may"),
          capField("key-cap"),
          field({
            name: "key-days",
            label: "screen.members.key-days",
            help: "screen.members.key-days-help",
            takes: "number",
          }),
          memory.websiteKey === null
            ? null
            : layout(
                "stack",
                paragraph(said("screen.setup.website-key-made")),
                toKeep({ text: memory.websiteKey, once: true }),
              ),
          layout(
            "acts",
            act(OPS.createWebsiteKey, {
              args: ({ typed, ticked }) =>
                typed("key-cap") === ""
                  ? { missing: "screen.setup.cap-needed" }
                  : {
                      capabilities: capabilitiesTicked(ticked("key-may")),
                      dailyCap: Number(typed("key-cap")),
                      invitationDays: typed("key-days") === "" ? null : Number(typed("key-days")),
                    },
              then: ({ written: { key } }) => remember({ websiteKey: key, ended: null }),
            }),
            act(OPS.withdrawWebsiteKey, {
              tone: "quiet",
              args: () => ({}),
              then: ({ written: { withdrawn } }) =>
                remember({
                  websiteKey: null,
                  ended: withdrawn ? "screen.members.website-key-ended" : "screen.members.website-key-none",
                }),
            }),
          ),
        ),
      ),
    ),
  );
};

// ---- administrators ----

/** The link of an administrator's invitation, which is answered once. */
const linkMade = (view: Members, { secret }: InvitationMade): View =>
  handed(read(view, "identity"), "invitation", secret, said("screen.setup.link-made"));

/** Who has still to agree to an addition, by their handles. */
const awaited = (addition: AdditionStanding, says: View): View =>
  together(paragraph(says), list(addition.outstanding.map((one) => memberNamed(one))));

/** The sizes of team for which the votes are told. */
const SIZES = [1, 2, 3, 4, 5, 6, 7];

// canon:xr00fe — A later administrator needs the endorsement of every existing one
// canon:t7ttpj — An administrator's proposal is their endorsement
const administrators = (view: Members, count: number): View => {
  const { memory, remember } = view;
  const proposed = memory.administrator;
  return section(
    "screen.members.administrators",
    together(
      layout("note", said(count > 1 ? "screen.members.endorse-all" : "screen.members.endorse-alone")),
      layout("note", said("screen.members.endorse-where")),
      fold(
        "invite-administrator",
        "screen.members.administrator-new",
        together(
          field({
            name: "administrator-cover",
            label: "screen.members.cover-ask",
            help: "screen.members.administrator-cover-help",
            takes: "line",
          }),
          act(OPS.endorseAdministrator, {
            label: "screen.members.administrator-invite",
            args: ({ typed }) =>
              typed("administrator-cover").trim() === ""
                ? { missing: "screen.setup.cover-needed" }
                : { candidate: { cover: typed("administrator-cover").trim() } },
            then: ({ written: standing }) => remember({ administrator: standing }),
          }),
          proposed === null
            ? null
            : proposed.invitation === null
              ? awaited(proposed, said("screen.setup.second-awaits"))
              : linkMade(view, proposed.invitation),
        ),
      ),
      section(
        "screen.members.votes-title",
        together(
          paragraph(votesSaid(count)),
          fold(
            "votes-by-size",
            "screen.members.votes-by-size",
            together(
              table({
                name: "votes",
                rows: SIZES,
                key: String,
                columns: [
                  {
                    heading: "screen.members.administrators",
                    cell: (size) => [
                      figure(size),
                      size === count ? [space, tag("screen.members.votes-now", { as: "strong" })] : null,
                    ],
                  },
                  {
                    heading: "screen.members.votes-needed",
                    cell: (size) => {
                      const needed = votesFor(size);
                      return needed === null
                        ? said("screen.members.votes-cannot")
                        : said({ key: "screen.members.votes-of", values: { needed, count: size } });
                    },
                  },
                ],
              }),
              layout("note", said("screen.members.votes-rule")),
            ),
          ),
        ),
      ),
    ),
  );
};

// ---- the screen ----

const counted = (all: readonly RosterEntry[]): number =>
  all.filter(({ active, administrator }) => active && administrator).length;

/** Who was voted out on this visit, with what is still to be done then; `null` once the roster shows that they administer
 *  again. */
// canon:z6c0h1 — Removing an administrator also means replacing the hosting credential
function removedHere({ memory: { removed } }: Members, all: Reading<AdministratorReads["roster"]>): View | null {
  const isBack =
    all.is === "read" && all.value.given.some(({ member, administrator }) => member === removed && administrator);
  return removed === null || isBack ? null : removedSaid(removed);
}

/** All the members, for an administrator. */
const everyone = (view: Members): View => {
  const all = read(view, "roster");
  const count = all.is === "read" ? counted(all.value.given) : null;
  return together(
    heading(
      "screen.members.purpose",
      "screen.members.title",
      all.is !== "read"
        ? null
        : said({
            key: "screen.members.says",
            values: {
              members: all.value.given.filter(({ active }) => active).length,
              administrators: count ?? 0,
            },
          }),
    ),
    // canon:hd52ne — One administrator is enough
    count === 1 ? layout("note", said("screen.members.one-administrator")) : null,
    state(all, ({ given }) => roster(view, given, counted(given))),
    removedHere(view, all),
    openVotes(view),
    section("screen.members.invitations", invitations(view)),
    inviting(view),
    throughWebsite(view),
    count === null ? null : administrators(view, count),
    section(
      "screen.members.more",
      waysTo(["places", "screen.places.title", "group"], ["security", "screen.security.title", "status"]),
    ),
  );
};

/** What any member may see of another. */
const seen = (one: MemberFacts): View =>
  facts([
    [
      "screen.members.is",
      said(
        !one.active
          ? "screen.members.left"
          : one.administrator
            ? "screen.members.administrator"
            : "screen.members.member",
      ),
    ],
    ["screen.members.may", maySaid(one)],
    ["screen.members.expertise", expertiseSaid(one)],
    ...(one.cover === null ? [] : [["screen.members.cover", called(one.cover)] as const]),
  ]);

/** Whoever was looked up. That no member has the handle is an answer, and nothing that could not be read. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const lookedUp = ({ readings }: Members): View => {
  const facts = asked(readings.facts);
  return facts.is === "refused" && facts.refusal.code === "member_absent"
    ? empty("screen.members.unknown")
    : state(facts, seen);
};

const lookUp = (view: Members): View =>
  together(
    heading("screen.members.purpose-member", "screen.members.title", said("screen.members.says-member")),
    searchBox(
      { name: "handle", label: "screen.members.handle" },
      press({
        label: "screen.members.look-up",
        means: "screen.members.look-up-means",
        icon: "search",
        tone: "primary",
        does: ({ typed }) => {
          const handle = typed("handle").trim();
          if (handle !== "") view.go(screenAddress(AT.members, { subject: handle }));
        },
      }),
    ),
  );

const projectsOf = (all: readonly RosterEntry[], subject: string | null): readonly string[] => [
  ...new Set(all.filter(({ member }) => subject === null || member === subject).flatMap(({ projects }) => projects)),
];

// canon:3k91tn — Members
export const members: Screen<Reads, Memory> = {
  id: "members",
  at: AT.members,
  frame: "working",
  title: "screen.members.title",
  place: "settings",
  opens: ["member"],
  memory: {
    reset: null,
    leaving: null,
    ties: null,
    removed: null,
    invitation: null,
    invited: 0,
    administrator: null,
    agreed: null,
    joinLink: null,
    websiteKey: null,
    ended: null,
    past: [],
  },
  // canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
  asks: ({ subject }, { leaving, ties }, me, _beside, now): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    const standings = (projects: readonly string[]) =>
      projects.map((project) => look(OPS.projectStanding, { project }));
    return {
      ...(me?.administrator === true
        ? {
            roster: each(look(OPS.roster, {}), (all) => standings(projectsOf(all, subject))),
            keys: look(OPS.keyRoster, { member: null }),
            invitations: look(OPS.invitations, {}),
            identity: look(OPS.identitySettings, {}),
            ballots: look(OPS.administratorBallots, {}),
            linksUsed: look(OPS.administratorLinksUsed, { member: null }),
            ...((subject ?? ties) !== null && { ties: tiesAsked(subject ?? ties, now) }),
            ...(leaving !== null && {
              pauses: each(look(OPS.memberPauses, { member: leaving }), ({ items }) =>
                standings([...new Set(items.flatMap(({ project }) => (project === null ? [] : [project])))]),
              ),
            }),
          }
        : {}),
      ...(subject !== null && { facts: look(OPS.memberFacts, { member: subject }) }),
    } as { readonly [K in keyof Reads]: Ask<Reads[K]> };
  },
  draw: (view) => {
    const { subject } = view.address;
    const administers = view.me?.administrator === true;
    if (subject === null) return administers ? everyone(view) : lookUp(view);
    return together(
      layout("top", link(screenAddress(AT.members), withIcon("back", said("screen.members.all")))),
      heading("screen.members.one-purpose", { thing: called(subject), card: [called(subject)] }),
      administers
        ? state(read(view, "roster"), ({ given }) => {
            const one = given.find(({ member }) => member === subject);
            return one === undefined ? empty("screen.members.unknown") : oneMember(view, one, counted(given));
          })
        : lookedUp(view),
    );
  },
};
