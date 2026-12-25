// The browser's half, in plain Node, and the program's half inside workerd, where it runs.
import assert from "node:assert/strict";
import { test } from "node:test";
import { workersSuite } from "@civicsmith/workers-test";
import { lockFrom, openerFrom } from "../contract.ts";
import { ANN, COPY } from "./workers/known.ts";

// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
test("a passphrase, a copy and a handle make the lock and the opener that another implementation makes of them", async () => {
  assert.deepEqual(await lockFrom(ANN.passphrase, COPY, "ann"), { ok: true, value: ANN.lock });
  assert.deepEqual(await openerFrom(ANN.passphrase, COPY, "ann"), { ok: true, value: ANN.opener });
});

test("a passphrase opens the same lock however its characters are composed", async () => {
  const apart = ANN.passphrase.normalize("NFD");
  assert.notEqual(apart, ANN.passphrase);
  assert.deepEqual(await openerFrom(apart, COPY, "ann"), { ok: true, value: ANN.opener });
});

workersSuite(new URL("./workers/pages.cases.ts", import.meta.url));
