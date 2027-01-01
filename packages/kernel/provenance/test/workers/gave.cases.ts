// Who a member said had given what they brought in: an office, a person or nobody, kept with the receipt.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import { arrivalStated, type GivenAs, type Observation, PROVENANCE_READINGS, receiptsOf } from "../../contract.ts";
import { capture, digest, direct, unpackedFrom, uploaded, world } from "./support.ts";

const given = (giver: string, gave: GivenAs): Observation => ({
  route: "upload",
  locator: { locator: "in_hand", custody: "only me" },
  source: { source: "stated", giver, gave },
});

export const Cases = casesObject({
  // canon:170x29 — An upload requires the member's statement of where the file came from
  "a receipt keeps who the member said had given it, a file cut from it too, and one that wasn't asked says nothing":
    async (s) => {
      const w = await world(s);
      const office = capture(w, digest("minutes"), given("the Town Clerk's office", "office"));
      assert.deepEqual(office.receipt.source, { source: "stated", giver: "the Town Clerk's office", gave: "office" });
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("minutes")), [office.receipt]);
      const cut = capture(w, digest("letter"), unpackedFrom(w, digest("minutes"), "letter.pdf"));
      assert.deepEqual(cut.receipt.source, office.receipt.source);
      const unasked = capture(w, digest("packet"), uploaded("Dana Ortiz"));
      assert.deepEqual(unasked.receipt.source, { source: "stated", giver: "Dana Ortiz" });
      const fetched = capture(w, digest("page"), direct());

      const madeAt = "2026-12-01T18:00:00Z" as Instant;
      const photo = capture(w, digest("photo"), {
        route: "in_person",
        locator: { locator: "in_hand", custody: "kept by me" },
        madeAt,
        deviceOrSetting: "a phone",
        attestation: "I took it.",
      });

      const said = ({ document, at }: typeof office.receipt) => arrivalStated(w.provenance, document, at);
      const none = { source: null, custody: null, made: null, isHere: true };
      assert.deepEqual(said(office.receipt), { ...none, source: office.receipt.source, custody: "only me" });
      assert.deepEqual(said(fetched.receipt), none);
      const made = { at: madeAt, deviceOrSetting: "a phone", attestation: "I took it." };
      assert.deepEqual(said(photo.receipt), { ...none, custody: "kept by me", made });
      assert.equal(arrivalStated(w.provenance, office.receipt.document, "2020-01-01T00:00:00.000Z" as Instant), null);
    },

  // canon:xvmk0h — A source's records are exempt from purge and never leak
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "in a copy put back without the words, who gave it is still said and the words are not": async (s) => {
    const old = await world(s);
    const { receipt } = capture(old, digest("bylaw"), given("Dana Ortiz at the counter", "no_one"));
    const copy = takeCopy(kernelStore, s, old.store, PROVENANCE_READINGS.owner);
    await s.storage.deleteAll();
    const w = await world(s);
    putBack(kernelStore, w.store, PROVENANCE_READINGS.owner, copy);
    const source = { source: "not_carried", was: "stated", gave: "no_one" };
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("bylaw"))[0]?.source, source);
    assert.deepEqual(arrivalStated(w.provenance, receipt.document, receipt.at), {
      source,
      custody: null,
      made: null,
      isHere: false,
    });
  },
});
