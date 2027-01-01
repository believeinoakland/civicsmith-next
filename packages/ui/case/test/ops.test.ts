// Each op these screens name is its owner's own.
import assert from "node:assert/strict";
import test from "node:test";
import * as inbox from "@civicsmith/intake-inbox";
import * as review from "@civicsmith/intake-review";
import * as text from "@civicsmith/intake-text";
import * as authority from "@civicsmith/kernel-authority";
import * as credentials from "@civicsmith/kernel-credentials";
import * as instance from "@civicsmith/kernel-instance";
import * as actions from "@civicsmith/slice-action-keeping";
import * as assistant from "@civicsmith/slice-assistant";
import * as bias from "@civicsmith/slice-bias";
import * as checks from "@civicsmith/slice-case-checks";
import * as caseDrafts from "@civicsmith/slice-case-drafts";
import * as evidence from "@civicsmith/slice-case-evidence";
import * as preparation from "@civicsmith/slice-case-preparation";
import * as signing from "@civicsmith/slice-case-signing";
import * as citing from "@civicsmith/slice-citing";
import * as contradiction from "@civicsmith/slice-contradiction";
import * as determining from "@civicsmith/slice-determinations";
import * as docket from "@civicsmith/slice-docket";
import * as docketInbox from "@civicsmith/slice-docket-inbox";
import * as docketSigning from "@civicsmith/slice-docket-signing";
import * as find from "@civicsmith/slice-find";
import * as imports from "@civicsmith/slice-import";
import * as arrivals from "@civicsmith/slice-import-arrivals";
import * as lenses from "@civicsmith/slice-import-lens";
import * as looks from "@civicsmith/slice-looks";
import * as journal from "@civicsmith/slice-project-journal";
import * as stancesOf from "@civicsmith/slice-project-stances";
import * as projects from "@civicsmith/slice-projects";
import * as publicRead from "@civicsmith/slice-public-read";
import * as reading from "@civicsmith/slice-question-reading";
import * as renditions from "@civicsmith/slice-renditions";
import * as copies from "@civicsmith/slice-review-copies";
import * as success from "@civicsmith/slice-success-records";
import * as analysis from "@civicsmith/substrate-analysis";
import * as entities from "@civicsmith/substrate-entities";
import * as norms from "@civicsmith/substrate-norms";
import * as time from "@civicsmith/substrate-time";
import { misnamed } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";

// canon:rzqj80 — Every use of another package names an item of its contract
test("every op these screens ask for is the one its owner has under that name", () => {
  assert.deepEqual(
    misnamed(OPS, {
      ...{ ...assistant, ...review, ...authority, ...instance, ...actions, ...bias, ...checks, ...caseDrafts },
      ...{ ...preparation, ...citing, ...contradiction, ...determining, ...stancesOf, ...projects },
      ...{ ...publicRead, ...analysis, ...looks, ...reading, ...copies, ...success, ...time, ...entities, ...norms },
      ...{ ...inbox, ...text, ...evidence, ...renditions, ...credentials, ...signing, ...journal },
      ...{ ...docket, ...docketInbox, ...docketSigning, ...find, ...imports, ...arrivals, ...lenses },
      // `substrate/norms` has one of that name too, of a rule's versions.
      versionsOf: citing.versionsOf,
    } as unknown as Parameters<typeof misnamed>[1]),
    [],
  );
});
