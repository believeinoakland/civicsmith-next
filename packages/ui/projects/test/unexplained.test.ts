// That a theme never tells an AI's note that isn't shown from one that nobody gave, drawn from given readings. It needs
// no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { themes } from "../src/themes.ts";
import { AT, drawn, yes } from "./drawn.ts";

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a hunch without a note reads the same whether none was given or it isn't shown, and a member's own says nothing", () => {
  const shown = (standing: "member" | "hunch", note: string | null, isOut = false) => {
    const one = {
      ...{ theme: "THEME-1", target: { document: "INFO-1", extent: { kind: "document", ref: "document" } } },
      ...{ standing, grade: standing === "member" ? "D" : null, byHandle: "ana", note, at: AT },
      proposal: standing === "hunch" ? "p1" : null,
    };
    const out = { placement: one, ended: "rejected", endedByHandle: "ana", endedAt: AT, reason: "It isn't so." };
    const given = {
      theme: { id: "THEME-1", name: "Repairs", test: "It is of a repair.", declarerHandle: "ana", at: AT },
      members: standing === "member" ? [one] : [],
      hunches: standing === "hunch" && !isOut ? [one] : [],
      ...{ truncated: false, takenOut: { placements: isOut ? [out] : [], truncated: false }, removed: [] },
    };
    return drawn(themes, { subject: "THEME-1", readings: { one: yes({ given, each: [] }) } });
  };
  for (const isOut of [false, true]) {
    const none = shown("hunch", null, isOut);
    assert.ok(none.says("screen.shell.no-explanation"));
    assert.deepEqual(shown("hunch", "", isOut).keys, none.keys);
  }
  assert.ok(!shown("member", null).says("screen.shell.no-explanation"));
});
