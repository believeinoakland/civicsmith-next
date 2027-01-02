// The To-do of an owner who sees the count beneath a small number that a packet says, made by a member who doesn't see it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type Who } from "@civicsmith/world";
import { COUNSEL_PACKETS_PACKAGE, exportPacket, type PacketShown } from "../../contract.ts";
import { counted, FEWER, FOUR } from "./counted.ts";
import { assembled, next, wrote } from "./saying.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an owner who sees the count beneath a packet's small number has a To-do of their own, until a next version says none or this one's file was taken out, and its maker has none":
    async (state, env) => {
      const w = world(state, env, { jurisdiction: "oakland-alameda" });
      const about = [{ question: await counted(w, true) }];
      const told = async (who: Who) =>
        (await w.items(who, COUNSEL_PACKETS_PACKAGE)).map(({ summary, subject }) => [summary.code, subject.id]);
      const first = await assembled(w, { project: TIPS, about, reason: wrote(FOUR) }, "bo");
      const item = [["packet_small_count", first.packet]];
      assert.deepEqual([await told("ann"), await told("bo")], [item, []]);
      const again = (of: PacketShown, reason: string) => assembled(w, next(of, { about, reason: wrote(reason) }), "bo");
      const takenOut = async ({ packet, version }: PacketShown) => {
        const credit = { level: "team" } as const;
        await w.done("bo", exportPacket, { packet, version, credit, told: "what_leaves_cannot_be_revoked" });
      };

      const second = await again(first, FOUR);
      // The file of an older version ends nothing of the latest.
      await takenOut(first);
      assert.deepEqual(await told("ann"), item);
      await takenOut(second);
      assert.deepEqual(await told("ann"), []);

      const third = await again(second, FOUR);
      assert.deepEqual(await told("ann"), item);
      await again(third, FEWER);
      assert.deepEqual([await told("ann"), await told("bo")], [[], []]);
    },
});
