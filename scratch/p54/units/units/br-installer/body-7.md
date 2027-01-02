The installer can be built: unit 7 of its design (`docs/engineering/slices/contracts/dist.md`, choices 56 to 60).

- **One Worker with nothing bound and no log of requests,** which carries one release and its own page. A test holds the configuration to that (`6y1stn`).
- **It is built only from a release that is signed by a trusted key, whole, and of the version asked for** (`releaseToEmbed`), and carries exactly the files that were held to the signatures. A file that lies in the folder unsigned isn't taken.
- **A release that names no credentials to ask a copy by is refused.** None names them yet, so no real installer can be built today.
- **Every file is a compressed module, unpacked as it is asked for.** Against: all lie packed in the Worker's memory.
- **The page is served by the Worker itself,** 3 MB, 1.4 compressed, 1.9 of it all the words of `edge/words`. Against: a founder waits a moment more at the first page.
- `pnpm --filter @civicsmith/dist-installer installer <release> <version> <client> <address> <folder>` writes the Worker's files and how `wrangler` deploys them. It deploys nothing and reads no key.

The contract: `InstallerBuild` gains `page`, how the installer's own page is read. In `dist/bundler`, `buildWorker` leaves the bundler itself out of a Worker, and refuses one that would still import it.

What is not here yet: the maker of images (unit 8). Until then no image is made, and a removal is refused, since it couldn't say of the images what goes.

Cloudflare takes 64 MiB of a Worker, counted as uploaded, and since September 2026 has no limit on its size once compressed ([its changelog](https://developers.cloudflare.com/changelog/post/2026-09-04-increased-worker-size-limit/), read through a search). Not measured: memory at a real release's size, which is proposed before it is done.

Tried by hand with a made-up release: the Worker as built runs in workerd, opens its release and serves its page; the command refuses that release, since none of the real keys signed it; and `wrangler deploy --dry-run` takes the files as written, with no bindings found. No repository test was run here: the suites of `dist/installer` and `dist/bundler` are left to `ci`. Type check, biome and the key lists pass. No Cloudflare account was reached and nothing was deployed.

Item 1279.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
