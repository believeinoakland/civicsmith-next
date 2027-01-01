// What a field tells once its member pauses, where they pressed something in between.
import assert from "node:assert/strict";
import test from "node:test";
import { done, opened, pause, press, q, shows, type } from "./desk.ts";

const WORDS = "#field-words";
const PICK = "main button[aria-pressed]";
const CLOSE = "main button:not([aria-pressed])";

// canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
test("a pause in typing undoes no press made before it, and a field that was taken away tells nothing", async () => {
  const tab = await opened("/app/pausing");
  await tab.until(q(WORDS));
  // Each press comes in the same turn as the last key, and so before the pause.
  await tab.run(`${type(WORDS, "Harbor")}; ${press(PICK)}`);
  await tab.until(shows("told Harbor."));
  assert.equal(await tab.run(shows("Picked true, told Harbor.")), true);

  await tab.run(`${type(WORDS, "Pier")}; ${press(CLOSE)}`);
  await tab.until(`${q(WORDS)} === null`);
  await pause(800);
  assert.equal(await tab.run(shows("Picked true, told Harbor.")), true);
  await done(tab);
});
