// What `canon outline` and `canon item` answer: the items of a contract, found and read in the checkout's own files.
// It reads one contract as text, through the parser of extract.mjs, and needs neither the canon nor a network.
import { compiler, packageDir, packageNames, parse } from "./extract.mjs";

const flat = (s) => s.replace(/\s+/g, " ").trim();
const words = (doc) => flat(doc.replace(/^\/\*\*|\*\/$/g, "").replace(/^\s*\*/gm, ""));
const firstSentence = (doc) => { const w = words(doc); return /^.*?[.:](?=\s+["'`(]?[A-Z]|$)/.exec(w)?.[0] ?? w; };

const SECTION = /^\/\/ -{2,}\s*(.*?)\s*-{2,}$/;
const NOT_PROSE = /^\/\/\s*(canon:[0-9a-hjkmnp-tv-z]{6}\b|biome-ignore\b)/;
// How a rule of the head is named (`// Rule: sight. A document …`), and how a comment points to it (`(rule: sight)`).
const RULE = /^Rule: ([^.]+)\. /;
const POINTS = /\(rules?: ([^)]+)\)/g;

// The paragraphs of a run of line comments: a bare `//` or a gap between two of them parts one from the next.
function paragraphs(lines) {
  const out = [[]];
  for (const l of lines) {
    const said = l.text.replace(/^\/\/ ?/, "").trimEnd();
    if (!said || l.gap) out.push([]);
    if (said) out.at(-1).push(said);
  }
  return out.filter((p) => p.length).map((p) => p.join("\n"));
}

// A contract as its reader needs it: the paragraphs of its head, each with its name if it has one; its declarations in
// order, those it doesn't export marked; and what it imports, by name. Each declaration has its name, kind and section,
// the first sentence of its comment, its text without what binds it to its implementation (`cited` with the keys of the
// citations above it, `text` without), the prose that opens its section, and the names it refers to.
export function readContract(text, path = "contract.ts") {
  const t = compiler(), sf = parse(text, path);
  const head = [], items = [], imports = new Map();
  let section = null, prose = [], inHead = true;
  for (const s of sf.statements) {
    const comments = (t.getLeadingCommentRanges(text, s.pos) || []).map((c, i, all) => ({
      text: text.slice(c.pos, c.end), line: c.kind === t.SyntaxKind.SingleLineCommentTrivia,
      gap: i > 0 && /\n\s*\n/.test(text.slice(all[i - 1].end, c.pos)),
    }));
    const spoken = [];
    for (const c of comments) {
      const opens = c.line && SECTION.exec(c.text);
      if (opens) { section = opens[1]; prose = []; }
      if (opens || !c.line || NOT_PROSE.test(c.text)) inHead = false;
      else if (inHead) head.push(c);
      else spoken.push(c);
    }
    inHead = false;
    prose.push(...paragraphs(spoken));
    if (t.isImportDeclaration(s)) {
      const b = s.importClause?.namedBindings;
      if (b && t.isNamedImports(b)) for (const e of b.elements) imports.set(e.name.text, { module: s.moduleSpecifier.text, item: (e.propertyName ?? e.name).text });
      continue;
    }
    const doc = comments.filter((c) => c.text.startsWith("/**")).at(-1)?.text ?? "";
    const keys = comments.flatMap((c) => (c.line && /^\/\/\s*canon:([0-9a-hjkmnp-tv-z]{6})\b/.exec(c.text)?.[1]) || []);
    const add = (name, kind, exported, declared, refers, from) => items.push({
      name, kind, exported, section, prose, says: doc ? firstSentence(doc) : "", from,
      points: [...words(doc).matchAll(POINTS)].flatMap((m) => m[1].split(",").map((r) => r.trim())),
      cited: [doc, keys.length ? `// canon: ${keys.join(", ")}` : "", declared].filter(Boolean).join("\n"), text: [doc, declared].filter(Boolean).join("\n"), refers,
    });
    if (t.isExportDeclaration(s)) {
      const module = s.moduleSpecifier?.text;
      if (!s.exportClause || !t.isNamedExports(s.exportClause)) { add("*", "re-export", true, s.getText(sf), [], module); continue; }
      for (const e of s.exportClause.elements) {
        const own = (e.propertyName ?? e.name).text;
        add(e.name.text, "re-export", true, s.getText(sf), module ? [] : [own], module ?? imports.get(own)?.module);
      }
      continue;
    }
    const exported = !!(t.canHaveModifiers(s) && t.getModifiers(s)?.some((m) => m.kind === t.SyntaxKind.ExportKeyword));
    if (t.isVariableStatement(s)) {
      for (const d of s.declarationList.declarations) {
        const bound = d.type && d.initializer;
        const kind = !d.type ? "const" : t.isFunctionTypeNode(d.type) ? "function"
          : t.isTypeReferenceNode(d.type) && d.type.typeName.getText(sf) === "Op" ? "op" : "const";
        add(d.name.getText(sf), kind, exported, bound ? `${text.slice(s.getStart(sf), d.type.end)};` : s.getText(sf), refersTo(d.type ?? d));
      }
    } else if (s.name) {
      const kind = t.isFunctionDeclaration(s) ? "function" : t.isTypeAliasDeclaration(s) ? "type" : t.isInterfaceDeclaration(s) ? "interface" : t.isClassDeclaration(s) ? "class" : t.isEnumDeclaration(s) ? "enum" : "namespace";
      const body = t.isFunctionDeclaration(s) && s.body;
      add(s.name.text, kind, exported, body ? `${text.slice(s.getStart(sf), body.pos).trimEnd()};` : s.getText(sf), refersTo(s, body));
    }
  }
  return { head: paragraphs(head).map((p) => ({ rule: RULE.exec(p)?.[1] ?? null, text: p })), items, imports };
}

// The names a declaration refers to, its own parts' names left out. Whether each is declared, imported or the language's
// own is for the caller to tell.
function refersTo(node, except) {
  const t = compiler(), out = new Set();
  const visit = (n) => {
    if (n === except) return;
    if (t.isIdentifier(n) && n.parent.name !== n && n.parent.right !== n) out.add(n.text);
    t.forEachChild(n, visit);
  };
  visit(node);
  return [...out];
}

// A package of the checkout by its name (`tier/name`), its folder, or the key its CLAUDE.md lists for it.
export function folderIn(source, arg) {
  if (!arg) throw new Error("name the package, by its key, its name (<tier>/<name>) or its folder (packages/<tier>/<name>)");
  const files = source.list("packages"), name = arg.replace(/^packages\//, "").replace(/\/+$/, "");
  if (files.includes(`packages/${name}/contract.ts`)) return `packages/${name}`;
  if (/^[0-9a-hjkmnp-tv-z]{6}$/.test(arg)) {
    for (const f of files.filter((f) => /^packages\/[^/]+\/[^/]+\/CLAUDE\.md$/.test(f))) {
      const dir = packageDir(f);
      if (source.read(f).includes(`canon:${arg} — \`${dir.slice("packages/".length)}\``) && files.includes(`${dir}/contract.ts`)) return dir;
    }
  }
  throw new Error(`no package of this checkout with a contract is ${arg}`);
}

const contractIn = (source, dir) => readContract(source.read(`${dir}/contract.ts`), `${dir}/contract.ts`);

// ---------- canon outline ----------

// A contract's head, and each item it exports by name, kind and first sentence, under its section.
export function outline(source, dir) {
  const c = contractIn(source, dir);
  return { head: c.head.map((p) => p.text), items: c.items.filter((i) => i.exported).map(({ name, kind, says, section }) => ({ name, kind, says, section })) };
}

// The words of a name or a text, a name's parts each a word: `CaseDraftId`, `case_draft` and "case draft" all hold "draft".
const wordsOf = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

// The items of the given packages that hold every word asked for, each word as the beginning of one of theirs: those
// that hold them all in their name first, then in their name and first sentence, then anywhere in their text; and among
// those, what can be called or registered with before the types, which `canon item` gives with what refers to them.
export function searchItems(source, dirs, asked) {
  const wanted = asked.flatMap(wordsOf), found = [];
  if (!wanted.length) throw new Error("give the words to look for");
  const holds = (s) => { const w = wordsOf(s); return wanted.every((a) => w.some((b) => b.startsWith(a))); };
  for (const dir of dirs) {
    for (const i of contractIn(source, dir).items) {
      if (!i.exported) continue;
      const rank = holds(i.name) ? 0 : holds(`${i.name} ${i.says}`) ? 1 : holds(`${i.name} ${i.text}`) ? 2 : -1;
      if (rank >= 0) found.push({ package: dir.slice("packages/".length), name: i.name, kind: i.kind, says: i.says, rank });
    }
  }
  const isType = (i) => i.kind === "type" || i.kind === "interface";
  return found.sort((a, b) => a.rank - b.rank || isType(a) - isType(b));
}

// ---------- canon item ----------

// Items of one contract in full, with what they need to be understood: the declarations in the same contract that they
// refer to, one level deep; the names those refer to in turn (`further`) and what comes from other contracts, by package
// (`elsewhere`); the prose of their sections; and the rules of the head they point to. Where the head names no rule,
// nothing can point into it, so it is given whole. `unnamed` holds rules pointed to that the head doesn't have, and
// `otherRules` those it has that no item asked for points to.
export function itemsIn(source, dir, names) {
  const c = contractIn(source, dir), by = new Map();
  for (const i of c.items) by.set(i.name, [...(by.get(i.name) ?? []), i]);
  const missing = names.filter((n) => !by.get(n)?.some((i) => i.exported));
  if (missing.length) {
    const near = c.items.filter((i) => i.exported && missing.some((m) => i.name.toLowerCase().includes(m.toLowerCase()) || m.toLowerCase().includes(i.name.toLowerCase())));
    throw new Error(`${dir.slice("packages/".length)} has no item ${missing.join(", ")}${near.length ? `; it has ${[...new Set(near.map((i) => i.name))].slice(0, 10).join(", ")}` : ""}`);
  }
  const asked = new Set(names), items = [...asked].flatMap((n) => by.get(n));
  const refers = (list) => new Set(list.flatMap((i) => i.refers));
  const level = [...refers(items)].filter((n) => by.has(n) && !asked.has(n)), types = level.flatMap((n) => by.get(n));
  const shown = [...items, ...types], all = refers(shown);
  const folders = packageNames(source, source.list("packages")), elsewhere = {};
  const outside = (module, item) => { const p = folders.get(module)?.slice("packages/".length) ?? module; (elsewhere[p] ??= new Set()).add(item); };
  for (const n of all) if (c.imports.has(n) && !by.get(n)?.some((i) => i.kind !== "re-export")) outside(c.imports.get(n).module, c.imports.get(n).item);
  for (const i of shown) if (i.kind === "re-export" && i.from && !i.refers.length) outside(i.from, i.name);
  const points = new Set(shown.flatMap((i) => i.points)), named = c.head.filter((p) => p.rule);
  return {
    package: dir.slice("packages/".length),
    rules: [...(named.length ? named.filter((p) => points.has(p.rule)) : c.head).map((p) => p.text), ...new Set(items.flatMap((i) => i.prose))],
    items: items.map((i) => i.cited),
    types: types.map((i) => i.text),
    further: [...all].filter((n) => by.has(n) && !asked.has(n) && !level.includes(n)),
    elsewhere: Object.fromEntries(Object.entries(elsewhere).map(([p, s]) => [p, [...s]])),
    unnamed: [...points].filter((r) => !named.some((p) => p.rule === r)),
    otherRules: named.map((p) => p.rule).filter((r) => !points.has(r)),
  };
}
