// What a member is told, before they file what was sent, of the messages that give its number.
import assert from "node:assert/strict";
import { knock } from "@civicsmith/intake-inbox";
import { casesObject } from "@civicsmith/workers-test/cases";
import { published } from "@civicsmith/world-docket/cases";
import { sentToCase } from "../../contract.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  "what waits is told with each message that gives its number, and with no other's": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const first = await w.sent(of, "We voted.");
    w.clock.advance(1000);
    const second = await w.sent(of, "We were there.", "other", "A neighbor", "guest-2");
    w.clock.advance(1000);
    const material = { text: `Please take back ${first}, which I sent.` };
    const { receipt } = await w.done("guest-3", knock, { material, note: null, contact: null, secret: null });
    const { items } = await w.done("dee", sentToCase, { case: of, after: null, limit: 5 });
    assert.deepEqual(
      items.map(({ item, messages }) => [item, messages]),
      [
        [first, [receipt]],
        [second, []],
      ],
    );
  },
});
