// Each op these screens name is its owner's own.
import assert from "node:assert/strict";
import test from "node:test";
import * as review from "@civicsmith/intake-review";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as actions from "@civicsmith/slice-action-keeping";
import * as bias from "@civicsmith/slice-bias";
import * as checks from "@civicsmith/slice-case-checks";
import * as caseDrafts from "@civicsmith/slice-case-drafts";
import * as preparation from "@civicsmith/slice-case-preparation";
import * as citing from "@civicsmith/slice-citing";
import * as contradiction from "@civicsmith/slice-contradiction";
import * as determining from "@civicsmith/slice-determinations";
import * as looks from "@civicsmith/slice-looks";
import * as stancesOf from "@civicsmith/slice-project-stances";
import * as projects from "@civicsmith/slice-projects";
import * as publicRead from "@civicsmith/slice-public-read";
import * as reading from "@civicsmith/slice-question-reading";
import * as copies from "@civicsmith/slice-review-copies";
import * as success from "@civicsmith/slice-success-records";
import * as time from "@civicsmith/substrate-time";
import { misnamed } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";

// canon:rzqj80 — Every use of another package names an item of its contract
test("every op these screens ask for is the one its owner has under that name", () => {
  assert.deepEqual(
    misnamed(OPS, {
      ...{ ...review, ...authority, ...instance, ...actions, ...bias, ...checks, ...caseDrafts },
      ...{ ...preparation, ...citing, ...contradiction, ...determining, ...stancesOf, ...projects },
      ...{ ...publicRead, ...looks, ...reading, ...copies, ...success, ...time },
    } as unknown as Parameters<typeof misnamed>[1]),
    [],
  );
});
