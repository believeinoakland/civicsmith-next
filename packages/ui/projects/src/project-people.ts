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
import { isActive, isOwnerless } from "./owners.ts";
import {
  asked,
  byAndWhen,
  courtBefore,
  courtBeforeAny,
  documentAmong,
  joined,
  line,
  orNull,
  REMARK_MAX,
  reasonGiven,
  sentences,
  space,
} from "./parts.ts";
import { remarkShown, removingWords } from "./project-removing.ts";
import { isIn, isOwner, type ProjectView, positionOf, projectOf } from "./project-seen.ts";

type Who = Answer<"participants">[number];

/** A comment beside an act, which may stay empty. */
const comment = (name: string, label: "screen.project.why-optional" | "screen.project.why-remove"): View =>
  field({ name, label, takes: "line", most: REMARK_MAX, ownWords: true });

/** What the project's own history says of a thing, the newest first; nothing while it can't be read. */
const historyOf = ({ readings: { history } }: ProjectView) =>
  history.is === "read" ? [...history.value].reverse() : [];

/** What an act of this page also does the first time a member writes in one of its kind, and the words above it. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
const court = ({ readings }: ProjectView, op: { readonly name: string }) => courtBefore(readings.court, op.name);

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

/** What the reader holds in confidence of what is limited to this project, each leading to its page, where it is handed on. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
const yoursInConfidence = ({ address, readings: { confided } }: ProjectView): View =>
  state(asked(confided), ({ given: { items, next }, each: held }) => {
    const here = items.filter(({ limitedTo }) => limitedTo.some((one) => String(one) === projectOf(address)));
    return here.length === 0 && next === null
      ? together()
      : sentences(
          said("screen.project.leaving-confidential-yours"),
          joined(here.map(({ document }) => documentAmong(held, String(document)))),
          next === null ? null : said("screen.project.leaving-confidential-more"),
        );
  });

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
              member === view.me?.member ? yoursInConfidence(view) : null,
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

/** The act by which a member goes: an owner stands down and is out at once, another asks its owners, and one who is
 *  removed goes by an owner's act. */
// canon:vykhy2 — The last owner may not leave
function going(view: ProjectView, { member, owner }: Who, isSelf: boolean): View {
  const project = projectOf(view.address);
  const then = () => view.remember({ leaving: null });
  if (!isSelf)
    return act(OPS.removeParticipant, {
      on: project,
      key: member,
      label: "screen.project.remove-member",
      reason: "none",
      args: ({ typed }) => ({ project, member, comment: orNull(typed(`remove-${member}`)) }),
      ...court(view, OPS.removeParticipant).after,
      then,
    });
  return owner
    ? act(OPS.leaveAsOwner, { on: project, label: "screen.project.stand-down", args: () => ({ project }), then })
    : act(OPS.askToLeave, {
        on: project,
        label: "screen.project.leave",
        reason: "asked",
        args: ({ reason }) => ({ project, comment: reason }),
        ...court(view, OPS.askToLeave).after,
        then,
      });
}

/** The step before a member leaves or is removed: what that would mean, and then the act. */
function leaving(view: ProjectView, one: Who, isSelf: boolean): View {
  const { member, owner } = one;
  const done = () => view.remember({ leaving: null });
  return together(
    ifGone(view, member),
    isSelf && owner ? layout("note", said("screen.project.stand-down-leaves")) : null,
    form(
      isSelf ? null : comment(`remove-${member}`, "screen.project.why-remove"),
      isSelf && owner ? null : court(view, isSelf ? OPS.askToLeave : OPS.removeParticipant).note,
      layout(
        "acts",
        going(view, one, isSelf),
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

/** Whether an act on a change of owners is still the reader's to make: none waits, or it waits for them. */
const mayAct = ({ me }: ProjectView, waits: Who["ownership"]): boolean =>
  waits === null || waits.tally.awaited.some((one) => one === me?.member);

const votingOut = (view: ProjectView, member: Who["member"]): View => {
  const project = projectOf(view.address);
  const isSelf = member === view.me?.member;
  return act(OPS.voteOwnerRemoval, {
    on: project,
    key: member,
    ...(isSelf && { label: "screen.project.stop-owning" as const }),
    reason: "asked",
    tone: "quiet",
    args: ({ reason }) => ({ project, member, reason }),
    ...court(view, OPS.voteOwnerRemoval).after,
    then: ({ written: standing }) => view.remember({ owners: { member, standing } }),
  });
};

/** A change of owners that waits: who began it, who has acted, and for whom it waits, or why it can't take effect; of
 *  an owner's removal also the reason given. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
function waiting({ member, owner, ownership }: Who): View | null {
  if (ownership === null) return null;
  const { by, tally } = ownership;
  const { acted, awaited, needed, eligible } = tally;
  const named = (all: readonly string[]): View => joined(all.map((one) => called(one)));
  return layout(
    "note",
    sentences(
      said({
        key: owner ? "screen.project.owner-removal" : "screen.project.owner-proposed",
        values: { by, member, acted: acted.length, needed },
      }),
      line(
        acted.length === 0
          ? null
          : together(said(owner ? "screen.project.owner-voted" : "screen.project.owner-agreed"), space, named(acted)),
        awaited.length === 0
          ? null
          : together(
              said(acted.length >= needed ? "screen.project.owner-again" : "screen.project.owner-awaits"),
              space,
              named(awaited),
            ),
      ),
      eligible < needed ? said("screen.project.owner-cannot") : null,
    ),
    "reason" in ownership ? reasonGiven(ownership.reason) : null,
  );
}

/** What an owner may do about another who takes part. Whether each is offered is judged by the program. */
// canon:pe4434 — A later owner needs the agreement of every existing owner
// canon:bwh1tx — Removing an owner takes a majority of all owners
// canon:r8gy5z — Only an owner removes a participant
function aboutThem(view: ProjectView, { member, owner, joined: isJoined, leaving: asks, ownership }: Who): View | null {
  const project = projectOf(view.address);
  const { remember } = view;
  if (owner) return mayAct(view, ownership) ? votingOut(view, member) : null;
  return layout(
    "acts",
    isJoined && asks === null && mayAct(view, ownership)
      ? act(OPS.agreeOwner, {
          on: project,
          key: member,
          label: "screen.project.make-owner",
          reason: "asked",
          args: ({ reason }) => ({ project, member, reason }),
          ...court(view, OPS.agreeOwner).after,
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

/** Whether the reader, an owner, may vote to stop being one: while no change of theirs waits, by beginning that vote,
 *  unless nobody else owns the project; and once it is begun, while it waits for them. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
// canon:vykhy2 — The last owner may not leave
function mayStop(view: ProjectView, { owner, ownership }: Who): boolean {
  const { who } = view.readings;
  const isLast = who.is !== "read" || who.value.given.filter((one) => one.owner).length < 2;
  return owner && !isLast && mayAct(view, ownership);
}

/** What the reader may do about themself: go, once what the project would be left with stood before them; and, as an
 *  owner, vote to stop being one, by which they stay in it. Whoever hasn't joined has nothing to leave. */
// canon:1yhsmv — Removing ownership leaves the person a participant
const aboutYou = (view: ProjectView, one: Who): View =>
  layout("acts", mayStop(view, one) ? votingOut(view, one.member) : null, weighingOwn(view, one));
function weighingOwn(view: ProjectView, { member, owner, joined: isJoined, leaving: asks }: Who): View | null {
  return !isJoined || asks !== null || view.memory.leaving === member
    ? null
    : press({
        key: "weigh-own",
        label: owner ? "screen.project.stand-down-weigh" : "screen.project.leave-weigh",
        means: owner ? "screen.project.stand-down-weigh-means" : "screen.project.leave-weigh-means",
        tone: "quiet",
        does: () => view.remember({ leaving: member }),
      });
}

/** Taking back an invitation, which leaves nothing behind. */
const uninviting = (view: ProjectView, { member }: Who): View => {
  const project = projectOf(view.address);
  return form(
    comment(`remove-${member}`, "screen.project.why-remove"),
    court(view, OPS.removeParticipant).note,
    act(OPS.removeParticipant, {
      on: project,
      key: member,
      label: "screen.project.uninvite",
      reason: "none",
      args: ({ typed }) => ({ project, member, comment: orNull(typed(`remove-${member}`)) }),
      ...court(view, OPS.removeParticipant).after,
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
  const weighs = view.memory.leaving === member && !(isSelf && !isJoined);
  const { who } = view.readings;
  return row({
    key: member,
    mark: withIcon("subject"),
    words: line(
      strong(called(member)),
      said(codeWord("authority", owner ? "owner" : isJoined ? "joined" : "invited")),
      isSelf ? said("screen.project.you") : null,
    ),
    beneath: line(
      owner && who.is === "read" && isActive(who.value, member) === false
        ? tag("screen.project.not-active", { as: "attention" })
        : null,
      ownerSince(view, one),
      asks === null ? null : together(said("screen.project.asked-to-leave"), space, moment(asks.at)),
    ),
    end: isSelf ? aboutYou(view, one) : isOwner(view) ? aboutThem(view, one) : null,
    says: together(
      waiting(one),
      isSelf && mayStop(view, one) ? layout("small", said("screen.project.stop-owning-says")) : null,
      asks === null ? null : remarkShown(view, asks.comment, asks.words),
      weighs ? (isJoined ? leaving(view, one, isSelf) : uninviting(view, one)) : null,
    ),
  });
}

/** That the reader's agreement or vote changed who owns the project; one that still waits is told beside its member. */
// canon:nf5aww — Ownership changes are recorded with the deciders and a reason
const decided = ({ memory: { owners } }: ProjectView): View | null =>
  owners?.standing.done
    ? layout("note", said({ key: "screen.project.owners-done", values: { member: owners.member } }))
    : null;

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
          isOwner(view) ? court(view, OPS.answerRequest).note : null,
          layout(
            "sheet",
            ...open.map((one) =>
              requestRow(project, one, {
                isOwner: isOwner(view),
                beside: removingWords(view, one.words),
                court: view.readings.court,
              }),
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
    last?.state === "open" ? withdrawing(project) : askingToJoin(project, view.readings.court),
  );
}

/** Giving the project an owner, where every one it has is inactive: an administrator's one act in a project they take no
 *  part in. */
// canon:wpe044 — An administrator may add one owner when every owner is inactive
function takingOn(view: ProjectView): View | null {
  const { who } = view.readings;
  if (who.is !== "read" || !isOwnerless(who.value)) return null;
  const project = projectOf(view.address);
  const own = view.me?.member;
  const before = court(view, OPS.rescueProject);
  return section(
    "screen.projects.no-owner",
    together(
      layout("note", said("screen.project.ownerless-says")),
      view.me?.administrator && own !== undefined
        ? together(
            before.note,
            layout(
              "acts",
              act(OPS.rescueProject, {
                on: project,
                key: "own",
                label: "screen.project.become-owner",
                tone: "primary",
                reason: "asked",
                args: ({ reason }) => ({ project, member: own, reason }),
                ...before.after,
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
                  ...before.after,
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
        isOwner(view) ? courtBeforeAny(view.readings.court, OPS.agreeOwner.name, OPS.voteOwnerRemoval.name) : null,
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
  const before = court(view, OPS.setProjectSight);
  return subsection(
    "screen.projects.sight",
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
          before.note,
          act(OPS.setProjectSight, {
            on: project,
            label: to === "hidden" ? "screen.project.hide-it" : "screen.project.list-it",
            reason: "none",
            args: ({ typed }) => ({ project, sight: to, reason: orNull(typed("sight-why")) }),
            ...before.after,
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
  const before = court(view, OPS.setCounselMatter);
  return subsection(
    "screen.project.counsel",
    state(view.readings.marks, ({ counselMatter: is }) =>
      together(
        layout("small", said(is ? "screen.project.counsel-is" : "screen.project.counsel-is-not")),
        isIn(view) ? before.note : null,
        isIn(view)
          ? layout(
              "acts",
              act(OPS.setCounselMatter, {
                on: project,
                label: is ? "screen.project.counsel-lift" : "screen.project.counsel-mark",
                tone: "quiet",
                args: ({ reason }) => ({ project, counselMatter: !is, reason }),
                ...before.after,
              }),
            )
          : null,
      ),
    ),
  );
};
