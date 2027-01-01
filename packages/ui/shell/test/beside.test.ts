// A link that opens beside the page is the browser's to follow, and the page stays as it is.
import assert from "node:assert/strict";
import test from "node:test";
import { done, opened, press, q } from "./desk.ts";

const HERE = "main a[href='/app/leading']:not([target])";
const BESIDE = "main a[target=_blank]";

test("the page follows a link to one of its own addresses itself, but not one that opens beside it", async () => {
  const tab = await opened("/app/beside");
  await tab.until(q(BESIDE));
  // The window hears of a press after the page has. No tab is opened here: whether the page took the press is kept.
  await tab.run(
    "window.taken = []; window.addEventListener('click', (event) => { taken.push(event.defaultPrevented); event.preventDefault(); })",
  );
  await tab.run(press(BESIDE));
  assert.equal(await tab.run("taken.join()"), "false");
  assert.equal(await tab.run("location.pathname"), "/app/beside");
  await tab.run(press(HERE));
  assert.equal(await tab.run("taken.join()"), "false,true");
  await tab.until("location.pathname === '/app/leading'");
  await done(tab);
});
