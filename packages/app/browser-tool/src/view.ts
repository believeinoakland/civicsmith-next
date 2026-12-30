// What the tool's page shows at each state of the tool. Whatever a page, a team's page or the device's storage states
// is written as text alone, so none of it can become a part of this page.
import type {
  BeforeGiving,
  TeamFound,
  TeamKept,
  TeamOrigin,
  ToolPart,
  ToolView,
  ToolWordKey,
  ToolWords,
} from "@civicsmith/tool-browser-capture";

/** Why an act of the member's failed, until the next thing is shown. */
export type Failed = Extract<ToolWordKey, `failed.${string}`>;

/** What the member can do on the page. */
export type Acts = {
  readonly give: (team: TeamOrigin) => void;
  readonly stop: () => void;
  readonly keep: () => void;
  readonly forget: (team: TeamOrigin) => void;
  readonly save: () => void;
};

type Child = Node | string | null;
type Set = { readonly [attribute: string]: string };

function el<K extends keyof HTMLElementTagNameMap>(
  name: K,
  set: Set,
  ...children: readonly Child[]
): HTMLElementTagNameMap[K] {
  const made = document.createElement(name);
  for (const [attribute, value] of Object.entries(set)) made.setAttribute(attribute, value);
  made.append(...children.filter((child) => child !== null));
  return made;
}

const MEGABYTE = 1_048_576;

/** The page as it stands: its title, and what is beneath it. */
export function drawn(words: ToolWords, view: ToolView, failed: Failed | null, acts: Acts): readonly Node[] {
  /** A word, each of its places filled. What fills one may be written from right to left, and is kept apart so. */
  const said = (key: ToolWordKey, values: { readonly [name: string]: string } = {}): readonly Child[] =>
    words[key].split(/\{(\w+)\}/).map((part, at) => (at % 2 === 0 ? part : el("bdi", {}, values[part] ?? "")));
  const paragraph = (...given: Parameters<typeof said>) => el("p", {}, ...said(...given));
  const button = (key: ToolWordKey, act: () => void, set: Set = {}) => {
    const made = el("button", { type: "button", class: "cs-btn", ...set }, ...said(key));
    made.addEventListener("click", act);
    return made;
  };
  const part = (of: ToolPart, items: readonly (readonly Child[])[]) =>
    el(
      "section",
      { class: "cs-section" },
      el("h2", {}, ...said(`part.${of}`)),
      el("ul", {}, ...items.map((item) => el("li", {}, ...item))),
    );

  // ---- teams ----

  /** A team by its name, and where it is: the address alone says which it is. */
  const team = ({ name, origin }: Pick<TeamKept, "name" | "origin">, id: string) =>
    el("div", { id }, el("bdi", { class: "name" }, name), el("span", { class: "id" }, origin));

  const forget = ({ origin }: Pick<TeamKept, "origin">, describedBy: string) =>
    button("team.forget", () => acts.forget(origin), {
      "data-tone": "quiet",
      "data-act": `forget ${origin}`,
      "aria-describedby": describedBy,
    });

  /** The page says it is a team's. Any site can, so the teams kept already stand beside it before one more is. */
  const offered = (found: TeamFound | null): Child =>
    found === null
      ? null
      : el(
          "section",
          { class: "cs-reason", id: "found" },
          paragraph("team.found", { team: found.name, origin: found.origin }),
          ...(found.kept
            ? [forget(found, "found")]
            : [
                paragraph("team.any_site_can_say"),
                found.alike.length > 0 ? el("p", { class: "warned" }, ...said("team.alike")) : null,
                ...(found.others.length === 0
                  ? []
                  : [
                      paragraph("team.others_kept"),
                      el("ul", {}, ...found.others.map((one, at) => el("li", {}, team(one, `other-${at}`)))),
                    ]),
                button("team.keep", acts.keep, { "data-act": "keep", "aria-describedby": "found" }),
              ]),
        );

  /** Each team with a press of its own, so that one is always picked. The only one stands out. */
  const givenTo = ({ teams, chosen }: BeforeGiving): Child =>
    teams.length === 0
      ? null
      : el(
          "ul",
          { class: "teams" },
          ...teams.map((one, at) =>
            el(
              "li",
              {},
              team(one, `team-${at}`),
              button("act.give", () => acts.give(one.origin), {
                ...(one.origin === chosen && { "data-tone": "primary" }),
                "data-act": `give ${one.origin}`,
                "aria-describedby": `team-${at}`,
              }),
              forget(one, `team-${at}`),
            ),
          ),
        );

  // ---- each state ----

  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  // canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
  const before = (of: BeforeGiving): readonly Child[] => [
    of.teams.length > 0 ? null : el("p", { class: "cs-reason" }, ...said("team.none_kept")),
    el(
      "div",
      { class: "cs-reason" },
      of.title === "" ? null : el("bdi", { class: "name" }, of.title),
      el("span", { class: "id" }, of.address),
      el("p", {}, ...said(`copy.${of.copy}`), of.mediaType === "" ? null : ` (${of.mediaType})`),
      paragraph("largest", { size: `${of.largest / MEGABYTE} MB` }),
    ),
    part(
      "takes",
      of.takes.map((one) => said(`takes.${one}`)),
    ),
    part(
      "leaves",
      of.leaves.map((one) => said(`leaves.${one}`)),
    ),
    part(
      "costs",
      of.costs.map((one) => said(`cost.${one}`)),
    ),
    givenTo(of),
  ];

  const stop = () => button("act.stop", acts.stop, { "data-act": "stop" });

  function beneath(): readonly Child[] {
    switch (view.at) {
      case "looking":
        return [];
      case "before":
        return [offered(view.found), ...before(view.before)];
      case "cannot":
        return [
          paragraph(`cannot.${view.why}`),
          offered(view.found),
          view.why === "teams_own_page" || view.why === "not_pressed" ? null : paragraph("act.save_it_yourself"),
        ];
      case "waiting":
        return [paragraph(`waiting.${view.for}`), el("p", { class: "id" }, view.team), stop()];
      case "giving": {
        const { passed, bytes } = view;
        const far = { "aria-labelledby": "at", ...(bytes !== null && { max: `${bytes}`, value: `${passed}` }) };
        return [el("p", { class: "id" }, view.team), el("progress", far), stop()];
      }
      case "given":
        return [
          el("p", { class: "id" }, view.team),
          view.left.length === 0
            ? null
            : part(
                "left_out",
                view.left.map(({ what, count }) => [...said(`left_out.${what}`), `: ${count}`]),
              ),
        ];
      case "stopped":
        return [
          paragraph(`stopped.${view.why}`),
          view.savable ? button("act.save_copy", acts.save, { "data-tone": "primary", "data-act": "save" }) : null,
          view.why === "you_stopped" ? null : paragraph("act.save_it_yourself"),
        ];
    }
  }

  return [
    el("h1", { id: "at", tabindex: "-1" }, ...said(`at.${view.at}`)),
    failed === null ? null : el("p", { class: "warned", role: "alert" }, ...said(failed)),
    ...beneath(),
  ].filter((node) => node instanceof Node);
}

/** What a member who hears the page is told as it moves on, in one line. */
export function toldOf(words: ToolWords, view: ToolView): string {
  const more =
    view.at === "waiting"
      ? words[`waiting.${view.for}`]
      : view.at === "stopped"
        ? words[`stopped.${view.why}`]
        : view.at === "cannot"
          ? words[`cannot.${view.why}`]
          : "";
  return `${words[`at.${view.at}`]} ${more}`.trim();
}
