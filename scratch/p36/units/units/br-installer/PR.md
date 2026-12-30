Pull request 1311, claude/br-installer, head 5c908eeee: units 1 to 4 of the installer. Ready, no auto-merge, not to be merged by its lander.
Nobody but its writer has read: 606de2d6a (the mends of findings-4.md, and test/again.test.ts written shorter). Of the two joins, 5c908eeee took origin/main (1cefb0e06) in without a conflict.
Read by another than their writer: 5feb7c795, da8bfcb90 (findings-2.md), c6e3340f2, f16fa85bb (findings-3.md), 02a8da26b (findings-4.md), 2e377fbec (findings.md).
By the design unit 2, the permission, is read until a reading finds nothing: 606de2d6a changes one function of it (src/cloudflare/call.ts, `#without`).
Whole typecheck, biome, package-keys pass; `canon merged --dry-run` raises no notice. NO test was run: ci runs dist/installer's suite for the first time.
(Merged since, as b2ec1e072.)
