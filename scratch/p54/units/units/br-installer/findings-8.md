# br-installer 8: account of its writer
Branch claude/br-installer-8, worktree /home/user/br-installer-8, from unit 7 (1321) with main in. **NOBODY BUT ITS WRITER HAS READ IT. No repository test was run**, no Cloudflare account touched, nothing deployed. Whole typecheck of dist/installer, biome, package-keys pass.
**What it is:** packages/dist/installer/maker/ (runs in the team's account), src/images/ (the installer's side), InstallerBuild.maker, ImageMaker given `waited` and `credential`, ImagesKept given `clear`. dist.md 60 to 64.
**Tried by hand (scripts here, no repository test):**
- make.mjs: a small Dockerfile over busybox from Docker Hub with all eight instructions, a bind mount and COPY from another stage: made, sent in pieces to a stand-in registry, laid out again as it should be.
- try8.mjs: the installer built with the maker's two programs in it and run in workerd; the maker's Worker in workerd (its key alone is answered); the container's first lines and its program in Node.
**NOT tried, and only a real account or an ordinary machine shows it:**
- A Debian base laid out. This machine's `tar` is a guarded one that writes no link to an absolute place, and every Debian base has some (the loader in /lib64). The guard was not gone round. An ordinary Debian `tar` writes them.
- The two real Dockerfiles made (apt, npm and pip in the stage); they are only read, whole.
- That a container of Cloudflare's own Debian image may `chroot`, and mount or `mknod` (either will do), and has Node, tar with xattrs and util-linux's `unshare`.
- That a Worker's upload takes `containers` with the policy `default` beside the class in one go, and `cloudflare/debian-trixie` with `standard-3`.
- The registry: Basic with `v1` and the password for pushes too; pieces of 64 MB; the catalog's form; 404 for a repository that isn't there; that 15 minutes are enough to send (leave is given again if not, and what is there isn't sent again).
- `image-preparations`: read in wrangler 4.177.0; where an account isn't let (403, 404) the image is taken as ready.
**For the reader, where harm could be done:** helperGone and helperUp (nothing of anybody else's); maker.ts (never "done" for what the registry doesn't show; the maker always gone at the end); registry.ts, imageGone; steps.ts (the machine's /dev and /proc shown only in a mount namespace of the command's own); worker.ts (its key).
**Tests written, never run:** dockerfile (2), maker (3), registries (3), with making.ts. Likeliest to fail at first: maker.test.ts, whether the stand-in's answer comes within the stand-in's wait (askOutside).
**Known and written down as a choice (dist.md 63):** an image that an update replaced stays in the registry until the copy is removed.
