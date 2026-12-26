// Project: who takes part in it, who owns it and who can find it; coming into it, leaving it, and taking on one that no
// active owner is left in.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  fold,
  form,
  layout,
  moment,
  press,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { askingToJoin, lastOf, requested, requestRow, withdrawing } from "./joining.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, byAndWhen, documentAmong, joined, line, orNull, REMARK_MAX, sentences, space } from "./parts.ts";
import { remarkShown, removingWords } from "./project-removing.ts";
import { isIn, isOwner, type ProjectView, positionOf, projectOf } from "./project-seen.ts";

type Who = Answer<"participants">[number];

/** A comment beside an act, which may stay empty. */
const comment = (name: string, label: "screen.project.why-optional" | "screen.project.why-remove"): View =>
  field({ name, label, takes: "line", most: REMARK_MAX, ownWords: true });

/** What the project's own history says of a thing, the newest first; nothing while it can't be read. */
const historyOf = ({ readings: { history } }: ProjectView) =>
  history.is === "read" ? [...history.value].reverse() : [];

/** Whether an owner is still an active member; `null` where that isn't known. */
const isActive = ({ readings: { who } }: ProjectView, member: string): boolean | null => {
  const facts = who.is === "read" ? who.value.each : [];
  const own = facts.flatMap((one) => (one.is === "read" ? [one.value] : [])).find((one) => one.member === member);
  return own?.active ?? null;
};
/** Whether it is known that no owner is active, each having been looked up. */
// canon:vabm8t — The rescue needs every owner inactive, never just one
const isOwnerless = (view: ProjectView): boolean => {
  const { who } = view.readings;
  return (
    who.is === "read" &&
    who.value.given.filter(({ owner }) => owner).every(({ member }) => isActive(view, member) === false)
  );
};

/** A member's handle, with those it may be as it is typed. */
function handleField({ memory, readings, remember }: ProjectView, name: string): View {
  const handles = asked(readings.handles);
  return field({
    name,
    label: "screen.project.handle",
    help: "screen.project.handle-help",
    takes: "line",
    paused: (handle) => remember({ handle: handle.trim() }),
    ...(memory.handle !== null &&
      handles.is === "read" && {
        suggests: handles.value.members.map((member) => ({ value: member, words: called(member) })),
      }),
  });
}

// ---- before somebody leaves ----

/** What the project is left with if a member goes: said before they do, and stopping nobody. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
const ifGone = (view: ProjectView, member: string): View =>
  state(asked(view.readings.ifGone), ({ confidential, onlyOwner, accounts, behind }) =>
    layout(
      "box",
      strong(said({ key: "screen.project.leaving-would", values: { member } })),
      confidential === null
        ? undetermined(said("screen.project.leaving-confidential-untold"))
        : confidential === 0
          ? layout("small", said({ key: "screen.project.leaving-no-confidential", values: { member } }))
          : layout(
              "note",
              said({ key: "screen.project.leaving-confidential", values: { member, count: confidential } }),
            ),
      onlyOwner ? layout("small", said("screen.project.leaving-only-owner")) : null,
      accounts === 0
        ? null
        : layout("small", said({ key: "screen.project.leaving-accounts", values: { member, count: accounts } })),
      behind === null
        ? undetermined(said("screen.project.leaving-behind-untold"))
        : behind.length === 0
          ? null
          : layout("small", said({ key: "screen.project.leaving-behind", values: { count: behind.length } })),
      layout("small", said("screen.project.leaving-stays")),
    ),
  );

/** The step before a member leaves or is removed: what that would mean, and then the act. */
function leaving(view: ProjectView, { member }: Who, isSelf: boolean): View {
  const project = projectOf(view.address);
  const done = () => view.remember({ leaving: null });
  return together(
    ifGone(view, member),
    form(
      isSelf ? null : comment(`remove-${member}`, "screen.project.why-remove"),
      layout(
        "acts",
        isSelf
          ? act(OPS.askToLeave, {
              on: project,
              label: "screen.project.leave",
              reason: "asked",
              args: ({ reason }) => ({ project, comment: reason }),
              then: done,
            })
          : act(OPS.removeParticipant, {
              on: project,
              key: member,
              label: "screen.project.remove-member",
              reason: "none",
              args: ({ typed }) => ({ project, member, comment: orNull(typed(`remove-${member}`)) }),
              then: done,
            }),
        press({
          key: `stay-${member}`,
          label: "screen.project.leave-not",
          means: "screen.project.leave-not-means",
          tone: "quiet",
          does: done,
        }),
      ),
    ),
  );
}

// ---- the members ----

/** What an owner may do about another who takes part. Whether each is offered is judged by the program. */
// canon:pe4434 — A later owner needs the agreement of every existing owner
// canon:bwh1tx — Removing an owner takes a majority of all owners
// canon:r8gy5z — Only an owner removes a participant
function aboutThem(view: ProjectView, { member, owner, joined: isJoined, leaving: asks }: Who): View {
  const project = projectOf(view.address);
  const { remember } = view;
  if (owner)
    return act(OPS.voteOwnerRemoval, {
      on: project,
      key: member,
      reason: "asked",
      tone: "quiet",
      args: ({ reason }) => ({ project, member, reason }),
      then: ({ written: standing }) => remember({ owners: { member, standing } }),
    });
  return layout(
    "acts",
    isJoined && asks === null
      ? act(OPS.agreeOwner, {
          on: project,
          key: member,
          label: "screen.project.make-owner",
          reason: "asked",
          args: ({ reason }) => ({ project, member, reason }),
          then: ({ written: standing }) => remember({ owners: { member, standing } }),
        })
      : null,
    view.memory.leaving === member
      ? null
      : press({
          key: `weigh-${member}`,
          label: isJoined ? "screen.project.remove-weigh" : "screen.project.uninvite",
          means: isJoined ? "screen.project.remove-weigh-means" : "screen.project.uninvite-means",
          tone: "quiet",
          does: () => remember({ leaving: member }),
        }),
  );
}

/** What the reader may do about themself. */
function aboutYou(view: ProjectView, { member, owner, leaving: asks }: Who): View | null {
  const project = projectOf(view.address);
  if (owner)
    return act(OPS.leaveAsOwner, {
      on: project,
      label: "screen.project.stand-down",
      tone: "quiet",
      args: () => ({ project }),
    });
  return asks !== null || view.memory.leaving === member
    ? null
    : press({
        key: "weigh-own",
        label: "screen.project.leave-weigh",
        means: "screen.project.leave-weigh-means",
        tone: "quiet",
        does: () => view.remember({ leaving: member }),
      });
}

/** Taking back an invitation, which leaves nothing behind. */
const uninviting = (view: ProjectView, { member }: Who): View => {
  const project = projectOf(view.address);
  return form(
    comment(`remove-${member}`, "screen.project.why-remove"),
    act(OPS.removeParticipant, {
      on: project,
      key: member,
      label: "screen.project.uninvite",
      reason: "none",
      args: ({ typed }) => ({ project, member, comment: orNull(typed(`remove-${member}`)) }),
      then: () => view.remember({ leaving: null }),
    }),
  );
};

/** Since when somebody has owned the project, where its history says so: whoever began it has no entry of their own. */
function ownerSince(view: ProjectView, { member, owner }: Who): View | null {
  if (!owner) return null;
  const entry = historyOf(view).find(
    (one) => (one.kind === "owner_added" || one.kind === "rescued") && one.member === member,
  );
  return entry === undefined ? null : together(said("screen.project.owner-since"), space, moment(entry.at));
}

function memberRow(view: ProjectView, one: Who): View {
  const { member, owner, joined: isJoined, leaving: asks } = one;
  const isSelf = member === view.me?.member;
  const weighs = view.memory.leaving === member;
  return row({
    key: member,
    mark: withIcon("subject"),
    words: line(
      strong(called(member)),
      said(codeWord("authority", owner ? "owner" : isJoined ? "joined" : "invited")),
      isSelf ? said("screen.project.you") : null,
    ),
    beneath: line(
      owner && isActive(view, member) === false ? tag("screen.project.not-active", { as: "attention" }) : null,
      ownerSince(view, one),
      asks === null ? null : together(said("screen.project.asked-to-leave"), space, moment(asks.at)),
    ),
    end: isSelf ? aboutYou(view, one) : isOwner(view) ? aboutThem(view, one) : null,
    says: together(
      asks === null ? null : remarkShown(view, asks.comment, asks.words),
      weighs ? (isJoined ? leaving(view, one, isSelf) : uninviting(view, one)) : null,
    ),
  });
}

/** What the reader's agreement or vote on an owner came to, for whom it still waits among them. */
// canon:nf5aww — Ownership changes are recorded with the deciders and a reason
const decided = ({ memory: { owners } }: ProjectView): View | null =>
  owners === null
    ? null
    : layout(
        "note",
        owners.standing.done
          ? said({ key: "screen.project.owners-done", values: { member: owners.member } })
          : sentences(
              said({
                key: "screen.project.owners-waits",
                values: { member: owners.member, count: owners.standing.needed },
              }),
              joined(owners.standing.outstanding.map((one) => called(one))),
            ),
      );

const inviting = (view: ProjectView): View => {
  const project = projectOf(view.address);
  return fold(
    "invite",
    "screen.project.invite",
    form(
      handleField(view, "invite"),
      layout("small", said("screen.project.invite-says")),
      act(OPS.inviteToProject, {
        on: project,
        label: "screen.project.invite-them",
        tone: "primary",
        args: ({ typed }) => {
          const member = typed("invite").trim();
          return member === "" ? { missing: "screen.project.member-needed" } : { project, member };
        },
        then: () => view.remember({ handle: null }),
      }),
    ),
  );
};

/** Who asks to join, to be answered by an owner, and what became of those before. */
// canon:2b29eh — A request is seen by the requester, the owners and administrators
function requests(view: ProjectView): View | null {
  const { requests: read } = view.readings;
  if (read.is !== "read" || !(isOwner(view) || view.me?.administrator)) return null;
  const project = projectOf(view.address);
  const [open, before] = [
    read.value.filter((one) => one.state === "open"),
    read.value.filter((one) => one.state !== "open").reverse(),
  ];
  return together(
    open.length === 0
      ? null
      : subsection(
          "screen.project.requests",
          layout(
            "sheet",
            ...open.map((one) =>
              requestRow(project, one, { isOwner: isOwner(view), beside: removingWords(view, one.words) }),
            ),
          ),
        ),
    before.length === 0
      ? null
      : fold(
          "requests-before",
          { key: "screen.project.requests-before", values: { count: before.length } },
          layout(
            "sheet",
            ...before.map(({ member, at, state: stands, answeredBy, ...one }) =>
              row({
                key: `${member}-${at}`,
                words: line(strong(called(member)), said(codeWord("authority", stands))),
                beneath: line(
                  moment(at),
                  answeredBy === null
                    ? null
                    : said({ key: "screen.project.answered-by", values: { member: answeredBy } }),
                ),
                says: together(
                  remarkShown(view, one.comment, one.words),
                  remarkShown(view, one.answerComment, one.answerWords),
                ),
              }),
            ),
          ),
        ),
  );
}

/** Coming in, for whoever isn't in it: joining where they are invited, else asking to, or taking the request back. */
// canon:s2acrc — An invited member joins by their own act
// canon:cecz6q — A member may ask to join a discoverable project
function comingIn(view: ProjectView): View | null {
  const project = projectOf(view.address);
  const { standing, requests: read } = view.readings;
  if (standing.is !== "read") return null;
  const { position, sight } = standing.value;
  if (position === "invited")
    return layout(
      "stack",
      said("screen.projects.you-are-invited"),
      act(OPS.joinProject, {
        on: project,
        label: "screen.projects.join",
        tone: "primary",
        args: () => ({ project }),
      }),
    );
  if (position !== "uninvited" || sight === "hidden") return null;
  const last = read.is === "read" ? lastOf(read.value, view.me?.member) : undefined;
  return layout(
    "stack",
    last === undefined ? null : requested(last, last.state),
    last?.state === "open" ? withdrawing(project) : askingToJoin(project),
  );
}

/** Giving the project an owner, where every one it has is inactive: an administrator's one act in a project they take no
 *  part in. */
// canon:wpe044 — An administrator may add one owner when every owner is inactive
function takingOn(view: ProjectView): View | null {
  if (!isOwnerless(view)) return null;
  const project = projectOf(view.address);
  const own = view.me?.member;
  return section(
    "screen.project.ownerless",
    together(
      layout("note", said("screen.project.ownerless-says")),
      view.me?.administrator && own !== undefined
        ? together(
            layout(
              "acts",
              act(OPS.rescueProject, {
                on: project,
                key: "own",
                label: "screen.project.become-owner",
                tone: "primary",
                reason: "asked",
                args: ({ reason }) => ({ project, member: own, reason }),
              }),
            ),
            fold(
              "give",
              "screen.project.give-owner",
              form(
                handleField(view, "give"),
                act(OPS.rescueProject, {
                  on: project,
                  key: "other",
                  reason: "asked",
                  args: ({ typed, reason }) => {
                    const member = typed("give").trim();
                    return member === "" ? { missing: "screen.project.member-needed" } : { project, member, reason };
                  },
                }),
              ),
            ),
          )
        : null,
    ),
  );
}

/** Who takes part, with what each reader may do about it. */
export const members = (view: ProjectView): View =>
  together(
    takingOn(view),
    section(
      "screen.project.members",
      together(
        state(view.readings.who, ({ given }) =>
          layout(
            "sheet",
            ...[...given]
              .sort(
                (one, other) => Number(other.owner) - Number(one.owner) || Number(other.joined) - Number(one.joined),
              )
              .map((one) => memberRow(view, one)),
          ),
        ),
        decided(view),
        layout("note", said("screen.project.owners-rule")),
        requests(view),
        isOwner(view) ? inviting(view) : null,
        isIn(view) ? null : comingIn(view),
      ),
      { means: "screen.project.members-means" },
    ),
  );

// ---- who can find it ----

const SET = { discoverable: "screen.project.sight-listed", hidden: "screen.project.sight-hidden" } as const;

/** Whether the project is listed or hidden, each time that was set, and setting it, for its owners. An administrator who
 *  takes no part sees both and changes neither. */
// canon:16csfn — Only an owner sets a project's sight, as a recorded act
// canon:d75pvm — Administrators see a project's sight setting and cannot change it
// canon:zvhwga — No interface overstates what membership or hiding protects
export function whoCanFind(view: ProjectView): View | null {
  const { standing, history } = view.readings;
  if (standing.is !== "read" || standing.value.sight === null) return null;
  const project = projectOf(view.address);
  const { sight } = standing.value;
  const to = sight === "hidden" ? "discoverable" : "hidden";
  return subsection(
    "screen.project.sight",
    said(codeWord("authority", sight)),
    layout("small", said("screen.projects.hidden-is-not-secret")),
    state(history, () => {
      const all = historyOf(view).flatMap((one) => (one.kind === "sight_set" ? [one] : []));
      return all.length === 0
        ? null
        : layout(
            "sheet",
            ...all.map((one) =>
              row({
                key: one.at,
                words: said(SET[one.sight]),
                beneath: byAndWhen(one),
                says: remarkShown(view, one.reason, one.words),
              }),
            ),
          );
    }),
    isOwner(view)
      ? form(
          comment("sight-why", "screen.project.why-optional"),
          act(OPS.setProjectSight, {
            on: project,
            label: to === "hidden" ? "screen.project.hide-it" : "screen.project.list-it",
            reason: "none",
            args: ({ typed }) => ({ project, sight: to, reason: orNull(typed("sight-why")) }),
          }),
        )
      : null,
  );
}

// ---- for whoever takes no part ----

/** What an invited member may see before they join: the questions it draws on and the documents it selected. */
// canon:a1sssq — An invited member sees the skeleton; a joined one works
const skeleton = (view: ProjectView): View =>
  section(
    "screen.project.skeleton",
    view.memory.peeking
      ? state(asked(view.readings.skeleton), ({ given: { items, next }, each }) =>
          together(
            items.length === 0
              ? layout("note", said("screen.project.skeleton-none"))
              : layout(
                  "sheet",
                  ...items.map((one) =>
                    "document" in one
                      ? row({ key: one.document, mark: withIcon("document"), words: documentAmong(each, one.document) })
                      : row({
                          key: one.question,
                          mark: withIcon("question"),
                          words: thing({
                            kind: "question",
                            id: one.question,
                            name: written(one.words),
                            card: [written(one.words), said("screen.project.question-card")],
                          }),
                        }),
                  ),
                ),
            next === null ? null : layout("small", said("screen.project.since-more")),
          ),
        )
      : layout(
          "acts",
          press({
            label: "screen.project.skeleton-show",
            means: "screen.project.skeleton-show-means",
            does: () => view.remember({ peeking: true }),
          }),
        ),
  );

/** The project for a member who takes no part in it and may not read its work: coming in, who owns it, and, for an
 *  administrator, who can find it. */
export function outside(view: ProjectView): View {
  const { who } = view.readings;
  return together(
    comingIn(view),
    positionOf(view) === "invited" ? skeleton(view) : null,
    takingOn(view),
    who.is === "read"
      ? section("screen.project.members", layout("sheet", ...who.value.given.map((one) => memberRow(view, one))))
      : null,
    requests(view),
    view.me?.administrator || view.me?.founder ? whoCanFind(view) : null,
  );
}

// ---- a matter of counsel's ----

/** Whether the project is a counsel matter, and marking it as one or lifting the mark. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const counsel = (view: ProjectView): View => {
  const project = projectOf(view.address);
  return subsection(
    "screen.project.counsel",
    state(view.readings.marks, ({ counselMatter: is }) =>
      together(
        layout("small", said(is ? "screen.project.counsel-is" : "screen.project.counsel-is-not")),
        isIn(view)
          ? layout(
              "acts",
              act(OPS.setCounselMatter, {
                on: project,
                label: is ? "screen.project.counsel-lift" : "screen.project.counsel-mark",
                tone: "quiet",
                args: ({ reason }) => ({ project, counselMatter: !is, reason }),
              }),
            )
          : null,
      ),
    ),
  );
};
