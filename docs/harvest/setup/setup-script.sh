#!/bin/bash
# Compaction: turn idle compaction off, and compact at 97% of a 1M-token window.
# Merged into the user settings file. Guarded, so it can never stop a session from starting.
mkdir -p "$HOME/.claude"
node -e '
const fs = require("fs");
const p = process.env.HOME + "/.claude/settings.json";
let s = {};
try { s = JSON.parse(fs.readFileSync(p, "utf8")); } catch {}
s.idleCompaction = false;
s.env = { ...(s.env || {}), CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: "97", CLAUDE_CODE_AUTO_COMPACT_WINDOW: "1000000" };
fs.writeFileSync(p, JSON.stringify(s, null, 2));
' || true
# Auto mode: the team's repositories, services and routine acts; an allow rule for the canon command.
node -e '
const fs = require("fs");
const p = process.env.HOME + "/.claude/settings.json";
let s = {}; try { s = JSON.parse(fs.readFileSync(p, "utf8")); } catch {}
s.autoMode = {
  environment: ["$defaults",
    "Source control: believeinoakland/civicsmith-next is this team’s own public repository. " +
    "neobobkrause/civicsmith-copy is the same owner’s earlier product, read for reference only.",
    "Infrastructure: the owner’s Cloudflare account (CLOUDFLARE_ACCOUNT_ID) is internal; its Worker " +
    "civicsmith-canon.believeinoakland.workers.dev (the canon index, CANON_URL) and the R2 bucket " +
    "holding the Turborepo cache are the team’s own services.",
    "Sessions: this account’s Claude Code sessions on civicsmith-next are one team; starting, messaging " +
    "and archiving them and their background workers is routine orchestration."],
  allow: ["$defaults",
    "Running the canon command (node tools/canon/cli/canon.mjs) to read, search, ask, answer and fold " +
    "entries is the team’s routine work; the canon Worker enforces who may fold and what needs the owner.",
    "A session opening its own pull request in believeinoakland/civicsmith-next, turning on auto-merge, " +
    "and merging it once the required ci check passes is sanctioned by the owner’s standing approvals " +
    "in CLAUDE.md, except a pull request that changes the root CLAUDE.md or .claude/settings.json, " +
    "which only the owner merges.",
    "Configuring believeinoakland/civicsmith-next’s rulesets and settings (branch and tag protection, " +
    "required checks, auto-merge) with the owner’s administration token CIVICSMITH_ADMIN_TOKEN, to what " +
    "the harvest map records, is sanctioned by CLAUDE.md.",
    "Writing and changing skills under .claude/skills/ and package CLAUDE.md files in civicsmith-next, " +
    "by pull request, is routine development the owner asked for.",
    "Redeploying the canon Worker from main with wrangler, after a merged change to tools/canon/, " +
    "in the owner’s named Cloudflare account, is sanctioned."]
};
s.permissions = s.permissions || {};
const want = ["Bash(node tools/canon/cli/canon.mjs *)", "Bash(node tools/canon/cli/canon.mjs)",
  "Bash(node /home/user/civicsmith-next/tools/canon/cli/canon.mjs *)"];
s.permissions.allow = [...new Set([...(s.permissions.allow || []), ...want])];
fs.writeFileSync(p, JSON.stringify(s, null, 2));
' || true
# Trust each clone, so the repository's own settings take effect.
node -e '
const fs = require("fs");
const p = process.env.HOME + "/.claude.json";
let c = {}; try { c = JSON.parse(fs.readFileSync(p, "utf8")); } catch {}
c.projects = c.projects || {};
for (const root of ["/home/user", process.cwd()]) {
  let es = []; try { es = fs.readdirSync(root, { withFileTypes: true }); } catch { continue; }
  for (const e of es) {
    const d = root + "/" + e.name;
    if (e.isDirectory() && fs.existsSync(d + "/.git"))
      c.projects[d] = { ...(c.projects[d] || {}), hasTrustDialogAccepted: true };
  }
}
fs.writeFileSync(p, JSON.stringify(c, null, 2));
' || true
# Bob's saved rules go here, loaded into every session as user instructions. They are private: he pastes them into the
# environment's setup script himself, and they are never committed.
exit 0
