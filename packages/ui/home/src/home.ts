// The team's home: where a member begins.

import { type Ask, called, heading, layout, said, state, together, type View, written } from "@civicsmith/ui-shell";
import { AT_NO_ACT } from "./acting.ts";
import { areas } from "./home-areas.ts";
import { firstSteps, welcome, whatHappened } from "./home-begin.ts";
import { gettingIn, projects } from "./home-projects.ts";
import { asks, type HomeScreen, type HomeView, isIn, type Reads, working } from "./home-seen.ts";
import { before, needsTeam, needsYou, news, told, urgent } from "./home-waiting.ts";
import { AT, joined } from "./parts.ts";

/** What the team is called, what it says it is for, and what it looks into. */
function headed({ readings: { identity, description } }: HomeView): View {
  const team = identity.is === "read" ? identity.value.shown.team : null;
  const name = team !== null && typeof team === "object" ? (team.displayName ?? team.slug) : null;
  const told = description.is === "read" ? description.value.description : null;
  const focus =
    told === null
      ? null
      : joined(
          told.focus.map((one) => written(one)),
          " · ",
        );
  const purpose = told === null || told.purpose === null ? null : written(told.purpose);
  const head = heading(
    "screen.home.purpose",
    name === null ? "screen.home.title" : { thing: called(name), card: [said("screen.home.purpose")] },
    purpose ?? focus,
  );
  return purpose === null || focus === null ? head : together(head, layout("small", focus));
}

type Standing = "new_team" | "new_member" | "between" | "member";
/** Who the home is drawn for: an administrator of a team that holds no document, and who is in no project; a member who is
 *  in none; one whose projects are all closed; or one who works in a project. `null` until it can be told. */
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
function standing({ readings: { own, documents, listed }, me }: HomeView): Standing | null {
  if (own.is !== "read") return null;
  if (working(own.value.given).length > 0) return "member";
  if (own.value.given.some(isIn)) return "between";
  if (me?.administrator !== true) return "new_member";
  if (documents.is === "waiting" || listed.is === "waiting") return null;
  const isEmpty =
    documents.is === "read" &&
    documents.value.total === 0 &&
    listed.is === "read" &&
    listed.value.entries.length === 0 &&
    own.value.given.length === 0;
  return isEmpty ? "new_team" : "new_member";
}

// canon:8mank3 — Your team's home
// canon:e8paa4 — One home for every member
export const home: HomeScreen = {
  id: "home",
  at: AT.home,
  frame: "working",
  title: "screen.home.title",
  place: "home",
  opensPlace: true,
  memory: { ...AT_NO_ACT, happened: null, focused: null },
  asks: (address, memory, me, beside, now) =>
    asks(address, memory, me, beside, now) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => {
    const { own, feed } = view.readings;
    const who = standing(view);
    const isMember = who === "member";
    return together(
      urgent(view),
      headed(view),
      who === "new_member" ? welcome(view) : who === "new_team" ? firstSteps(view) : null,
      layout("stack", told(view, who === "new_team")),
      state(feed, (page) =>
        together(
          layout("stack", before(page)),
          needsYou(view, page, isMember),
          who === "new_team" ? null : needsTeam(view, page),
        ),
      ),
      // Invitations and photos are in reads of their own, and stand though the feed could not be read.
      feed.is === "refused" || feed.is === "unreached" ? needsYou(view, null, isMember) : null,
      who === "new_team" ? null : areas(view),
      isMember || who === null
        ? state(own, ({ given }) => (isMember ? projects(view, given) : null))
        : who === "new_member" || who === "between"
          ? gettingIn(view, who === "between")
          : null,
      who === "new_team" || feed.is !== "read" ? null : news(view, feed.value),
      whatHappened(view),
    );
  },
};
