# br-installer: left
Branch claude/br-installer, head f16fa85bb, pushed; main (1fe6bacbe) is in. Whole typecheck, biome, package-keys and stale citations pass. NO test was run; no Cloudflare account touched, nothing deployed.

Built: units 1, 2, 3. Unit 3: src/check/{check,there,name,room,parts,costs}.ts, src/lock.ts, src/outside.ts, src/cloudflare/small.ts; contract: LimitName, LOCK_SECONDS bound, CheckLine.what, what `check` refuses, who draws the work's credential. Tests written, each read line by line against the code, none run: check (12 cases), lock (3); test/release.ts is the made-up release, test/world.ts now has stores, gateways, containers, classes, schedules, plan, address name, the image registry.
NOBODY BUT THEIR WRITER HAS READ c6e3340f2 (mends, small) and f16fa85bb (unit 3).

Next: unit 4 (putting it up), WHOLE: nothing of it is begun. For it:
- `check(permission, reach, release, plan, holder, step)` is the step `check`'s lines; `takeLock`, `giveUpLock`, `holderOf(credential)`; draw the work's credential (cookie `work`) as the lock is taken. `putSmall` puts up `<name>-installing` (tags by `tagsOf`, setting PLAN). `markOf(plan)` is the mark "finished"; `goesOn`, `isBefore`; `containersOf` names a class's containers.
- Cloudflare's own programs, unpacked: S/p19/units/br-installer/npm/ (wrangler 4.177.0, cloudflare 7.5.0). Read there: the upload's form (wrangler cli.js 63240-63800: `main_module`, `bindings`, `containers` as {name, class_name, images}, `limits`, `keep_assets`, `assets` {jwt, config}, `keep_bindings`, `observability`); `exports.<Class>` {type "durable-object", storage "sqlite", container <name>} or `migrations`, never both; applications of the policy durable_object have the class's namespace id as their own id, and are told `name`, `scheduling_policy`, `durable_objects.namespace_id` (63836); a binding of type `inherit` keeps a held secret without reading it.
- Assets go to /workers/scripts/<name>/assets-upload-session and then /workers/assets/upload with a token of the session's own, not the permission: `call.ts` has no way for that yet, and none to read a script's bytes back (not JSON).
- A refusal's text (`Failed.said`) has the permission struck out. Unit 4 sends drawn secrets too: strike those out likewise.
- If the gateways were declined at the start and are allowed as the work goes on, a gateway of the team's own that has the very name would be taken for the copy's (`isMade` in check/name.ts): have the installing Worker say which kinds were free at the start, or ask again there.
- One question waits 30 seconds at most, so the page's five minutes are several requests.
- Unit 5: `begin`, `returned`, `end`, `held`, `look`, `check`, `nameAddress` are joined in `installer`, with the check of Origin; `imagesOf(release)` gives `look` its images.

Only a real account shows, beside what dist.md lists: that tags are kept; that a plan's trial is refused by code 100328 through this permission; the limit of 20 gateways (remembered from Cloudflare's page, not read today); that the list of Workers says `handlers`; the exact pages in `pagesOf` (plans and workers are from Cloudflare's own answers, files and gateways aren't); which answer an ended permission gives (401 is taken for it; a 403 is a refusal).
Left out on purpose: who makes the keyholder's lasting key (question qjgj4ejj1).
