The installer makes images in the team's own account: unit 8 of its design, the last (`docs/engineering/slices/contracts/dist.md`, choices 60 to 64).

**This is built against stand-ins alone. Only a real account shows whether it works:** that a container from Cloudflare's own Debian image may run a Dockerfile's commands, and that the account's registry takes the result. It stands behind two functions, so if a trial shows that another way is needed, nothing else changes.

- **A Worker of the installer's own is put up for each image and taken away after it,** with one container. It answers only the work that put it up. Work that nobody goes on with leaves it there, answering nobody, until the next work or a removal; its container ends by itself after 15 minutes. It never gets the founder's permission; it gets leave for the account's registry, for 15 minutes, once the image is made.
- **Every base image is held to its digest, and any line of a Dockerfile that the maker doesn't know is refused** before anything is made.
- **An update makes only the images that changed.** Against: an image that was replaced stays in the registry until the copy is removed.
- **An image that can't be made is left out and named,** after 45 minutes at most, and the work goes on.
- **A removal now reads the account's registry,** and takes the copy's images with it.
- **Where Cloudflare refuses to remove that Worker, the end of the work names it,** and a removal stops at it before anything is deleted. A stop while images are made says that it may stand there. Against: until somebody deletes it at Cloudflare, no copy in that account can be removed by the installer.
- **Where the paid plan has ended, a removal goes on and says that containers and images may be left,** since the installer sees neither then.

The contract: `InstallerBuild` gains `maker`, how the two programs that make images are read. `Finished` gains `left`, and `Removal.stays` gains `containersUnseen`. `edge/words` has three sentences more.

Not tried: the two real Dockerfiles, and a Debian base; a small image was made and read back by hand.

No test was run here, so none that could be avoided: `ci` runs the suites of `dist/installer` and `edge/words`.

Item 1279.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
