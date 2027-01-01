// What stands around a question and leads on from it: the themes of what it cites, where a check is asked for, and the
// plans about it. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { question } from "../src/question.ts";
import { AT, asked, drawn, naming, read, UNREAD, yes } from "./given.ts";

const placed = { target: { document: "INFO-1" }, byHandle: "ann", note: null, at: AT };
const theme = (over: object) =>
  yes({
    theme: { id: "THM-1", name: "Late repairs", test: "A repair after its day", declarerHandle: "ann", at: AT },
    ...{ members: [], hunches: [], truncated: false, takenOut: { placements: [], truncated: false }, removed: [] },
    ...over,
  });

// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
test("a theme that a member placed a cited passage in is shown, and one it is only proposed for isn't", () => {
  const isNone = (over: object) =>
    drawn({
      readings: {
        ...read(),
        themed: yes({ given: asked(), each: [yes({ given: { themes: ["THM-1"] }, each: [theme(over)] })] }),
      },
      memory: { themes: true },
    }).says("screen.question.themes-none");
  assert.deepEqual([isNone({ members: [placed] }), isNone({ hunches: [placed] })], [false, true]);
});

// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
test("the themes of what a question cites are asked of the documents it cites", () => {
  type Asking = {
    readonly request: { readonly op: string; readonly args: object };
    readonly each: { readonly then: (answer: object) => readonly Asking[] };
  };
  const { themed } = question.asks(
    { subject: "INQ-1", within: null, secret: null },
    { ...question.memory, themes: true },
    null,
    null,
    () => 0,
  ) as unknown as Readonly<Record<string, Asking>>;
  const [first] = themed?.each.then(asked()) ?? [];
  assert.deepEqual([first?.request.op, first?.request.args], ["themes_of", { document: "INFO-1" }]);
  const [one] = first?.each.then({ themes: ["THM-1"] }) ?? [];
  assert.equal(one?.request.op, "read_theme");
});

const standing = (project: string, position: string) =>
  yes({ of: "project", project: { project, name: project, position } });
const drawings = (...all: readonly (readonly [string, string])[]) =>
  naming(
    { items: all.map(([project]) => ({ project, drawing: null })), next: null },
    all.map(([project, position]) => standing(project, position)),
  );

// canon:v1cqjq — A project owner may ask for a check by naming an expertise
test("opened from no project, a question leads its projects' owner to where a check is asked for", () => {
  const at = (given: ReturnType<typeof drawings>) => {
    const { says, text } = drawn({ readings: { ...read(), drawings: given } });
    const leads = (project: string) => text.includes(`"/app/question/INQ-1/${project}"`);
    return [says("screen.question.check-from-project"), leads("PROJ-1"), leads("PROJ-2")];
  };
  assert.deepEqual(at(drawings(["PROJ-1", "owner"], ["PROJ-2", "joined"])), [true, true, false]);
  assert.deepEqual(at(drawings(["PROJ-2", "joined"])), [false, false, false]);
  // What couldn't be read may be a project of theirs.
  assert.deepEqual(at(UNREAD), [true, false, false]);
});

// canon:dp99nh — From suspicion to a closed plan
// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
test("a question leads to the plans about it, and only whoever may open one is told to plan", () => {
  const at = (given: { readonly me?: object }) => {
    const { says, text } = drawn({ readings: read(), ...given });
    assert.ok(text.includes('"/app/action-plan/INQ-1"'));
    return [says("screen.plan.begin"), says("screen.plan.list-of-question")];
  };
  assert.deepEqual(at({}), [true, false]);
  assert.deepEqual(at({ me: { member: "mai", active: true, capabilities: [] } }), [false, true]);
});
