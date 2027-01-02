// What a member can do about an item, wherever it is drawn. What there is to do comes from the item alone; whether it is
// done here, and with which fields, or on the page of what it is about, stands in one table by the op's name.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  layout,
  link,
  openAssistant,
  type Phrase,
  said,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { type ActsView, leadsTo, nameOf, projectOf, toldOf } from "./acting.ts";
import {
  answering,
  asking,
  comparing,
  type Drawn,
  deciding,
  dismissing,
  ending,
  forwarding,
  issuing,
  keeping,
  passingOn,
  recording,
  reminding,
  settingAside,
  settling,
  stopping,
  takingUp,
  waiting,
  writing,
} from "./acts-asked.ts";
import { type Item, itemNamed, type Reader } from "./item.ts";
import { OPS } from "./ops.ts";
import { titled } from "./parts.ts";

// ---- acts of one press ----

/** A value that an item's sentence gives, where it is text. */
const valueOf = ({ summary }: Item, name: string): string | null => {
  const value = summary.values[name];
  return typeof value === "string" ? value : null;
};
/** The project of an item for an act that needs one, which is not drawn without it. */
const inProject =
  (draw: (project: string, view: ActsView, item: Item, on: string) => View | null): Drawn =>
  (view, item, on) => {
    const project = projectOf(item);
    return project === null ? null : draw(project, view, item, on);
  };
/** Whom a ballot or a request is about, for an act that needs it. */
const about =
  (name: string, draw: (who: string, view: ActsView, on: string) => View | null): Drawn =>
  (view, item, on) => {
    const who = valueOf(item, name);
    return who === null ? null : draw(who, view, on);
  };

const answeringRequest = about("member", (member, view, project) =>
  together(
    act(OPS.answerRequest, {
      on: project,
      key: "grant",
      label: "screen.queue.grant",
      args: () => ({ project, member, answer: "grant" as const, comment: null }),
      ...toldOf(view, OPS.answerRequest),
    }),
    act(OPS.answerRequest, {
      on: project,
      key: "decline",
      label: "screen.queue.decline",
      tone: "quiet",
      args: () => ({ project, member, answer: "decline" as const, comment: null }),
      ...toldOf(view, OPS.answerRequest),
    }),
  ),
);

/** Taking the version that was found as the one later looks are compared with, where the item says which it is. */
const taking: Drawn = (_, item, on) => {
  const found = item.options.find(({ op }) => op.name === "compare_captures")?.on?.id;
  return found === undefined ? null : act(OPS.takeVersion, { on, args: () => ({ act: on, document: found }) });
};
/** Trying a capture again, but for one that waits for the member's login. */
const again: Drawn = (_, item, request) =>
  item.summary.code === "needs_login"
    ? null
    : act(OPS.retryCaptureRequest, { args: () => ({ request, signIn: null }) });

type Row = { readonly op: { readonly name: string }; readonly draw: Drawn };
/** The acts of one press, or of one press and a reason. */
const PRESSED: readonly Row[] = [
  { op: OPS.takeCheck, draw: (_, __, task) => act(OPS.takeCheck, { on: task, args: () => ({ task }) }) },
  {
    op: OPS.putTaskAside,
    draw: (view, _, task) =>
      act(OPS.putTaskAside, {
        on: task,
        tone: "quiet",
        args: ({ reason }) => ({ task, reason }),
        ...toldOf(view, OPS.putTaskAside),
      }),
  },
  {
    op: OPS.startAssistantOn,
    draw: (_, item) => act(OPS.startAssistantOn, { on: item.id, tone: "quiet", args: () => ({ item: item.id }) }),
  },
  {
    op: OPS.takeAsked,
    draw: (_, item) =>
      act(OPS.takeAsked, {
        on: item.id,
        // What the reader has already they only keep from the others.
        ...(item.kind === "work_asked" && { label: "screen.queue.keep-mine", tone: "quiet" }),
        args: () => ({ item: item.id }),
      }),
  },
  {
    op: OPS.letGoAsked,
    draw: (_, item) => act(OPS.letGoAsked, { on: item.id, tone: "quiet", args: () => ({ item: item.id }) }),
  },
  { op: OPS.answerRequest, draw: answeringRequest },
  {
    op: OPS.joinProject,
    draw: (view, _, project) =>
      act(OPS.joinProject, {
        on: project,
        label: "screen.projects.join",
        args: () => ({ project }),
        ...toldOf(view, OPS.joinProject),
      }),
  },
  {
    op: OPS.agreeOwner,
    draw: about("who", (member, view, project) =>
      act(OPS.agreeOwner, {
        on: project,
        reason: "asked",
        args: ({ reason }) => ({ project, member, reason }),
        ...toldOf(view, OPS.agreeOwner),
      }),
    ),
  },
  {
    op: OPS.voteOwnerRemoval,
    draw: about("who", (member, view, project) =>
      act(OPS.voteOwnerRemoval, {
        on: project,
        ...(member === view.me?.member && { label: "screen.project.stop-owning" as const }),
        reason: "asked",
        args: ({ reason }) => ({ project, member, reason }),
        ...toldOf(view, OPS.voteOwnerRemoval),
      }),
    ),
  },
  {
    op: OPS.voteAdministratorRemoval,
    draw: (view, _, member) =>
      act(OPS.voteAdministratorRemoval, {
        ...(member === view.me?.member && { label: "screen.members.stop-administering" as const }),
        reason: "asked",
        args: ({ reason }) => ({ member, reason }),
        ...toldOf(view, OPS.voteAdministratorRemoval),
      }),
  },
  {
    op: OPS.confirmExpertise,
    draw: about("expertise", (label, view, member) =>
      act(OPS.confirmExpertise, { args: () => ({ member, label }), ...toldOf(view, OPS.confirmExpertise) }),
    ),
  },
  { op: OPS.takeVersion, draw: taking },
  {
    op: OPS.declineWatch,
    draw: inProject((project, view, _, document) =>
      act(OPS.declineWatch, {
        tone: "quiet",
        args: ({ reason }) => ({ document, project, reason }),
        ...toldOf(view, OPS.declineWatch),
      }),
    ),
  },
  { op: OPS.checkNow, draw: (_, __, on) => act(OPS.checkNow, { on, args: () => ({ act: on }) }) },
  { op: OPS.takeOverAct, draw: (_, __, on) => act(OPS.takeOverAct, { on, args: () => ({ act: on }) }) },
  {
    op: OPS.takeOverFollow,
    draw: (_, __, followed) => act(OPS.takeOverFollow, { args: () => ({ followed }) }),
  },
  { op: OPS.readFollowNow, draw: (_, __, followed) => act(OPS.readFollowNow, { args: () => ({ followed }) }) },
  {
    op: OPS.takeOverCaptureRequest,
    draw: (_, __, request) => act(OPS.takeOverCaptureRequest, { args: () => ({ request }) }),
  },
  { op: OPS.retryCaptureRequest, draw: again },
  { op: OPS.takeUpBringing, draw: (_, __, bringing) => act(OPS.takeUpBringing, { args: () => ({ bringing }) }) },
  {
    op: OPS.stopBringing,
    draw: (_, __, bringing) => act(OPS.stopBringing, { tone: "quiet", args: () => ({ bringing }) }),
  },
  { op: OPS.readDocketNow, draw: (_, __, imported) => act(OPS.readDocketNow, { args: () => ({ imported }) }) },
  {
    op: OPS.watchDocket,
    draw: (_, __, imported) => act(OPS.watchDocket, { args: () => ({ imported, publisher: null }) }),
  },
  { op: OPS.takeOverStanding, draw: (_, __, standing) => act(OPS.takeOverStanding, { args: () => ({ standing }) }) },
  { op: OPS.stopReading, draw: (_, __, id) => act(OPS.stopReading, { tone: "quiet", args: () => ({ import: id }) }) },
  {
    op: OPS.setWatched,
    draw: (_, __, id) =>
      act(OPS.setWatched, {
        label: "screen.queue.unwatch-register",
        tone: "quiet",
        args: () => ({ import: id, watched: false }),
      }),
  },
  { op: OPS.stopAlert, draw: (_, __, alert) => act(OPS.stopAlert, { tone: "quiet", args: () => ({ alert }) }) },
  {
    op: OPS.markWatched,
    draw: (_, { subject: { kind, id } }) =>
      act(OPS.markWatched, {
        label: "screen.queue.unwatch",
        tone: "quiet",
        args: () => ({ item: { kind, id }, on: false }),
      }),
  },
  {
    op: OPS.takeUpEscalation,
    draw: (_, __, escalation) => act(OPS.takeUpEscalation, { args: () => ({ escalation }) }),
  },
  { op: OPS.endStep, draw: (_, __, step) => act(OPS.endStep, { args: () => ({ step, note: null }) }) },
  {
    op: OPS.setStepAside,
    draw: (_, __, step) => act(OPS.setStepAside, { tone: "quiet", args: () => ({ step, reason: null }) }),
  },
  {
    op: OPS.recordReading,
    draw: inProject((project, _, __, item) => act(OPS.recordReading, { on: item, args: () => ({ project, item }) })),
  },
  {
    op: OPS.drawCopy,
    draw: inProject((project, _, __, draft) => act(OPS.drawCopy, { on: draft, args: () => ({ project, draft }) })),
  },
];

/** The acts that ask something first. */
const ASKED: readonly Row[] = [
  { op: OPS.recordCheck, draw: recording },
  { op: OPS.determineAuthority, draw: issuing },
  { op: OPS.forwardTask, draw: forwarding },
  { op: OPS.forwardAsked, draw: passingOn },
  // Keeping the version cited stands with taking the newer one, and alone where that is not offered.
  { op: OPS.keepCited, draw: comparing },
  { op: OPS.takeUpQuestion, draw: takingUp },
  { op: OPS.answerWait, draw: waiting },
  {
    op: OPS.remindMeOfWait,
    draw: reminding("remindMeOfWait", ({ case: of }, wait) =>
      of !== null && of !== "installation" && of.kind === "question" ? { question: of.id, wait } : null,
    ),
  },
  { op: OPS.remindMe, draw: reminding("remindMe", (_, clock) => ({ clock })) },
  { op: OPS.remindMeOfStep, draw: reminding("remindMeOfStep", (_, step) => ({ step })) },
  {
    op: OPS.remindMeOfMilestone,
    draw: reminding("remindMeOfMilestone", (item, milestone) => {
      const project = projectOf(item);
      return project === null ? null : { project, milestone };
    }),
  },
  { op: OPS.settleClock, draw: settling },
  { op: OPS.answerWatchQuestion, draw: keeping },
  { op: OPS.writeToSharers, draw: writing },
  { op: OPS.answerStage, draw: answering },
  { op: OPS.stopFollow, draw: ending },
  { op: OPS.stopAct, draw: stopping },
  { op: OPS.decideNoticed, draw: deciding },
  { op: OPS.askOfNoticed, draw: asking },
  { op: OPS.dismissLead, draw: dismissing },
];

// ---- acts taken elsewhere ----

const page = (screen: string, id: string | null = null): string =>
  ["/app", screen, ...(id === null ? [] : [encodeURIComponent(id)])].join("/");
/** The document an item names, for a page about it: what the act is on, or what the item is about or rests on. */
const documentOf = ({ subject, basis, options }: Item): string | null =>
  [subject, ...options.map(({ on }) => on), ...basis.rests].find((one) => one?.kind === "document")?.id ?? null;
const onDocument =
  (screen: string) =>
  (item: Item): string | null => {
    const document = documentOf(item);
    return document === null ? null : page(screen, document);
  };
const onIt =
  (screen: string) =>
  (_: Item, on: string): string =>
    page(screen, on);
const onProject =
  (screen: string) =>
  (item: Item): string | null => {
    const project = projectOf(item);
    return project === null ? null : page(screen, project);
  };
const at = (screen: string) => (): string => page(screen);
const onMember = (item: Item, on: string): string => page("members", valueOf(item, "member") ?? on);

/** The page of the question an item is about, as the project sees it for which an act on it is taken. */
const onQuestion =
  (sees: "team" | "project" = "team") =>
  (item: Item): string | null => {
    const { subject, options, homes, basis } = item;
    const question = [subject, ...options.map(({ on }) => on), ...homes.cases, ...basis.rests].find(
      (one) => one?.kind === "question",
    );
    const project = sees === "project" ? projectOf(item) : null;
    return question === undefined || question === null
      ? null
      : project === null
        ? page("question", question.id)
        : `${page("question", question.id)}/${encodeURIComponent(project)}`;
  };

/** The page of `ui/case` about the draft that an act is on, which names its project too. */
const onDraft =
  (screen: "case" | "publish") =>
  (item: Item, draft: string): string | null => {
    const project = projectOf(item);
    return project === null ? null : `${page(screen, project)}/${encodeURIComponent(draft)}`;
  };
/** The docket of the case that something was sent to. */
const onDocketOf = ({ basis }: Item): string | null => {
  const of = basis.rests.find((one) => one?.kind === "case")?.id;
  return of === undefined ? null : page("docket", of);
};

/** Where what waits of AI accounts is met: the team's page for its administrators, a member's own for everybody else. */
const onAi = ({ addressed }: Item): string => page(whoseAccount(addressed) === "team" ? "ai-providers" : "your-ai");
/** Whose an account is that an item is of, as the steps of connecting it say it: by whom the item is addressed to. */
const whoseAccount = (addressed: Item["addressed"]): string => {
  const [first] = typeof addressed === "string" ? [] : addressed;
  return first?.to === "administrators" ? "team" : first?.to === "owners" ? first.project : "mine";
};

/** The page of the action an item is about or rests on; or of what that action sends, where `screen` says so. */
const onAction =
  (screen: "action" | "start-and-send" = "action") =>
  ({ subject, options, basis }: Item): string | null => {
    const action = [subject, ...options.map(({ on }) => on), ...basis.rests].find((one) => one?.kind === "action");
    return action == null ? null : page(screen, action.id);
  };
/** The page of the hold an item is about; or, of a legal threat, that of its project, or of every hold where it has none:
 *  the threats that wait for an answer stand on each, wherever they came. */
const onHold = (item: Item): string =>
  item.subject.kind === "litigation_hold"
    ? page("litigation-hold", item.subject.id)
    : page("litigation-hold", projectOf(item));

/** The page where an act is taken that asks more than an item holds, by the op's name: a screen that stands, by the
 *  address its contract gives. An op in neither table is taken on the page of what the item is about, which the item
 *  leads to by its name once a screen opens it. */
const ELSEWHERE: Readonly<Record<string, (item: Item, on: string) => string | null>> = {
  accept_ai_warning: onAi,
  agree_handed: onIt("matter"),
  answer_ai_exploring: onAi,
  ask_for_check: onQuestion(),
  ask_from_action: onAction(),
  ask_to_resolve: onIt("contradiction"),
  before_deletion: onIt("docket"),
  capture_address: at("add"),
  change_action: onAction(),
  change_password: at("account"),
  // An escalation is paused, resumed, stopped and reopened on Matter, where it stands with all it is about.
  change_pursuit: onIt("matter"),
  change_standing: onIt("ask"),
  check_case: onDraft("case"),
  change_with_reason: onAction(),
  check_domain: at("team"),
  choose_profiles: at("places"),
  claim_domain: at("team"),
  claim_identity: onIt("person"),
  clear_ai_account_stop: onAi,
  close_project: onProject("project"),
  compare_captures: onDocument("document"),
  conclude_candidate: onIt("contradiction"),
  conclude_for_project: onQuestion("project"),
  connect_register_alerts: at("registers"),
  deactivate_member: onMember,
  decline_filing: onIt("docket"),
  delete_for_cause: onIt("docket"),
  discard_items: onIt("inbox"),
  disclose_tie: at("ties"),
  docket_seen: onIt("imported-case"),
  end_sign_in: at("account"),
  // Members tells first which links by an administrator were used on the member's account. Of somebody not yet a member it
  // shows the link that the last one's word makes, once.
  // canon:xr00fe — A later administrator needs the endorsement of every existing one
  endorse_administrator: ({ subject }, on) => page("members", subject.kind === "invitee" ? null : on),
  export_log: at("team"),
  expunge_document: onDocument("document"),
  expunge_item: onIt("inbox"),
  file_safety_of: onDocument("file"),
  file_submission: onDocketOf,
  hold_hypothesis: onQuestion("project"),
  import_from_address: onIt("imported-case"),
  import_register: at("registers"),
  imported_edition: onIt("imported-case"),
  judge_step_outcome: onQuestion(),
  keep_acceptance: onIt("imported-case"),
  litigation_holds: onHold,
  lock_my_part: at("team"),
  looked_again: onQuestion("project"),
  looks_for: onIt("watched"),
  move_action: onAction(),
  open_question: onProject("project"),
  place_entry: onIt("docket"),
  placings: onIt("docket"),
  prepare_case: onDraft("publish"),
  place_hold: onHold,
  read_again: onDocument("document"),
  read_calculation: onIt("calculation"),
  read_prepared: onIt("publish"),
  read_register_import_again: at("registers"),
  read_standing: onIt("ask"),
  reconnect_ai_account: ({ addressed }, on) =>
    `${page("connect-ai", on)}/${encodeURIComponent(whoseAccount(addressed))}`,
  record_no_response: onAction(),
  record_received: onAction(),
  record_reevaluation: onQuestion("project"),
  record_text_sent: onAction("start-and-send"),
  record_withdrawal: onIt("source"),
  reevaluate_determination: onIt("matter"),
  release_hold: onDocument("file"),
  remove_security_tool: at("security"),
  rescue_project: onProject("project"),
  respond_to_conflict: onIt("contradiction"),
  // A capture that waits for the member's login goes on where that is typed.
  retry_capture_request: ({ summary }) => (summary.code === "needs_login" ? page("add") : null),
  save_own_ai: onIt("test-ai"),
  say_how_they_differ: onIt("contradiction"),
  say_no_hold_needed: onHold,
  say_one_is_wrong: onIt("contradiction"),
  search_registers: at("registers"),
  set_capabilities: onMember,
  set_claim_aside: onDocketOf,
  set_condition: onProject("objective"),
  set_join_link: at("members"),
  set_key_status: onMember,
  set_milestone: onProject("project"),
  set_question_aside: onQuestion(),
  settle_case_numbers: onIt("docket"),
  settle_consent: onIt("source"),
  // Of several pieces each is led to by its name.
  share_with_projects: ({ instances }, on) => (instances.length === 1 ? page("document", on) : null),
  sign_case: onIt("publish"),
  standing_news: onIt("ask"),
  start_case_draft: onProject("case"),
  state_objective: onProject("objective"),
  stop_standing: onIt("ask"),
  supersede_determination: onIt("matter"),
  sweep_runs: onIt("watched"),
  take_back_approval: onAction("start-and-send"),
  take_off_milestone: onProject("project"),
  take_up_candidate: onIt("contradiction"),
  take_up_for_team: onQuestion(),
  test_security_tool: at("security"),
  watch_document: onDocument("document"),
  watch_work: onProject("project"),
  withdraw_acceptance: onIt("imported-case"),
  withdraw_editions: onIt("docket"),
  withdraw_invitation: at("members"),
  withdraw_project_conclusion: onQuestion("project"),
  withdraw_website_key: at("members"),
};

/** The acts by which a run of the assistant is answered or read, which its panel alone holds. */
const IN_PANEL = ["answer_run_wait", "attend_run", "direct_run_login", "open_run_login", "run_progress"];
/** Opening the panel where a run is to be answered or read: beside the page of the question or project that it is over,
 *  where the panel shows it, or beside this one for a run over neither. */
const inPanel = ({ kind, detail, homes }: Item, names: readonly string[]): View | null => {
  const isWith = kind === "work_asked" && ["run_estimate", "run_waits"].includes(detail.code);
  return isWith || names.some((name) => IN_PANEL.includes(name)) ? openAssistant(homes.cases[0] ?? null) : null;
};

/** The same for a kind of item that names no act, though one is waited for: a text somebody approved and did not send, and
 *  one of which an owner knows more than it says; and a packet for a lawyer that says a number of few people. */
const NAMELESS: Readonly<Record<string, (item: Item) => string | null>> = {
  approved_told_otherwise: onAction("start-and-send"),
  approved_unsent: onAction("start-and-send"),
  packet_small_count: ({ subject }) => page("brief-counsel", subject.id),
};

// ---- an item's acts ----

/** The kinds of duty that a contradiction in the record is: each leaves only once it is settled. */
const DUTIES = ["machine_duties", "member_duties", "unseen_conflicts"];

/** Marking a to-do done whose kind names no act of its own. The item says so itself. */
// canon:aaf77f — A surface never infers a To-do's resolving act from its class
const ended = (view: ActsView, reader: Reader, item: Item): readonly View[] =>
  item.door === "general_resolve" && view.offers(OPS.markItemsDone)
    ? [
        act(OPS.markItemsDone, {
          key: `done-${nameOf(item)}`,
          names: () => itemNamed(reader, item),
          args: () => ({ items: [item.id] }),
        }),
      ]
    : [];

/** Whether an item is a vote to remove the reader, whose own vote is a vote against themself. */
const isVoteOnReader = ({ me }: ActsView, { summary }: Item, names: readonly string[]): boolean =>
  me !== null &&
  summary.values["who"] === me.member &&
  [OPS.voteOwnerRemoval, OPS.voteAdministratorRemoval].some(({ name }) => names.includes(name));

/** What a page that is led to shows, by the first part of its address, where several are led to at once. */
const LEADS_TO: Readonly<Record<string, Phrase>> = {
  add: "screen.queue.see-add",
  ask: "screen.queue.see-standing",
  calculation: "screen.queue.see-calculation",
  document: "screen.queue.see-document",
  file: "screen.queue.see-file",
  matter: "screen.queue.see-matter",
  project: "screen.queue.see-project",
  question: "screen.queue.see-question",
  standard: "screen.queue.see-standard",
  watched: "screen.queue.see-watched",
};
const leadsWhere = (to: string): Phrase => LEADS_TO[to.split("/")[2] ?? ""] ?? "screen.queue.see-to-it";

/** Everything a member can do about an item, the act it leads with first. */
// canon:mfwwz0 — The options on an item come from the part of the system that raised it, never from the screen
// canon:z23afj — An item's door belongs to its producer
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export function actsOf(view: ActsView, reader: Reader, item: Item): ViewPart {
  const all = leadsTo(item).map(({ op, on }) => ({ name: op.name, on: on?.id ?? item.subject.id }));
  const rowFor = (rows: readonly Row[], { name }: { readonly name: string }) => rows.find(({ op }) => op.name === name);
  const drawn: View[] = [];
  // Acts of one press stand in one line, up to the next that asks something first.
  let line: View[] = [...ended(view, reader, item)];
  const end = () => {
    if (line.length > 0) drawn.push(layout("acts", ...line));
    line = [];
  };
  for (const one of all) {
    const pressed = rowFor(PRESSED, one);
    const row = pressed ?? rowFor(ASKED, one);
    const shown = row === undefined || !view.offers(row.op) ? null : row.draw(view, item, one.on);
    if (shown === null) continue;
    if (pressed === undefined) end();
    (pressed === undefined ? drawn : line).push(shown);
  }
  end();
  // Several acts may be taken on one page, which is led to once.
  const names = all.map(({ name }) => name);
  const panel = inPanel(item, names);
  const pages = new Set([
    ...all.flatMap(({ name, on }) => ELSEWHERE[name]?.(item, on) ?? []),
    ...[NAMELESS[item.kind]?.(item) ?? []].flat(),
  ]);
  return [
    ...drawn,
    // canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
    isVoteOnReader(view, item, names) ? layout("small", said("screen.queue.vote-on-you")) : null,
    panel === null ? null : layout("acts", panel),
    DUTIES.includes(item.kind) ? layout("small", said("screen.queue.duty-leaves")) : null,
    pages.size === 0
      ? null
      : layout(
          "links",
          ...[...pages].map((to) =>
            link(to, withIcon("next", said(pages.size === 1 ? "screen.queue.see-to-it" : leadsWhere(to)))),
          ),
        ),
  ];
}

/** Setting an item aside for one of the reader's projects, or that it bears on none that could. */
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export function asideOf(view: ActsView, reader: Reader, item: Item): ViewPart {
  const { setAside, id } = item;
  if (!setAside.may)
    return setAside.why === "no_project_home" && item.class === "noticed"
      ? layout("small", said(codeWord("feed", setAside.why)))
      : null;
  return settingAside(view, nameOf(item), [id], projectsNamed([item], setAside.projects), () =>
    itemNamed(reader, item),
  );
}

/** Projects by the names that the items give them. */
export const projectsNamed = (items: readonly Item[], projects: readonly string[]) =>
  projects.map((id) => ({
    id,
    words:
      titled({
        kind: "project",
        id,
        title: items.flatMap(({ homes }) => homes.cases).find((one) => one.id === id)?.title ?? null,
      }) ?? said("screen.held.a-project"),
  }));

/** The acts among these items' that a member is told of a court before: those by which they say something, in words of
 *  their own or of somebody by name, that others may be made to show. */
const WORDED = [
  OPS.agreeOwner,
  OPS.answerRequest,
  OPS.answerStage,
  OPS.answerWait,
  OPS.askOfNoticed,
  OPS.decideNoticed,
  OPS.confirmExpertise,
  OPS.declineWatch,
  OPS.determineAuthority,
  OPS.dismissLead,
  OPS.forwardTask,
  OPS.joinProject,
  OPS.putTaskAside,
  OPS.recordCheck,
  OPS.settleClock,
  OPS.voteAdministratorRemoval,
  OPS.voteOwnerRemoval,
  OPS.writeToSharers,
] as const;
export const wordedOf = (items: readonly Item[]): readonly { readonly name: string }[] => {
  const names = new Set<string>(items.flatMap((item) => leadsTo(item).map(({ op }) => op.name)));
  return WORDED.filter(({ name }) => names.has(name));
};
/** The same of setting these items aside, for a screen that draws `asideOf` or `settingAside`. */
export const asidesOf = (items: readonly Item[]): readonly { readonly name: string }[] =>
  items.some(({ setAside }) => setAside.may) ? [OPS.setItemsAside] : [];
