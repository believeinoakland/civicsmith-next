// What an act's own answer gives of something the screen asks: that one isn't asked again with the rest, and is asked as
// ever at whatever comes after. These need no browser: one screen over a program of their own.
import assert from "node:assert/strict";
import test from "node:test";
import type { OpDescription } from "@civicsmith/kernel-ops";
import { act, called, defineScreen, look, type OpRef, opRef, type RefOf } from "../contract.ts";
import { Instance, type Surroundings } from "../src/instance.ts";
import type { Came } from "../src/reach.ts";
import { heldScreen } from "../src/screen.ts";
import type { AnyActOptions, Content } from "../src/view.ts";
import { described } from "./program.ts";

type Nothing = Record<never, never>;
const words = opRef<never>("words") as unknown as OpRef<Nothing, string, never, "look">;
const check = opRef<never>("check") as unknown as OpRef<Nothing, string, never, "look">;
type Saved = { readonly checked?: string };
const save = opRef<never>("save") as unknown as OpRef<Nothing, Saved, never, "authored">;
const other = opRef<never>("other") as unknown as RefOf<never>;

const checked = look(check, {});
const saving = {
  label: "screen.shell.pick",
  args: () => ({}),
  answers: ({ written }: { readonly written: Saved }) =>
    written.checked === undefined ? null : { ask: checked, answer: written.checked },
} as const;
// The kit's own maker holds the options to what an act takes.
act(save, saving);

const screen = defineScreen<{ readonly words: string; readonly check: string }, Nothing>({
  id: "drafting",
  at: ["app", "drafting"],
  frame: "working",
  title: "screen.shell.path",
  memory: {},
  asks: () => ({ words: look(words, {}), check: checked }),
  draw: () => called("The draft"),
});

const read = (value: unknown): Came => ({ is: "read", value });
const receipt = (written: Saved): Came => read({ written, by: "ana", at: "2026-12-23T18:05:00.000Z" });
/** Lets everything that waits for nothing more go on. */
const turn = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

/** The screen before a member, over a program that answers a save as it is told to and counts what is asked. */
async function opened() {
  const asked: string[] = [];
  const checks: ((came: Came) => void)[] = [];
  const sent: ((came: Came) => void)[] = [];
  const offers = new Map(
    ["save", "other"].map((name) => [name, described(name, "authored") as unknown as OpDescription]),
  );
  const at = {
    now: () => 0,
    program: {
      ask: ({ op }: { readonly op: string }) => {
        asked.push(op);
        return op === "check"
          ? new Promise<Came>((resolve) => void checks.push(resolve))
          : Promise.resolve(read("The words"));
      },
      send: () => new Promise<Came>((resolve) => void sent.push(resolve)),
    },
    offers: () => offers,
    me: () => null,
    redraw: () => void here.draw(here.view),
    sessionOver: () => assert.fail("the session is over"),
    liking: () => ({}),
    device: () => ({ own: false }),
    team: () => null,
    acting: {
      phone: () => false,
      moment: (when: string) => when,
      pressed: () => {},
      sound: () => {},
      later: () => {},
      settled: () => here.refresh("all"),
    },
  } as unknown as Surroundings;
  const here: Instance = new Instance(heldScreen(screen), { subject: null, within: null, secret: null }, at);
  const press = (name: string, options: object): void => {
    here.draw(here.view);
    clicked(here.acts.draw(name, options as AnyActOptions, "main"));
  };
  here.draw(here.view);
  checks.shift()?.(read("before"));
  await turn();
  asked.length = 0;
  return { here, asked, checks, sent, press };
}
function clicked(content: Content): void {
  const button = find(content) ?? assert.fail("the act isn't drawn");
  button({} as Event, {} as HTMLElement);
}
function find(content: Content): ((event: Event, at: HTMLElement) => void) | null {
  if (content.is === "several") return content.parts.map(find).find((one) => one !== null) ?? null;
  if (content.is !== "element") return null;
  return content.on.click ?? content.children.map(find).find((one) => one !== null) ?? null;
}
const shown = ({ here }: Awaited<ReturnType<typeof opened>>): unknown => {
  const { check: one } = here.view.readings as { readonly check: { readonly is: string; readonly value?: unknown } };
  return one.is === "read" ? one.value : one.is;
};

// canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
test("what an act answers of the screen's own question stands at once, and that alone isn't asked again", async () => {
  const on = await opened();
  on.press("save", saving);
  assert.equal(shown(on), "before");
  on.sent.shift()?.(receipt({ checked: "after" }));
  await turn();
  assert.deepEqual([shown(on), on.asked], ["after", ["words"]]);

  // Whatever comes after asks it as ever: another act, or coming back to the page.
  on.press("other", { label: "screen.shell.pick", args: () => ({}) });
  on.sent.shift()?.(receipt({}));
  await turn();
  assert.deepEqual(on.asked, ["words", "words", "check"]);
  assert.equal(shown(on), "after");
  on.checks.shift()?.(read("later"));
  await turn();
  assert.equal(shown(on), "later");
  on.here.refresh("all");
  assert.deepEqual(on.asked.slice(3), ["words", "check"]);
});

test("an act whose answer has nothing of it, or that was refused, leaves the question to be asked as before", async () => {
  const on = await opened();
  on.press("save", saving);
  on.sent.shift()?.(receipt({}));
  await turn();
  assert.deepEqual([shown(on), on.asked], ["before", ["words", "check"]]);

  on.press("save", saving);
  on.sent.shift()?.({ is: "refused", refusal: { code: "draft_moved" } });
  await turn();
  assert.equal(on.asked.length, 2);
  assert.equal(shown(on), "before");
});

test("what was asked again while the act was under way may tell of more, so it is asked once more", async () => {
  const on = await opened();
  on.press("save", saving);
  // Another act of the member's is answered meanwhile, and the check that it has asked is still under way.
  on.here.refresh("all");
  on.sent.shift()?.(receipt({ checked: "without the other act" }));
  await turn();
  assert.equal(shown(on), "before");
  assert.deepEqual(on.asked, ["words", "check", "words", "check"]);
  on.checks.shift()?.(read("overtaken"));
  on.checks.shift()?.(read("with both"));
  await turn();
  assert.equal(shown(on), "with both");
});

test("a question still under way from before the act gives way to what the act answered", async () => {
  const on = await opened();
  on.here.refresh("all");
  on.press("save", saving);
  on.sent.shift()?.(receipt({ checked: "after" }));
  await turn();
  on.checks.shift()?.(read("of before the act"));
  await turn();
  assert.deepEqual([shown(on), on.asked], ["after", ["words", "check", "words"]]);
});

test("of two acts under way at once, the answer that comes last but was made first isn't left standing", async () => {
  const on = await opened();
  on.press("save", saving);
  on.press("save", { ...saving, key: "another part" });
  const [first, second] = on.sent;
  second?.(receipt({ checked: "with both" }));
  await turn();
  assert.deepEqual([shown(on), on.asked], ["with both", ["words"]]);
  first?.(receipt({ checked: "without the second" }));
  await turn();
  assert.deepEqual([shown(on), on.asked], ["with both", ["words", "words", "check"]]);
});
