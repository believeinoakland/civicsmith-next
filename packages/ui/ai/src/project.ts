// AI for this project: which of the team's AIs it uses, its limits, the accounts that pay for its work in their order, the
// checks required for work done directly in it, and its own "no AI". Its owners set all of it; whoever has joined it
// reads the same, with who decides.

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
import { lacksShown } from "./able.ts";
import { accountList, inOrder, isWhole, nameIn, ownerGiven, type Removal } from "./accounts.ts";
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
  line,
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
type Memory = Saved & {
  readonly removed: Removal | null;
  readonly looked: Looked;
  readonly turned: Turned;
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

/** The accounts that whoever reads may add to the project's list: the team's that are opened to projects; and for its
 *  owners also one that a member lent to it, which goes on by the order they set. */
// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
function adding(view: ForProject, ai: ItsAi, project: string): View {
  const known = knownOf(view);
  const others = ai.canAdd;
  const accounts = layout(
    "stack",
    layout("small", said("screen.project-ai.add-says")),
    others.length === 0
      ? layout("note", said("screen.project-ai.add-none"))
      : layout(
          "sheet",
          ...others.map(({ account, owner, name, plan, ais }) =>
            row({
              key: account,
              words: strong(called(name)),
              beneath: line(called(planNamed(known, plan)), owner.kind === "member" ? memberNamed(owner.member) : null),
              says: layout(
                "stack",
                layout("small", receiversOf(known, ais)),
                layout(
                  "acts",
                  owner.kind === "team"
                    ? act(OPS.addTeamAccount, { reason: "none", args: () => ({ project, account }) })
                    : act(OPS.orderAccounts, {
                        key: `on-${account}`,
                        label: "screen.project-ai.add-lent",
                        reason: "none",
                        args: () => ({
                          owner: ownerGiven(ai.order.owner),
                          accounts: [...ai.order.accounts, account],
                        }),
                      }),
                ),
              ),
            }),
          ),
        ),
  );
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

/** The work that none of the AIs on the project's list can do, and which AIs can; nothing while its material, or the
 *  team's, is kept from every AI. */
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
function lacks(view: ForProject, ai: ItsAi, project: string): View | null {
  const { catalog, team } = view.readings;
  const accounts = inOrder(ai).filter(({ on }) => on);
  if (accounts.length === 0 || ai.keptAway.on || (team.is === "read" && team.value.keptAway.on)) return null;
  const told = (shown: View | null): View | null =>
    shown === null
      ? null
      : section(
          "screen.project-ai.lacks",
          layout("stack", layout("note", said("screen.project-ai.lacks-says")), shown),
        );
  return catalog.is === "read"
    ? told(lacksShown({ whose: decides(view, ai) ? project : null, accounts, checks: ai.checks }, knownOf(view)))
    : told(state(catalog, () => null));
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
    lacks(view, ai, project),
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
  memory: { removed: null, looked: LOOKED, turned: [] },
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
