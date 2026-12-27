import assert from "node:assert/strict";
import { test } from "node:test";
import { workersSuite } from "@civicsmith/workers-test";
import { type CannotCarry, cannotCarry, type MaterialHere } from "../contract.ts";

workersSuite(new URL("./workers/rule-evidence.cases.ts", import.meta.url));

type Told = Extract<MaterialHere, { readonly own: string }>;
type Travels = Told["travels"];
/** A document that travels so, of which only what is asked is told; `unnamed` with a source nobody showed it genuine for. */
const told = (travels: object, unnamed: boolean): MaterialHere =>
  ({ material: "DOC", own: "", travels: travels as Travels, source: { withheld: unnamed, genuine: null } }) as never;
const covered = (code: string, rests: string, shownAt: readonly object[] = []) => ({
  ...{ as: "cannot", is: "covered" },
  why: { by: "redaction", code, rests, place: null, shownAt },
});

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
test("what a member can still do, or what passes, holds no outcome back, and nothing hides that a source's document isn't shown genuine", () => {
  const rows: readonly (readonly [object, CannotCarry | null])[] = [
    [{ as: "whole", is: "document", container: null }, null],
    [{ as: "waiting", is: "covered" }, null],
    [{ as: "unchecked", is: "document" }, null],
    [{ as: "register_extract", useLimit: null }, null],
    [{ as: "held", heldFrom: "scanner_unreachable" }, null],
    [{ as: "held", heldFrom: "found_unsafe" }, "not_in_use"],
    [covered("place_unknown", "place_absent"), null],
    [covered("removal_unproven", "still_shown", [{}]), null],
    [covered("removal_unproven", "still_hidden"), "no_copy"],
    [covered("file_unreadable", "source"), null],
    [covered("file_unreadable", "encrypted"), "no_copy"],
    [{ as: "cannot", is: "covered", why: { by: "cleaning", code: "still_shown" } }, "no_copy"],
    [{ as: "cannot", is: "member_document", why: "encrypted" }, "no_copy"],
    [{ as: "cannot", is: "archive", why: "holds_unlooked_through" }, null],
    [{ as: "cannot", is: "archive", why: "holds_a_picture" }, "no_copy"],
  ];
  for (const [travels, why] of rows) {
    assert.equal(cannotCarry(told(travels, false)), why, JSON.stringify(travels));
    assert.equal(cannotCarry(told(travels, true)), why ?? "source_unconfirmed", JSON.stringify(travels));
  }
  const is = (one: "gone" | "unseen" | "unread") => cannotCarry({ material: "DOC" as never, is: one });
  assert.deepEqual([is("gone"), is("unseen"), is("unread")], ["not_told", "not_told", null]);
});
