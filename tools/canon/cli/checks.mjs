// What `canon tiers`, `canon coverage`, `canon notices --below` and `canon package-keys --check` work
// out, apart from the canon's answers and the printing, which canon.mjs does.
import { extract, packageDir } from "./extract.mjs";

// ---------- the packages of the checkout and what each depends on ----------

// Each package folder with the folders of the packages its package.json names: `uses` to run, `tests` for its tests
// alone, and `lost`, the names of this workspace that no package.json here has. A tool under tools/ has no tier.
export function dependencies(source) {
  const manifests = new Map(), tools = new Set();
  for (const f of source.list("packages")) if (/^packages\/[^/]+\/[^/]+\/package\.json$/.test(f)) manifests.set(packageDir(f), JSON.parse(source.read(f)));
  for (const f of source.list("tools")) if (/^tools\/[^/]+\/package\.json$/.test(f)) tools.add(JSON.parse(source.read(f)).name);
  const folder = new Map([...manifests].map(([dir, m]) => [m.name, dir]));
  const dirs = (names) => Object.keys(names).flatMap((n) => folder.get(n) ?? []);
  const ours = ([name, version]) => name.startsWith("@civicsmith/") || /^(workspace|link|file):/.test(version);
  return new Map([...manifests].map(([dir, m]) => {
    const uses = { ...m.dependencies, ...m.peerDependencies, ...m.optionalDependencies }, tests = m.devDependencies ?? {};
    const lost = Object.entries({ ...tests, ...uses }).filter((e) => ours(e) && !folder.has(e[0]) && !tools.has(e[0])).map(([n]) => n);
    return [dir, { uses: dirs(uses), tests: dirs(tests), lost }];
  }));
}

// The dependencies that can't be followed, as lines: a check that passed them over would say that all is well.
export const lostOf = (deps, dirs = deps.keys()) => [...dirs].flatMap((d) => (deps.get(d)?.lost ?? []).map((n) => `${d} depends on ${n}`));

// ---------- canon tiers ----------

// canon:r5xmbv — Five tiers, and a package imports only from tiers below its own
export const TIERS = ["foundations", "kernel", "substrate", "slices", "edges"];

// Each dependency on a higher tier. `tierOf` gives a folder's tier; `unknown` holds the folders whose tier the canon doesn't give.
export function upward(deps, tierOf) {
  const up = [], unknown = new Set();
  let count = 0;
  const rank = (d) => { const r = TIERS.indexOf(tierOf(d)); if (r < 0) unknown.add(d); return r; };
  for (const [from, { uses, tests }] of deps) {
    for (const to of new Set([...uses, ...tests])) {
      count++;
      const a = rank(from), b = rank(to);
      if (a >= 0 && b > a) up.push({ from, to, tiers: [TIERS[a], TIERS[b]], testsOnly: !uses.includes(to) });
    }
  }
  return { up, unknown: [...unknown].sort(), count };
}

// ---------- canon coverage ----------

// The kinds of entry that say what the product does or shows. The rest name, group or explain (a convention defines a
// word, a journey or a use case is met through its screens and rules, a platform fact is only relied on), and an entry
// still open has decided nothing to build.
const BUILDS = new Set(["requirement", "rule", "design", "experience", "screen", "wizard"]);
export const asksOfCode = (e) => BUILDS.has(e.kind) && e.standing !== "open";

// The entries a package owes: what it implements and everything below that, once each, groups left out.
export function owed(implemented, tree) {
  const below = new Map();
  for (const e of tree) { if (!below.has(e.parent)) below.set(e.parent, []); below.get(e.parent).push(e); }
  const byKey = new Map(tree.map((e) => [e.key, e])), out = new Map();
  const add = (e) => {
    if (!e || out.has(e.key)) return;
    out.set(e.key, e);
    for (const c of below.get(e.key) ?? []) add(c);
  };
  for (const k of implemented) add(byKey.get(k));
  return [...out.values()].filter((e) => e.kind !== "group" && e.kind !== "package");
}

const isTest = (path) => /^packages\/[^/]+\/[^/]+\/test\//.test(path);

// For each entry owed: whether the package's code cites it, and whether a test does, itself or a group it is under. A
// citation in CLAUDE.md is the canon's own list and proves nothing built.
export function coverage(entries, tree, citations) {
  const byKey = new Map(tree.map((e) => [e.key, e])), code = new Set(), test = new Set();
  for (const c of citations) if (c.declaration !== "package") (isTest(c.path) ? test : code).add(c.key);
  const cited = (keys, e) => { for (let k = e.key; k; k = byKey.get(k)?.parent) if (keys.has(k)) return true; return false; };
  const out = { both: [], code: [], test: [], neither: [], asksNothing: [] };
  for (const e of entries) {
    if (!asksOfCode(e)) { out.asksNothing.push(e); continue; }
    const inCode = cited(code, e), inTest = cited(test, e);
    out[inCode ? (inTest ? "both" : "code") : inTest ? "test" : "neither"].push(e);
  }
  return out;
}

// The citations of one package of the checkout, by its folder.
export const citationsOf = (source, dir) => extract(source, () => dir, [dir]).citations;

// The entries that ask something of code and that no package is responsible for: none implements the entry, nor a group
// above it. `implemented` holds the keys any package implements.
export function unclaimed(implemented, tree) {
  const claimed = new Set(owed(implemented, tree).map((e) => e.key));
  return tree.filter((e) => asksOfCode(e) && !claimed.has(e.key));
}

// ---------- canon notices --below ----------

// Whether a notice asks something of the code. One whose entry changed only in its title, its reason or its place asks
// nothing (rewordings go in batches beside other work, harvest map §6 item 354), unless its detail says what it asks, as
// where a fold named the package; every other does, a contract's doc comment included, since that is where the contract's
// promise stands. What ci writes of an entry newly cited asks nothing by itself.
export function noticeAsks(n) {
  if (n.kind !== "requirement" || !n.diff?.before || !n.diff.after) return true;
  if ((n.detail ?? "").split("\n\n").some((said) => said && !said.startsWith("Newly cited by "))) return true;
  const differs = (fields) => fields.some((f) => String(n.diff.before[f] ?? "") !== String(n.diff.after[f] ?? ""));
  return differs(["body", "standing", "kind", "status"]) || !differs(["title", "why", "parent", "pos"]);
}

// Whether a notice on another package is on an item the unit uses: a flaw found in that item, or an entry that the item
// cites and that changed. `used` holds the items, `contract` is the path of the contract that states them.
export function isOnItem(n, contract, used) {
  const items = n.kind === "flaw" ? [n.subject] : (n.diff?.sites ?? []).flatMap((s) => (s.path === contract && s.declaration ? [s.declaration.split(".")[0]] : []));
  return items.some((i) => used.has(i));
}

// The open notices that stand in a unit's way, whenever each was raised: merging waits until none is open on the unit's
// own packages or on what they use of others, and one raised while the unit was written is taken before it merges
// (harvest map §6 items 281, 440).
export function standing(notices) {
  const inTheWay = notices.filter(noticeAsks);
  return { inTheWay, askNothing: notices.length - inTheWay.length };
}

// ---------- the key list of a package's CLAUDE.md ----------

// Whether a contract holds nothing but items passed on from others' contracts. Read as text, since `ci` compares the key
// lists before anything is installed, the parser included.
export function onlyPassesOn(contract) {
  const said = contract.replace(/\/\*[^]*?\*\/|\/\/.*/g, "").trim();
  return said !== "" && said.replace(/export (?:type )?\{[^}]*\} from "@civicsmith\/[^"]+";/g, "").trim() === "";
}

const KEYS = /(<!-- canon:keys -->\n)[\s\S]*?(<!-- \/canon:keys -->)/;

// CLAUDE.md with the list between its markers made anew: the package's own entry and what it implements, each with its
// title in the one citation form. Null where the markers are missing.
// canon:s6cae3 — Entries that govern a whole package are cited once, in its `CLAUDE.md`
export function withKeys(text, pkg, implemented) {
  if (!KEYS.test(text)) return null;
  const cite = (e) => `// canon:${e.key} — ${e.title}`;
  return text.replace(KEYS, (_, open, close) => `${open}\`\`\`\n${cite(pkg)}\n${implemented.map(cite).join("\n")}\n\`\`\`\n${close}`);
}
