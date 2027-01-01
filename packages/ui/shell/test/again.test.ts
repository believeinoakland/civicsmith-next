// That what was read before a member's act says so until it is read again. These need no browser: one screen over a
// program of their own.
import assert from "node:assert/strict";
import test from "node:test";
import { called, defineScreen, each, look, type OpRef, opRef, type Reading } from "../contract.ts";
import { Instance, type Surroundings } from "../src/instance.ts";
import type { Came } from "../src/reach.ts";
import { heldScreen } from "../src/screen.ts";

type Nothing = Record<never, never>;
const words = opRef<never>("words") as unknown as OpRef<Nothing, string, never, "look">;
const name = opRef<never>("name") as unknown as OpRef<Nothing, string, never, "look">;
type Whole = { readonly given: string; readonly each: readonly Reading<string>[] };
const screen = defineScreen<{ readonly words: string; readonly whole: Whole }, Nothing>({
  id: "drafting",
  at: ["app", "drafting"],
  frame: "working",
  title: "screen.shell.path",
  memory: {},
  asks: () => ({ words: look(words, {}), whole: each(look(words, {}), () => [look(name, {})]) }),
  draw: () => called("The draft"),
});
const turn = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

/** The screen, all of it read; from then on each ask waits until it is answered by its op. */
async function opened() {
  const waits = new Map<string, ((came: Came) => void)[]>();
  const at = {
    now: () => 0,
    program: {
      ask: ({ op }: { readonly op: string }) =>
        new Promise<Came>((resolve) => void waits.set(op, [...(waits.get(op) ?? []), resolve])),
    },
    offers: () => new Map(),
    me: () => null,
    redraw: () => void here.draw(here.view),
    again: () => {},
    sessionOver: () => assert.fail("the session is over"),
    liking: () => ({}),
    device: () => ({ own: false }),
    team: () => null,
    acting: {},
  } as unknown as Surroundings;
  const here: Instance = new Instance(heldScreen(screen), { subject: null, within: null, secret: null }, at);
  /** Answers every ask of an op that waits. */
  const answers = async (op: string, came: Came): Promise<void> => {
    for (const answer of waits.get(op) ?? []) answer(came);
    waits.delete(op);
    await turn();
  };
  const marks = (): readonly unknown[] => {
    const { words: one, whole } = here.view.readings as Readonly<Record<"words" | "whole", Reading<unknown>>>;
    return [one, whole].map((reading) => (reading.is === "read" ? reading.again === true : reading.is));
  };
  here.draw(here.view);
  await answers("words", { is: "read", value: "before" });
  await answers("name", { is: "read", value: "Ana" });
  return { here, answers, marks };
}

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("all that was read before an act is marked until it is read again, a whole for as long as any part of it is", async () => {
  const { here, answers, marks } = await opened();
  assert.deepEqual([marks(), here.again], [[false, false], "no"]);
  // As time passes it is asked again too, and no act is why.
  here.refresh("all");
  assert.deepEqual(marks(), [false, false]);

  here.refresh("all", true);
  assert.deepEqual([marks(), here.again], [[true, true], "asked"]);
  await answers("words", { is: "read", value: "after" });
  assert.deepEqual([marks(), here.again], [[false, true], "asked"]);
  await answers("name", { is: "read", value: "Ana" });
  assert.deepEqual([marks(), here.again], [[false, false], "no"]);
});

test("where the answer doesn't come the value stands with its mark, and loses it once it is answered", async () => {
  const { here, answers, marks } = await opened();
  here.refresh("all", true);
  await answers("words", { is: "unreached" });
  await answers("name", { is: "read", value: "Ana" });
  assert.deepEqual([marks(), here.again], [[true, true], "missed"]);
  here.refresh("unanswered");
  assert.equal(here.again, "missed");
  await answers("words", { is: "read", value: "after" });
  assert.deepEqual([marks(), here.again], [[false, false], "no"]);
});
