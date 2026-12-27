// AI for this project: which of the team's AIs it uses, its limits, the accounts that pay for its work in their order, the
// checks required for work done directly in it, and its own "no AI". Its owners set all of it; whoever has joined it
// reads the same, with who decides.

import type { AccountLine, AiAccount } from "@civicsmith/slice-ai-accounts";
import {
  act,
  called,
  fold,
  heading,
  layout,
  link,
  look,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { accountList, inOrder, isWhole, nameIn, type Removal } from "./accounts.ts";
import { allowedPart, keepingAway, keptShown } from "./allowed.ts";
import { askChanges, type Changes, changesPart, type Turned } from "./changes.ts";
import { checksPart } from "./checks.ts";
import { askUsed, LOOKED, type Looked, limitsPart, type PageOf, type Used } from "./limits.ts";
import { catalogShown, listStands } from "./listed.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  type Catalog,
  fieldsOf,
  type Known,
  listing,
  memberNamed,
  planNamed,
  projectNamed,
  receiversOf,
  type Saved,
  space,
} from "./parts.ts";

type Reads = {
  readonly ai: Answer<"ownersAi">;
  readonly catalog: Catalog;
  readonly standing: Answer<"projectStanding">;
  /** The team's own, for the accounts that may be added here and for what it keeps away. */
  readonly team: Answer<"ownersAi">;
  readonly zone: Answer<"teamZone">;
  readonly used: Used;
  readonly changes: Changes;
};
type Memory = {
  readonly removed: Removal | null;
  readonly looked: Looked;
  readonly turned: Turned;
  readonly saved: Saved;
};
type ForProject = ScreenView<Reads, Memory>;
type ItsAi = Reads["ai"];

/** Whether whoever reads is one of those who decide here. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
const decides = ({ me }: ForProject, { decide }: ItsAi): boolean =>
  me !== null && decide.some((one) => String(one) === String(me.member));

const knownOf = ({ readings: { catalog, standing }, liking }: ForProject): Known => ({
  catalog: catalog.is === "read" ? catalog.value : null,
  language: liking.language,
  projects: [standing],
});

/** The team's accounts that aren't on the project's list, each to be added by anybody who has joined it. An
 *  administrator is told which are opened to projects, and is shown those alone; to anybody else nothing tells it. */
// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
function adding(view: ForProject, ai: ItsAi, project: string): View {
  const known = knownOf(view);
  const opened = (one: AccountLine | AiAccount): boolean => !isWhole(one) || one.openedTo.projects;
  const accounts = state(view.readings.team, ({ accounts: all }) => {
    const others = all.filter((one) => !ai.order.accounts.includes(one.account) && opened(one));
    return layout(
      "stack",
      layout("small", said("screen.project-ai.add-says")),
      others.length === 0
        ? layout("note", said("screen.project-ai.add-none"))
        : layout(
            "sheet",
            // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
            others.every(isWhole)
              ? null
              : row({ mark: withIcon("undetermined"), words: said("screen.project-ai.add-untold") }),
            ...others.map(({ account, name, plan, ais }) =>
              row({
                key: account,
                words: strong(called(name)),
                beneath: called(planNamed(known, plan)),
                says: layout(
                  "stack",
                  layout("small", receiversOf(known, ais)),
                  layout("acts", act(OPS.addTeamAccount, { reason: "none", args: () => ({ project, account }) })),
                ),
              }),
            ),
          ),
    );
  });
  return layout(
    "stack",
    fold("add-team", "screen.project-ai.add", accounts),
    decides(view, ai)
      ? fold(
          "add-own",
          "screen.project-ai.connect",
          state(view.readings.catalog, (catalog) =>
            layout(
              "stack",
              layout("note", said("screen.ai.none-recommended")),
              listStands(catalog, view.liking.language),
              catalogShown(catalog, project, known),
            ),
          ),
        )
      : null,
    layout("links", link(screenAddress(AT.yours), withIcon("machine", said("screen.project-ai.lend")))),
  );
}

function sections(view: ForProject, ai: ItsAi, project: string): View {
  const { readings, memory, remember, now } = view;
  const known = knownOf(view);
  const of: PageOf = { kind: "project", project };
  const sets = decides(view, ai);
  const fields = fieldsOf(view);
  const own = inOrder(ai).filter(isWhole);
  return together(
    // canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
    state(readings.team, ({ keptAway }) => keptShown(keptAway, "team")),
    keptShown(ai.keptAway, "project"),
    sets
      ? null
      : layout(
          "note",
          said("screen.project-ai.decide"),
          space,
          listing(...ai.decide.map(memberNamed)),
          called(". "),
          said("screen.project-ai.ask-them"),
        ),
    section(
      "screen.project-ai.uses",
      layout(
        "stack",
        state(readings.catalog, () => allowedPart(ai.allowed, of, sets, fields, known)),
        layout("note", said("screen.project-ai.never-more")),
      ),
    ),
    sets
      ? section(
          "screen.project-ai.limits",
          layout(
            "stack",
            layout("note", said("screen.project-ai.limits-says")),
            own.length === 0 && (ai.removed ?? []).length === 0
              ? layout("small", said("screen.project-ai.no-own"))
              : limitsPart(
                  own,
                  ai.removed ?? [],
                  {
                    used: readings.used,
                    zone: readings.zone,
                    looked: memory.looked,
                    look: (some) => remember({ looked: { ...memory.looked, ...some } }),
                    now,
                  },
                  known,
                ),
          ),
        )
      : null,
    section(
      "screen.project-ai.order",
      layout(
        "stack",
        accountList(ai, known, {
          sets,
          fields,
          administers: view.me?.administrator === true,
          moves: true,
          removed: memory.removed,
          remember: (removed) => remember({ removed }),
          none: "screen.project-ai.no-accounts",
        }),
        adding(view, ai, project),
      ),
    ),
    section(
      "screen.project-ai.checks",
      layout(
        "stack",
        checksPart(
          { checks: ai.checks, owner: of, level: "project", sets, writes: false, fields, list: readings.catalog },
          known,
        ),
        layout("note", said("screen.project-ai.checks-says")),
      ),
    ),
    sets ? section("screen.project-ai.keep", keepingAway(ai.keptAway, of)) : null,
    sets
      ? section(
          "screen.ai.changes-part",
          state(readings.changes, (changes) =>
            changesPart(changes, of, memory.turned, (turned) => remember({ turned }), nameIn(ai)),
          ),
        )
      : null,
  );
}

// canon:s8y8kv — AI for this project
export const forProject: Screen<Reads, Memory> = {
  id: "project-ai",
  at: AT.project,
  frame: "working",
  title: "screen.project-ai.title",
  place: "projects",
  memory: { removed: null, looked: LOOKED, turned: [], saved: {} },
  asks: ({ subject }, memory, _me, _beside, now) => {
    const project = subject ?? "";
    const of: PageOf = { kind: "project", project };
    return {
      ai: look(OPS.ownersAi, { of }),
      catalog: look(OPS.aiCatalog, { project }),
      standing: look(OPS.projectStanding, { project }),
      team: look(OPS.ownersAi, { of: { kind: "team" } }),
      zone: look(OPS.teamZone, {}),
      used: askUsed(of, memory.looked, now),
      changes: askChanges(of, memory.turned),
    };
  },
  draw: (view) => {
    const project = view.address.subject ?? "";
    return together(
      heading("screen.project-ai.purpose", "screen.project-ai.title", [
        projectNamed(project, [view.readings.standing]),
        called(": "),
        said("screen.project-ai.says"),
      ]),
      state(view.readings.ai, (ai) => sections(view, ai, project)),
    );
  },
};
