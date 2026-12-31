// A prepared case measured against a policy, once a letter says that the vote which enacted it was reversed by the one
// that enacted its next version.
import assert from "node:assert/strict";
import { createEntity } from "@civicsmith/substrate-entities";
import { holdEvent, relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { capture } from "@civicsmith/world/intake-capture";
import * as C from "../../contract.ts";
import { composed, drafted, finding, kept, normIn, normOf } from "./support.ts";
import { checksOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a case is void once the vote that enacted the policy it is measured against was reversed, though the policy's next version tells what came of that":
    async (state, env) => {
      const w = world(state, env);
      const { entity: board } = await w.done("ann", createEntity, { kind: "office", label: "Board", aliases: [] });
      const voted = async (value: string) => {
        const date = { value, precision: "day", zone: "America/Halifax" } as const;
        const { id } = await w.done("ann", holdEvent, {
          ...{ kind: "vote", status: "scheduled", where: null, concerns: [], within: null },
          attestation: { testimony: { basis: "I was there.", date } },
        });
        return id;
      };
      const [vote, later] = [await voted("2019-01-01"), await voted("2024-01-01")];
      const enacted = (event: string) => ({
        ...{ kind: "policy", issuer: { entity: board }, basis: { enactment: { event } } },
      });
      const { document, norm } = await normOf(w, enacted(vote));
      const { document: anew } = await capture(
        w,
        "https://port.example.gov/anew",
        "Every pier is inspected each month.",
      );
      await normIn(w, anew, { ...enacted(later), supersedes: norm }, 1);
      const target = { kind: "standard", norm, portion: null } as const;
      const question = await finding(w, [{ target }], { about: [{ entity: board }] });
      const prepared = await composed(w, await drafted(w, [question], [document]));
      const causes = () => C.whatMoved(checksOf(w), kept(prepared), null).causes;
      assert.deepEqual(causes(), []);
      const attestation = { testimony: { basis: "The clerk read the letter to me.", date: null } };
      await w.done("ann", relateEvents, { from: later, to: vote, kind: "reverses", attestation });
      assert.deepEqual(causes(), ["standard_changed"]);
    },
});
