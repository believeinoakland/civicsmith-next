// After an act of the member's, what was read before it draws no verdict until it is read again. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { ceremony } from "../src/ceremony.ts";
import { at, beside, checked, copy, DRAFT, draft, PROJECT, page, standing } from "./a-draft.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const SINCE = "screen.shell.since-read";
/** The same, as it stands while it is asked again. */
const again = (reading: Reading<never>): Reading<never> =>
  reading.is === "read" ? { ...reading, again: true } : reading;

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
test("that a case needs nothing isn't said while its check is asked again", () => {
  const [check, nothing] = [beside(checked()), "screen.case.needs-nothing"];
  const owner = { standing: standing("owner") };
  const before = at({ ...owner, check });
  assert.ok(before.says(nothing) && !before.says(SINCE));
  const after = at({ ...owner, check: again(check) });
  assert.ok(!after.says(nothing) && after.says(SINCE));
});

const publishing = (readings: Readonly<Record<string, Reading<never>>>) =>
  drawn(ceremony, {
    ...{ subject: PROJECT, within: DRAFT, memory: { kept: { is: "read", held: null } } },
    readings: {
      ...{ standing: standing("owner"), draft: yes(draft()), copy: copy(), drafts: yes(page([])) },
      ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), signings: yes(page([])) },
      check: beside(checked({ replaces: null, over: "o" })),
      prepared: beside(page([])),
      ...readings,
    },
  });

// canon:a1ndqv — Pre-flight
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
test("before a case is prepared, that nothing stands in the way and that nothing waits for a decision go the same way", () => {
  const check = beside(checked({ replaces: null, over: "o" }));
  const against = beside({ project: PROJECT, position: "owner" }, [
    { given: page([]), each: [yes({ known: true, parts: [] })] },
  ]);
  const [ready, none] = ["screen.publish.before-ready", "screen.publish.against-none"];
  const before = publishing({ check, against });
  assert.ok(before.says(ready) && before.says(none) && !before.says(SINCE));
  const checking = publishing({ check: again(check), against });
  assert.ok(!checking.says(ready) && checking.says(none) && checking.says(SINCE));
  const looking = publishing({ check, against: again(against) });
  assert.ok(looking.says(ready) && !looking.says(none) && looking.says(SINCE));
});

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
test("who has just agreed isn't told that they are asked to, and where another stands is still told", () => {
  const owners = [
    { owner: MEMBER.member, stands: "asked", at: null, seesAll: null },
    { owner: "cal", stands: "agreed", at: AT, seesAll: null },
  ];
  const one = {
    ...{ preparation: "PREP-1", draft: DRAFT, as: { case: "CASE-1", edition: 1 }, by: "bea", at: AT, sha256: "a" },
    ...{ findings: [], beneath: [], unseen: true, opens: "closed", draftMoved: false, state: { is: "held" }, owners },
    ...{ text: null, notices: null, documents: null, bar: null, weighed: null, objections: null },
  };
  const prepared = beside(page([one]), [one]);
  const [asked, theirs] = ["screen.publish.agree-asked", "screen.publish.owner-agreed"];
  const before = publishing({ prepared });
  assert.ok(before.says(asked) && before.says(theirs) && !before.says(SINCE));
  const after = publishing({ prepared: again(prepared) });
  assert.ok(!after.says(asked) && after.says(theirs) && after.says(SINCE));
});
