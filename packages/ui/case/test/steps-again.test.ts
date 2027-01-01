// The steps of publishing a case, while what tells them is from before an act of the member's. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { ceremony } from "../src/ceremony.ts";
import { beside, checked, copy, DRAFT, draft, PROJECT, page, standing } from "./a-draft.ts";
import { drawn, yes } from "./drawn.ts";

const again = (reading: Reading<never>): Reading<never> =>
  reading.is === "read" ? { ...reading, again: true } : reading;

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("no step is told as done, nor as the one to take, while the check or the case prepared is read again", () => {
  const [check, prepared] = [beside(checked({ replaces: null, over: "o" })), beside(page([]))];
  const told = (readings: Readonly<Record<string, Reading<never>>>) => {
    const { says } = drawn(ceremony, {
      ...{ subject: PROJECT, within: DRAFT, memory: { kept: { is: "read", held: null } } },
      readings: {
        ...{ standing: standing("owner"), draft: yes(draft()), copy: copy(), drafts: yes(page([])) },
        ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), signings: yes(page([])) },
        ...readings,
      },
    });
    return [says("screen.publish.step-what"), says("screen.shell.since-read")];
  };
  assert.deepEqual(told({ check, prepared }), [true, false]);
  assert.deepEqual(told({ check: again(check), prepared }), [false, true]);
  assert.deepEqual(told({ check, prepared: again(prepared) }), [false, true]);
});
