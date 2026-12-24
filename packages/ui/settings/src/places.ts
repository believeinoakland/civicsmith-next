// The places whose rules the team follows, the one it wants that Civicsmith doesn't hold, whom those places list to turn
// to, and the offices the team deals with.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  act,
  called,
  each,
  empty,
  facts,
  field,
  fold,
  form,
  heading,
  layout,
  link,
  look,
  moment,
  type Phrase,
  press,
  quiet,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  searchBox,
  section,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { languageName } from "./languages.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, done, line, memberNamed, pageAt, space, type Turned, turning } from "./parts.ts";

/** Who held an office on a day, and what they are called. */
type Holding = { readonly given: Answer<"holderAt">; readonly each: readonly Reading<Answer<"labelsOf">>[] };
type Reads = {
  readonly chosen: Answer<"profiles">;
  readonly held: Answer<"heldPlaces">;
  readonly turnTo: Answer<"placesToTurnTo">;
  readonly found?: Answer<"subjectsNamed">;
  readonly holding?: Holding;
  readonly wanted?: Answer<"wantedPlace">;
};
type Memory = {
  /** The words last searched for among the offices. */
  readonly words: string | null;
  /** The office whose holder is asked for, and the day that was asked. */
  readonly asked: { readonly office: string; readonly day: string; readonly zone: string } | null;
  readonly turned: Turned;
  readonly filled: { readonly created: number; readonly held: number } | null;
  /** The offices added on this visit, by their names. */
  readonly added: readonly string[];
};
type Places = ScreenView<Reads, Memory>;

const PAGE = 25;
const PLACE_NAME = 200;

// ---- the places ----

const coverage = ({ name, covers }: Answer<"heldPlaces">[number]): View =>
  together(called(name), covers.length === 0 ? null : quiet(called(` · ${covers.join(", ")}`)));

/** The places Civicsmith holds, those the team follows ticked, saved whole in the order they were chosen. The field's name
 *  turns on what is chosen, so that it begins again from the record once that changes. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
function choosing(held: Answer<"heldPlaces">, { profiles }: Answer<"profiles">): View {
  const chosen = profiles as readonly string[];
  const name = `places-${chosen.join("-")}`;
  const offered = held.filter(({ profile, test }) => !test || chosen.includes(profile));
  return together(
    field({
      name,
      label: "screen.places.places",
      help: "screen.places.places-help",
      takes: { any: offered.map((one) => ({ value: one.profile, words: coverage(one) })) },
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
                    words: place === undefined ? called(id) : coverage(place),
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

type TurnTo = Answer<"placesToTurnTo">["turnTo"][number];
const CONTACTS = {
  web: "screen.places.contact-web",
  email: "screen.places.contact-email",
  phone: "screen.places.contact-phone",
  mail: "screen.places.contact-mail",
  address: "screen.places.contact-address",
} as const satisfies Record<TurnTo["contacts"][number]["how"], Phrase>;
const WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
/** A day of the week by its name in the member's language. */
const dayNamed = (day: (typeof WEEK)[number], language: string): string =>
  // 1 January 2024 was a Monday.
  new Intl.DateTimeFormat(language, { weekday: "long", timeZone: "UTC" }).format(
    Date.UTC(2024, 0, 1 + WEEK.indexOf(day)),
  );

/** How to reach one of them, when it is open, and the languages it works in, as far as its place says. */
const reaching = ({ contacts, hours, languages }: TurnTo, language: string): View =>
  facts([
    ...contacts.map(
      ({ how, value }) => [CONTACTS[how], /^https?:/.test(value) ? link(value, called(value)) : called(value)] as const,
    ),
    ...(hours === null
      ? []
      : [
          [
            "screen.places.hours",
            line(
              ...hours.weekly.map(({ day, open, close }) => called(`${dayNamed(day, language)} ${open}–${close}`)),
              ...hours.bases.map(({ basis }) => called(basis)),
            ),
          ] as const,
        ]),
    ...(languages.length === 0
      ? []
      : [["screen.places.languages", called(languages.map(languageName).join(", "))] as const]),
  ]);

/** Whom the places chosen list for what Civicsmith doesn't do. */
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
const elsewhere = ({ places: chosen, turnTo }: Answer<"placesToTurnTo">, language: string): View =>
  turnTo.length === 0
    ? empty(chosen.length === 0 ? "screen.places.none" : "screen.places.elsewhere-none")
    : together(
        layout("note", said({ key: "screen.places.elsewhere-says", values: { count: turnTo.length } })),
        fold(
          "elsewhere",
          "screen.places.elsewhere-list",
          layout(
            "sheet",
            ...turnTo.map((one) =>
              row({
                key: `${one.kind}-${one.name}`,
                mark: withIcon("group"),
                words: [strong(called(one.name)), called(" · "), said(codeWord("instance", one.kind))],
                beneath: line(
                  link(one.source, said("screen.places.source")),
                  ...one.bases.map(({ basis }) => called(basis)),
                ),
                says: together(called(one.does), reaching(one, language)),
              }),
            ),
          ),
        ),
      );

// ---- offices ----

/** Who holds an office today, or why that can't be told. */
const holder = ({ given, each: [labels] }: Holding): View => {
  if (given.holder === null)
    return given.undetermined === "no_line_covers"
      ? said("screen.places.no-holder")
      : together(
          said("screen.places.held-by"),
          space,
          undetermined(said(codeWord("organisations", given.undetermined))),
        );
  const id = given.holder;
  return together(
    said("screen.places.held-by"),
    space,
    state(labels ?? { is: "waiting" }, (names) => {
      const label = names.find((one) => one.id === id)?.label ?? null;
      const name = label === null ? said("screen.ties.unnamed") : called(label);
      return thing({ kind: "entity", id, name, card: [name] });
    }),
  );
};

const today = (now: number): { readonly day: string; readonly zone: string } => ({
  day: new Intl.DateTimeFormat("en-CA", { dateStyle: "short" }).format(now),
  zone: new Intl.DateTimeFormat().resolvedOptions().timeZone,
});

/** An office found; who holds it is asked for one at a time, since each takes reads of its own. */
// canon:r4ymb1 — An office is an entity distinct from its holder
const officeRow = (
  { memory, readings, remember, now }: Places,
  { id, label }: Answer<"subjectsNamed">["items"][number],
): View => {
  const isAsked = memory.asked?.office === id;
  return row({
    key: id,
    mark: withIcon("group"),
    words: strong(
      thing({ kind: "entity", id, name: called(label), card: [called(label), said("screen.places.an-office")] }),
    ),
    beneath: isAsked ? state((readings.holding ?? { is: "waiting" }) as Reading<Holding>, holder) : null,
    end: isAsked
      ? null
      : press({
          label: "screen.places.holder",
          means: "screen.places.holder-means",
          tone: "quiet",
          does: () => remember({ asked: { office: id, ...today(now()) } }),
        }),
  });
};

const search = (view: Places): View => {
  const { memory, readings, remember } = view;
  return together(
    searchBox(
      { name: "office", label: "screen.places.office-find" },
      press({
        label: "screen.places.office-look",
        means: "screen.places.office-look-means",
        icon: "search",
        does: ({ typed }) => remember({ words: typed("office").trim() || null, asked: null, turned: [] }),
      }),
    ),
    memory.words === null
      ? null
      : state((readings.found ?? { is: "waiting" }) as Reading<Answer<"subjectsNamed">>, ({ items, next }) =>
          together(
            items.length === 0
              ? empty("screen.places.office-none")
              : layout("sheet", ...items.map((one) => officeRow(view, one))),
            turning("offices", memory.turned, next, (turned) => remember({ turned })),
          ),
        ),
  );
};

/** Entering what the places publish, and an office they don't have. Each new one has a field of its own, so that the next
 *  begins blank. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
function entering({ memory, remember }: Places): View {
  const name = `office-${memory.added.length}`;
  let adding = "";
  return together(
    layout("note", said("screen.places.offices-says")),
    memory.filled === null
      ? null
      : done("screen.places.offices-filled", said({ key: "screen.setup.offices-entered", values: memory.filled })),
    act(OPS.seedOffices, {
      label: "screen.places.offices-fill",
      args: () => ({}),
      then: ({ written: { created, held } }) => remember({ filled: { created: created.length, held } }),
    }),
    memory.added.length === 0
      ? null
      : done("screen.places.office-added", line(...memory.added.map((one) => called(one)))),
    form(
      field({ name, label: "screen.setup.office", help: "screen.setup.office-help", takes: "line" }),
      act(OPS.createEntity, {
        label: "screen.setup.office-add",
        args: ({ typed }) =>
          typed(name).trim() === ""
            ? { missing: "screen.setup.office-needed" }
            : { kind: "office", label: typed(name).trim(), aliases: [] },
        first: async (args) => {
          adding = args.label;
          return args;
        },
        then: () => remember({ added: [...memory.added, adding] }),
      }),
    ),
  );
}

// ---- the screen ----

// canon:8a58kc — Places and offices
export const places: Screen<Reads, Memory> = {
  id: "places",
  at: AT.places,
  frame: "working",
  title: "screen.places.title",
  place: "settings",
  memory: { words: null, asked: null, turned: [], filled: null, added: [] },
  asks: (_, { words, asked, turned }, me): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
    chosen: look(OPS.profiles, {}),
    held: look(OPS.heldPlaces, {}),
    turnTo: look(OPS.placesToTurnTo, {}),
    ...(words !== null && {
      found: look(OPS.subjectsNamed, { words, kinds: ["office"], after: pageAt(turned), limit: PAGE }),
    }),
    ...(asked !== null && {
      holding: each(
        look(OPS.holderAt, {
          office: asked.office,
          at: { value: asked.day, precision: "day", zone: asked.zone },
        }),
        ({ holder: id }) => (id === null ? [] : [look(OPS.labelsOf, { ids: [id] })]),
      ),
    }),
    ...(me?.administrator === true && { wanted: look(OPS.wantedPlace, {}) }),
  }),
  draw: (view) => {
    const administers = view.me?.administrator === true;
    return together(
      heading("screen.places.purpose", "screen.places.title", said("screen.places.says")),
      administers ? null : layout("note", said("screen.team.administrators-change")),
      section("screen.places.follows", following(view, administers)),
      section(
        "screen.places.elsewhere",
        state(view.readings.turnTo, (answer) => elsewhere(answer, view.liking.language)),
        {
          means: "screen.places.elsewhere-means",
        },
      ),
      section("screen.places.offices", together(search(view), administers ? entering(view) : null)),
    );
  },
};
