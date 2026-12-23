import assert from "node:assert/strict";
import { test } from "node:test";
import { refusalOf } from "../src/access.ts";
import { CLAIMS, NOW, published, tokenOf } from "./support.ts";

const refusal = async (token: string, keys = published) => refusalOf(`Bearer ${token}`, NOW, keys);
const asked = async (): Promise<never> => assert.fail("GitHub's keys were asked for");

test("a run of this repository's ci for a pull request may use the cache", async () => {
  assert.equal(await refusal(await tokenOf()), null);
});

test("a caller with no token, or none that can be read, is refused before GitHub's keys are asked for", async () => {
  assert.equal(await refusalOf(null, NOW, asked), "no_token");
  assert.equal(await refusalOf("Basic abc", NOW, asked), "no_token");
  for (const token of ["x", "a.b.c", "..", "e30.e30.e30", `${await tokenOf()}.more`])
    assert.equal(await refusal(token, asked), "malformed_token", token);
  // The algorithms that need no key, or take the public one for a secret.
  for (const alg of ["none", "HS256"])
    assert.equal(await refusal(await tokenOf({}, { alg }), asked), "malformed_token");
});

test("a token that says anything else than this repository's ci on a pull request is refused", async () => {
  const at = (seconds: number) => NOW / 1000 + seconds;
  const workflow = (path: string) => ({ workflow_ref: `${path}@refs/heads/main` });
  const cases: [object, string][] = [
    [{ iss: "https://example.org" }, "wrong_issuer"],
    [{ aud: "https://github.com/believeinoakland" }, "wrong_audience"],
    [{ exp: at(-61) }, "expired"],
    [{ exp: undefined }, "expired"],
    [{ nbf: at(61) }, "not_yet_valid"],
    [{ repository_id: "1501071519" }, "wrong_repository"],
    [{ repository_id: undefined }, "wrong_repository"],
    [workflow("believeinoakland/civicsmith-next/.github/workflows/other.yml"), "wrong_workflow"],
    [workflow("stranger/civicsmith-next/.github/workflows/ci.yml"), "wrong_workflow"],
    [{ workflow_ref: undefined }, "wrong_workflow"],
    [{ event_name: "push" }, "wrong_event"],
    [{ event_name: "pull_request_target" }, "wrong_event"],
    [{ event_name: "issue_comment" }, "wrong_event"],
  ];
  for (const [claims, code] of cases) assert.equal(await refusal(await tokenOf(claims), asked), code, code);
  assert.equal(await refusal(await tokenOf({ exp: at(-59), nbf: at(59) })), null, "clocks may differ by a minute");
});

test("a token GitHub didn't sign, or that was changed after it did, is refused", async () => {
  assert.equal(await refusal(await tokenOf({}, {}, "stranger")), "wrong_signature");
  assert.equal(await refusal(await tokenOf({}, { kid: "k2" })), "unknown_key");
  assert.equal(await refusal(await tokenOf({}, { kid: undefined })), "unknown_key");
  const [head, , signature] = (await tokenOf({ event_name: "push" })).split(".");
  const body = Buffer.from(JSON.stringify(CLAIMS)).toString("base64url");
  assert.equal(await refusal(`${head}.${body}.${signature}`), "wrong_signature");
});

test("while GitHub's keys can't be had nobody is let in, and the answer says why", async () => {
  assert.equal(await refusal(await tokenOf(), () => Promise.reject(new Error("down"))), "keys_unavailable");
});
