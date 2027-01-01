// Beginning, on the home: what a new member and a new team are told, and "What happened?", which leads what a member comes
// with to the place it belongs.

import {
  door,
  layout,
  link,
  list,
  type Phrase,
  quiet,
  row,
  said,
  section,
  strong,
  subsection,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { mayStart, starting } from "./home-projects.ts";
import type { Happened, HomeView } from "./home-seen.ts";
import { AT, space } from "./parts.ts";

const address = (parts: readonly string[]): string => `/${parts.join("/")}`;

// ---- what happened ----

type Icon = Parameters<typeof withIcon>[0];
/** A place that what happened may lead to: where, and in a line what doing so comes to. */
type Way = { readonly to: string; readonly icon: Icon; readonly name: Phrase; readonly says: Phrase };
const way = (to: string, icon: Icon, name: Phrase, says: Phrase): Way => ({ to, icon, name, says });

const EXISTING = way("/app/projects", "project", "screen.home.way-existing", "screen.home.way-existing-says");
const LEAD = way("/app/leads", "testimony", "screen.home.way-lead", "screen.home.way-lead-says");
const WATCH = way("/app/watched", "clock", "screen.home.way-watch", "screen.home.way-watch-says");
const DOCUMENT = way("/app/add", "add", "screen.home.way-document", "screen.home.way-document-says");
const PERSON = way("/app/people", "subject", "screen.home.way-person", "screen.home.way-person-says");
const STEP = way("/app/find", "next", "screen.home.way-step", "screen.home.way-step-says");
const ACTION = way("/app/start-action", "outward", "screen.home.way-action", "screen.home.way-action-says");
const HELD = way("/app/find", "search", "screen.home.way-find", "screen.home.way-find-says");
const REGISTERS = way("/app/registers", "money", "screen.home.way-registers", "screen.home.way-registers-says");

/** One of the wizards that `ui/wizards` keeps, at its address there. */
type Walk = { readonly at: string; readonly name: Phrase };
const walk = (at: string, name: Phrase): Walk => ({ at: `/app/wizards/${at}`, name });
const [FIRST, RECORD, CLAIM, MONEY, TIMELINE, PROCEEDING, OTHER] = [
  walk("first-question", "screen.wizards.first-question"),
  walk("get-record", "screen.wizards.get-record"),
  walk("check-claim", "screen.wizards.check-claim"),
  walk("money", "screen.wizards.money"),
  walk("timeline", "screen.wizards.timeline"),
  walk("proceeding", "screen.wizards.proceeding"),
  walk("other-case", "screen.wizards.other-case"),
];

/** What a member may come with, and the places it may lead to beside a project of its own, the likeliest first. A step is
 *  planned on the page of the question it serves, which Find leads to. `walks` are the wizards that begin from each. */
// canon:p7434p — One door, "What happened?", leads a first message to one of six places, and the member decides
// canon:s3azyf — The wizards each of the door's choices offers
const STARTS: readonly {
  readonly of: Happened;
  readonly name: Phrase;
  readonly says: Phrase;
  readonly ways: readonly Way[];
  readonly walks: readonly Walk[];
}[] = [
  {
    of: "problem",
    name: "screen.home.problem",
    says: "screen.home.problem-says",
    ways: [EXISTING, DOCUMENT, LEAD, WATCH, STEP, ACTION],
    walks: [FIRST, RECORD, CLAIM],
  },
  {
    of: "person",
    name: "screen.home.person",
    says: "screen.home.person-says",
    ways: [PERSON, EXISTING, LEAD, WATCH, STEP, ACTION],
    walks: [FIRST, MONEY, TIMELINE],
  },
  {
    of: "payment",
    name: "screen.home.payment",
    says: "screen.home.payment-says",
    ways: [HELD, REGISTERS, DOCUMENT, EXISTING, LEAD, STEP, ACTION],
    walks: [MONEY, RECORD],
  },
  {
    of: "read",
    name: "screen.home.read",
    says: "screen.home.read-says",
    ways: [DOCUMENT, WATCH, EXISTING, LEAD, STEP, ACTION],
    walks: [CLAIM, PROCEEDING, OTHER],
  },
  {
    of: "tip",
    name: "screen.home.tip",
    says: "screen.home.tip-says",
    ways: [LEAD, DOCUMENT, EXISTING, STEP, ACTION],
    walks: [CLAIM, TIMELINE],
  },
];

const wayRow = ({ to, icon, name, says }: Way): View =>
  row({ key: `${to} ${icon}`, mark: withIcon(icon), words: strong(link(to, said(name))), beneath: said(says) });

/** Where to go with what is a member's own to settle, and no work of Civicsmith's. */
const elsewhere = (): View =>
  link(
    address(AT.elsewhere),
    [strong(said("screen.home.own-situation")), quiet(said("screen.home.own-situation-says"))],
    {
      as: "door",
    },
  );

/** What the team says it looks into, in its own words and order; none where that isn't read, or nothing is said. */
const fociOf = ({ readings: { description } }: HomeView): readonly string[] =>
  description.is === "read" ? (description.value.description?.focus ?? []) : [];
/** A focus as a name: the team's own words, filled into a sentence that holds nothing else. */
const named = (focus: string): Phrase => ({ key: "screen.home.focus", values: { focus } });

/** "What happened?": what the team says it looks into, where it says so, then the five things a member may come with, each
 *  of which opens the places it may lead to, and help for their own situation. A focus leads where a problem does, since
 *  nobody said whether it is an issue, a place or an office, and a project started from it begins with its words as the
 *  name. Nothing is begun for them. One who may neither add to the record nor start a project has the last alone. */
// canon:8mank3 — Your team's home
// canon:p7434p — One door, "What happened?", leads a first message to one of six places, and the member decides
// canon:3dnkaw — Where a team has said what kind it is, the welcome offers its focus first, and nothing is locked or hidden by it
export function whatHappened(view: HomeView): ViewPart {
  const { me, memory, remember } = view;
  if (!mayStart(view) && me?.capabilities.includes("contribute") !== true) return layout("doors", elsewhere());
  const foci = fociOf(view);
  // One that the team has taken away since is chosen no longer.
  const chosen = foci.find((focus) => focus === memory.focused) ?? null;
  const open = STARTS.find(({ of }) => of === (chosen === null ? memory.happened : "problem"));
  return section(
    "screen.home.happened",
    layout(
      "welcome",
      layout(
        "doors",
        ...foci.map((focus) =>
          door({
            name: named(focus),
            says: "screen.home.focus-says",
            open: focus === chosen,
            does: () => remember({ happened: null, focused: focus === chosen ? null : focus }),
          }),
        ),
        ...STARTS.map(({ of, name, says }) => {
          const isOpen = chosen === null && of === open?.of;
          return door({
            name,
            says,
            open: isOpen,
            does: () => remember({ happened: isOpen ? null : of, focused: null }),
          });
        }),
        elsewhere(),
      ),
      open === undefined
        ? null
        : subsection(
            chosen === null ? open.name : named(chosen),
            layout("small", said("screen.home.you-decide")),
            layout("sheet", ...open.ways.map(wayRow)),
            layout("small", said("screen.home.walks")),
            layout("links", ...open.walks.map(({ at, name }) => link(at, withIcon("wizard", said(name))))),
          ),
      starting(view, chosen === null ? null : { words: chosen, at: foci.indexOf(chosen) }),
    ),
    { means: "screen.home.happened-means" },
  );
}

// ---- a new member, and a new team ----

/** What a new member is told first. */
export const welcome = ({ me }: HomeView): View =>
  section({ key: "screen.home.welcome", values: { member: me?.member ?? "" } }, [
    layout("note", said("screen.home.welcome-says")),
    layout(
      "links",
      link("/app/wizards/welcome", withIcon("wizard", said("screen.home.welcome-wizard"))),
      link("/app/account", withIcon("settings", said("screen.home.welcome-account"))),
      link(address(AT.glossary), withIcon("standard", said("screen.home.welcome-glossary"))),
    ),
  ]);

/** What the administrator of a team that holds nothing yet is told: that it is ready, and what to do first. */
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
export function firstSteps({ readings: { identity, description, roster } }: HomeView): View {
  const team = identity.is === "read" ? identity.value.shown.team : null;
  const isUnnamed = team !== null && typeof team === "object" && team.displayName === null;
  const isUnsaid = description.is === "read" && description.value.description === null;
  // Inviting the first is done once somebody else is in the team; where that can't be told, the step stays.
  const hasOthers = roster?.is === "read" && (roster.value ?? []).filter(({ active }) => active).length > 1;
  const step = (to: string, words: Phrase, says: Phrase): View[] => [
    link(to, said(words), { as: "button" }),
    space,
    said(says),
  ];
  return section("screen.home.ready", [
    layout("note", said("screen.home.ready-says")),
    list(
      [
        ...(isUnnamed ? [step("/app/team", "screen.home.step-name", "screen.home.step-name-says")] : []),
        ...(hasOthers ? [] : [step("/app/members", "screen.home.step-invite", "screen.home.step-invite-says")]),
        ...(isUnsaid ? [step("/app/team-identity", "screen.home.step-who", "screen.home.step-who-says")] : []),
        said("screen.home.step-project"),
      ],
      { numbered: true },
    ),
  ]);
}
