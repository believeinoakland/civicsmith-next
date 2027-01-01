// What an owner signs of a response: how large its file is, and, before they sign, which messages in the inbox may take it
// back; and that an entry signed before entries said the size is placed as it was signed.
import assert from "node:assert/strict";
import { knock } from "@civicsmith/intake-inbox";
import { sha256 } from "@civicsmith/kernel-grammar";
import { fileSubmission, sendToDocket } from "@civicsmith/slice-docket-inbox";
import { type DocketEntry, docketEntryAt, writeDocketEntry } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, value } from "@civicsmith/world-docket";
import { OFFICE, published } from "@civicsmith/world-docket/cases";
import { placeEntry } from "../../contract.ts";
import {
  bodyOf,
  entryOf,
  LETTER,
  letterFiled,
  placed,
  prepared,
  preparedAndSigned,
  signedFor,
  standing,
  stoppedAt,
  unplaced,
} from "./support.ts";
import { family, type World, world } from "./world.ts";

const MINUTE = 60_000;

/** A filing's entry as it was prepared before entries said of their file what it is and how large, and as it is now. */
async function asBefore(w: World, filing: string) {
  const asked = { place: "filing", filing } as const;
  const now = await prepared(w, asked);
  const { captured, ...body } = bodyOf(now, "response");
  assert.deepEqual([captured.kind, captured.bytes], ["txt", bytesOf(LETTER).length]);
  const { kind: _kind, bytes: _bytes, ...rest } = captured;
  const entry: DocketEntry = { ...entryOf(now), edition: 1, body: { ...body, captured: rest } };
  const text = writeDocketEntry(entry);
  const statement = now.statement.replace(now.sha256, sha256(text));
  const { signature } = await signedFor(w, asked, { ...now, text, statement });
  return { asked, now, text, signature };
}

export const Cases = casesObject({
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "an entry says how large its file is, and one prepared without that is prepared again": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const { filing } = await letterFiled(w, of);
    const { asked, now, text, signature } = await asBefore(w, filing);
    assert.equal((await unplaced(w, placeEntry, { asked, text, signature })).code, "entry_differs");
    assert.equal((await w.done("bo", placeEntry, await signedFor(w, asked, now))).state, "placed");
    assert.equal(value(docketEntryAt(w.publicDocket, of, 1)).says.text, now.text);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "one that was signed and kept before entries said it goes on, and is public as it was signed": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const { filing } = await letterFiled(w, of);
    const { asked, text, signature } = await asBefore(w, filing);
    await stoppedAt(w, 2, placeEntry, await preparedAndSigned(w, asked));
    state.storage.sql.exec(
      "UPDATE meaning__slice_docket_signing__under_way SET text = ?, signature = ?",
      text,
      signature,
    );
    await w.pass(2 * MINUTE);
    assert.deepEqual(await standing(w, of), [[1, "filing", "placed"]]);
    assert.equal(value(docketEntryAt(w.publicDocket, of, 1)).says.text, text);
  },

  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  "an owner is told of each message that gives a response's number before they sign it, and nothing is held back by one":
    async (state, env) => {
      const w = await family(state, env);
      const { case: of } = await published(w);
      const sent = { case: of, edition: 1, as: "subject", name: OFFICE, contact: null } as const;
      const { receipt } = await w.done("guest-1", sendToDocket, { ...sent, handed: { text: "We voted.\n" } });
      const stated = {
        evidence: "document",
        letter: "B",
        weighing: { classification: "fact", criticality: "supporting" },
      } as const;
      const states = {
        kind: "response",
        case: of,
        edition: 1,
        reason: "They answered the case.",
        from: { who: "subject", name: OFFICE },
        received: w.today(),
        origin: "sent to this docket",
        contests: true,
        namesPrivatePerson: false,
        where: { on: "public" },
        inPlaceOf: null,
        homeDetails: "none",
      } as const;
      const { filing } = await w.done("dee", fileSubmission, { item: receipt, stated, states });
      await w.settle();
      const asked = { place: "filing", filing } as const;
      const messages = async () => (await prepared(w, asked)).told.messages;
      assert.deepEqual(await messages(), []);
      w.clock.advance(1000);
      const { receipt: message } = await w.done("guest-2", knock, {
        material: { text: `We take back ${receipt}.` },
        note: null,
        contact: null,
        secret: null,
      });
      assert.deepEqual(await messages(), [message]);
      assert.equal((await placed(w, asked)).state, "placed");
    },
});
