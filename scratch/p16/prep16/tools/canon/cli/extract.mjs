// The extraction that fills the canon's citation and uses indexes from the TypeScript packages
// (harvest map §6 items 135, 138, 139, 190; docs/engineering/NOTICES-DESIGN.md, part 2).
// It reads source only, through the TypeScript compiler's parser; it never type-checks.
// TypeScript 7's npm package has no JavaScript parser API, so this tool pins TypeScript 5.9 (tools/canon/README.md).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const require = createRequire(import.meta.url);
let ts;
export function compiler() {
  if (ts) return ts;
  // `npm ci` here gives one; `pnpm install` gives the build cache's, which reads contracts by this parser too.
  for (const at of ["typescript", "../../build-cache/node_modules/typescript-parser"]) {
    try { ts = require(at); } catch { ts = null; }
    if (typeof ts?.createSourceFile === "function") return ts;
  }
  ts = null;
  throw new Error("the extraction needs TypeScript 5.9: run `pnpm install` at the root, or `npm ci` in tools/canon");
}

// The one citation form (canon n51h7f): `// canon:key — Title`, alone on its line.
const CITE_LINE = /^\/\/\s*canon:([0-9a-hjkmnp-tv-z]{6})\b(?:\s*[—–-]+\s*(.*?))?\s*$/;
const SOURCE_FILE = /\.(ts|tsx|mts|cts)$/;
// Folders inside a package that are not its source. A tier is not skipped, whatever its name: `packages/dist` is one.
const SKIP_DIR = new Set(["node_modules", "dist", ".turbo"]);

// ---------- where the files come from: the working tree, or a commit ----------

export function fsSource(root) {
  return {
    list(prefix = "packages") {
      const out = [];
      const walk = (rel) => {
        const abs = join(root, rel);
        if (!existsSync(abs)) return;
        for (const d of readdirSync(abs, { withFileTypes: true })) {
          if (d.isDirectory()) { if (rel === "packages" || !SKIP_DIR.has(d.name)) walk(`${rel}/${d.name}`); }
          else out.push(`${rel}/${d.name}`);
        }
      };
      walk(prefix.replace(/\/+$/, ""));
      return out.sort();
    },
    read: (path) => readFileSync(join(root, path), "utf8"),
  };
}

export function gitSource(root, sha) {
  const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
  return {
    list(prefix = "packages") {
      return git("ls-tree", "-r", "--name-only", sha, "--", prefix.replace(/\/+$/, "")).split("\n").filter(Boolean).sort();
    },
    read: (path) => git("show", `${sha}:${path}`),
  };
}

// The package folder a path belongs to: packages/<tier>/<name>.
export const packageDir = (path) => /^(packages\/[^/]+\/[^/]+)\//.exec(path)?.[1] ?? null;

// ---------- one file ----------

export const parse = (text, path) => compiler().createSourceFile(path, text, compiler().ScriptTarget.Latest, true, compiler().ScriptKind.TS);
const nameOf = (n) => (n?.name && (compiler().isIdentifier(n.name) || compiler().isStringLiteral(n.name) || compiler().isPrivateIdentifier(n.name)) ? n.name.text : null);

// A test or a group of tests: test("…", …), it("…"), describe("…"), and their .skip/.only/.todo forms.
function testName(n) {
  const t = compiler();
  if (!t.isCallExpression(n) || !n.arguments.length) return null;
  let callee = n.expression;
  if (t.isPropertyAccessExpression(callee) && ["skip", "only", "todo"].includes(callee.name.text)) callee = callee.expression;
  if (t.isPropertyAccessExpression(callee)) callee = callee.name; // t.test(…), suite.test(…)
  if (!t.isIdentifier(callee) || !["test", "it", "describe", "suite"].includes(callee.text)) return null;
  const a = n.arguments[0];
  return t.isStringLiteralLike(a) ? a.text : null;
}

// The declaration a node sits in (item 135): the nearest enclosing declaration that is a contract-level item
// (a top-level function, type, class, constant, a class or interface member, a property of a top-level object)
// or a test, qualified by what contains it. Locals inside a body are not declarations here: the citation
// belongs to the function or test around them. Returns "(file)" for a top-level statement outside any.
export function declarationOf(node) {
  const t = compiler();
  const chain = [];
  for (let n = node; n; n = n.parent) chain.unshift(n);
  const parts = [];
  let local = false;
  for (const n of chain) {
    const test = testName(n);
    if (test !== null) parts.push({ name: test, test: true });
    else if (!local) {
      let name = null;
      if (t.isFunctionDeclaration(n) || t.isClassDeclaration(n) || t.isInterfaceDeclaration(n) || t.isTypeAliasDeclaration(n)
        || t.isEnumDeclaration(n) || t.isModuleDeclaration(n) || t.isVariableDeclaration(n) || t.isMethodDeclaration(n)
        || t.isMethodSignature(n) || t.isPropertyDeclaration(n) || t.isPropertySignature(n) || t.isGetAccessorDeclaration(n)
        || t.isSetAccessorDeclaration(n) || t.isEnumMember(n) || t.isPropertyAssignment(n) || t.isShorthandPropertyAssignment(n)) name = nameOf(n);
      else if (t.isConstructorDeclaration(n)) name = "constructor";
      else if (t.isExportAssignment(n)) name = "default";
      if (name) parts.push({ name, test: false });
    }
    if (n !== node && ((t.isFunctionLike(n) && n.body) || t.isClassStaticBlockDeclaration(n))) local = true;
  }
  if (!parts.length) return "(file)";
  return parts.map((p, i) => (i === 0 ? "" : p.test || parts[i - 1].test ? " › " : ".") + p.name).join("");
}

// Every leaf token of a file, or of one node of it, with its parent set, in order.
export function tokens(sf, node = sf) {
  const t = compiler();
  const out = [];
  const visit = (n) => {
    if (n.kind >= t.SyntaxKind.FirstJSDocNode && n.kind <= t.SyntaxKind.LastJSDocNode) return;
    const kids = n.getChildren(sf);
    if (!kids.length) { out.push(n); return; }
    for (const k of kids) visit(k);
  };
  visit(node);
  return out;
}

// The citations in one TypeScript file: key, title as written, line, and the declaration each attaches to.
// A citation is a line comment alone on its line; it attaches to what follows it (directly above a
// declaration, a test or a statement), through the nearest enclosing declaration.
export function citationsIn(text, path) {
  const t = compiler();
  const sf = parse(text, path);
  const seen = new Set(), out = [];
  for (const tok of tokens(sf)) {
    for (const c of t.getLeadingCommentRanges(text, tok.pos) || []) {
      if (c.kind !== t.SyntaxKind.SingleLineCommentTrivia || seen.has(c.pos)) continue;
      seen.add(c.pos);
      const { line, character } = sf.getLineAndCharacterOfPosition(c.pos);
      if (text.slice(c.pos - character, c.pos).trim()) continue; // a comment after code on its line is not a citation
      const m = CITE_LINE.exec(text.slice(c.pos, c.end));
      if (m) out.push({ key: m[1], title: (m[2] || "").trim(), line: line + 1, declaration: declarationOf(tok) });
    }
  }
  return out;
}

// The citations in a package's CLAUDE.md, between its key markers (canon s6cae3): they govern the whole package.
export function packageCitations(text) {
  const m = /<!-- canon:keys -->\n([\s\S]*?)<!-- \/canon:keys -->/.exec(text);
  if (!m) return [];
  const first = text.slice(0, m.index).split("\n").length;
  const out = [];
  m[1].split("\n").forEach((l, i) => {
    const c = CITE_LINE.exec(l.trim());
    if (c) out.push({ key: c[1], title: (c[2] || "").trim(), line: first + 1 + i, declaration: "package" });
  });
  return out;
}

// The named imports a file takes from other Civicsmith packages (canon rzqj80: every use names a contract item),
// each with the declarations that use it. An item imported and never used is listed with "(import)".
export function importsIn(text, path) {
  const t = compiler();
  const sf = parse(text, path);
  const named = new Map(), spaces = new Map(), out = [];
  const add = (module, item, declaration) => out.push({ module, item, declaration });
  for (const s of sf.statements) {
    const spec = s.moduleSpecifier;
    if (!spec || !t.isStringLiteral(spec) || !spec.text.startsWith("@civicsmith/")) continue;
    const module = spec.text;
    if (t.isImportDeclaration(s) && s.importClause) {
      const c = s.importClause;
      if (c.name) named.set(c.name.text, { module, item: "default", used: false });
      const b = c.namedBindings;
      if (b && t.isNamedImports(b)) for (const e of b.elements) named.set(e.name.text, { module, item: (e.propertyName ?? e.name).text, used: false });
      if (b && t.isNamespaceImport(b)) spaces.set(b.name.text, { module, used: false });
    } else if (t.isExportDeclaration(s)) {
      if (!s.exportClause) add(module, "*", "(re-export)");
      else if (t.isNamedExports(s.exportClause)) for (const e of s.exportClause.elements) add(module, (e.propertyName ?? e.name).text, "(re-export)");
      else add(module, "*", "(re-export)");
    }
  }
  if (!named.size && !spaces.size) return out;
  // A name used as a property or a key is not a use of the import.
  const isName = (id) => {
    const p = id.parent;
    if (!p) return false;
    if ((t.isPropertyAccessExpression(p) || t.isQualifiedName(p)) && (p.name === id || p.right === id)) return true;
    if ((t.isPropertyAssignment(p) || t.isPropertyDeclaration(p) || t.isPropertySignature(p) || t.isMethodDeclaration(p)
      || t.isMethodSignature(p) || t.isEnumMember(p) || t.isGetAccessorDeclaration(p) || t.isSetAccessorDeclaration(p)) && p.name === id) return true;
    return false;
  };
  const visit = (n) => {
    if (t.isImportDeclaration(n) || t.isExportDeclaration(n)) return;
    if (t.isIdentifier(n) && !isName(n)) {
      const imp = named.get(n.text);
      if (imp) { imp.used = true; add(imp.module, imp.item, declarationOf(n)); }
      const ns = spaces.get(n.text);
      const p = n.parent;
      if (ns && p && ((t.isPropertyAccessExpression(p) && p.expression === n) || (t.isQualifiedName(p) && p.left === n))) {
        ns.used = true;
        add(ns.module, (p.name ?? p.right).text, declarationOf(n));
      }
    }
    t.forEachChild(n, visit);
  };
  visit(sf);
  for (const imp of named.values()) if (!imp.used) add(imp.module, imp.item, "(import)");
  for (const [, ns] of spaces) if (!ns.used) add(ns.module, "*", "(import)");
  return out;
}

// The items a contract.ts exports, each with its text: its doc comment and its declaration, whitespace
// collapsed. Line comments (citations among them) are not part of an item, so a retitled citation is not a change;
// nor is what binds a typed constant to the package's own code, so writing that code is none either.
export function contractItems(text, path = "contract.ts") {
  const t = compiler();
  const sf = parse(text, path);
  const items = new Map();
  const docOf = (n) => (t.getLeadingCommentRanges(text, n.pos) || []).filter((c) => text.startsWith("/**", c.pos)).map((c) => text.slice(c.pos, c.end)).join(" ");
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const own = new Set();
  for (const s of sf.statements) {
    const b = t.isImportDeclaration(s) && s.moduleSpecifier.text.startsWith(".") && s.importClause?.namedBindings;
    if (b) for (const e of t.isNamespaceImport(b) ? [b] : b.elements) own.add(e.name.text);
  }
  const declared = (n) => {
    const d = t.isVariableStatement(n) && n.declarationList.declarations.length === 1 ? n.declarationList.declarations[0] : null;
    const from = d?.initializer && (t.isPropertyAccessExpression(d.initializer) ? d.initializer.expression : d.initializer);
    const said = d?.type && from && t.isIdentifier(from) && own.has(from.text) ? `${text.slice(n.getStart(sf), d.type.end)};` : n.getText(sf);
    return said.replace(/^export declare /, "export ");
  };
  const put = (name, n) => items.set(name, norm(`${items.has(name) ? `${items.get(name)} ` : ""}${docOf(n)} ${declared(n)}`));
  const locals = new Map();
  for (const s of sf.statements) {
    const exported = !!(t.canHaveModifiers(s) && t.getModifiers(s)?.some((m) => m.kind === t.SyntaxKind.ExportKeyword));
    const isDefault = !!(t.canHaveModifiers(s) && t.getModifiers(s)?.some((m) => m.kind === t.SyntaxKind.DefaultKeyword));
    if (t.isVariableStatement(s)) {
      for (const d of s.declarationList.declarations) if (t.isIdentifier(d.name)) { locals.set(d.name.text, s); if (exported) put(d.name.text, s); }
    } else if (nameOf(s) || isDefault) {
      const name = isDefault ? "default" : nameOf(s);
      locals.set(name, s);
      if (exported) put(name, s);
    } else if (t.isExportAssignment(s)) put("default", s);
  }
  for (const s of sf.statements) {
    if (!t.isExportDeclaration(s) || !s.exportClause || !t.isNamedExports(s.exportClause)) {
      if (t.isExportDeclaration(s) && !s.exportClause) put("*", s);
      continue;
    }
    for (const e of s.exportClause.elements) {
      const local = !s.moduleSpecifier && locals.get((e.propertyName ?? e.name).text);
      items.set(e.name.text, norm(`${e.getText(sf)} ${local ? `${docOf(local)} ${local.getText(sf)}` : ""}`));
    }
  }
  return items;
}

// What changed between two versions of a contract: items added, removed or changed, with before and after.
export function contractDiff(before, after) {
  const a = before ?? new Map(), b = after ?? new Map(), out = [];
  for (const [item, text] of b) {
    if (!a.has(item)) out.push({ item, change: "added", before: "", after: text });
    else if (a.get(item) !== text) out.push({ item, change: "changed", before: a.get(item), after: text });
  }
  for (const [item, text] of a) if (!b.has(item)) out.push({ item, change: "removed", before: text, after: "" });
  return out.sort((x, y) => x.item.localeCompare(y.item));
}

// ---------- packages ----------

// The npm name of each package folder, from its package.json, so an import names its provider's folder.
export function packageNames(source, files) {
  const names = new Map();
  for (const f of files) {
    const m = /^(packages\/[^/]+\/[^/]+)\/package\.json$/.exec(f);
    if (!m) continue;
    try { const n = JSON.parse(source.read(f)).name; if (n) names.set(n, m[1]); } catch { /* not a package's manifest */ }
  }
  return names;
}

// The citations and uses of the given package folders (all of them without a list), each named by its
// package entry's key through `packageOf`. Folders with no package entry are listed in `unmapped` and skipped.
export function extract(source, packageOf, dirs = null) {
  const files = source.list("packages");
  const names = packageNames(source, files);
  const wanted = dirs ? new Set(dirs) : null;
  const byDir = new Map();
  for (const f of files) {
    const d = packageDir(f);
    if (!d || (wanted && !wanted.has(d))) continue;
    if (!byDir.has(d)) byDir.set(d, []);
    byDir.get(d).push(f);
  }
  const citations = [], uses = [], packages = [], unmapped = [];
  for (const d of wanted ? [...wanted] : [...byDir.keys()]) {
    const pkg = packageOf(`${d}/`);
    if (!pkg) { if (byDir.has(d)) unmapped.push(d); continue; }
    packages.push(pkg);
    const seen = new Set();
    for (const path of byDir.get(d) || []) {
      const isSource = SOURCE_FILE.test(path) && !path.endsWith(".d.ts");
      if (path === `${d}/CLAUDE.md`) for (const c of packageCitations(source.read(path))) citations.push({ ...c, path, package: pkg });
      if (!isSource) continue;
      const text = source.read(path);
      for (const c of citationsIn(text, path)) citations.push({ ...c, path, package: pkg });
      for (const u of importsIn(text, path)) {
        const providerDir = names.get(u.module) ?? names.get(u.module.split("/").slice(0, 2).join("/"));
        const provider = providerDir ? packageOf(`${providerDir}/`) : null;
        if (!provider || provider === pkg) continue;
        const id = `${provider} ${u.item} ${path} ${u.declaration}`;
        if (seen.has(id)) continue;
        seen.add(id);
        uses.push({ package: pkg, provider, item: u.item, path, declaration: u.declaration });
      }
    }
  }
  return { citations, uses, packages, unmapped };
}

// A package has code once it has a citation outside its CLAUDE.md, or a use of another package.
export const hasCode = (x, pkg) => x.citations.some((c) => c.package === pkg && c.declaration !== "package") || x.uses.some((u) => u.package === pkg);

// What a merge did to the packages it touched (item 184): the entries each package newly cites, and the
// contract items it changed. A package that had no code before the merge cites everything anew, its
// CLAUDE.md's keys included, since its builder read those entries as they stood when the branch began.
export function mergeEffects(baseSrc, headSrc, packageOf, dirs) {
  const base = extract(baseSrc, packageOf, dirs), head = extract(headSrc, packageOf, dirs);
  const cited = [];
  for (const pkg of head.packages) {
    if (!hasCode(head, pkg)) continue;
    const before = hasCode(base, pkg) ? new Set(base.citations.filter((c) => c.package === pkg).map((c) => c.key)) : new Set();
    const sites = new Map();
    for (const c of head.citations) {
      if (c.package !== pkg || before.has(c.key)) continue;
      if (!sites.has(c.key)) sites.set(c.key, []);
      sites.get(c.key).push({ path: c.path, declaration: c.declaration });
    }
    for (const [key, s] of sites) cited.push({ package: pkg, key, sites: s });
  }
  const contract = [];
  const readContract = (src, d) => { try { return contractItems(src.read(`${d}/contract.ts`), `${d}/contract.ts`); } catch { return null; } };
  const baseFiles = new Set(baseSrc.list("packages")), headFiles = new Set(headSrc.list("packages"));
  for (const d of dirs) {
    const provider = packageOf(`${d}/`);
    if (!provider) continue;
    const f = `${d}/contract.ts`;
    const a = baseFiles.has(f) ? readContract(baseSrc, d) : null, b = headFiles.has(f) ? readContract(headSrc, d) : null;
    for (const c of contractDiff(a, b)) if (c.change !== "added") contract.push({ provider, ...c });
  }
  return { cited, contract };
}
