// A team's whole record put back: every merged package's tables, what each package rebuilds, and the first
// administrator let in.
import assert from "node:assert/strict";
import { archiveEntries } from "@civicsmith/intake-gathering";
import { companionOf, digestsOf, heldDocument, linksOf } from "@civicsmith/intake-review";
import { redactionsOf } from "@civicsmith/intake-withholding";
import { endorseAdministrator, joinRequests } from "@civicsmith/kernel-authority";
import { resetPassword } from "@civicsmith/kernel-credentials";
import { sha256 } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { readLead } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import { holding } from "@civicsmith/workers-test/copies";
import { letFirstIn, letInNotices, restoreUnready } from "../../contract.ts";
import { emptied, Giver, taken, value, type World } from "./support.ts";
import { filled, made, PASSWORD, WEEK, whole } from "./whole.ts";

/** The packages that work over tables of their own once a copy is put back. */
const REBUILDING = [
  "intake-capture",
  "intake-captured-files",
  "intake-gathering",
  "intake-review",
  "kernel-record",
  "slice-bias",
  "slice-guides",
  "slice-looks",
  "slice-network",
  "slice-public-docket",
  "slice-public-read",
  "slice-publication",
  "substrate-time",
];

/** What is entered again in the new copy, drawn anew there, or lost: its rows never leave, but for `givers` and
 *  `covers`, which leave only locked, so that this reduced copy has none of them. */
const NEVER_LEFT = [
  "corpus__kernel_provenance__givers",
  "head__kernel_credentials__attempt_key",
  "head__kernel_credentials__browsers",
  "head__kernel_credentials__passwords",
  "head__kernel_credentials__sessions",
  "head__kernel_members__claim",
  "head__kernel_members__covers",
  "head__kernel_members__invitations",
  "meaning__slice_bias__position_key",
];
/** How far work on the clock had come, which begins again: a page's plan, what is made of a document and its links are
 *  made again, an archive's file is given again as sound, and time reads what was deleted from the start. */
const BEGUN_AGAIN = [
  "corpus__intake_gathering__plan",
  "corpus__intake_gathering__sound",
  "corpus__intake_review__companion",
  "corpus__intake_review__derived_file",
  "corpus__intake_review__digest",
  "corpus__intake_review__link",
  "corpus__intake_review__making",
  "head__slice_network__positions",
  "meaning__slice_bias__pass",
  "meaning__substrate_time__deletions_read",
  "published__slice_publication__archiving",
];
/** The captured files, each given again to whoever judges files, and each document due again, under the next number; how
 *  far the feeds of both were read; and the upload that kept a file, which stays behind. */
const GIVEN_AGAIN = [
  "corpus__intake_capture__due",
  "corpus__intake_capture__last_number",
  "corpus__intake_captured_files__begun",
  "corpus__intake_captured_files__file",
  "corpus__intake_captured_files__given",
  "corpus__intake_captured_files__kept",
  "corpus__intake_captured_files__last_position",
  "corpus__intake_gathering__kept",
  "corpus__intake_review__kept",
];
/** When a timestamp service was last asked, which the new copy asks for itself. */
const ASKED_AGAIN = ["corpus__intake_fetch__allowance"];
/** What tells of the export and of the restoration themselves. */
const ITS_OWN = [
  "corpus__intake_source_parts__put_back",
  "head__slice_export__log",
  "head__slice_restore__log",
  "head__slice_restore__part",
  "head__slice_restore__run",
  "published__slice_public_docket__put_back",
];

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  "a record with rows of every package that rebuilds some is put back whole, and another gets in first and the founder is told":
    async (s, env) => {
      const old = await whole(s, env, "whole-old");
      assert.deepEqual(restoreUnready(old.restoring), [], "every table is read, and every derived one is rebuilt");
      assert.deepEqual(old.rebuilds.map(({ owner }) => owner.slice(owner.indexOf("/") + 1)).sort(), REBUILDING);
      const { project, lead, page, archive, copy: redacted } = await filled(old);
      const fay = await old.signedIn("fay");
      await made(old, fay, endorseAdministrator, { candidate: { member: "ann" } });
      const reads = async (w: typeof old, ctx: typeof fay) => ({
        requests: value(await call(w.caller, ctx, joinRequests, { project })),
        lead: value(await call(w.caller, ctx, readLead, { lead, after: null, limit: 9 })),
        page: value(await call(w.caller, ctx, linksOf, { document: page, after: null, limit: 9 })),
        looked: { ...value(await companionOf(w.reviewing, ctx, page as never)), made: null },
        digests: digestsOf(w.reviewing, ctx, page as never),
        files: value(
          await call(w.caller, ctx, archiveEntries, { document: archive, state: null, after: null, limit: 9 }),
        ),
        redactions: value(await call(w.caller, ctx, redactionsOf, { document: page })),
        copy: value(await call(w.caller, ctx, heldDocument, { document: redacted })),
      });
      const before = await reads(old, fay);
      assert.equal(before.page.items.length, 1, "the page's one link is read");
      assert.equal(before.files.counts.filed, 1, "the archive's one file is a document");
      assert.equal(before.copy.redactedFrom, page);
      const held = holding(s);
      const copy = await taken(old as unknown as World);
      await emptied(s);

      const w = await whole(s, env, "whole-new");
      w.clock.advance(WEEK);
      w.installed();
      await new Giver(copy, w as unknown as World).all();
      const others = () => {
        const now = holding(s);
        return Object.keys(held).filter((name) => held[name]?.join("\n") !== now[name]?.join("\n"));
      };
      assert.deepEqual(others(), [...NEVER_LEFT, ...BEGUN_AGAIN, ...GIVEN_AGAIN, ...ITS_OWN].sort());
      await w.fired();
      assert.deepEqual(
        others(),
        [...NEVER_LEFT, ...GIVEN_AGAIN, ...ASKED_AGAIN, ...ITS_OWN].sort(),
        "each piece of work came to where it stood",
      );
      for (const owner of REBUILDING)
        assert.ok(
          Object.entries(held).some(([name, rows]) => name.includes(owner.replaceAll("-", "_")) && rows.length > 0),
          `${owner} held rows`,
        );

      const reason = "Fay can't be reached.";
      const named = await made(w, w.ctx.operator, letFirstIn, { member: "ann", reason });
      await made(w, await w.stranger(), resetPassword, { link: named.link, password: PASSWORD });
      await w.signedIn("ann");
      const link = await made(w, w.ctx.operator, letFirstIn, { member: "fay", reason: "She is back." });
      await made(w, await w.stranger(), resetPassword, { link: link.link, password: PASSWORD });
      const back = await w.signedIn("fay");
      assert.deepEqual(await reads(w, back), before);
      const { notices } = value(await call(w.caller, back, letInNotices, {}));
      assert.deepEqual(
        notices.map((notice) => [notice.member, notice.reason, notice.entered !== null]),
        [
          ["fay", "She is back.", true],
          ["ann", reason, true],
        ],
        "the founder is told who was let in before them, and why",
      );
      const [receipt] = receiptsOf(w.provenance, back, sha256("the lease of pier one"));
      assert.deepEqual(receipt?.source, { source: "not_carried", was: "stated" });
    },
});
