# br-rest-settings: what is left (branch claude/br-rest-settings, b62782e414, pushed)

No test was run, here or anywhere. Type checks pass: edge/words, ui/settings, ui/entry, kernel/credentials, found/jurisdictions, ui/home, ui/feed, app/plane. Nobody but the writer has read any of it.

## For the lander
1. Take main in. pnpm-lock.yaml has one hand-made entry (ui/entry on kernel/members); `pnpm install --frozen-lockfile` took it.
2. New small files, by `pnpm -w once` first, once main is in: `kernel/credentials` test/devices.test.ts; `found/jurisdictions` test/verdict-phrases.test.ts; `ui/settings` and `ui/entry` test/first-walk.test.ts. Then one `pnpm check` for those four and edge/words.
   The patterns of a verdict were tried by a script against all sentences of document-words.test.ts and the new ones: right in each.
3. RULES.md got rule 8 here (design, section 1). If another landing wrote it too, keep one.

## Row 9 (A11), once `end_unstated` with `begun` (HolderAt) is on main
The code compiles without this then, but says only the reason. In both ui/settings `src/offices.ts` and ui/entry `src/offices.ts`:
1. The names of those who began must be asked. In `officeAsks`, `holding`, the second argument of `each`:
   ```ts
   (held) => {
     const ids = held.holder !== null ? [held.holder] : "begun" in held ? held.begun.flatMap(({ from }) => ("entity" in from ? [from.entity] : [])) : [];
     return ids.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(ids)] })];
   }
   ```
2. In `holder`, before the test on `no_line_covers`: where `given.holder === null && "begun" in given`, in this order: said("screen.subject.recorded-holder"); for each line of `begun` its name by `byName(line.from.entity, labels)`, said("screen.subject.since") and the day its line began; then undetermined(said(begun.length === 1 ? "screen.subject.holder-end-untold" : "screen.subject.holders-end-untold")). Never "screen.places.held-by". Those four words come with money; no new one is needed.
   The day is `line.valid.valid.from`. It may be an open or rough date ("2024-04~"), which `day()` of the shell can't draw: draw YYYY, YYYY-MM or YYYY-MM-DD by `day()`, and look at `since`/`dateShown` of ui/subjects `src/people-rows.ts`, `src/parts.ts` for the rest. `from` may be an event with no day: then leave "since" out.
3. A case in each first-walk.test.ts, after ui/subjects test/holders.test.ts: the name and the day are drawn, "screen.places.held-by" isn't.
4. Then the two notices to raise from br-not-known/notice-ui-settings.md and notice-ui-entry.md need not be raised, or are closed.

## Not closed, and why
- `nycm8s0br`: A7, A8, A13, A14 and B7 are met. A9 (an item after a vote) was left out as told: one line to Arch.
- `nfcx4qwyt`: both points are met in our words, but the dialog and the tip still add the shell's fixed line for an outward act, "This leaves your team's Civicsmith. Someone outside will see it.", to taking it off too. `ui/shell` decides it by the op alone (src/acts.ts:329 and :566; already in owed/walk-find.md) and its contract is at its limit of size.

## To judge while reading
- Contributing ticked beforehand rests on bx2yc3 and rykj8f over jszacq, as the notice says: a session's reading, not Bob's words. ui/shell's contract says that `held` is what the record holds; here it holds a default.
- An administrator's invitation taken back by hand and one that stopped can't be told apart by `invitations`, so one sentence says both.
- The claim's own tip is still that of `sign_in` (now "You will be signed in on this device."), since the act pressed is that op; what claiming does stands above the button.
- `device` is what the browser says of itself. A sign-in already open says none, and reads "Your own device".
- "Your team" in Settings and setup now show who holds the hosting account, since `hosting_holder` answers it (2hqff5); not asked for in A15 beyond setup.
- Row 7 names the case where the text couldn't be searched at all, too.
- edge/words test/say.test.ts wasn't changed: its list is of items' sentences, and none of the new ones has a placeholder. `screen.members.removed` ({member}) is a screen's.
- No screen was looked at drawn; only the code.
