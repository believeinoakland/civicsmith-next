// The frames around a screen: the working one, with its masthead, band, rail and dock; and those for setup, for someone
// with no account, and for a published case.

import type { MemberFacts } from "@civicsmith/kernel-authority";
import type { IconName } from "@civicsmith/ui-assets";
import type { Band, FrameName, Landmark, OpenItems, PathStep, Place, TeamShown, View } from "../contract.ts";
import { DOCK, type Pace, RAIL, type Theme } from "./device.ts";
import { teamHead } from "./kit/layout.ts";
import {
  type Attribute,
  type Content,
  contentOf,
  element,
  guidance,
  icon,
  type Listener,
  made,
  mark,
  type Phrase,
  parts,
  sayIt,
  several,
} from "./view.ts";

/** A panel of the dock: which, what stands beside its name, what it holds, and what stays at its foot. */
export type Panelled = {
  readonly which: "assistant" | "guide";
  readonly beside: Content;
  readonly body: Content;
  readonly foot: Content | null;
};

/** All a frame is drawn from. */
export type FrameState = {
  readonly frame: FrameName;
  readonly body: Content;
  readonly screen: string | null;
  readonly me: MemberFacts | null;
  readonly team: TeamShown | null;
  readonly place: Place | null;
  /** Whether this screen is the one its place leads to. */
  readonly leads: boolean;
  readonly landmark: Landmark | null;
  /** Who heads a screen outside the working frame, where it says so. */
  readonly head: "team" | "civicsmith" | "own" | null;
  /** Whether this screen is the team's own page, where every public path begins. */
  readonly atFront: boolean;
  readonly path: readonly PathStep[];
  readonly title: Content | null;
  readonly band: Band | null;
  /** What stands at the foot of a published page, beside the credit. */
  readonly foot: Content | null;
  readonly openItems: OpenItems | null;
  readonly test: boolean;
  readonly placeAddress: (place: Place) => string | null;
  readonly landmarkAddress: (mark: Landmark) => string | null;
  readonly assistant: { readonly open: boolean } | null;
  readonly panel: Panelled | null;
  readonly menuOpen: boolean;
  readonly askPace: boolean;
  /** What is said of the page being read again after the member did something; `null` while there is nothing to say. */
  readonly reread: Phrase | null;
  /** Whether a question stands over the page, which is then out of reach. */
  readonly under: boolean;
  readonly look: {
    readonly theme: Theme;
    readonly pace: Pace;
    readonly rail: number;
    readonly dock: number;
    readonly dockSide: "left" | "right";
  };
  readonly phone: boolean;
  readonly does: {
    readonly menu: () => void;
    readonly theme: (theme: Theme) => void;
    readonly pace: (pace: Pace) => void;
    readonly assistant: () => void;
    readonly rail: (width: number) => void;
    readonly dock: (width: number) => void;
    readonly dockSide: () => void;
    readonly signOut: () => void;
  };
};

const RAIL_PLACES: readonly Place[] = ["home", "queue", "find", "add", "projects", "people", "settings"];
/** The phone's tabs; what they do not hold is on More. */
// canon:svzte0 — On a phone, the rail becomes five tabs and the dock a sheet
const TABS: readonly (Place | "more")[] = ["home", "queue", "add", "find", "more"];
const MORE: readonly Place[] = ["projects", "people", "settings"];

const PLACES: Readonly<Record<Place, readonly [IconName, name: Phrase, holds: Phrase]>> = {
  home: ["home", "screen.shell.place-home", "screen.shell.place-home-holds"],
  queue: ["queue", "screen.shell.place-queue", "screen.shell.place-queue-holds"],
  find: ["search", "screen.shell.place-find", "screen.shell.place-find-holds"],
  add: ["add", "screen.shell.place-add", "screen.shell.place-add-holds"],
  projects: ["project", "screen.shell.place-projects", "screen.shell.place-projects-holds"],
  people: ["subject", "screen.shell.place-people", "screen.shell.place-people-holds"],
  settings: ["settings", "screen.shell.place-settings", "screen.shell.place-settings-holds"],
};

const text = (value: string): Content => ({ is: "text", text: value });

/** Places of the rail as rows: their icon and name, and what they hold. */
export const placeRows = (places: readonly { readonly place: Place; readonly to: string }[]): View =>
  made(
    element(
      "div",
      { class: "mk-morerows" },
      places.map(({ place, to }) => {
        const [drawn, name, holds] = PLACES[place];
        return element(
          "div",
          { class: "mk-morerow" },
          [element("a", { class: "cs-ref", href: to }, [icon(drawn), sayIt(name)]), element("p", {}, [sayIt(holds)])],
          { key: place },
        );
      }),
    ),
  );
const button = (
  attributes: Readonly<Record<string, Attribute>>,
  children: readonly Content[],
  click: () => void,
  tip: ReturnType<typeof guidance> | null = null,
): Content =>
  element("button", { type: "button", class: "cs-btn", "data-tone": "quiet", ...attributes }, children, {
    tip,
    on: { click },
  });

const nameOf = (team: TeamShown | null): Content | null =>
  team === null ? null : team.name === null ? sayIt("screen.shell.team-unnamed") : text(team.name);

/** What the team is called where people outside read: by its name, or by its short name while it has no other. */
// canon:ezdzd5 — Everything public is the team's; its name heads every public page
export const calledOutside = (team: TeamShown | null): string | null => team?.name ?? team?.shortName ?? null;

/** The edge by which something is made wider or narrower: dragged, or moved by the arrow keys. */
// canon:brkp55 — The rail's width is each member's own
function grip(
  label: Phrase,
  width: number,
  bounds: { least: number; usual: number; most: number },
  turned: 1 | -1,
  set: (width: number) => void,
): Content {
  const within = (value: number): number => Math.round(Math.min(bounds.most, Math.max(bounds.least, value)));
  const dragged: Listener = (event, edge) => {
    const from = (event as PointerEvent).clientX;
    event.preventDefault();
    edge.setPointerCapture((event as PointerEvent).pointerId);
    const move = (moved: PointerEvent): void => set(within(width + turned * (moved.clientX - from)));
    const done = (): void => {
      edge.removeEventListener("pointermove", move);
      edge.removeEventListener("lostpointercapture", done);
    };
    edge.addEventListener("pointermove", move);
    edge.addEventListener("lostpointercapture", done);
  };
  const STEP = 16;
  const keyed: Listener = (event) => {
    const to: Readonly<Record<string, number>> = {
      ArrowLeft: width - turned * STEP,
      ArrowRight: width + turned * STEP,
      Home: bounds.usual,
    };
    const next = to[(event as KeyboardEvent).key];
    if (next === undefined) return;
    event.preventDefault();
    set(within(next));
  };
  return element(
    "button",
    {
      type: "button",
      class: "cs-grip",
      role: "separator",
      "aria-orientation": "vertical",
      "aria-label": { words: [sayIt(label)] },
      "aria-valuemin": bounds.least,
      "aria-valuemax": bounds.most,
      "aria-valuenow": width,
    },
    [],
    {
      key: "grip",
      tip: guidance(sayIt(label), sayIt("screen.shell.width-holds")),
      on: { pointerdown: dragged, keydown: keyed, dblclick: () => set(bounds.usual) },
    },
  );
}

// canon:0wgzgq — The frames differ at a glance by ground, masthead and band
const testBand = (): Content =>
  element("div", { class: "cs-testband", "data-band": "test", role: "note" }, [
    element("b", {}, [sayIt("screen.shell.test")]),
    text(" "),
    element("span", {}, [sayIt("screen.shell.test-says")]),
  ]);

// canon:vd97x0 — Civicsmith is software, never an organization, a firm or a person, and is credited quietly
const credit = (at: FrameState): Content => {
  const about = at.landmarkAddress("about");
  return element(
    about === null ? "span" : "a",
    { class: "cs-credit", href: about },
    [icon("mark"), sayIt("screen.shell.made-with")],
    { tip: mark(sayIt("screen.shell.made-with-means")) },
  );
};

/** The team's logo, beside its name and never in its place. */
// canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
const logoOf = (team: TeamShown | null): readonly Content[] =>
  team === null || team.logo === null ? [] : [element("img", { class: "logo", src: team.logo, alt: "" })];

/** Whether a name would take more than a line or two beside a phone's controls. One with a word too wide to stand there is
 *  found by the look, which has the phone's width. */
const isLong = (name: string): boolean => [...name].length > 20;

/** How many items are open, as a figure or as words, and what it means; `null` where nothing is open, or nothing counts
 *  them. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
function openShown({ openItems }: FrameState): { readonly says: Content[]; readonly means: Content[] } | null {
  if (openItems === null || (openItems.whole && openItems.count === 0)) return null;
  const { count, whole } = openItems;
  const means = sayIt("screen.shell.open-items");
  return whole
    ? { says: [{ is: "figure", value: count }], means: [means] }
    : {
        says: [sayIt({ key: "screen.shell.open-items-least", values: { count } })],
        means: [means, sayIt("screen.shell.open-items-part")],
      };
}

function masthead(at: FrameState): Content {
  const { does, look, phone } = at;
  const handle = at.me?.member ?? "";
  const pace: Phrase = look.pace === "longer" ? "screen.shell.pace-now-longer" : "screen.shell.pace-now-promptly";
  const find = at.placeAddress("find");
  const queue = at.placeAddress("queue");
  const open = openShown(at);
  const account = at.landmarkAddress("account");
  const about = at.landmarkAddress("team");
  const name = nameOf(at.team);
  const named = name === null ? [] : [name];
  return element("header", { class: "cs-mast", "data-long": isLong(at.team?.name ?? "") }, [
    element("span", { class: "mk-mastlead" }, [
      element(
        "span",
        { class: "cs-mark" },
        [icon("mark"), element("span", { class: "sr" }, [sayIt("screen.shell.civicsmith")])],
        {
          tip: mark(sayIt("screen.shell.civicsmith-means")),
        },
      ),
      ...logoOf(at.team),
      element(about === null ? "span" : "a", { class: "mk-grp", href: about }, named, {
        key: "team",
        tip: name === null ? null : mark(name, sayIt("screen.shell.team-means")),
      }),
    ]),
    element("span", { class: "spacer" }),
    element("span", { class: "mk-mastacts" }, [
      ...(find === null
        ? []
        : [
            element(
              "a",
              { class: "mk-mastsearch", href: find, "aria-label": { words: [sayIt("screen.shell.search")] } },
              [icon("search"), element("span", {}, [sayIt("screen.shell.search")])],
              {
                tip: guidance(sayIt("screen.shell.search-holds")),
              },
            ),
          ]),
      element(
        "button",
        { type: "button", class: "cs-btn mk-lvlbtn", "data-tone": "quiet", "aria-label": { words: [sayIt(pace)] } },
        [icon("question"), sayIt(phone ? "screen.shell.pace-short" : pace)],
        {
          key: "pace",
          tip: guidance(sayIt("screen.shell.pace-holds")),
          on: { click: () => does.pace(look.pace === "longer" ? "promptly" : "longer") },
        },
      ),
      // canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
      ...(at.assistant === null
        ? []
        : [
            element(
              "button",
              {
                type: "button",
                class: "cs-btn",
                "data-tone": "quiet",
                "aria-expanded": at.assistant.open ? "true" : "false",
                "data-docks": "assistant",
                "aria-label": { words: [sayIt("screen.shell.assistant")] },
              },
              [icon("machine"), sayIt("screen.shell.assistant-short")],
              {
                key: "assistant",
                tip: guidance(sayIt("screen.shell.assistant-holds")),
                on: { click: does.assistant },
              },
            ),
          ]),
      // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
      ...(open === null || queue === null
        ? []
        : [
            element(
              "a",
              { class: "cs-kind mk-hide-phone", "data-kind": "todo", href: queue },
              [icon("queue"), sayIt("screen.shell.place-queue"), text(" "), ...open.says],
              {
                key: "count",
                tip: mark(...open.means),
              },
            ),
          ]),
      element("span", { class: "mk-menuwrap" }, [
        element(
          "button",
          {
            type: "button",
            class: "mk-avatar",
            "aria-expanded": at.menuOpen ? "true" : "false",
            "aria-label": { words: [sayIt("screen.shell.menu"), text(`, ${handle}`)] },
            "data-home": true,
          },
          [text(handle.slice(0, 1).toUpperCase())],
          {
            key: "me",
            tip: guidance(text(handle), sayIt("screen.shell.menu-holds")),
            on: { click: does.menu },
          },
        ),
        ...(at.menuOpen
          ? [
              element(
                "div",
                { class: "cs-dialog mk-menu" },
                [
                  element("span", { class: "muted" }, [
                    sayIt({ key: "screen.shell.signed-in-as", values: { member: handle } }),
                  ]),
                  ...(account === null ? [] : [element("a", { href: account }, [sayIt("screen.shell.account")])]),
                  element("div", { role: "radiogroup", "aria-label": { words: [sayIt("screen.shell.theme")] } }, [
                    element("span", { class: "eyebrow" }, [sayIt("screen.shell.theme")]),
                    ...(["device", "light", "dark"] as const).map((theme) =>
                      button(
                        { role: "radio", "aria-checked": look.theme === theme ? "true" : "false" },
                        [sayIt(`screen.shell.theme-${theme}`)],
                        () => does.theme(theme),
                      ),
                    ),
                  ]),
                  button({}, [sayIt("screen.shell.sign-out")], does.signOut),
                ],
                { key: "menu" },
              ),
            ]
          : []),
      ]),
    ]),
  ]);
}

/** Each band's icon, and who can see what stands under it. */
// canon:wr2gex — Civicsmith never claims more protection than there is: what is not public is called "not public"
// canon:gyreax — What is not public is explained one hover away, and Civicsmith holds as little as it can
const BANDS: Readonly<Record<Band["is"], readonly [IconName | null, means: Phrase]>> = {
  working: [null, "screen.shell.not-public-means"],
  review: ["outward", "screen.shell.band-review-means"],
  imported: ["elsewhere", "screen.shell.band-imported-means"],
};
function band(at: FrameState): Content {
  const is = at.band?.is ?? "working";
  const [drawn, means] = BANDS[is];
  const words = at.band === null ? [sayIt("screen.shell.band-working")] : [several(...parts(at.band.words))];
  return element("div", { class: "cs-band", "data-band": is }, [
    ...(drawn === null ? [] : [icon(drawn)]),
    element(
      "span",
      {},
      [...(is === "working" ? [element("b", {}, [sayIt("mark.path.working.name")]), text(" · ")] : []), ...words],
      { tip: mark(sayIt("mark.band.means"), sayIt(means)) },
    ),
  ]);
}

const placeLink = (at: FrameState, place: Place, where: "rail" | "icons" | "tabs"): Content => {
  const [drawn, name, holds] = PLACES[place];
  const to = at.placeAddress(place);
  if (to === null) return several();
  const count = place === "queue" && where !== "tabs" ? openShown(at) : null;
  return element(
    "a",
    { href: to, "aria-current": at.place === place ? "page" : null },
    [icon(drawn), sayIt(name), ...(count === null ? [] : [element("span", { class: "count" }, count.says)])],
    { key: place, tip: where === "icons" ? mark(sayIt(name), sayIt(holds)) : guidance(sayIt(holds)) },
  );
};

// canon:fgyexd — Every screen opens with its path in the same place
function crumbs(at: FrameState): Content {
  const place = at.place;
  const root = place === null ? null : at.placeAddress(place);
  const steps: Content[] = [];
  const back = (words: Content, to: string): Content =>
    element("a", { href: to }, [words], { tip: mark(sayIt("screen.shell.back-to"), words) });
  // Outside the working frame, the path begins at the team's own page.
  const outside = calledOutside(at.team);
  const name = outside === null ? null : text(outside);
  if (at.frame !== "working" && name !== null && !at.atFront) steps.push(back(name, "/"));
  const leads = at.path.map(({ words, to }) => back(contentOf(words), to));
  // The screen its place leads to is that place: a step back to it would lead to where the member is.
  if (place !== null && root !== null && !at.leads) steps.push(back(sayIt(PLACES[place][1]), root));
  steps.push(...leads);
  const here = at.atFront && name !== null ? name : at.title;
  if (here !== null) steps.push(element("b", { "aria-current": "page" }, [here]));
  return element(
    "nav",
    { class: "mk-crumbs", "aria-label": { words: [sayIt("screen.shell.path")] } },
    steps.flatMap((step, index) =>
      index === 0 ? [step] : [element("i", { "aria-hidden": "true" }, [text(" › ")]), step],
    ),
    { key: "path" },
  );
}

// canon:5em39g — The assistant is docked beside the screen it serves, and some of the work always stays visible
// canon:ajqk7f — The assistant panel docks and never floats
function dock(at: FrameState, panel: Panelled, most: number): Content {
  const guide = panel.which === "guide";
  const name: Phrase = guide ? "screen.shell.guide" : "screen.shell.assistant";
  const wider = at.look.dock > DOCK.usual;
  const headed = (drawn: IconName, says: Phrase, means: Phrase, click: () => void): Content =>
    button({}, [icon(drawn), sayIt(says)], click, guidance(sayIt(means)));
  return element(
    "aside",
    { class: "cs-dock", "aria-label": { words: [sayIt(name)] }, "data-panel": panel.which },
    [
      element("header", {}, [
        icon(guide ? "wizard" : "machine"),
        element("span", { class: "mk-dockname" }, [
          element("span", {}, [sayIt(name)]),
          element("span", { class: "mk-beside" }, [panel.beside], { key: "beside" }),
        ]),
        ...(at.phone
          ? []
          : [
              wider
                ? headed("expand", "screen.shell.dock-usual", "screen.shell.dock-usual-means", () =>
                    at.does.dock(DOCK.usual),
                  )
                : headed("expand", "screen.shell.dock-wider", "screen.shell.dock-wider-means", () =>
                    at.does.dock(most),
                  ),
              headed("dock", "screen.shell.dock-side", "screen.shell.dock-side-means", at.does.dockSide),
            ]),
        ...(guide ? [] : [headed("close", "screen.shell.close", "screen.shell.dock-close-means", at.does.assistant)]),
      ]),
      element("div", { class: "body" }, [panel.body], { key: "body" }),
      ...(panel.foot === null ? [] : [element("footer", {}, [panel.foot], { key: "foot" })]),
      ...(at.phone
        ? []
        : [
            grip(
              "screen.shell.dock-width",
              at.look.dock,
              { ...DOCK, most },
              at.look.dockSide === "right" ? -1 : 1,
              at.does.dock,
            ),
          ]),
    ],
    { key: `dock-${panel.which}` },
  );
}

function working(at: FrameState, width: number): Content {
  const icons = at.look.rail < RAIL.icons;
  // Some of the work always stays visible beside a dock, however wide it is drawn.
  const most = Math.max(DOCK.usual, Math.round((width - at.look.rail) * 0.6));
  const wide = Math.min(at.look.dock, most);
  const panel = at.panel;
  const more = at.landmarkAddress("more");
  return element(
    "div",
    {
      class: `cs-frame cs-shell${panel === null ? "" : " with-dock"}${icons ? " rail-icons" : ""}${panel !== null && at.look.dockSide === "left" ? " dock-left" : ""}`,
      "data-frame": "working",
      inert: at.under,
      "data-rail": at.look.rail,
      "data-dock": wide,
    },
    [
      masthead(at),
      band(at),
      element(
        "nav",
        { class: "cs-rail", "aria-label": { words: [sayIt("screen.shell.places")] } },
        [
          ...RAIL_PLACES.map((place) => placeLink(at, place, icons ? "icons" : "rail")),
          grip("screen.shell.rail-width", at.look.rail, RAIL, 1, at.does.rail),
        ],
        { key: "rail" },
      ),
      element(
        "main",
        { class: "cs-main", "data-screen": at.screen, tabindex: "-1" },
        [crumbs(at), ...(at.askPace ? [paceAsked(at)] : []), at.body],
        { key: "main" },
      ),
      reread(at),
      ...(panel === null ? [] : [dock({ ...at, look: { ...at.look, dock: wide } }, panel, most)]),
      element(
        "nav",
        { class: "cs-tabs", "aria-label": { words: [sayIt("screen.shell.places")] } },
        TABS.flatMap((tab) =>
          tab !== "more"
            ? [placeLink(at, tab, "tabs")]
            : more === null
              ? // Until there is a screen that holds the other places, each is a tab, so that none is out of reach.
                MORE.map((place) => placeLink(at, place, "tabs"))
              : [
                  element(
                    "a",
                    {
                      href: more,
                      "aria-current":
                        at.landmark === "more" || (at.place !== null && MORE.includes(at.place)) ? "page" : null,
                    },
                    [icon("settings"), sayIt("screen.shell.place-more")],
                    { key: "more", tip: guidance(sayIt("screen.shell.place-more-holds")) },
                  ),
                ],
        ),
        { key: "tabs" },
      ),
    ],
    { key: "working" },
  );
}

/** The line at the foot of the work by which a member knows that what stands there is being read again. It stands there
 *  empty too, so that it is read out as it is filled. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const reread = (at: FrameState): Content =>
  element("p", { class: "mk-reread", role: "status" }, at.reread === null ? [] : [sayIt(at.reread)], { key: "reread" });

/** The question asked over the page of a member who leaves it while something on it would be lost. Nothing of that is in
 *  it: only that there is such a thing. */
export const leaveAsked = (given: {
  readonly says: readonly Phrase[];
  readonly stay: () => void;
  readonly leave: () => void;
}): Content =>
  element(
    "div",
    { class: "mk-scrim" },
    [
      element(
        "div",
        { class: "cs-dialog", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "leave-says" },
        [
          element(
            "div",
            { id: "leave-says" },
            given.says.map((one) => element("p", {}, [sayIt(one)])),
          ),
          element("div", { class: "mk-acts" }, [
            button({ "data-tone": "primary", "data-first": true }, [sayIt("screen.shell.leave-stay")], given.stay),
            button({}, [sayIt("screen.shell.leave-anyway")], given.leave),
          ]),
        ],
      ),
    ],
    {
      key: "leave-asked",
      on: {
        keydown: (event) => {
          if ((event as KeyboardEvent).key === "Escape") given.stay();
        },
      },
    },
  );

// canon:6214yv — Two levels of explanation: marks and names always, and guidance
const paceAsked = (at: FrameState): Content =>
  element(
    "div",
    { class: "cs-reason", role: "region" },
    [
      element("p", {}, [sayIt("screen.shell.pace-ask")]),
      element("div", { class: "mk-acts" }, [
        button({}, [sayIt("screen.shell.pace-promptly")], () => at.does.pace("promptly")),
        button({}, [sayIt("screen.shell.pace-longer")], () => at.does.pace("longer")),
      ]),
    ],
    { key: "pace-asked" },
  );

/** Who heads a page outside the working frame: the team, by its name; or Civicsmith, with its mark, where a team is being
 *  set up, and the team's name beside it once it has one. */
// canon:ezdzd5 — Everything public is the team's; its name heads every public page
// canon:hq14td — A reader without credentials reads "this team's Civicsmith"; "your team's Civicsmith" addresses a member
function headOf(at: Pick<FrameState, "frame" | "head" | "team">): readonly Content[] {
  const head = at.head ?? (at.frame === "setup" ? "civicsmith" : "team");
  if (head === "own") return [];
  const named = calledOutside(at.team);
  if (head === "civicsmith")
    return [
      element("header", { class: "mk-setuphead" }, [
        icon("mark"),
        element("span", { class: "mk-wordmark" }, [sayIt("screen.shell.civicsmith")]),
        ...(named === null ? [] : [element("span", { class: "grp" }, [text(named)])]),
      ]),
    ];
  if (at.team === null) return [];
  return [
    element("header", { class: "mk-setuphead" }, [
      ...logoOf(at.team),
      element("span", { class: "grp mk-grp" }, [named === null ? sayIt("screen.shell.civicsmith") : text(named)]),
    ]),
  ];
}

// canon:qpkqkt — Published pages and the pages for people without an account use their own frames
function outside(at: FrameState): Content {
  if (at.frame === "published") {
    const name = calledOutside(at.team);
    return element(
      "div",
      { class: "cs-frame", "data-frame": "published", inert: at.under },
      [
        element("header", { class: "cs-pubhead" }, [
          ...logoOf(at.team),
          element(
            "span",
            { class: "grp" },
            at.team === null ? [] : [name === null ? sayIt("screen.shell.civicsmith") : text(name)],
          ),
        ]),
        element("main", { class: "mk-pubmain", "data-screen": at.screen, tabindex: "-1" }, [crumbs(at), at.body], {
          key: "main",
        }),
        reread(at),
        element("footer", { class: "cs-pubfoot" }, [
          element("span", {}, at.foot === null ? [] : [at.foot]),
          credit(at),
        ]),
      ],
      { key: at.frame },
    );
  }
  return element(
    "div",
    { class: "cs-frame mk-plain", "data-frame": at.frame, inert: at.under },
    [
      element(
        "main",
        { class: "mk-plainmain", "data-screen": at.screen, tabindex: "-1" },
        [
          crumbs(at),
          ...headOf(at),
          at.body,
          ...(at.frame === "public" ? [element("footer", { class: "mk-small" }, [credit(at)])] : []),
        ],
        { key: "main" },
      ),
      reread(at),
    ],
    { key: at.frame },
  );
}

/** Draws the page: the band of a test Civicsmith, where it is one, and the frame. */
export const framed = (at: FrameState, width: number): Content =>
  several(...(at.test ? [testBand()] : []), at.frame === "working" ? working(at, width) : outside(at));

/** What takes the screen's place while its member is away: a page of its own, with nothing of the work behind it. */
// canon:cagrsg — Your team's page
export function lockedOver(given: {
  readonly handle: string;
  readonly team: TeamShown | null;
  /** Whether the page as it was is kept, to be brought back; and what is known of the session it stood on. */
  readonly kept: boolean;
  readonly session: "ended" | "standing" | "asked";
  readonly refused: Content | null;
  readonly busy: boolean;
  readonly typed: Listener;
  readonly unlock: () => void;
  readonly leave: () => void;
}): Content {
  const says: Phrase = !given.kept
    ? "screen.shell.locked-again"
    : given.session === "ended"
      ? "screen.shell.locked-says"
      : "screen.shell.locked-away";
  const team = calledOutside(given.team);
  return element(
    "div",
    { class: "cs-frame mk-plain", "data-frame": "public" },
    [
      element("main", { class: "mk-plainmain", "data-locked": true, tabindex: "-1" }, [
        ...(team === null
          ? []
          : [
              element("nav", { class: "mk-crumbs", "aria-label": { words: [sayIt("screen.shell.path")] } }, [
                element("b", {}, [text(team)]),
              ]),
              contentOf(teamHead("screen.shell.locked-after", { name: team, logo: given.team?.logo ?? null })),
            ]),
        element(
          "form",
          { class: "cs-section mk-sec", "aria-labelledby": "locked-title" },
          [
            element("h2", { id: "locked-title" }, [
              sayIt({ key: "screen.shell.locked", values: { member: given.handle } }),
            ]),
            element("div", { class: "cs-row" }, [
              icon("hold"),
              element("span", {}, [
                element("b", {}, [sayIt("screen.shell.locked-after")]),
                text(" "),
                sayIt(says),
                ...(given.session === "standing"
                  ? [text(" "), element("span", { role: "status" }, [sayIt("screen.shell.locked-standing")])]
                  : []),
              ]),
            ]),
            element("div", { class: "cs-field" }, [
              element("label", { for: "locked-password" }, [sayIt("screen.shell.password")]),
              element(
                "input",
                {
                  id: "locked-password",
                  class: "cs-input",
                  type: "password",
                  autocomplete: "current-password",
                  "data-first": true,
                },
                [],
                { key: "password", on: { input: given.typed } },
              ),
            ]),
            ...(given.refused === null ? [] : [given.refused]),
            element("div", { class: "mk-acts" }, [
              element(
                "button",
                { type: "submit", class: "cs-btn", "data-tone": "primary", "aria-busy": given.busy ? "true" : null },
                [sayIt("screen.shell.unlock")],
              ),
              button({}, [sayIt({ key: "screen.shell.not-me", values: { member: given.handle } })], given.leave),
            ]),
          ],
          {
            on: {
              submit: (event) => {
                event.preventDefault();
                given.unlock();
              },
            },
          },
        ),
      ]),
    ],
    { key: "locked" },
  );
}
