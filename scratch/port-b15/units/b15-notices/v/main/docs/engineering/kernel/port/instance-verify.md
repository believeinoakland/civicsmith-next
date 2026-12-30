# `kernel/instance`: blind verification

Branch `claude/kernel-instance` at `162df3a`. The code was judged against these sources: the package's canon entries (vkm3zt, skk2f5, xvg0vd, km2fmf, 462r48, zn6py3, a1yezp, a7dtpp, y830vm, cwnwzn, 367jtg, c80kf8), the contracts of grammar, store, ops and found/jurisdictions, the open notices on vkm3zt (`nd8gx3f5w` from the store, `n87gweg2v` from ops), harvest map §6 items 204, 217, 218 and 250, `g4-authority-credentials-instance.md`, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

## Checks

- `pnpm turbo run typecheck test --filter=@civicsmith/kernel-instance --force`: 7 of 7 tasks pass; 29 tests pass (8 in Node, 21 cases in workerd).
- `npx biome check packages/kernel/instance`: clean.
- Every citation's title matches its entry's current title.
- No `TODO`, `FIXME` or old ids. No old comments or SQL were brought, and the old module's other tables are absent.
- Workers safety (kr2j97): no mutable module-level state, every promise is awaited, and no clock or randomness is read. The receipt's time comes from ops' clock.
- Both notices are met. Every statement is one SELECT through `read` or `run`. Rows are added only by `append`. Migrations only create their own tables. Every op is provided in `startInstance`, and every authored op declares a weight.

The probes were workerd cases kept outside the package, with the package's own `world` fixture: P1 to P4 below.

## Findings

### V1 (gap): `recordTeam` writes a team that a package's `call` gives, without checking it again
- **Where:** `packages/kernel/instance/src/instance.ts:237-249`.
- **What:** `chooseProfiles` (line 271) and `setTeamZone` (line 289) check their arguments again in the handler, because "a package's `call` reaches the handler without the door's parser". `recordTeam` does not. It appends `args.team` as given.
- **Evidence (P1):** I ran `call(desk, annCtx, recordTeam, { team: "River Town!" as never })`. It answered `{ok:true, written:{team:"River Town!"}}`, and `producing_team` then answered `"River Town!"`. Because the team is written once and is part of everything signed, a bad value can never be corrected.
- **Breaks:** km2fmf and xvg0vd (the team is one recorded value, written once). It also departs from the package's own rule on handler re-checks. Forging the value needs a type cast past `TeamSlug`'s brand. The fix is to run `parseTeamSlug` on `args.team` in the handler, as the other two ops do, and to add a case for it.

### V2 (gap): a non-administrator learns whether their arguments are valid before being refused as one
- **Where:** `packages/kernel/instance/src/ops.ts:375-389` (the parsers `parseTeam` and `parseProfiles`), and `src/instance.ts:238` and `269` (the check `administers`, which runs after them).
- **What:** For `record_team` and `choose_profiles`, the door's parser checks the slug or the profile ids before the handler checks the caller's sight. `set_team_zone` checks its zone only in the handler, so the three ops refuse in different orders.
- **Evidence (P2):** session-bob, who does not administer, sent each op a bad argument. He got `team_slug_malformed` from `record_team`, `profile_unknown` from `choose_profiles`, and `not_an_administrator` from `set_team_zone`.
- **Breaks:** ops' `serve` parses arguments "after admission, so a caller the op refuses learns nothing of them". Instance's administrator check is part of the refusal and comes after the parse. No case states the order. The fix is to keep the parsers to their shape (`arguments_malformed`) and do the slug and profile checks after `administers`, or else to state the order in the contract and test it.

### V3 (gap): `instanceReport` passes on whatever the probe returns, including fields the contract does not declare
- **Where:** `packages/kernel/instance/src/instance.ts:305`.
- **What:** The answer is `await parts()` as given. Nothing limits each entry to `part`, `name`, `build` and `binding`. The contract leaves "never answers a secret" to the composition root's probe, but instance answers whatever the probe hands it, to every class except the stranger's.
- **Evidence (P3):** a probe returned `{part:"main", build:"b", binding:"healthy", token:"SECRET"}`. `instance_report` answered with `token:"SECRET"` included.
- **Breaks:** cwnwzn and the `PartReport` shape (the report names only each part's build and binding health). It is untested: the one report case uses well-formed parts. The fix is to project each entry onto the `PartReport` fields and add a case for it.

### V4 (gap, canon question): recording the team and choosing profiles are limited to administrators, but y830vm's closed list names neither
- **Where:** `packages/kernel/instance/src/ops.ts:360-363` (`SESSION`, cited to y830vm) and `src/instance.ts:238` and `269`. Also the tests at `test/workers/instance.cases.ts:189-190` and `298-299`, and `test/declaration.test.ts:55-56`, which cite y830vm for these refusals.
- **What:** y830vm lists an administrator's powers beyond membership and says "Nothing else is an administrator's". The list includes correcting the time zone. It does not include recording the producing team or choosing jurisdiction profiles. a1yezp gives "the founder, an administrator" for choosing profiles. The contract (approved, item 261) and the g4 document make both acts administrator-only.
- **Breaks:** y830vm as cited. The code follows the contract, so this is not a code defect. It should be raised as a question on y830vm or a1yezp, so that the closed list gains these acts or the contract changes. Until then the citations claim support the entry does not give.

### V5 (standard): the session-only class list cites the wrong entry
- **Where:** `packages/kernel/instance/src/ops.ts:360-362`, and `test/declaration.test.ts:55-56`.
- **What:** The comment "An administrator acts only through their own signed-in session" and the test "authored acts of a signed-in session alone" both cite y830vm. The class list `["interface"]` rests on ync1qf ("a member acts through their own signed-in session"), which is not cited.
- **Breaks:** jjnbmj (cite the entry whose change would change this code) and n51h7f.

### V6 (standard): `recordTeam`'s rung is cited only to the entry on never being undone
- **Where:** `packages/kernel/instance/src/ops.ts:427-429`.
- **What:** `rung: "terminal"` is cited to jzwjqt, which governs `neverUndone` and not the rung. No entry assigns this act a rung. "Terminal" is read off what the system enforces (21ce86, 2044b9), and neither entry is cited. The other two authored ops cite bw2r6f for their reasoned rung.
- **Breaks:** jjnbmj. 21ce86 and 2044b9 should be cited beside jzwjqt, or the act should take reasoned under bw2r6f.

### V7 (standard): a comment says the store refuses a second team, but an identical row is accepted
- **Where:** `packages/kernel/instance/src/declaration.ts:27-28`, and `src/instance.ts:248`.
- **What:** The comment says the slot key means "a second is refused by the store as well as by the op". The store refuses only a different row (`key_held`). A row identical in every column answers `already_held` with `ok:true`, and `settled` at line 248 accepts that silently. The op's own read at line 246 makes this unreachable today. Still, the comment overstates what the store promises.
- **Breaks:** 253mer (a comment must be accurate on how the code meets an entry).

## Not found

- **Team written once:** confirmed.
  - A second `record_team`, through the door or a package call, answers `team_recorded`.
  - `installInstance` never writes the team.
  - A restart reads the team from the store.
  - The team reader reads afresh at every call.
- **Profiles:** confirmed.
  - Only ids from `found/jurisdictions` are taken, in both paths, for install and choice.
  - Choosing none is kept as a choice.
  - An update keeps the recorded choice.
- **Zone:** confirmed. It is set and corrected only through an administrator's session, as the caller's act, every earlier zone is kept, and an unknown zone answers `zone_unknown`.
- **Purge:** confirmed. It clears none of the three tables.
