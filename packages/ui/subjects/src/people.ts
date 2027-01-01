// People: the directory of whom and what the record follows.

import type { HeldPlace } from "@civicsmith/kernel-instance";
import type { Entity, EntityKind, Page } from "@civicsmith/substrate-entities";
import {
  type Ask,
  type Choice,
  called,
  field,
  fold,
  heading,
  layout,
  link,
  look,
  type Phrase,
  press,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  searchBox,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { adding } from "./adding.ts";
import { chooseWhom, type Found, type Looking, lookForWhom, NOWHERE, type Whom } from "./choosing.ts";
import { askPlaces } from "./from-places.ts";
import { OPS } from "./ops.ts";
import { AT, after, atTimes, ELSEWHERE, gapless, note, pager, type Turned } from "./parts.ts";
import { askHolders, type HeldPosts, holdersIn } from "./people-holding.ts";
import { personRow, type Row, rowsFor } from "./people-rows.ts";

/** What the directory shows: each choice, its word, and the kinds it lists, `null` for all. The names are also what an
 *  address ends in, as `/app/people/offices`. */
const SHOWN = {
  both: ["screen.people.show-both", ["person", "institution", "body", "movement"]],
  people: ["screen.people.show-people", ["person"]],
  organizations: ["screen.people.show-organizations", ["institution", "body", "movement"]],
  offices: ["screen.people.show-offices", ["office"]],
  ordinances: ["screen.people.show-ordinances", ["ordinance"]],
  contracts: ["screen.people.show-contracts", ["contract"]],
  funds: ["screen.people.show-funds", ["fund"]],
  sources: ["screen.people.show-sources", ["source"]],
  everything: ["screen.people.show-everything", null],
} as const satisfies Readonly<Record<string, readonly [Phrase, readonly EntityKind[] | null]>>;
export type Shown = keyof typeof SHOWN;
const isShown = (name: string | null): name is Shown => name !== null && Object.hasOwn(SHOWN, name);

const ORDERS = [
  { value: "newest", words: said("screen.people.order-newest") },
  { value: "name", words: said("screen.people.order-name") },
] as const satisfies readonly Choice[];
type Order = (typeof ORDERS)[number]["value"];

/** How many stand on one page. Each row asks for itself who somebody is and what names them. */
const PAGE = 25;

type Memory = {
  readonly shown: Shown | null;
  readonly order: Order;
  readonly words: string;
  readonly turned: Turned;
  readonly body: Looking<Whom>;
  /** A name typed to be added, for those it may be already. */
  readonly near: string;
};
type Reads = {
  readonly list: { readonly rows: readonly Row[]; readonly next: string | null };
  readonly holding?: HeldPosts;
  readonly bodies?: Found;
  readonly near?: Found;
  /** The places by their names, where an office may be listed. */
  readonly places?: readonly HeldPlace[];
};
type People = ScreenView<Reads, Memory>;

/** What is shown: what the member chose, or else what the address says, or people and organizations. */
const shownNow = ({ shown }: Memory, subject: string | null): Shown => shown ?? (isShown(subject) ? subject : "both");

function kindsLookedIn(shown: Shown): readonly EntityKind[] | null {
  // Somebody who types the name of an office looks for whoever holds it, and the office's row says who that is.
  return shown === "both" ? [...SHOWN.both[1], "office"] : SHOWN[shown][1];
}

const listsOffices = (shown: Shown, { words }: Memory): boolean =>
  (words === "" ? SHOWN[shown][1] : kindsLookedIn(shown))?.some((kind) => kind === "office") ?? true;

const listed = (shown: Shown, { words, order, turned }: Memory): Ask<Page<Entity>> =>
  words === ""
    ? look(OPS.entityDirectory, { kinds: SHOWN[shown][1], order, after: after(turned), limit: PAGE })
    : look(OPS.subjectsNamed, { words, kinds: kindsLookedIn(shown), after: after(turned), limit: PAGE });

const searchLine = ({ memory, remember }: People): View =>
  searchBox(
    { name: "words", label: "screen.people.words", starts: memory.words },
    press({
      label: "screen.people.search",
      means: "screen.people.search-means",
      icon: "search",
      tone: "primary",
      does: ({ typed }) => remember({ words: typed("words").trim(), turned: [], body: NOWHERE }),
    }),
  );

const filters = ({ memory, remember, address }: People): View =>
  layout(
    "cards",
    field({
      name: "shown",
      label: "screen.people.show",
      takes: {
        one: Object.entries(SHOWN).map(([value, [word]]): Choice => ({ value, words: said(word) })),
      },
      choices: "menu",
      atOnce: {
        stands: shownNow(memory, address.subject),
        choose: (value) => {
          if (isShown(value)) remember({ shown: value, turned: [], body: NOWHERE });
        },
      },
    }),
    // Names found by their words come in an order of their own.
    memory.words !== ""
      ? null
      : field({
          name: "order",
          label: "screen.people.order",
          takes: { one: ORDERS },
          choices: "menu",
          atOnce: {
            stands: memory.order,
            choose: (value) => remember({ order: value === "name" ? "name" : "newest", turned: [], body: NOWHERE }),
          },
        }),
  );

/** Whether nothing was typed or chosen, so that an empty list is an empty record. */
const nothingAsked = ({ memory, address }: People): boolean =>
  memory.words === "" && memory.turned.length === 0 && shownNow(memory, address.subject) === "both";

/** What stands in place of a list with nobody in it. */
// canon:3j471j — People
// canon:rf46rp — An empty screen offers a next step only on something the member has just created
function nobody(view: People): View {
  const { memory } = view;
  // How somebody enters the record is said in words, and no way there is offered.
  const [is, says]: readonly [View, Phrase] =
    memory.words !== ""
      ? [said({ key: "screen.people.none-found", values: { words: memory.words } }), "screen.people.none-found-says"]
      : nothingAsked(view)
        ? [said("screen.people.none"), "screen.people.none-says"]
        : [said("screen.people.none-of-kind"), "screen.people.none-of-kind-says"];
  return layout("sheet", row({ mark: withIcon("nobody"), words: [strong(is), gapless, said(says)] }));
}

function directory(view: People, list: Reading<Reads["list"]>): View {
  const { memory, remember, address } = view;
  const shown = shownNow(memory, address.subject);
  return section(
    memory.words === "" ? SHOWN[shown][0] : "screen.people.found",
    state(list, ({ rows, next }) =>
      rows.length === 0 && memory.turned.length === 0
        ? nobody(view)
        : together(
            layout("sheet", ...rows.map((one) => personRow(one, atTimes(view.readings.places), view.liking.language))),
            pager("list", memory.turned, next, (turned) => remember({ turned })),
          ),
    ),
  );
}

/** Whoever holds an office in one body today. */
// canon:3j471j — People
const inABody = ({ memory, remember, readings, liking }: People): View => {
  const holding = atTimes(readings.holding);
  return layout(
    "panel",
    chooseWhom({
      key: "body",
      label: "screen.people.holding",
      help: "screen.people.holding-help",
      stands: memory.body,
      change: (body) => remember({ body }),
      found: atTimes(readings.bodies),
      kinds: SHOWN.organizations[1],
      but: null,
    }),
    holding === undefined ? null : holdersIn(holding, liking.language),
  );
};

// canon:3j471j — People
export const people: Screen<Reads, Memory> = {
  id: "people",
  at: AT.people,
  frame: "working",
  title: "screen.people.title",
  place: "people",
  opensPlace: true,
  memory: { shown: null, order: "newest", words: "", turned: [], body: NOWHERE, near: "" },
  asks: ({ subject }, memory, _me, _beside, now) => ({
    list: rowsFor(listed(shownNow(memory, subject), memory), now),
    ...(listsOffices(shownNow(memory, subject), memory) && { places: askPlaces() }),
    ...(memory.body.words !== "" && { bodies: lookForWhom(memory.body.words, SHOWN.organizations[1], now) }),
    ...(memory.body.chosen !== null && { holding: askHolders(memory.body.chosen.id, now) }),
    ...(memory.near !== "" && { near: lookForWhom(memory.near, null, now) }),
  }),
  draw: (view) => {
    const { memory, remember, address, readings, go } = view;
    const shown = shownNow(memory, address.subject);
    return together(
      heading("screen.people.purpose", "screen.people.title", [
        said("screen.people.says"),
        gapless,
        link(ELSEWHERE.members, said("screen.people.members")),
        called("."),
      ]),
      searchLine(view),
      filters(view),
      note("screen.people.rows-say"),
      directory(view, readings.list),
      fold("holding", "screen.people.holding-title", inABody(view)),
      adding({
        anything: shown !== "both" && shown !== "people" && shown !== "organizations",
        near: atTimes(readings.near),
        nearTo: memory.near,
        typed: (near) => remember({ near }),
        made: (entity) => go(screenAddress(AT.person, { subject: entity })),
      }),
      layout("links", link(ELSEWHERE.registers, withIcon("search", said("screen.people.registers")))),
    );
  },
};
