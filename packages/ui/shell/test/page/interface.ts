// The interface as these tests run it in a browser: a few screens that between them use what the contract offers, over
// ops of the kernel and some of no package, whose names the tests' own program answers.

import type { createProject, roster } from "@civicsmith/kernel-authority";
import type { signIn } from "@civicsmith/kernel-credentials";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import {
  type AnyScreen,
  act,
  type Browser,
  called,
  defineScreen,
  docked,
  field,
  fold,
  type Guide,
  type GuideDesk,
  heading,
  type Interface,
  type InterfaceParts,
  look,
  type OpenItems,
  type OpRef,
  opRef,
  paragraph,
  refreshed,
  row,
  said,
  startInterface,
  state,
  type TeamShown,
  table,
  taken,
  thing,
  together,
  undetermined,
  written,
} from "../../contract.ts";
import { MORE } from "./more.ts";

const ref = <A, T extends JsonValue, N extends "look" | "propose" | "authored">(name: string): OpRef<A, T, string, N> =>
  ({ name }) as unknown as OpRef<A, T, string, N>;

type Made = { readonly name: string };
type Row = { readonly id: string; readonly name: string; readonly amount: number; readonly unsure: boolean };
const readThing = ref<{ readonly id: string }, { readonly title: string; readonly says: string }, "look">("read_thing");
const rows = ref<Record<never, never>, readonly Row[], "look">("rows");
const undo = ref<{ readonly id: string }, Made, "authored">("undoable");
const reasoned = ref<{ readonly id: string; readonly reason: string }, Made, "authored">("create_project");
const ending = ref<{ readonly id: string }, Made, "authored">("sign_out_everywhere");
const signed = ref<{ readonly id: string }, Made, "authored">("release_documents");
const sent = ref<{ readonly id: string; readonly words: string }, Made, "authored">("capture_address");
const guarded = ref<{ readonly id: string }, Made, "authored">("issue_reset_link");
const onSet = ref<{ readonly ids: readonly string[] }, JsonValue, "authored">("set_aside_documents");
const removing = ref<{ readonly id: string }, Made, "authored">("delete_note");
const giving = ref<{ readonly name: string }, Made, "authored">("put_upload_part");

const front = defineScreen<Record<never, never>, Record<never, never>>({
  id: "front",
  at: [],
  frame: "public",
  title: "screen.shell.civicsmith",
  memory: {},
  asks: () => ({}),
  draw: () =>
    together(
      heading("screen.shell.team-means", "screen.shell.civicsmith"),
      field({ name: "handle", label: "screen.shell.menu", takes: "line" }),
      field({ name: "password", label: "screen.shell.password", takes: "password" }),
      act(opRef<typeof signIn>("sign_in"), {
        args: ({ typed }) => ({ handle: typed("handle"), password: typed("password"), computer: "own" }),
        signs: "own_device",
        tone: "primary",
      }),
      act(opRef<typeof signIn>("sign_in"), {
        args: ({ typed }) => ({ handle: typed("handle"), password: typed("password"), computer: "shared" }),
        signs: "shared_device",
        label: "screen.shell.nowhere-home",
      }),
    ),
});

const home = defineScreen<{ readonly members: number }, { readonly turn: number }>({
  id: "home",
  at: ["app"],
  frame: "working",
  title: "screen.shell.place-home",
  place: "home",
  opensPlace: true,
  memory: { turn: 0 },
  asks: () => ({ members: taken(look(opRef<typeof roster>("roster"), {}), (all) => all.length) }),
  draw: ({ readings, memory, remember }) =>
    together(
      heading("screen.shell.place-home-holds", "screen.shell.place-home"),
      fold("why", "screen.shell.not-public-means", said("screen.shell.reason-help"), { firstVisit: true }),
      state(readings.members, (count) => paragraph(said({ key: "screen.shell.held", values: { count } }))),
      thing({ kind: "thing", id: "a b/c", name: called("The thing"), card: [written("From a letter")] }),
      thing({ kind: "nothing_opens", id: "x", name: called("Elsewhere"), card: [written("Kept")] }),
      paragraph(said({ key: "screen.shell.held", values: { count: memory.turn } })),
      act(opRef<typeof createProject>("create_project"), {
        reason: "none",
        args: () => {
          remember({ turn: memory.turn + 1 });
          return { missing: "screen.shell.password-needed" };
        },
      }),
    ),
});

const aThing = defineScreen<
  { readonly thing: { readonly title: string; readonly says: string } },
  { readonly sent: number; readonly refused: string | null }
>({
  id: "thing",
  at: ["app", "thing", ":subject"],
  frame: "working",
  title: "screen.shell.opens",
  place: "find",
  opensPlace: true,
  opens: ["thing"],
  memory: { sent: 0, refused: null },
  asks: ({ subject }) => ({ thing: refreshed(look(readThing, { id: subject ?? "" })) }),
  draw: ({ address, readings, memory, remember }) => {
    const on = address.subject ?? "";
    const then = (): void => remember({ sent: memory.sent + 1 });
    return together(
      state(readings.thing, ({ title, says }) =>
        together(heading("screen.shell.opens", { thing: written(title), card: [called("Letter")] }), written(says)),
      ),
      undetermined(
        together(
          said("screen.shell.waiting-undated"),
          thing({ kind: "thing", id: "z", name: called("Named"), card: [called("Card")] }),
        ),
      ),
      act(undo, {
        on,
        args: () => ({ id: on }),
        then,
        label: "screen.shell.keep-draft",
        forGood: ({ chosen }) => (chosen("one") === "b" ? ["screen.shell.sorts"] : []),
        refused: ({ code }) => remember({ refused: code }),
      }),
      memory.refused === null ? null : called(`told: ${memory.refused}`),
      act(reasoned, { on, args: ({ reason }) => ({ id: on, reason }) }),
      act(ending, { on, args: () => ({ id: on }) }),
      act(signed, { on, args: () => ({ id: on }) }),
      field({
        name: "words",
        label: "screen.shell.reason",
        takes: "lines",
        starts: "Drafted words",
        draft: said("mark.origin.machine.name"),
      }),
      field({
        name: "one",
        label: "screen.shell.theme",
        takes: {
          one: [
            { value: "a", words: called("First") },
            { value: "b", words: called("Second"), means: "screen.shell.sorts" },
          ],
        },
      }),
      act(sent, {
        on,
        args: ({ typed, chosen }) =>
          typed("words") === "" || chosen("one") === null
            ? { missing: "screen.shell.reason-needed" }
            : { id: on, words: typed("words") },
      }),
      act(guarded, { on, args: () => ({ id: on }) }),
      act(removing, { on, args: () => ({ id: on }) }),
      field({ name: "file", label: "screen.shell.pick", takes: { file: "*/*" } }),
      act(giving, {
        args: ({ file }) => ({ name: file("file")?.name ?? "" }),
        bytes: ({ file }) => {
          const given = file("file");
          return given === null ? null : { at: ["part", "bytes"], file: given };
        },
      }),
    );
  },
});

const things = defineScreen<{ readonly rows: readonly Row[] }, Record<never, never>>({
  id: "rows",
  at: ["app", "rows"],
  frame: "working",
  title: "screen.shell.places",
  place: "projects",
  opensPlace: true,
  memory: {},
  path: () => [{ words: called("Between"), to: "/app/thing/between" }],
  band: () => ({ is: "review", words: called("Shared until Friday") }),
  asks: () => ({ rows: look(rows, {}) }),
  draw: ({ readings }) =>
    together(
      heading("screen.shell.places", "screen.shell.places"),
      state(
        readings.rows,
        (all) =>
          table({
            name: "rows",
            rows: all,
            key: ({ id }) => id,
            columns: [
              { heading: "screen.shell.menu", cell: ({ name }) => called(name), sortedBy: ({ name }) => name },
              {
                heading: "screen.shell.sorts",
                cell: ({ amount }) => called(String(amount)),
                sortedBy: ({ amount }) => amount,
                figures: true,
              },
            ],
            undetermined: ({ unsure }) => unsure,
            panel: ({ id }) =>
              row({
                words: called(`Panel of ${id}`),
                end: act(undo, { on: id, args: () => ({ id }), label: "screen.shell.keep-draft" }),
              }),
            hold: {
              acts: (ids) =>
                together(
                  act(onSet, {
                    args: ({ reason }) => ({ ids, reason }) as { readonly ids: readonly string[] },
                    names: (item) => called(`Named ${item}`),
                  }),
                  act(reasoned, {
                    args: ({ reason }) => ({ id: "", reason }),
                    every: (args) => ids.map((id) => ({ item: id, args: { ...args, id } })),
                    once: async (send) => void (await send(undo, { id: "told" })),
                    names: (item) => called(`Each ${item}`),
                  }),
                ),
            },
          }),
        { none: (all) => all.length === 0 },
      ),
    ),
});

const dropping = defineScreen<Record<never, never>, Record<never, never>>({
  id: "dropping",
  at: ["app", "dropping"],
  frame: "working",
  title: "screen.shell.path",
  memory: {},
  asks: () => ({}),
  draw: () => act(reasoned, { args: () => ({ id: "one", reason: "Written by the screen" }) }),
});

const panelled = (id: string, leads: { readonly place: "queue"; readonly opensPlace: true } | null = null): AnyScreen =>
  defineScreen<Record<never, never>, Record<never, never>>({
    id,
    at: ["dock", id],
    frame: "working",
    title: "screen.shell.assistant",
    ...leads,
    memory: {},
    asks: () => ({}),
    draw: ({ beside, address }) =>
      docked({
        beside: called("Left today"),
        // Words alone, more of them than a phone has room for.
        body: called(`Panel ${id} beside ${beside} ${address.subject}${" and more".repeat(300)}`),
        foot: called("Ask here"),
      }),
  });

declare global {
  interface Window {
    /** How far the clock of these tests is ahead, in milliseconds. */
    ahead: number;
    interfaceHere: Interface;
    guideDesk: GuideDesk;
    toldGuide: string[];
    /** Set once the rest of an interface that began with a part has come. */
    brought?: true;
    /** Starts another interface with one more screen, and answers why it could not be. */
    startWith: (more: "id" | "address" | "nearby" | "place" | "landmark" | "kind") => Promise<string>;
  }
}

const guide: Guide = {
  screen: panelled("guide"),
  walks: {
    through: (screen) => (screen === "home" ? [called("First steps"), called("Look around")] : []),
    offer: (screen) => window.toldGuide.push(`offered ${screen}`),
  },
  begin(desk) {
    window.guideDesk = desk;
    window.toldGuide = [];
    desk.onScreen((screen, { subject }) => window.toldGuide.push(subject === null ? screen : `${screen} ${subject}`));
    desk.onAct((op, answered) => window.toldGuide.push(`${op} ${answered}`));
  },
};

// Long waits pass a thousand times sooner here, where a test asks for it.
if (sessionStorage.getItem("hurried") !== null) {
  const usual = window.setTimeout.bind(window);
  window.setTimeout = ((run: () => void, after = 0) => usual(run, after >= 5_000 ? after / 500 : after)) as never;
}
window.ahead = Number(sessionStorage.getItem("ahead") ?? 0);
// Whether a test asks for an interface that begins with a part of it.
const inPart = sessionStorage.getItem("part") !== null;
// A browser whose settings refuse storage, where a test asks for one.
if (localStorage.getItem("refuse") !== null)
  for (const name of ["localStorage", "sessionStorage"])
    Object.defineProperty(window, name, {
      get: () => {
        throw new DOMException("refused", "SecurityError");
      },
    });
const browser: Browser = { window, now: () => Date.now() + window.ahead };
const teams = ref<Record<never, never>, TeamShown, "look">("team");
const screens = [
  front,
  home,
  aThing,
  things,
  dropping,
  panelled("queue", { place: "queue", opensPlace: true }),
  ...MORE,
];
const parts: InterfaceParts = {
  screens,
  assistant: { screen: panelled("assistant"), serves: look(ref<Record<never, never>, boolean, "look">("serves"), {}) },
  guide,
  team: look(teams, {}),
  zone: look(ref<Record<never, never>, string | null, "look">("zone"), {}),
  openItems: look(ref<Record<never, never>, OpenItems, "look">("open_items"), {}),
  test: look(ref<Record<never, never>, boolean, "look">("is_test"), {}),
  language: async (language) => (language === "xx" ? { "screen.shell.place-queue": "Cola" } : null),
};
// The first page alone, whose rest can't be had as often as the test says.
const part: InterfaceParts = {
  ...parts,
  screens: [front],
  assistant: null,
  guide: null,
  openItems: null,
  async rest() {
    const left = Number(sessionStorage.getItem("part"));
    if (left > 0) {
      sessionStorage.setItem("part", String(left - 1));
      throw new Error("not there");
    }
    window.brought = true;
    return parts;
  },
};
// It begins with no screen at all, as an interface does whose first screens are a file of their own.
const none: InterfaceParts = { ...part, screens: [], rest: async () => part };
window.interfaceHere = await startInterface(browser, inPart ? none : parts);
const usual = { frame: "working", title: "screen.shell.path", memory: {}, asks: () => ({}), draw: () => null } as const;
const twice: Readonly<Record<string, object>> = {
  id: { id: "home", at: ["x"] },
  address: { id: "x", at: ["app", "thing", ":within"] },
  nearby: { id: "x", at: ["app", "rows", ":subject"] },
  landmark: { id: "x", at: ["x"], landmark: "more" },
  place: { id: "x", at: ["x"], place: "home", opensPlace: true },
  kind: { id: "x", at: ["x"], opens: ["thing"] },
};
window.startWith = (more) =>
  startInterface(browser, {
    ...parts,
    screens: [...screens, defineScreen({ ...usual, ...twice[more] } as never)],
  }).then(
    () => "",
    (error: Error) => error.message,
  );
