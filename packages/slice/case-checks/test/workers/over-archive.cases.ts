// A case that rests on a file cut from an archive which has a timestamp and the file none: it shows the archive's while the
// archive goes along, and lacks one again once something else in the archive keeps that back.
import assert from "node:assert/strict";
import { ATTESTATIONS_PACKAGE } from "@civicsmith/intake-attestations";
import { captureAddress, filesInArchive } from "@civicsmith/intake-gathering";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { type Attribution, run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, bytesOf, SECOND, value } from "@civicsmith/world";
import { gatheringOf } from "@civicsmith/world/intake-capture";
import { pagesOf } from "@civicsmith/world/intake-fetch";
import { composed, drafted, finding, judged, normIn, standard, tarred } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  "the timestamp of an archive is the file's while the archive goes with the case, and is told of nowhere once it stays behind":
    async (state, env) => {
      const w = world(state, env);
      const body = tarred({
        "a-cover.txt": "The Board's papers on piers.",
        "b-code.txt": "Every lamp is lit at dusk.",
      });
      const address = "https://port.example.gov/files.tar";
      pagesOf(w).set(address, { type: "application/x-tar", body });
      const ended = await w.done("ann", captureAddress, {
        ...{ address, page: "as_served", archiveSave: "declined", signIn: null },
        weighing: { classification: "fact", criticality: "supporting" },
        purpose: { question: null, project: null },
      });
      await w.settle();
      const archive = ended.outcome === "captured" ? ended.document : assert.fail("not captured");
      const { entries } = value(filesInArchive(gatheringOf(w), archive as Id<string>, null, 10));
      const [cover = "", code = ""] = entries.items.map((one) =>
        "document" in one.state ? String(one.state.document) : assert.fail("not cut"),
      );
      // No authority is asked: a timestamp is put there as the team holds one, numbered below its own.
      const { name, tables } = ATTESTATIONS_PACKAGE;
      const table = tables.find((one) => String(one.name) === "attestation") ?? assert.fail("no such table");
      const by = { producedBy: { component: name, version: "0.0.1" }, actor: actor("ann") } as Attribution;
      const [asked, token] = [at(w.clock.now()), bytesOf("a token over the archive")];
      value(
        transact(w.holds(ATTESTATIONS_PACKAGE).store, by, (tx) =>
          run(
            tx,
            sql`INSERT INTO ${table} (attestation, capture, document, kind, service, states, token_digest, token, asked, arrival, at) VALUES (-1, ${sha256(body)}, ${archive}, 'timestamp', 'A stand-in', ${asked}, ${sha256(token)}, ${token}, 'at_capture', 'not_given', ${asked})`,
          ),
        ),
      );

      const draft = await drafted(w, [await finding(w, [cover])], [cover, code], { role: "relied_on" });
      const read = async () => {
        const made = await composed(w, draft);
        const [one] = made.evidence.facts.materials ?? assert.fail("no material");
        const stamps = one?.attestations.filter((its) => its.by === "timestamp") ?? assert.fail("none");
        const lacking = made.wants.flatMap((its) => (its.want === "self_attested_acknowledged" ? [its.lacking] : []));
        const tokens = made.files.flatMap((its) => (its.is === "attestation" ? [its.sha256] : []));
        const shown = (await judged(w, made)).documents.map((its) => its.lacking);
        return {
          container: one?.travels.as === "whole" ? one.travels.container : null,
          stamps,
          lacking,
          tokens,
          shown,
        };
      };
      const over = { by: "timestamp", over: "container", authority: "A stand-in", at: asked, token: sha256(token) };
      const copy = ["archive_save"];
      assert.deepEqual(await read(), {
        ...{ container: sha256(body), stamps: [over], tokens: [sha256(token)] },
        ...{ lacking: [copy], shown: [copy] },
      });

      await normIn(w, code, standard(null), 1);
      await w.pass(SECOND);
      const both = ["timestamp", "archive_save"];
      assert.deepEqual(await read(), {
        ...{ container: null, stamps: [], tokens: [] },
        ...{ lacking: [both], shown: [both] },
      });
    },
});
