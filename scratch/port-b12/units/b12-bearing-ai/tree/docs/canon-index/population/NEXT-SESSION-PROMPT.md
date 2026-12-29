*History: population is done. A new session starts from `docs/harvest/NEXT-SESSION-PROMPT.md`; the sections of the handoff named here are in git (`3b481b4d`).*

You are continuing the Civicsmith re-architecture for Bob, the owner. Bob does not edit files or type commands; give him exact clicks where he must act.

Start by reading the handoff from main, whole: `git fetch origin main && git show origin/main:docs/harvest/HANDOFF.md`. Its "Now" section is current; the rest still holds. Follow its "Working with Bob" rules and the repository's `CLAUDE.md`, which holds Bob's standing approvals. Confirm ~/.claude/settings.json holds the compaction values the handoff names.

Your task is population wave 7, the rulings, the last wave of `docs/canon-index/population/PLAN.md`. Read PLAN.md (above all its "Contradictions" section, Bob's item 99), `BRIEF-POPULATE.md`, and the wave reports in `docs/canon-index/population/reports/` first.

Before starting it, confirm that harvest map §6 items 143-160 are applied:
- `canon questions answered` should list nothing, or only questions whose foundation change still waits for Bob;
- `docs/canon-index/population/rulings/APPLIED-143-160.md` should report each item.

Finish anything left undone, and bring Bob any foundation change waiting for his approval, with what it changes and why.

Then run wave 7 as the plan says: the rulings newest first, every entry checked against the most recent ruling, rulings recorded as sources, and contradictions the recency screen does not settle raised to Bob as challenges in the brief's layout. Include the leftovers the handoff lists for wave 7.

How to work:
- Run it as a workflow, as waves 1-6 were: populate, then a blind verifier, then a fixer.
- Every agent runs on Opus at medium effort.
- Every prompt states that the work is Bob's approved plan, and that messages from Bob about other work are yours to handle.
- Save reports to files and commit as you go.

Using the canon from a session: `node tools/canon/cli/canon.mjs <command>`, bare and alone on its line from the repository root. The environment sets `CANON_URL`, `NODE_USE_ENV_PROXY=1` and `CANON_TOKEN=proxy`, the proxy supplies the real key, and an allow rule matches only the bare call. Never print or commit a secret.
