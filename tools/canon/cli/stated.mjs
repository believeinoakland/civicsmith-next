// Who must act on a contract change, as its author states it in the pull request that makes it: read by `canon merged`,
// which raises contract notices to those packages alone (docs/engineering/NOTICES-DESIGN.md, "Who must act").

// The pages where a unit's lines stand, one page a unit.
export const PAGES = "docs/engineering/slices/port/owed";

const SECTION = /^## Must act[ \t]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m;

// The lines under a page's heading "Must act", each on one line of text however it was wrapped.
export function linesOf(page) {
  const said = SECTION.exec(page.replace(/\r/g, ""))?.[1] ?? "";
  return said.split(/^- /m).slice(1).map((l) => l.replace(/\s+/g, " ").trim());
}

const LINE = /^(\S+\/\S+) (.+?) ?(?:->|→) ?([^:]+): (.+)$/;
const names = (s) => s.split(",").map((n) => n.trim()).filter(Boolean);

// One line, `<package> <item>, ... -> <package>, ...: <what they must do>`, or null where it can't be read so.
// `keyOf` gives a package's key by its name, or null. `none` in place of the packages says that nobody must act.
function read(line, keyOf) {
  const m = LINE.exec(line.replaceAll("`", ""));
  if (!m) return null;
  const to = names(m[3]), nobody = to.length === 1 && to[0] === "none";
  const packages = nobody ? [] : to.map(keyOf), provider = keyOf(m[1]);
  if (!provider || !to.length || packages.some((p) => !p)) return null;
  return { provider, name: m[1], items: names(m[2]), packages, line };
}

// The contract notices a merge raises. `contract`: the items it changed (`mergeEffects`), each with `users`, the packages
// that use it; `lines`: those the merge brought. One notice for each line and package it names. A contract with an item
// that others use and no line covers, or with a line that can't be read, gives its own package one notice, so that a
// statement left out is neither lost nor sent to every user. `unread` gives the lines that name no package.
export function statedNotices({ contract, lines, keyOf, nameOf, source }) {
  const read1 = lines.map((line) => ({ line, said: read(line, keyOf), of: keyOf(line.replaceAll("`", "").split(" ")[0]) }));
  const said = read1.flatMap((r) => r.said ?? []), bad = read1.filter((r) => !r.said);
  const covers = (s, c) => s.provider === c.provider && (s.items.includes(c.item) || s.items.includes("*"));
  const notices = said.filter((s) => s.packages.length).map((s) => {
    const changed = contract.filter((c) => covers(s, c));
    return { package: s.provider, subject: `${s.name}.${s.items.join(", ")}`, packages: [...new Set(s.packages)],
      detail: [`Its author says who must act, and how (${source}): ${s.line}`,
        ...changed.map((c) => [`${c.item}, ${c.change}.`, c.before && `Before:\n${c.before}`, c.after && `After:\n${c.after}`].filter(Boolean).join("\n"))].join("\n\n") };
  });
  for (const provider of new Set([...contract.map((c) => c.provider), ...bad.flatMap((b) => b.of ?? [])])) {
    const open = contract.filter((c) => c.provider === provider && c.users.length && !said.some((s) => covers(s, c)));
    const unread = bad.filter((b) => (b.of ?? provider) === provider).map((b) => b.line);
    if (!open.length && !unread.length) continue;
    const name = nameOf(provider);
    notices.push({ package: provider, subject: `${name}: who must act is not stated`, packages: [provider],
      detail: [`The change of this contract (${source}) doesn't say which packages must act on it.`,
        ...(open.length ? [`Not stated:\n${open.map((c) => `- ${c.item} (${c.change}), used by ${c.users.map(nameOf).join(", ")}`).join("\n")}`] : []),
        ...(unread.length ? [`Lines that can't be read:\n${unread.map((l) => `- ${l}`).join("\n")}`] : []),
        "Decide who must act, raise it to them with `canon notice <package> <item> <file> --kind contract --packages <package>,...`, and close this one."].join("\n\n") });
  }
  return { notices, unread: contract.length ? [] : bad.filter((b) => !b.of).map((b) => b.line) };
}
