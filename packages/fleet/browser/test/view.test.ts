import assert from "node:assert/strict";
import { test } from "node:test";
import { browserLimits, signInView } from "../contract.ts";
import { sleep, socketPair } from "./rig.ts";

test("a page that finds no way to the sign-in for as long as one waits for it is shown that it is lost", async () => {
  let [tries, waited] = [0, 0];
  const view = signInView({
    connect() {
      tries++;
      const [page, door] = socketPair();
      page.accept();
      door.close();
      return page;
    },
    async wait(ms) {
      waited += ms;
      await sleep(1);
    },
    randomness: { fill: (bytes) => void crypto.getRandomValues(bytes as Uint8Array<ArrayBuffer>) },
  });
  const shown: string[] = [];
  for await (const { shows } of view.shown) shown.push(shows);
  assert.deepEqual(shown, ["starting", "rejoining", "lost"]);
  assert.ok(tries > 10 && waited >= browserLimits.awayMs);
  view.act({ act: "leave" });
});
