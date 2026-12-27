// Your AI: what serves the reader's work, or why nothing does; their own accounts, what those may spend and whom they
// are lent to; the checks in force for them; their use and cost; and which providers they were told of.

import type { AccountLine, AiAccount } from "@civicsmith/slice-ai-accounts";
import {
  type Ask,
  act,
  called,
  each,
  field,
  fold,
  form,
  heading,
  layout,
  link,
  list,
  look,
  type Missing,
  type Phrase,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { type AnyAccount, accountList, isWhole, type OwnersList, onOff, type Removal } from "./accounts.ts";
import { keptShown } from "./allowed.ts";
import { askWaits, attentionShown, isOfOne, isTeams, standingsOf, type Waits } from "./attention.ts";
import { checksPart } from "./checks.ts";
import {
  amountAsked,
  askUsedOf,
  LOOKED,
  type Looked,
  limitsPart,
  lookable,
  spanOf,
  type Used,
  useLooked,
} from "./limits.ts";
import { catalogShown, listStands } from "./listed.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  type Catalog,
  entryOf,
  fieldsOf,
  type Known,
  line,
  ownerNamed,
  planNamed,
  planOf,
  projectNamed,
  receiversOf,
  recipientKey,
  recipientSaid,
  recipientsIn,
  type Saved,
  space,
} from "./parts.ts";
import { engineStands, engineTerms } from "./searching.ts";
import { budgetShown, choosing, isMine, type MyAi, payingShown, servingShown } from "./serving.ts";

/** The projects the reader takes part in, and the AI of each that they have joined, in the same order. */
type Projects = {
  readonly given: Answer<"ownProjects">;
  readonly each: readonly Reading<Answer<"ownersAi">>[];
};
type Reads = {
  readonly mine: MyAi;
  readonly catalog: Catalog;
  readonly projects: Projects;
  readonly team: Answer<"ownersAi">;
  readonly waits: Waits;
  readonly search: Answer<"searchSettings">;
  readonly zone: Answer<"teamZone">;
  /** The use of one of the reader's own accounts, by whoever used it. */
  readonly used: Used;
  /** The reader's own use, on every account. */
  readonly usedByMe: Answer<"aiUse">;
};
type Memory = {
  /** The project whose work is shown, `null` for work in none. */
  readonly project: string | null;
  readonly removed: Removal | null;
  readonly looked: Looked;
  readonly lookedByMe: Looked;
  readonly saved: Saved;
};
type Yours = ScreenView<Reads, Memory>;

const OWN = { kind: "own" } as const;
const missing = (what: Phrase): Missing => ({ missing: what });
const joinedOf = (all: Answer<"ownProjects">) =>
  all.filter(({ position }) => position === "joined" || position === "owner");
const projectsOf = ({ readings: { projects } }: Yours): Projects | null =>
  projects.is === "read" ? projects.value : null;

function knownOf(view: Yours): Known {
  const { catalog, waits } = view.readings;
  return {
    catalog: catalog.is === "read" ? catalog.value : null,
    language: view.liking.language,
    projects: [
      ...(projectsOf(view)?.given ?? []).map((value) => ({ is: "read" as const, value })),
      ...(waits.is === "read" ? standingsOf(waits.value) : []),
    ],
  };
}

/** Every account that the page is told of, by its id; whole wherever anything tells it whole. */
function accountsKnown(view: Yours, mine: MyAi): ReadonlyMap<string, AnyAccount | AccountLine> {
  const { team } = view.readings;
  const all = new Map<string, AnyAccount | AccountLine>();
  for (const one of [
    ...(team.is === "read" ? team.value.accounts : []),
    ...(projectsOf(view)?.each ?? []).flatMap((one) => (one.is === "read" ? one.value.accounts : [])),
    ...mine.canAdd,
    ...mine.paying,
    ...mine.accounts,
  ])
    if (isWhole(one) || !all.has(one.account)) all.set(one.account, one);
  return all;
}

// ---- what serves them ----

/** For which work the page is shown, where the reader has joined any project: what serves it, and the checks. */
function workOf(view: Yours): View | null {
  const all = joinedOf(projectsOf(view)?.given ?? []);
  if (all.length === 0) return null;
  return field({
    name: "work",
    label: "screen.your-ai.work",
    takes: {
      one: [
        { value: "", words: said("screen.your-ai.work-none") },
        ...all.map(({ project, name }) => ({ value: String(project), words: called(name) })),
      ],
    },
    choices: "menu",
    atOnce: {
      stands: view.memory.project ?? "",
      choose: (project) => view.remember({ project: project === "" ? null : project }),
    },
  });
}

/** That no account reaches the reader, in one line; or, where they chose a project whose work is shown, that none does in
 *  it; or, where one serves them in a project alone, that. While a project's AI can't be read and none that was read
 *  has an account on, that stands in its place, for its accounts may serve them. */
// canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
function unreached(view: Yours): View {
  const { project } = view.memory;
  const none = (...words: readonly ViewPart[]): View =>
    layout("sheet", row({ mark: withIcon("machine"), words, end: onOff(false) }));
  if (project !== null)
    return none(said("screen.your-ai.none-in"), space, projectNamed(project, knownOf(view).projects), called("."));
  return state(view.readings.projects, ({ each: all }) => {
    if (all.some((one) => one.is === "read" && one.value.accounts.some(({ on }) => on)))
      return none(said("screen.your-ai.projects-alone"));
    const unread = all.find((one) => one.is !== "read");
    return unread === undefined ? none(said("screen.your-ai.not-connected")) : state(unread, () => null);
  });
}

function serving(view: Yours, mine: MyAi, me: string): View {
  const known = knownOf(view);
  const accounts = accountsKnown(view, mine);
  const projects = projectsOf(view);
  // While a project can't be read, an account that isn't known may be one of its own.
  const allRead = view.readings.team.is === "read" && projects?.each.every((one) => one.is === "read") === true;
  return section(
    "screen.your-ai.serves",
    layout(
      "stack",
      payingShown(mine, me, (account) => !allRead || accounts.has(account), known),
      subsection("screen.your-ai.by-part", servingShown(mine, known)),
      mine.budgets.length === 0
        ? null
        : subsection(
            "screen.your-ai.budgets",
            layout("note", said("screen.your-ai.budgets-says")),
            layout(
              "sheet",
              ...mine.budgets.map((one) => budgetShown(one, accountNamed(one.account, mine, accounts), known)),
            ),
          ),
    ),
  );
}

/** An account by its name, one of the reader's own that was removed among them. */
const accountNamed = (id: string, { removed }: MyAi, accounts: ReadonlyMap<string, AnyAccount | AccountLine>): View => {
  const name = accounts.get(id)?.name ?? removed.find(({ account }) => account === id)?.name;
  return name === undefined ? said("screen.your-ai.account-gone") : called(name);
};

// ---- what waits ----

/** What waits for the reader. An administrator meets what is of the team's AI on AI providers, and the rest here. */
function waiting(view: Yours, mine: MyAi): View | null {
  const { team } = view.readings;
  const administers = view.me?.administrator === true;
  return state(view.readings.waits, (waits) =>
    state(team, (teams) => {
      const here = waits.given.filter((one) => !administers || isOfOne(one, mine) || !isTeams(one, teams));
      if (here.length === 0 && here.length === waits.given.length) return null;
      const named = [...accountsKnown(view, mine).values(), ...mine.removed];
      return section(
        "screen.ai.waits",
        layout(
          "stack",
          here.length === 0 ? null : attentionShown(here, waits, named, administers, knownOf(view)),
          here.length === waits.given.length
            ? null
            : layout(
                "links",
                link(screenAddress(AT.providers), withIcon("noticed", said("screen.your-ai.waits-team"))),
              ),
        ),
      );
    }),
  );
}

// ---- their own accounts ----

const TOLD = "yes";
/** Lending an account to a project the reader has joined, with the most it may spend there. It is offered for an account
 *  paid by use and no other, and says first who pays. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
function lendingOf(view: Yours, account: AiAccount): View | null {
  const known = knownOf(view);
  if (planOf(known, account.plan)?.kind !== "pay_per_use" || account.way === "program") return null;
  const projects = joinedOf(projectsOf(view)?.given ?? []).filter(({ active }) => active !== false);
  if (projects.length === 0) return null;
  const at = (part: string): string => `lend-${part}-${account.account}`;
  const asked = amountAsked(at, account, known);
  return subsection(
    "screen.your-ai.lend",
    layout("note", said("screen.your-ai.lend-says")),
    form(
      field({
        name: at("project"),
        label: "screen.your-ai.lend-project",
        takes: { one: projects.map(({ project, name }) => ({ value: String(project), words: called(name) })) },
        choices: "menu",
      }),
      layout("columns", layout("stack", asked.unit, asked.most), asked.per),
      field({
        name: at("told"),
        label: "screen.your-ai.lend-told",
        takes: { any: [{ value: TOLD, words: said("screen.your-ai.lend-pays") }] },
        choices: "plain",
      }),
      layout(
        "acts",
        act(OPS.lendAccount, {
          reason: "none",
          args: (given) => {
            const [project, per] = [given.chosen(at("project")), asked.perGiven(given)];
            if (project === null) return missing("screen.your-ai.lend-project-needed");
            const amount = asked.given(given);
            if ("missing" in amount) return amount;
            if (per === null) return missing("screen.ai.limit-per-needed");
            if (!given.ticked(at("told")).includes(TOLD)) return missing("screen.your-ai.lend-told-needed");
            return { account: account.account, project, limit: { per, amount }, toldTheyPay: true };
          },
        }),
      ),
    ),
  );
}

/** The accounts of others that were opened to the reader and aren't on their list. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
const opened = ({ canAdd, order }: MyAi, known: Known): View | null =>
  canAdd.length === 0
    ? null
    : fold(
        "opened",
        "screen.your-ai.opened",
        layout(
          "stack",
          layout("small", said("screen.your-ai.opened-says")),
          layout(
            "sheet",
            ...canAdd.map(({ account, name, plan, owner, ais }) =>
              row({
                key: `opened-${account}`,
                words: strong(called(name)),
                beneath: line(ownerNamed(known, owner), called(planNamed(known, plan))),
                says: layout(
                  "stack",
                  layout("small", receiversOf(known, ais)),
                  layout(
                    "acts",
                    act(OPS.orderAccounts, {
                      key: account,
                      label: "screen.your-ai.opened-add",
                      reason: "none",
                      args: () => ({ owner: OWN, accounts: [...order.accounts, account] }),
                    }),
                  ),
                ),
              }),
            ),
          ),
        ),
      );

/** An account of others' as it stands on the reader's list: what it is, and nothing that is set on it. */
const lineOf = ({ account, owner, name, plan, ais, on }: AccountLine): AccountLine => ({
  account,
  owner,
  name,
  plan,
  ais,
  on,
});

/** The reader's own accounts, whole, with those of others on their list; and adding one. One of others' is a line here,
 *  also for a reader who sets it for its owner, since switching it off or removing it would do so for everybody. */
// canon:62q7rj — Your AI
// canon:g9d4dd — A member's own subscription serves only that member
function ownAccounts(view: Yours, mine: MyAi, me: string): View {
  const { memory, remember, readings, liking } = view;
  const known = knownOf(view);
  const accounts = accountsKnown(view, mine);
  const listed: OwnersList = {
    order: mine.order,
    accounts: mine.order.accounts.flatMap((id) => {
      const one = accounts.get(String(id));
      return one === undefined ? [] : [isMine(one, me) ? one : lineOf(one)];
    }),
    removed: mine.removed,
  };
  const hasOwn = listed.accounts.some((one) => isMine(one, me));
  return section(
    "screen.your-ai.own",
    layout(
      "stack",
      accountList(listed, known, {
        sets: true,
        fields: fieldsOf(view),
        // They are put in order where they are shown with all that pay.
        moves: false,
        administers: view.me?.administrator === true,
        lending: (account) => lendingOf(view, account),
        removed: memory.removed,
        remember: (removed) => remember({ removed }),
        none: "screen.your-ai.none-own",
      }),
      hasOwn ? layout("note", said("screen.your-ai.subscription")) : null,
      opened(mine, known),
      fold(
        "add",
        "screen.your-ai.add",
        state(readings.catalog, (catalog) =>
          layout(
            "stack",
            layout("note", said("screen.ai.none-recommended"), space, said("screen.your-ai.subscription")),
            listStands(catalog, liking.language),
            catalogShown(catalog, "mine", known),
          ),
        ),
      ),
    ),
  );
}

/** What the reader's own accounts may spend, and what each was used for. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
function ownLimits(view: Yours, mine: MyAi): View | null {
  const { memory, remember, readings, now } = view;
  if (mine.accounts.length + mine.removed.length === 0) return null;
  return section(
    "screen.your-ai.limits",
    limitsPart(
      mine.accounts.filter(isWhole),
      mine.removed,
      {
        used: readings.used,
        zone: readings.zone,
        looked: memory.looked,
        look: (some) => remember({ looked: { ...memory.looked, ...some } }),
        now,
      },
      knownOf(view),
    ),
  );
}

// ---- what else is theirs to choose ----

/** Whether the assistant may suggest things that weren't asked for. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
const suggesting = ({ suggestions }: MyAi): View =>
  section(
    "screen.your-ai.suggestions",
    layout(
      "stack",
      layout("note", said(suggestions ? "screen.your-ai.suggestions-on" : "screen.your-ai.suggestions-off")),
      layout(
        "acts",
        act(OPS.switchSuggestions, {
          label: suggestions ? "screen.your-ai.suggestions-stop" : "screen.your-ai.suggestions-start",
          reason: "none",
          args: () => ({ on: !suggestions }),
        }),
      ),
    ),
  );

type Standing = Answer<"searchSettings">["engines"][number]["standing"];
/** How an engine that can be chosen stands. One that said that it has no credit, or isn't set up as it must be, may have
 *  been mended since; any other is refused. */
const CHOSEN_SO: ReadonlySet<Standing> = new Set(["ready", "no_credit", "set_up_refused"]);
/** Which engine searches the web for the reader, what each keeps of a search, and choosing one of their own. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
const searching = (view: Yours): View =>
  section(
    "screen.ai.search-part",
    state(view.readings.search, ({ engines, own, serves }) =>
      layout(
        "stack",
        layout("note", said("screen.ai.search-says"), space, said("screen.assistant.searches-confidential")),
        layout(
          "sheet",
          ...engines.map((one) =>
            row({
              key: one.engine,
              mark: withIcon("search"),
              words: strong(called(one.name)),
              end: together(
                one.engine === serves
                  ? [
                      tag(own === null ? "screen.your-ai.engine-serves" : "screen.your-ai.engine-yours", {
                        as: "good",
                      }),
                      space,
                    ]
                  : null,
                engineStands(one),
              ),
              says: layout(
                "stack",
                engineTerms(one),
                one.engine === own || !CHOSEN_SO.has(one.standing)
                  ? null
                  : layout("acts", act(OPS.chooseSearch, { reason: "none", args: () => ({ engine: one.engine }) })),
              ),
            }),
          ),
        ),
        own === null
          ? null
          : layout(
              "acts",
              act(OPS.chooseSearch, {
                label: "screen.your-ai.engine-back",
                tone: "quiet",
                reason: "none",
                args: () => ({ engine: null }),
              }),
            ),
      ),
    ),
  );

// ---- use ----

/** The reader's own use, on whichever account. Where no account reaches them it stands only if there was any. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
function ownUse(view: Yours, mine: MyAi): View | null {
  const { readings, memory, remember, now } = view;
  const { usedByMe, zone } = readings;
  const looked = memory.lookedByMe;
  if (mine.paying.length === 0 && looked.back === 0 && (usedByMe.is !== "read" || usedByMe.value.length === 0))
    return null;
  const accounts = accountsKnown(view, mine);
  return section(
    "screen.your-ai.use",
    layout(
      "stack",
      layout("note", said("screen.your-ai.use-says")),
      useLooked(
        usedByMe,
        { key: "yours", limits: [], accountNamed: (id) => accountNamed(id, mine, accounts) },
        { zone, looked, look: (some) => remember({ lookedByMe: { ...looked, ...some } }), now },
        knownOf(view),
      ),
    ),
  );
}

// ---- whom they were told of ----

/** The providers and hosts the reader was told of, and those that their accounts would send to and they weren't. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
function recipients(view: Yours, { told, paying }: MyAi): View {
  const known = knownOf(view);
  const have = new Set(told.map(recipientKey));
  const untold = (): View | null => {
    const ais = paying.flatMap((one) => one.ais).flatMap((id) => entryOf(known, id)?.ai ?? []);
    const all = recipientsIn(ais).filter((one) => !have.has(recipientKey(one)));
    return all.length === 0
      ? null
      : layout(
          "sheet",
          ...all.map((one) =>
            row({
              key: `told-${recipientKey(one)}`,
              mark: withIcon("noticed"),
              words: strong(recipientSaid(known, one)),
              beneath: said("screen.your-ai.told-goes"),
              says: layout(
                "acts",
                act(OPS.agreeToRecipient, {
                  key: recipientKey(one),
                  label: "screen.your-ai.told-agree",
                  reason: "none",
                  args: () => ({ provider: one.provider, host: one.host }),
                }),
              ),
            }),
          ),
        );
  };
  return section(
    "screen.your-ai.told",
    layout(
      "stack",
      layout("note", said("screen.your-ai.told-says")),
      state(view.readings.catalog, untold),
      told.length === 0
        ? layout("small", said("screen.your-ai.told-none"))
        : subsection("screen.your-ai.told-of", list(told.map((one) => recipientSaid(known, one)))),
    ),
  );
}

// ---- the screen ----

function sections(view: Yours, mine: MyAi): View {
  const me = String(view.me?.member ?? "");
  const known = knownOf(view);
  const { project } = view.memory;
  // canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
  const reached = mine.paying.length > 0;
  return together(
    reached ? null : unreached(view),
    waiting(view, mine),
    reached ? serving(view, mine, me) : null,
    reached
      ? section(
          "screen.your-ai.choose",
          state(view.readings.catalog, () => choosing(mine, known)),
        )
      : null,
    ownAccounts(view, mine, me),
    ownLimits(view, mine),
    reached
      ? section(
          "screen.your-ai.checks",
          layout(
            "stack",
            checksPart(
              {
                checks: mine.checks,
                owner: OWN,
                level: "member",
                sets: true,
                writes: false,
                fields: fieldsOf(view),
                list: view.readings.catalog,
              },
              known,
            ),
            layout(
              "note",
              project === null
                ? said("screen.your-ai.checks-project")
                : [said("screen.your-ai.checks-here"), space, projectNamed(project, known.projects), called(".")],
            ),
            layout("note", said("screen.your-ai.checks-says")),
          ),
        )
      : null,
    reached ? together(suggesting(mine), searching(view)) : null,
    ownUse(view, mine),
    reached ? recipients(view, mine) : null,
  );
}

// canon:62q7rj — Your AI
export const yours: Screen<Reads, Memory> = {
  id: "your-ai",
  at: AT.yours,
  frame: "working",
  title: "screen.your-ai.title",
  place: "settings",
  memory: { project: null, removed: null, looked: LOOKED, lookedByMe: LOOKED, saved: {} },
  asks: (_address, { project, looked, lookedByMe }, _me, _beside, now) => {
    const mine: Ask<MyAi> = look(OPS.myAi, { project });
    return {
      mine,
      catalog: look(OPS.aiCatalog, { project }),
      projects: each(look(OPS.ownProjects, {}), (all) =>
        joinedOf(all).map((one) => look(OPS.ownersAi, { of: { kind: "project", project: one.project } })),
      ),
      team: look(OPS.ownersAi, { of: { kind: "team" } }),
      waits: askWaits(),
      search: look(OPS.searchSettings, {}),
      zone: look(OPS.teamZone, {}),
      used: askUsedOf(mine, lookable, looked, now),
      usedByMe: look(OPS.aiUse, { of: { kind: "mine" }, ...spanOf(lookedByMe, now) }),
    };
  },
  draw: (view) =>
    together(
      heading("screen.your-ai.purpose", "screen.your-ai.title", said("screen.your-ai.says")),
      state(view.readings.mine, ({ keptAway }) => keptShown(keptAway, "team")),
      workOf(view),
      state(view.readings.mine, (mine) => sections(view, mine)),
    ),
};
