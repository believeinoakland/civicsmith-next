// More screens for these tests: one for each thing a screen can do that the first few don't, and none that a team has.

import type { roster } from "@civicsmith/kernel-authority";
import type { signIn, signOut } from "@civicsmith/kernel-credentials";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import {
  type AnyScreen,
  act,
  called,
  dataAt,
  day,
  defineScreen,
  each,
  field,
  fold,
  form,
  forWidth,
  graph,
  handOver,
  heading,
  lanes,
  link,
  linkBeside,
  lit,
  look,
  type OpRef,
  opRef,
  pageText,
  paragraph,
  part,
  rows as pickable,
  press,
  type Reading,
  row,
  said,
  searchBox,
  state,
  tabs as tabbed,
  table,
  taken,
  thing,
  together,
  toKeep,
} from "../../contract.ts";

const ref = <A, T extends JsonValue, N extends "look" | "authored">(name: string): OpRef<A, T, string, N> =>
  ({ name }) as unknown as OpRef<A, T, string, N>;

type Nothing = Record<never, never>;
type Made = { readonly name: string };
const numbers = ref<Nothing, readonly number[], "look">("numbers");
const rows = ref<Nothing, readonly { readonly id: string; readonly name: string; readonly unsure: boolean }[], "look">(
  "rows",
);
const plain = ref<{ readonly id: string }, Made, "authored">("undoable");
const reasoned = ref<{ readonly words: string; readonly reason: string }, Made, "authored">("create_project");
const giving = ref<{ readonly name: string }, Made, "authored">("create_entity");
const eachRow = ref<{ readonly row: string; readonly reason: string }, Made, "authored">("set_aside_documents");
const ending = ref<{ readonly id: string }, Made, "authored">("sign_out_everywhere");
const begin = ref<Nothing, { readonly upload: string }, "authored">("begin_upload");
const one = ref<{ readonly upload: string; readonly index: number }, Made, "authored">("put_upload_part");
const finish = ref<{ readonly upload: string }, Made, "authored">("finish_upload");

const usual = { frame: "working", title: "screen.shell.path", memory: {}, asks: () => ({}) } as const;

const pressing = defineScreen<{ readonly numbers: readonly number[] }, { readonly least: number }>({
  id: "pressing",
  at: ["app", "pressing"],
  frame: "working",
  title: "screen.shell.path",
  place: "projects",
  memory: { least: 0 },
  asks: (_, { least }) => ({ numbers: taken(look(numbers, {}), (all) => all.filter((value) => value > least)) }),
  draw: ({ readings, memory, remember }) =>
    together(
      heading("screen.shell.path", "screen.shell.path"),
      state(readings.numbers, (all) => paragraph(called(`Numbers ${all.join(",")}`))),
      forWidth(called("Drawn wide"), called("Drawn narrow")),
      field({
        name: "least",
        label: "screen.shell.theme",
        help: "screen.shell.sorts",
        takes: {
          one: [
            { value: "0", words: called("All") },
            { value: "2", words: called("Over two") },
          ],
        },
        atOnce: { stands: String(memory.least), choose: (value) => remember({ least: Number(value) }) },
      }),
      // The draft comes once the filter is on, as one does that the assistant was asked for.
      field({
        name: "words",
        label: "screen.shell.reason",
        help: "screen.shell.reason-help",
        takes: "lines",
        ...(memory.least === 2 && { starts: "Drafted words", draft: called("Drafted by the assistant") }),
      }),
      act(reasoned, {
        args: ({ typed, reason }) =>
          typed("words") === "" ? { missing: "screen.shell.pick" } : { words: typed("words"), reason },
      }),
      act(ending, { on: "one", args: () => ({ id: "one" }) }),
      ...["a", "b"].map((id) =>
        row({
          key: id,
          words: called(`Row ${id}`),
          end: act(eachRow, { args: ({ reason }) => ({ row: id, reason }) }),
        }),
      ),
      act(plain, { key: "far", phone: "larger", label: "screen.shell.keep-draft", args: () => ({ id: "far" }) }),
      act(finish, {
        args: () => ({ upload: "" }),
        first: async (_, __, send) => {
          const { written } = await send(begin, {});
          for (const index of [0, 1])
            await send(one, { upload: written.upload, index }, { at: ["bytes"], file: new Blob([`part ${index}`]) });
          return { upload: written.upload };
        },
      }),
      part(1, "screen.shell.path", "screen.shell.met", "needed", called("Inside the part")),
      fold("closed", "screen.shell.path", [
        called("Inside the fold"),
        graph({
          trail: ["middle"],
          choose: () => {},
          things: ["middle", "a", "b", "c", "d", "e"].map((key) => ({ key, name: key, is: "person", card: [] })),
          steps: ["a", "b", "c", "d", "e"].map((to) => ({
            key: to,
            from: "middle",
            to,
            kind: "part",
            word: called("voted for"),
            grade: "B",
            card: [],
          })),
        }),
      ]),
      ...Array.from({ length: 60 }, (_, at) => paragraph(called(`Line ${at}`))),
      act(plain, { key: "last", label: "screen.shell.pick", args: () => ({ id: "last" }) }),
    ),
});

/** A step that weighs something of its own. */
const heavy = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "heavy",
  at: ["app", "heavy"],
  draw: () =>
    act(finish, {
      args: () => ({ upload: "" }),
      first: async (args, _, send) => {
        await send(reasoned, { words: "", reason: "" });
        return args;
      },
    }),
});
/** An act after which one with a rung is sent, of which the member would be told nothing. */
const following = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "following",
  at: ["app", "following"],
  draw: () =>
    act(plain, {
      label: "screen.shell.pick",
      args: () => ({ id: "one" }),
      next: async (_, __, send) => void (await send(one, { upload: "u1", index: 0 })),
    }),
});
const alike = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "alike",
  at: ["app", "alike"],
  draw: () => {
    const same = act(plain, { label: "screen.shell.pick", args: () => ({ id: "one" }) });
    return together(same, same);
  },
});
const writing = defineScreen<{ readonly made: Made }, Nothing>({
  ...usual,
  id: "writing",
  at: ["app", "writing"],
  asks: () => ({ made: look(reasoned as unknown as OpRef<Nothing, Made, string, "look">, {}) }),
  draw: () => said("screen.shell.met"),
});

const grid = defineScreen<{ readonly rows: readonly { id: string; name: string; unsure: boolean }[] }, Nothing>({
  ...usual,
  id: "grid",
  at: ["app", "grid"],
  asks: () => ({ rows: look(rows, {}) }),
  draw: ({ readings }) =>
    state(readings.rows, (all) =>
      table({
        name: "grid",
        rows: all,
        key: ({ id }) => id,
        columns: [
          {
            heading: "screen.shell.menu",
            cell: ({ id, name }) => thing({ kind: "thing", id, name: called(name), card: [called(`Card of ${name}`)] }),
            sortedBy: ({ name }) => name,
          },
          {
            heading: "screen.shell.theme",
            cell: () => called("Known"),
            undetermined: ({ unsure }) => (unsure ? called("no letter was found") : null),
          },
        ],
        panel: ({ id }) => called(`Panel of ${id}`),
      }),
    ),
});

const account = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "own-page",
  at: ["app", "own"],
  landmark: "account",
  draw: ({ liking, choose }) =>
    together(
      paragraph(called(`Likes ${liking.theme} ${liking.pace} ${liking.sounds} ${liking.language}`)),
      field({
        name: "language",
        label: "screen.shell.theme",
        takes: {
          one: [
            { value: "en", words: called("English") },
            { value: "xx", words: called("Other") },
          ],
        },
        atOnce: { stands: liking.language, choose: (language) => choose({ language }) },
      }),
      field({
        name: "theme",
        label: "screen.shell.theme",
        takes: { one: [{ value: "dark", words: called("Dark") }] },
        atOnce: { stands: liking.theme, choose: () => choose({ theme: "dark", pace: "longer", sounds: true }) },
      }),
    ),
});
const tabs = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "the-rest",
  at: ["app", "rest"],
  landmark: "more",
  draw: () => called("The other places"),
});
const team = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "the-team",
  at: ["app", "team"],
  landmark: "team",
  band: () => ({ is: "imported", words: called("Another team's case") }),
  draw: () => called("About the team"),
});
const about = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "about",
  at: ["about"],
  frame: "public",
  landmark: "about",
  draw: () => called("What this is"),
});
const published = defineScreen<{ readonly page: { readonly title: string } }, Nothing>({
  ...usual,
  id: "case",
  at: ["c", ":subject"],
  frame: "published",
  asks: ({ subject }) => ({ page: dataAt(`/c/${subject}`) }),
  draw: ({ readings }) => state(readings.page, ({ title }) => called(title)),
});
const setup = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "claim",
  at: ["claim"],
  frame: "setup",
  draw: () => called("Setting up"),
});

const handed = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "handed",
  at: ["handed"],
  frame: "setup",
  draw: ({ address: { secret } }) =>
    form(
      called(secret === null ? "no secret" : `secret: ${secret}`),
      field({ name: "word", label: "screen.shell.password", takes: "line" }),
      act(opRef<typeof signIn>("sign_in"), {
        args: ({ typed }) => ({ handle: "ana", password: typed("word"), computer: "own" }),
        next: async (_, __, send) => void (await send(opRef<typeof roster>("roster"), {})),
        signs: ({ computer }) => (computer === "own" ? "own_device" : "shared_device"),
        opens: "/app/thing/one",
        tone: "primary",
      }),
    ),
});

const KEYS = { action: "/keys", ticket: "t1", ticketField: "ticket", givenField: "token" };
const broughtBack = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "brought",
  at: ["app", "brought"],
  frame: "working",
  takesBrought: true,
  draw: ({ address: { secret } }) =>
    together(
      called(secret === null ? "nothing came" : `came: ${secret}`),
      handOver({ to: KEYS, label: "screen.shell.password", sends: "screen.shell.password" }),
    ),
});

type Kept = {
  readonly tab: string;
  readonly trail: readonly [string, ...string[]];
  readonly sought: string;
  readonly left: boolean;
  readonly saved: number;
  readonly led: number;
};
/** What a press that takes time waits for, let go by a test. */
let letGo: () => void = () => {};
const kit = defineScreen<Nothing, Kept>({
  ...usual,
  id: "kit",
  at: ["app", "kit"],
  memory: { tab: "one", trail: ["a"], sought: "", left: false, saved: 0, led: 0 },
  draw: ({ memory, remember }) =>
    together(
      heading("screen.shell.path", "screen.shell.path"),
      searchBox(
        { name: "sought", label: "screen.shell.search" },
        press({
          label: "screen.shell.search",
          means: "screen.shell.search-holds",
          tone: "primary",
          does: ({ typed }) => remember({ sought: typed("sought") + typed("secret") }),
        }),
      ),
      field({
        name: "secret",
        label: "screen.shell.password",
        takes: "password",
        paused: () => remember({ sought: "a password" }),
      }),
      paragraph(called(`Sought ${memory.sought}, saved ${memory.saved}`)),
      press({
        label: "screen.shell.save-file",
        means: "screen.shell.sorts",
        does: async () => {
          await new Promise<void>((resolve) => {
            letGo = resolve;
          });
          remember({ saved: memory.saved + 1 });
        },
      }),
      press({
        label: "screen.shell.keep-draft",
        means: "screen.shell.sorts",
        secret: "secret",
        does: ({ typed }) => remember({ sought: `with ${typed("secret")}` }),
      }),
      press({
        label: "screen.shell.close",
        means: "screen.shell.sorts",
        does: () => (memory.left ? letGo() : remember({ left: true })),
      }),
      press({
        label: "screen.shell.place-more",
        means: "screen.shell.sorts",
        does: () => remember({ led: memory.led + 1 }),
      }),
      memory.led === 0
        ? null
        : lit(row({ key: `led-${memory.led}`, words: called(`Led ${memory.led}`) }), { brings: "keyboard" }),
      pickable({
        name: "list",
        rows: [
          ...(memory.left ? [] : [{ key: "x", pick: called("X"), words: called("Row X") }]),
          { key: "y", pick: called("Y"), words: called("Row Y") },
          { key: "z", words: called("Row Z") },
        ],
        hold: { acts: () => act(eachRow, { args: ({ picked, reason }) => ({ row: picked("list").join(), reason }) }) },
      }),
      tabbed({
        name: "views",
        label: "screen.shell.places",
        tabs: [
          { value: "one", words: "screen.shell.place-find" },
          { value: "two", words: "screen.shell.place-add" },
        ],
        stands: memory.tab,
        choose: (tab) => remember({ tab }),
        body: called(`View ${memory.tab}`),
      }),
      paragraph(day("2022-03"), called(" / "), day("2018")),
      lanes({
        theirs: "screen.shell.place-people",
        ours: "screen.shell.team-unnamed",
        events: [
          { key: "1", what: called("They met") },
          { key: "2", what: called("We asked"), ours: true },
        ],
      }),
      graph({
        trail: memory.trail,
        choose: (trail) => remember({ trail }),
        things: (["a", "b", "c", "far"] as const).map((key) => ({ key, name: `Thing ${key}`, is: "person", card: [] })),
        steps: [
          ["a", "b"],
          ["b", "c"],
          ["c", "far"],
        ].map(([from = "", to = ""]) => ({
          key: from + to,
          from,
          to,
          kind: "part",
          word: called("voted for"),
          grade: "B",
          card: [],
        })),
      }),
    ),
});

const named = ref<{ readonly id: number }, Made, "look">("named");
/** Each thing an answer names, asked for by itself; and a passage of text that is chosen. */
const reading = defineScreen<
  { readonly things: { readonly given: readonly number[]; readonly each: readonly Reading<Made>[] } },
  { readonly chosen: string | null; readonly words: string | null }
>({
  ...usual,
  id: "reading",
  at: ["app", "reading"],
  memory: { chosen: null, words: null },
  asks: () => ({ things: each(look(numbers, {}), (all) => all.map((id) => look(named, { id }))) }),
  draw: ({ readings, memory, remember }) =>
    together(
      heading("screen.shell.path", "screen.shell.path"),
      state(readings.things, ({ given, each: names }) =>
        paragraph(called(given.map((id, at) => `${id} ${nameIn(names[at])}`).join())),
      ),
      pageText({
        passages: [
          { key: "a", text: "The first passage." },
          { key: "b", text: "The second passage." },
        ],
        choosing: {
          chosen: memory.chosen,
          choose: (chosen, words) => remember({ chosen, words }),
          beneath: called(`Chosen ${memory.chosen}: ${memory.words}`),
        },
      }),
    ),
});
/** Signing out from a screen of its own, boxes the record has as ticked already, and a line for an administrator. */
const leaving = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "leaving",
  at: ["app", "leaving"],
  draw: ({ me }) =>
    together(
      me?.administrator === true ? paragraph(called("The team's")) : null,
      heading("screen.shell.path", "screen.shell.path"),
      field({
        name: "kinds",
        label: "screen.shell.menu",
        takes: { any: ["one", "two", "three"].map((value) => ({ value, words: called(value) })) },
        held: ["one", "two"],
      }),
      act(giving, { args: ({ ticked }) => ({ name: ticked("kinds").join(" ") }) }),
      act(opRef<typeof signOut>("sign_out"), { args: () => ({}), ends: true }),
    ),
});
const nameIn = (one: Reading<Made> | undefined): string => (one?.is === "read" ? one.value.name : String(one?.is));

/** One that keeps something on the device, which a test does with its desk, as a panel would. */
const keeping = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "keeping",
  at: ["app", "keeping"],
  begins: ({ kept, window }) => {
    const page = window as unknown as { kept: typeof kept; heard: number };
    page.kept = kept;
    page.heard = 0;
    return kept?.heard(() => (page.heard += 1)) ?? (() => {});
  },
  draw: () => heading("screen.shell.path", "screen.shell.path"),
});

type Moving = { readonly rows: readonly string[]; readonly open: boolean };
/** A list that a test changes under the member's hands, and a form that stands in the place of what opened it. */
const moving = defineScreen<Nothing, Moving>({
  ...usual,
  id: "moving",
  at: ["app", "moving"],
  memory: { rows: ["a", "b", "c", "d"], open: false },
  draw: ({ memory, remember }) => {
    (window as unknown as { move: typeof remember }).move = remember;
    const to = (key: string, does: () => void) =>
      press({ key, label: "screen.shell.pick", means: "screen.shell.sorts", does });
    return together(
      to("top", () => {}),
      ...memory.rows.map((key) =>
        row({
          key,
          words: field({ name: `of-${key}`, label: "screen.shell.reason", takes: "line" }),
          end: to(`end ${key}`, () => remember({ rows: memory.rows.filter((one) => one !== key) })),
        }),
      ),
      memory.open
        ? form(
            field({ name: "words", label: "screen.shell.reason", takes: "line" }),
            to("close", () => remember({ open: false })),
          )
        : together(
            to("beside", () => {}),
            to("open", () => remember({ open: true })),
          ),
      fold(
        "under",
        "screen.shell.path",
        to("under", () => {}),
      ),
    );
  },
});

type Pausing = { readonly kept: { readonly picked: boolean; readonly told: string }; readonly open: boolean };
/** A field that is told as its member pauses, beside a press that writes in the same place, and one that takes it away. */
const pausing = defineScreen<Nothing, Pausing>({
  ...usual,
  id: "pausing",
  at: ["app", "pausing"],
  memory: { kept: { picked: false, told: "" }, open: true },
  draw: ({ memory: { kept, open }, remember }) =>
    together(
      paragraph(called(`Picked ${kept.picked}, told ${kept.told}.`)),
      open
        ? field({
            name: "words",
            label: "screen.shell.reason",
            takes: "line",
            paused: (told) => remember({ kept: { ...kept, told } }),
          })
        : null,
      press({
        key: "pick",
        label: "screen.shell.pick",
        means: "screen.shell.sorts",
        on: kept.picked,
        does: () => remember({ kept: { ...kept, picked: true } }),
      }),
      press({
        key: "close",
        label: "screen.shell.close",
        means: "screen.shell.sorts",
        does: () => remember({ open: false }),
      }),
    ),
});

/** A link to an address of the interface's own, and one that opens the same beside the page. */
const beside = defineScreen<Nothing, Nothing>({
  ...usual,
  id: "beside",
  at: ["app", "beside"],
  draw: () =>
    together(
      link("/app/leading", said("screen.shell.pick")),
      linkBeside("/app/leading", said("screen.shell.sorts"), { as: "button" }),
    ),
});

/** A button that opens an act, and says which while it is closed. */
const leading = defineScreen<Nothing, { readonly open: boolean }>({
  ...usual,
  id: "leading",
  at: ["app", "leading"],
  memory: { open: false },
  draw: ({ memory: { open }, remember }) =>
    together(
      press({
        label: "screen.shell.pick",
        means: "screen.shell.sorts",
        on: open,
        ...(!open && { opens: [reasoned, plain] }),
        does: () => remember({ open: !open }),
      }),
      open ? act(plain, { label: "screen.shell.keep-draft", args: () => ({ id: "one" }) }) : null,
    ),
});

/** What is lost as it is left: texts shown only now, or what the member writes; and acts told apart by their keys. */
const losing = defineScreen<{ readonly numbers: readonly number[] }, Nothing>({
  id: "losing",
  at: ["app", "losing", ":subject"],
  frame: "working",
  title: "screen.shell.path",
  memory: {},
  asks: () => ({ numbers: look(numbers, {}) }),
  draw: ({ address: { subject }, readings }) =>
    together(
      state(readings.numbers, (all) => called(`of ${all.length}`)),
      link("/app/rows", called("Away")),
      ...(subject === "once"
        ? [
            toKeep({ text: "first-secret", file: "first.txt", once: true }),
            toKeep({ text: "second-secret", file: "second.txt", once: true }),
          ]
        : [
            field({ name: "note", label: "screen.shell.reason", takes: "lines" }),
            searchBox(
              { name: "sought", label: "screen.shell.search" },
              press({ label: "screen.shell.search", means: "screen.shell.search-holds", does: () => {} }),
            ),
            act(giving, {
              args: ({ typed }) =>
                typed("note") === "" ? { missing: "screen.shell.reason-needed" } : { name: typed("note") },
            }),
            act(reasoned, { reason: "none", args: () => ({ words: "", reason: "" }) }),
          ]),
      act(plain, { key: "one", label: "screen.shell.keep-draft", args: () => ({ id: "one" }) }),
      act(plain, { key: "two", label: "screen.shell.keep-draft", args: () => ({ id: "two" }) }),
    ),
});

export const MORE: readonly AnyScreen[] = [
  losing,
  beside,
  leading,
  pausing,
  moving,
  keeping,
  kit,
  handed,
  broughtBack,
  pressing,
  reading,
  heavy,
  following,
  alike,
  writing,
  grid,
  account,
  tabs,
  team,
  about,
  published,
  setup,
  leaving,
];
