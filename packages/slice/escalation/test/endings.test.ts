// Which ending there may be, by how each of two norms pursued stands and by the harm, and what whoever means another is told.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { EscalationEnding, ExitShown } from "../contract.ts";
import { endingOf } from "../src/exit.ts";
import { notEnding } from "../src/pursuing.ts";

type NormExit = ExitShown["norms"][number];
type Harm = NonNullable<ExitShown["consequences"]>;
const cured = (by: object, now: NormExit["now"] = "not_followed") => ({ now, settled: { cured: { cure: "c", by } } });
const cleared = (reads: "followed" | "asked_nothing") => ({
  now: reads,
  settled: { noBreach: { reads, since: "2026-12-22T00:00:00.000Z", changes: [] } },
});
const open = (now: NormExit["now"]) => ({ now, settled: null });
/** How a norm stands, and what that is worth: put right, never broken, or neither. */
const STANDS = {
  followed_later: { is: "put_right", as: cured({ followed: "DETR-2026-a" }) },
  undone: { is: "put_right", as: cured({ undone: { document: "DOC-2026-a", address: "a" }, on: "2026-08-04" }) },
  followed: { is: "none", as: cleared("followed") },
  asked_nothing: { is: "none", as: cleared("asked_nothing") },
  undetermined: { is: "open", as: open("undetermined") },
  no_measure: { is: "open", as: open("no_measure") },
  nothing_stated: { is: "open", as: open(null) },
  not_followed: { is: "open", as: open("not_followed") },
} as const;
const HARM: readonly Harm[] = ["addressed", "not_addressed", "undetermined", "none_recorded"];
const seen = { escalation: "ESCL-2026-a" } as never;

// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
test("two norms, however each stands, allow one ending or none, and any other is refused by what is missing", () => {
  for (const [first, one] of Object.entries(STANDS))
    for (const [second, other] of Object.entries(STANDS))
      for (const harm of HARM) {
        const at = `${first}, ${second}, ${harm}`;
        const norms = [
          { norm: "NORM-2026-a", portion: null, ...one.as },
          { norm: "NORM-2026-b", portion: null, ...other.as },
        ] as unknown as readonly NormExit[];
        const worth = [one.is, other.is];
        const isOpen = worth.includes("open");
        const isNone = worth.every((each) => each === "none");
        const mayEnd = isOpen ? null : isNone ? "no_breach" : harm === "addressed" ? "restored" : null;
        assert.equal(endingOf(norms, harm), mayEnd, at);
        const asked = (ending: EscalationEnding) => {
          const answer = notEnding(seen, ending, { exit: { norms, consequences: harm, mayEnd }, isWhole: true });
          return answer.ok ? "ended" : [answer.code, answer.items?.length ?? 0, answer.facts?.[0]?.code];
        };
        const left = (is: readonly string[]) => worth.filter((each) => is.includes(each)).length;
        const reads = [one, other].find(({ is }) => is !== "none")?.as.now ?? undefined;
        const next = [one, other].findLast(({ is }) => is !== "none")?.as.now ?? undefined;
        const told = asked("no_breach");
        if (isNone) assert.equal(told, "ended", at);
        else {
          assert.deepEqual([told[0], told[1]], ["breach_not_cleared", left(["put_right", "open"])], at);
          assert.equal(told[2], reads ?? next, at);
        }
        assert.deepEqual(
          asked("restored"),
          mayEnd === "restored"
            ? "ended"
            : isOpen
              ? ["compliance_not_restored", left(["open"]), undefined]
              : isNone
                ? ["compliance_not_restored", 0, "no_breach"]
                : ["consequences_not_addressed", 0, harm],
          at,
        );
      }
});

// canon:m3nb22 — A count is a disclosure
test("whoever isn't told how a norm reads is refused the same, however the others stand and whatever they ask", () => {
  for (const { as } of Object.values(STANDS))
    for (const ending of ["restored", "no_breach"] as const) {
      const norms = [{ norm: "NORM-2026-a", portion: null, ...as }] as unknown as readonly NormExit[];
      const exit = { norms, consequences: "undetermined", mayEnd: null } as const;
      const answer = notEnding(seen, ending, { exit, isWhole: false });
      assert.deepEqual(answer, { ok: false, code: "breach_withheld", items: ["ESCL-2026-a"] });
    }
});
