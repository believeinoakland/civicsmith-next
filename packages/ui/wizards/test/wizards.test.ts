// What the page and the guide say and do, with given readings and a desk that stands for the shell's. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { findWord } from "@civicsmith/edge-words";
import { ownProjects } from "@civicsmith/kernel-authority";
import { finishWizard, listScripts, readScript, scriptsInUse, timesFinished } from "@civicsmith/slice-wizard-scripts";
import { type About, misnamed, type ScreenDesk } from "@civicsmith/ui-shell";
import { LIBRARY } from "../src/library.ts";
import { OPS } from "../src/ops.ts";
import { lacksOf, type Memory, stepOf, Walker } from "../src/walker.ts";

// canon:rzqj80 — Every use of another package names an item of its contract
test("the ops asked and pressed here are their owners'", () => {
  assert.deepEqual(
    misnamed(OPS, { finishWizard, listScripts, ownProjects, readScript, scriptsInUse, timesFinished }),
    [],
  );
});

// canon:3f44sq — A script is refused if it names a screen or act that does not exist, lacks a step's why, or tells a member what to conclude
// canon:33gkza — A required wizard that fails blocks the release; a broken optional one is withdrawn until fixed
test("each of Civicsmith's own wizards leads to acts and wizards that there are", () => {
  // A screen that isn't there doesn't compile, and `edge/words` holds its acts' names to the real ones.
  const steps = LIBRARY.flatMap((one) => one.steps);
  assert.deepEqual(
    steps.filter(({ act }) => act !== null && findWord(`act.${act}.label`) === null),
    [],
  );
  assert.deepEqual(
    steps.filter(({ trip }) => trip !== null && !LIBRARY.some(({ wizard }) => wizard === trip)),
    [],
  );
});

const ON = (subject: string | null): About => ({ subject, within: null });
/** A walker beside a shell that opens what it is told to, and a program that answers nothing. */
function walking() {
  const told: string[] = [];
  const walker = new Walker();
  let onScreen: (screen: string, about: About) => void = () => {};
  let onAct: (op: string, answered: boolean) => void = () => {};
  walker.begin({
    onScreen: (hears) => {
      onScreen = hears;
    },
    onAct: (hears) => {
      onAct = hears;
    },
    show: (shown) => told.push(shown ? "shown" : "hidden"),
    open: (screen, about) => {
      told.push(`${screen} ${about?.subject ?? ""}`.trim());
      onScreen(screen, { ...ON(null), ...about });
    },
    ring: (op, again = false) => {
      if (op !== null) told.push(again ? `rung again ${op}` : `rung ${op}`);
      return false;
    },
  });
  const desk: ScreenDesk<Memory> = {
    window: {} as ScreenDesk<Memory>["window"],
    me: null,
    remember: () => {},
    ask: async () => ({ is: "unreached" }),
    tell: async () => ({ is: "unreached" }),
    isBefore: () => true,
    kept: null,
    now: () => 0,
  };
  return {
    walker,
    told,
    signsIn: () => walker.panel(desk),
    opens: (screen: string, subject: string | null = null, within: string | null = null) =>
      onScreen(screen, { subject, within }),
    presses: (op: string, answered = true) => onAct(op, answered),
    take: () => told.splice(0),
  };
}

// canon:41emm8 — The wizard opens the surface that owns each step, never a copy, and says what, why and how it serves
// canon:k8va12 — The wizard checks that each step is done before it moves on
// canon:2t76ny — A wizard step may start another wizard and return to the step it left
test("a walk opens each step's page on what the member had open, marks what was done, and comes back from a side trip", () => {
  const { walker, signsIn, opens, presses, take } = walking();
  const ends = signsIn();
  opens("home");
  walker.start("check-claim");
  assert.deepEqual(take(), ["add", "rung capture_address", "shown"]);
  presses("capture_address", false);
  assert.equal(walker.now.walk?.done.size, 0);
  presses("capture_address");
  assert.deepEqual([...(walker.now.walk?.done ?? [])], [0]);

  // Which document is meant only the member can say; once they have it open, the next steps on it go there.
  walker.to(1);
  assert.equal(lacksOf(walker.now), "document");
  assert.deepEqual(take(), []);
  opens("document", "INFO-2026-one");
  assert.deepEqual(take(), ["rung mark_citable"]);
  walker.show();
  assert.equal(walker.now.isAway, true);
  walker.to(2);
  assert.equal(lacksOf(walker.now), "project");
  walker.choose("PROJ-2026-one");
  assert.deepEqual(take(), ["rung again mark_citable", "project PROJ-2026-one", "rung open_question"]);
  walker.to(1);
  assert.deepEqual(take(), ["document INFO-2026-one", "rung mark_citable"]);

  walker.to(4);
  walker.trip();
  assert.equal(walker.now.walk?.wizard.wizard, "get-record");
  walker.leave(true);
  assert.deepEqual([walker.now.walk?.wizard.wizard, walker.now.walk?.at], ["check-claim", 4]);
  assert.equal(walker.now.walk?.done.has(4), true);
  take();
  walker.leave();
  assert.deepEqual([walker.now.walk, take()], [null, ["hidden"]]);

  // Whoever signs in next finds nothing of it.
  walker.start("welcome");
  assert.equal(walker.now.walk === null ? null : stepOf(walker.now.walk).screen, "home");
  ends();
  assert.equal(walker.now.walk, null);
});

test("a walk keeps the draft of a case from its publication to the case, says where an option is started, and lists what starts at a screen", () => {
  const { walker, signsIn, opens, take } = walking();
  signsIn();
  opens("publish", "PROJ-2026-one", "draft-one");
  walker.start("publish");
  walker.to(2);
  assert.deepEqual(walker.now.here, { screen: "case", about: { subject: "PROJ-2026-one", within: "draft-one" } });

  opens("plan", "PLAN-2026-one");
  walker.start("start-send");
  walker.to(1);
  assert.equal(lacksOf(walker.now), "option");
  opens("send", "PLAN-2026-one", "option-one");
  assert.equal(lacksOf(walker.now), null);

  // Several wizards start at Add: they are listed before the walk, which stands behind them.
  opens("add");
  take();
  walker.offer("add");
  assert.deepEqual([walker.now.offered, walker.now.walk?.wizard.wizard, take()], ["add", "start-send", ["shown"]]);
  opens("plan", "PLAN-2026-one");
  assert.deepEqual([walker.now.offered, walker.now.walk?.wizard.wizard, take()], [null, "start-send", []]);
});
