// The places whose rules the team follows, the one it wants that Civicsmith doesn't hold, the way to those that its places
// list to turn to, and the offices the team deals with.

import {
  type Ask,
  act,
  called,
  empty,
  field,
  heading,
  layout,
  link,
  look,
  moment,
  quiet,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { entering, OFFICE_MEMORY, type OfficeMemory, type OfficeReads, officeAsks, officesHeld } from "./offices.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, done, line, memberNamed, space } from "./parts.ts";

type Reads = OfficeReads & {
  readonly chosen: Answer<"profiles">;
  readonly held: Answer<"heldPlaces">;
  readonly turnTo: Answer<"placesToTurnTo">;
  readonly wanted?: Answer<"wantedPlace">;
};
type Places = ScreenView<Reads, OfficeMemory>;

const PLACE_NAME = 200;

// ---- the places ----

const coverage = ({ name, covers }: Answer<"heldPlaces">[number]): View =>
  together(called(name), covers.length === 0 ? null : quiet(called(` · ${covers.join(", ")}`)));

/** The places Civicsmith holds, those the team follows ticked, saved whole in the order they were chosen. One it follows
 *  that is held no longer stands among them, since nothing can be saved until it is unticked. The field's name turns on
 *  what is chosen, so that it begins again from the record once that changes. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
function choosing(held: Answer<"heldPlaces">, { profiles }: Answer<"profiles">): View {
  const chosen = profiles as readonly string[];
  const name = `places-${chosen.join("-")}`;
  const offered = held.filter(({ profile, test }) => !test || chosen.includes(profile));
  const gone = chosen.filter((id) => !held.some(({ profile }) => profile === id));
  return together(
    field({
      name,
      label: "screen.places.places",
      help: "screen.places.places-help",
      takes: {
        any: [
          ...offered.map((one) => ({ value: one.profile as string, words: coverage(one) })),
          ...gone.map((id) => ({ value: id, words: said("screen.places.place-gone") })),
        ],
      },
      choices: "plain",
      held: chosen,
    }),
    act(OPS.chooseProfiles, {
      label: "screen.places.use",
      args: ({ ticked }) => {
        const now = ticked(name);
        return { profiles: [...chosen.filter((id) => now.includes(id)), ...now.filter((id) => !chosen.includes(id))] };
      },
    }),
  );
}

/** The place the team works in that isn't among those held, by its name, which stays in its own Civicsmith. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
const wanting = ({ wanted }: Answer<"wantedPlace">, held: Answer<"heldPlaces">): View => {
  const come = held.filter(({ profile }) => wanted?.held.includes(profile));
  return together(
    field({
      name: "wanted",
      label: "screen.places.wanted",
      help: "screen.places.wanted-help",
      takes: "line",
      most: PLACE_NAME,
      ...(wanted !== null && { starts: wanted.name }),
    }),
    wanted === null
      ? null
      : layout("small", said("screen.team.set-by"), space, memberNamed(wanted.by), called(" · "), moment(wanted.at)),
    come.length === 0
      ? wanted === null
        ? null
        : layout("note", said("screen.places.wanted-means"))
      : done("screen.places.wanted-come", line(...come.map(({ name }) => called(name)))),
    layout(
      "acts",
      act(OPS.nameWantedPlace, {
        key: "save",
        label: "screen.places.wanted-save",
        args: ({ typed }) =>
          typed("wanted").trim() === ""
            ? { missing: "screen.setup.place-name-needed" }
            : { name: typed("wanted").trim() },
      }),
      wanted === null
        ? null
        : act(OPS.nameWantedPlace, {
            key: "none",
            label: "screen.places.wanted-drop",
            tone: "quiet",
            args: () => ({ name: null }),
          }),
    ),
  );
};

const following = ({ readings }: Places, administers: boolean): View =>
  state(readings.held, (held) =>
    together(
      state(readings.chosen, (chosen) =>
        administers
          ? choosing(held, chosen)
          : chosen.profiles.length === 0
            ? empty("screen.places.none")
            : layout(
                "sheet",
                ...chosen.profiles.map((id) => {
                  const place = held.find(({ profile }) => profile === id);
                  return row({
                    key: id,
                    mark: withIcon("group"),
                    words: place === undefined ? said("screen.places.place-gone") : coverage(place),
                  });
                }),
              ),
      ),
      administers
        ? state((readings.wanted ?? { is: "waiting" }) as Reading<Answer<"wantedPlace">>, (wanted) =>
            wanting(wanted, held),
          )
        : null,
    ),
  );

// ---- where else to go ----

/** How many the places chosen list for what Civicsmith doesn't do, and the way to them. */
const elsewhere = ({ places: chosen, turnTo }: Answer<"placesToTurnTo">): View =>
  turnTo.length === 0
    ? empty(chosen.length === 0 ? "screen.places.none" : "screen.places.elsewhere-none")
    : together(
        layout("note", said({ key: "screen.places.elsewhere-says", values: { count: turnTo.length } })),
        layout("links", link("/app/elsewhere", withIcon("group", said("screen.places.elsewhere-list")))),
      );

// ---- the screen ----

// canon:8a58kc — Places and offices
export const places: Screen<Reads, OfficeMemory> = {
  id: "places",
  at: AT.places,
  frame: "working",
  title: "screen.places.title",
  place: "settings",
  memory: OFFICE_MEMORY,
  asks: (_, memory, me): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
    chosen: look(OPS.profiles, {}),
    held: look(OPS.heldPlaces, {}),
    turnTo: look(OPS.placesToTurnTo, {}),
    ...officeAsks(memory),
    ...(me?.administrator === true && { wanted: look(OPS.wantedPlace, {}) }),
  }),
  draw: (view) => {
    const administers = view.me?.administrator === true;
    return together(
      heading("screen.places.purpose", "screen.places.title", said("screen.places.says")),
      administers ? null : layout("note", said("screen.team.administrators-change")),
      section("screen.places.follows", following(view, administers)),
      section("screen.places.elsewhere", state(view.readings.turnTo, elsewhere), {
        means: "screen.places.elsewhere-means",
      }),
      section("screen.places.offices", together(officesHeld(view, administers), administers ? entering(view) : null)),
    );
  },
};
