// The id of the request that a run was handed, which code writes into what the run proposes, and which no check takes for
// words of its AI's.
import assert from "node:assert/strict";
import { parseWorkRequestId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, TIPS, value } from "@civicsmith/world";
import { answerRunWait, assistantRoute, quoteRun, runOfRequest } from "../../contract.ts";
import { driver, GUIDE, NOTES, PLAN } from "./driver.ts";
import { GUIDE_WORK } from "./world.ts";

/** An id as one may be drawn, ten digits of which have a telephone number's shape. */
const LIKE_A_PHONE = `work-${"a".repeat(11)}4155550134${"a".repeat(11)}`;

export const Cases = casesObject({
  // canon:86ma6q — A run checks its own work before proposing, with the system's own checks
  "a request's id that reads as a telephone number is sent back in any field but the one that code writes it into":
    async (state, env) => {
      const { w, ordered, did } = driver(state, env);
      await w.ready();
      const request = {
        ...{ id: value(parseWorkRequestId(LIKE_A_PHONE)), kind: GUIDE_WORK.name, receiver: GUIDE_WORK.receiver.name },
        ...{ ask: { text: "Say who said it." }, subject: id(TIPS) },
      };
      assert.ok((await assistantRoute(w.assistant).take(await w.as("ann"), request)).ok);
      const run = String((await w.done("ann", runOfRequest, { request: request.id })).run);
      const asked = { over: { kind: "project", item: TIPS }, asked: { is: "request", request: request.id } } as const;
      const { shown } = await w.done("ann", quoteRun, { ...asked, bounds: null, remakes: null, agreed: [] });
      await w.done("ann", answerRunWait, { run, answer: { accept: shown } });
      const compose = await ordered(run, did(await ordered(run, did(await ordered(run), PLAN)), NOTES));
      const of = (proposal: object) => ({ ...GUIDE, takes: JSON.stringify({ request: null, proposal }) });
      const given = [GUIDE, of({ guide: LIKE_A_PHONE }), of({ request: LIKE_A_PHONE })];
      const mend = await ordered(run, did(compose, { suggests: [], proposals: given }));
      const back = (mend.asked as { sentBack: { takes: object; why: string[] }[] }).sentBack;
      assert.deepEqual(
        back.map(({ takes, why }) => ({ takes, why })),
        [
          { takes: { request: LIKE_A_PHONE, proposal: { guide: LIKE_A_PHONE } }, why: ["contact_given"] },
          { takes: { request: LIKE_A_PHONE, proposal: { request: LIKE_A_PHONE } }, why: ["contact_given"] },
        ],
      );
    },
});
