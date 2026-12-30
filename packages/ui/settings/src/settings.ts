// Settings: every setting in one list, as the ways to the screens that hold them.

import {
  type Ask,
  each,
  heading,
  layout,
  link,
  look,
  type Screen,
  type ScreenView,
  said,
  section,
  taken,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { AT, toNotes, waysTo } from "./parts.ts";

type Reads = {
  /** Whether an account pays for the reader's work, theirs or in a project they joined; `null` while that isn't known. */
  readonly reached: boolean | null;
};
type Nothing = Record<never, never>;

/** Asks it: where none pays for work in no project, each project they joined is asked. */
const askReached = (): Ask<boolean | null> =>
  taken(
    each(look(OPS.myAi, { project: null }), ({ paying }) =>
      paying.length > 0
        ? []
        : [
            each(look(OPS.ownProjects, {}), (all) =>
              all
                .filter(({ position }) => position === "joined" || position === "owner")
                .map(({ project }) =>
                  taken(look(OPS.ownersAi, { of: { kind: "project", project } }), ({ accounts }) =>
                    accounts.some(({ on }) => on),
                  ),
                ),
            ),
          ],
    ),
    ({ given: { paying }, each: [projects] }) => {
      if (paying.length > 0) return true;
      if (projects?.is !== "read") return null;
      const theirs = projects.value.each;
      if (theirs.some((one) => one.is === "read" && one.value)) return true;
      return theirs.every((one) => one.is === "read") ? false : null;
    },
  );

const yours = ({ offers, readings: { reached } }: ScreenView<Reads, Nothing>): View =>
  section(
    "screen.settings.yours",
    together(
      waysTo(
        ["account", "screen.account.title", "subject"],
        ["ties", "screen.ties.title", "group"],
        ...toNotes(offers),
        ["recoveryCodes", "screen.recovery.title", "signed"],
        ["yourAi", "screen.your-ai.title", "machine"],
      ),
      // canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
      reached.is === "read" && reached.value === false ? layout("small", said("screen.your-ai.not-connected")) : null,
    ),
  );
const theTeams: View = section(
  "screen.settings.team",
  waysTo(
    ["team", "screen.team.title", "group"],
    ["identity", "screen.identity.title", "group"],
    ["members", "screen.members.title", "subject"],
    ["places", "screen.places.title", "group"],
    ["aiProviders", "screen.ai-providers.title", "machine"],
    ["security", "screen.security.title", "status"],
    ["updates", "screen.updates.title", "changed"],
    ["translations", "screen.translations.title", "wizard"],
  ),
);

// canon:nsavhn — Settings
export const settings: Screen<Reads, Nothing> = {
  id: "settings",
  at: AT.settings,
  frame: "working",
  title: "screen.settings.title",
  place: "settings",
  opensPlace: true,
  memory: {},
  asks: () => ({ reached: askReached() }),
  draw: (view) => {
    const { me } = view;
    return together(
      heading(
        "screen.settings.purpose",
        "screen.settings.title",
        said(me?.administrator === true ? "screen.settings.says-both" : "screen.settings.says"),
      ),
      yours(view),
      // canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
      me?.administrator === true ? theTeams : null,
      section(
        "screen.settings.everyone",
        waysTo(["bias", "screen.bias.title", "flagged"], ["wizards", "screen.wizards.title", "wizard"]),
      ),
      section(
        "screen.settings.help",
        layout(
          "links",
          link("/app/glossary", withIcon("standard", said("screen.glossary.title"))),
          link("/app/help/spot-checks", withIcon("standard", said("screen.calculation.how"))),
          link("/app/help/records-requests", withIcon("standard", said("screen.help-records-requests.title"))),
        ),
      ),
    );
  },
};
