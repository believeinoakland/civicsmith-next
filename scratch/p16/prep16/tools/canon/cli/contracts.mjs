// What `canon outline` and `canon item` answer: the items of a contract, found and read in the checkout's own files; and
// what a package uses of others' contracts (`usesOf`), for `canon notices --below` and for the build cache.
// It reads contracts as text, through the parser of extract.mjs, and needs neither the canon nor a network.
import { posix } from "node:path";
import { compiler, packageDir, packageNames, parse, tokens } from "./extract.mjs";

const flat = (s) => s.replace(/\s+/g, " ").trim();
const words = (doc) => flat(doc.replace(/^\/\*\*|\*\/$/g, "").replace(/^\s*\*/gm, ""));
const firstSentence = (doc) => { const w = words(doc); return /^.*?(?<!\b(?:e\.g|i\.e|cf|vs|v))[.!?](?=\s+["'`(]?[A-Z]|$)/.exec(w)?.[0] ?? w; };

const SECTION = /^\/\/ -{2,}\s*(.*?)\s*-{2,}$/;
const NOT_PROSE = /^\/\/\s*(canon:[0-9a-hjkmnp-tv-z]{6}\b|biome-ignore\b)/;
// How a rule of the head is named (`// Rule: sight. A document …`), and how a comment points to it (`(rule: sight)`).
const RULE = /^Rule: ([^.]+)\.(?=\s|$)/;
const POINTS = /\(rules?: ([^)]+)\)/g;
const pointsIn = (s) => [...flat(s).matchAll(POINTS)].flatMap((m) => m[1].split(",").map((r) => r.trim()));
// How a section's prose says that it covers later ones too: "every op of this section and of the next two".
const REACHES = /\bsections?\b[^.]*?\bthe next(?:\s+(\w+))?|\bthe next(?:\s+(\w+))?\s+sections?\b/i;
const NUMBERS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const reachOf = (p) => { const m = REACHES.exec(flat(p)), n = m?.[1] ?? m?.[2]; return m ? NUMBERS.indexOf(n?.toLowerCase()) + 1 || Number(n) || 1 : 0; };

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

// The head's paragraphs, each with the rule it belongs to: a rule goes on until the next one begins, and what stands
// before the first belongs to none.
function ruled(texts) {
  let rule = null;
  return texts.map((text) => { rule = flat(RULE.exec(text)?.[1] ?? "") || rule; return { rule, text }; });
}

// What a declared constant is, by its type, followed through the contract's own names for it: an op, a function (a
// function type, or one with call signatures, as an overloaded function has), or a plain constant. A type that another
// contract declares is not followed.
function kindOf(type, types) {
  const t = compiler(), called = (members) => (members.some((m) => t.isCallSignatureDeclaration(m)) ? "function" : "const");
  if (t.isParenthesizedTypeNode(type)) return kindOf(type.type, types);
  if (t.isFunctionTypeNode(type)) return "function";
  if (t.isTypeLiteralNode(type)) return called(type.members);
  if (!t.isTypeReferenceNode(type)) return "const";
  const name = type.typeName.getText();
  if (name === "Op") return "op";
  const own = types.get(name), rest = new Map(types);
  rest.delete(name); // a type that refers to itself is followed once
  return !own ? "const" : t.isInterfaceDeclaration(own) ? called(own.members) : kindOf(own.type, rest);
}

// The rules that comments inside a declaration point to, as a member's does; a function's body is no part of it.
function pointsWithin(node, sf, except) {
  const t = compiler(), text = sf.text, start = node.getStart(sf);
  if (!/\(rules?:/.test(text.slice(start, node.end))) return [];
  const said = tokens(sf, node).filter((k) => k.pos >= start && !(except && k.pos >= except.pos))
    .flatMap((k) => [...(t.getTrailingCommentRanges(text, k.pos) || []), ...(t.getLeadingCommentRanges(text, k.pos) || [])])
    .map((c) => words(text.slice(c.pos, c.end)).replace(/^\/[/*]/, ""));
  return pointsIn(said.join(" "));
}

// A contract as its reader needs it: the paragraphs of its head, each with the name of the rule it belongs to, if any;
// its sections, each with the prose in it; its declarations in order, those it doesn't export marked; and what it
// imports, by name (`*` for the whole of a module). Each declaration has its name, kind and section (`at` is the
// section's place), the first sentence of its comment, its text without what binds it to its implementation (`cited`
// with the keys of the citations above it, `text` without), the rules it points to, and the names it refers to.
export function readContract(text, path = "contract.ts") {
  const t = compiler(), sf = parse(text, path);
  const head = [], items = [], imports = new Map(), sections = [{ title: null, prose: [] }];
  const types = new Map(sf.statements.filter((s) => t.isTypeAliasDeclaration(s) || t.isInterfaceDeclaration(s)).map((s) => [s.name.text, s]));
  // The names that stand for the package's own code: what it imports from its files, and constants made of that.
  const code = new Set();
  let inHead = true;
  for (const s of sf.statements) {
    const comments = (t.getLeadingCommentRanges(text, s.pos) || []).map((c, i, all) => ({
      text: text.slice(c.pos, c.end), line: c.kind === t.SyntaxKind.SingleLineCommentTrivia,
      gap: i > 0 && /\n\s*\n/.test(text.slice(all[i - 1].end, c.pos)),
    }));
    const spoken = [], told = () => sections.at(-1).prose.push(...paragraphs(spoken.splice(0)));
    for (const c of comments) {
      const opens = c.line && SECTION.exec(c.text);
      // What stands before the line is of the section that ends there.
      if (opens) { told(); sections.push({ title: opens[1], prose: [] }); }
      if (opens || !c.line || NOT_PROSE.test(c.text)) inHead = false;
      else if (inHead) head.push(c);
      else spoken.push(c);
    }
    inHead = false;
    told();
    if (t.isImportDeclaration(s)) {
      const c = s.importClause, b = c?.namedBindings, module = s.moduleSpecifier.text;
      const add = (name, item) => { imports.set(name.text, { module, item }); if (module.startsWith(".")) code.add(name.text); };
      if (c?.name) add(c.name, "default");
      if (b && t.isNamespaceImport(b)) add(b.name, "*");
      if (b && t.isNamedImports(b)) for (const e of b.elements) add(e.name, (e.propertyName ?? e.name).text);
      continue;
    }
    const doc = comments.filter((c) => c.text.startsWith("/**")).at(-1)?.text ?? "";
    const keys = comments.flatMap((c) => (c.line && /^\/\/\s*canon:([0-9a-hjkmnp-tv-z]{6})\b/.exec(c.text)?.[1]) || []);
    const add = (name, kind, exported, declared, refers, more = {}) => items.push({
      name, kind, exported, section: sections.at(-1).title, at: sections.length - 1, says: doc ? firstSentence(doc) : "",
      points: [...pointsIn(words(doc)), ...pointsWithin(s, sf, more.except)],
      cited: [doc, keys.length ? `// canon: ${keys.join(", ")}` : "", declared].filter(Boolean).join("\n"), text: [doc, declared].filter(Boolean).join("\n"), refers, from: more.from,
    });
    if (t.isExportDeclaration(s)) {
      const module = s.moduleSpecifier?.text;
      if (!s.exportClause || !t.isNamedExports(s.exportClause)) { add("*", "re-export", true, s.getText(sf), [], { from: { module, item: "*" } }); continue; }
      for (const e of s.exportClause.elements) {
        const item = (e.propertyName ?? e.name).text;
        add(e.name.text, "re-export", true, s.getText(sf), module ? [] : [item], module ? { from: { module, item } } : {});
      }
      continue;
    }
    const exported = !!(t.canHaveModifiers(s) && t.getModifiers(s)?.some((m) => m.kind === t.SyntaxKind.ExportKeyword));
    if (t.isVariableStatement(s)) {
      const { declarations } = s.declarationList, opening = text.slice(s.getStart(sf), declarations[0].getStart(sf));
      for (const d of declarations) {
        const made = d.initializer, does = made && (t.isArrowFunction(made) || t.isFunctionExpression(made)) ? made.body : null;
        // What binds it to the package's code is left out; a value the contract itself gives stands.
        const bound = made && !does && (refersTo(made).some((n) => code.has(n)) || (d.type && imports.has(made.text)));
        if (bound) code.add(d.name.getText(sf));
        const kind = d.type ? kindOf(d.type, types) : does ? "function" : "const";
        const typed = text.slice(d.getStart(sf), (d.type ?? d.name).end);
        const declared = bound || (does && d.type) ? typed : does ? `${text.slice(d.getStart(sf), does.pos).trimEnd()} …` : d.getText(sf);
        const untyped = bound && !d.type ? " // its contract declares no type for it" : "";
        add(d.name.getText(sf), kind, exported, `${opening}${declared};${untyped}`, bound || (does && d.type) ? (d.type ? refersTo(d.type) : []) : refersTo(d, does), { except: does });
      }
    } else if (s.name) {
      const kind = t.isFunctionDeclaration(s) ? "function" : t.isTypeAliasDeclaration(s) ? "type" : t.isInterfaceDeclaration(s) ? "interface" : t.isClassDeclaration(s) ? "class" : t.isEnumDeclaration(s) ? "enum" : "namespace";
      const body = t.isFunctionDeclaration(s) && s.body;
      add(s.name.text, kind, exported, body ? `${text.slice(s.getStart(sf), body.pos).trimEnd()};` : s.getText(sf), refersTo(s, body), { except: body });
    }
  }
  return { head: ruled(paragraphs(head)), sections, items, imports };
}

// The names a declaration refers to, its own parts' names left out, and with each the part of it that is taken
// (`Store`, `Store.Clock`). Whether one is declared, imported or the language's own is for the caller to tell.
function refersTo(node, except) {
  const t = compiler(), out = new Set();
  const visit = (n) => {
    if (n === except) return;
    if (t.isIdentifier(n) && n.parent.name !== n && n.parent.right !== n) {
      out.add(n.text);
      if (t.isQualifiedName(n.parent)) out.add(`${n.text}.${n.parent.right.text}`);
      else if (t.isPropertyAccessExpression(n.parent)) out.add(`${n.text}.${n.parent.name.text}`);
    }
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
  const keyed = folderKeyed(source, arg);
  if (keyed) return keyed;
  throw new Error(`no package of this checkout with a contract is ${arg}`);
}

// The package whose CLAUDE.md lists the key as its own, or null: for what isn't a key, and for a key of anything else.
export function folderKeyed(source, key) {
  if (!/^[0-9a-hjkmnp-tv-z]{6}$/.test(key)) return null;
  const files = source.list("packages");
  return files.filter((f) => /^packages\/[^/]+\/[^/]+\/CLAUDE\.md$/.test(f)).map((f) => [packageDir(f), source.read(f)])
    .find(([dir, text]) => text.includes(`canon:${key} — \`${dir.slice("packages/".length)}\``) && files.includes(`${dir}/contract.ts`))?.[0] ?? null;
}

const contractIn = (source, dir) => readContract(source.read(`${dir}/contract.ts`), `${dir}/contract.ts`);

// The rules of the head that the items shown rest on, or their sections' prose, and those rules in turn; and that prose,
// earlier sections' that say they cover these too.
function rulesOf(c, shown) {
  const covers = (said, at) => shown.some((i) => i.at === at || (i.at > at && i.at - at <= reachOf(said)));
  const prose = c.sections.flatMap((s, at) => s.prose.filter((p) => covers(p, at)));
  const points = new Set([...shown.flatMap((i) => i.points), ...prose.flatMap(pointsIn)]);
  // A set gives what is added to it while it is gone through, so a rule that a rule points to is followed as well.
  for (const p of c.head) if (!p.rule) for (const r of pointsIn(p.text)) points.add(r);
  for (const rule of points) for (const p of c.head) if (p.rule === rule) for (const r of pointsIn(p.text)) points.add(r);
  return { prose, points, rules: [...c.head.filter((p) => !p.rule || points.has(p.rule)).map((p) => p.text), ...prose] };
}

// ---------- what a package uses ----------

// What a file takes from a module, as Biome lays an import out: the names or the whole, and the module.
const TAKES = /^(?:import|export) (?:type )?(\{[^}]*\}|\*(?: as \w+)?|\w+) from "(@civicsmith\/[^"]+)";/gm;

// The items a file takes of each other package, `*` where it can't be told which: a module taken whole or by `import()`.
function takenBy(text) {
  const rest = text.replace(TAKES, "");
  const named = [...text.matchAll(TAKES)].flatMap(([, list, module]) => {
    const space = /^\* as (\w+)$/.exec(list)?.[1];
    const names = space ? [...rest.matchAll(new RegExp(`\\b${space}\\b(?:\\.(\\w+))?`, "g"))].map((m) => m[1] ?? "*")
      : list.startsWith("{") ? list.slice(1, -1).split(",").map((n) => n.trim().replace(/^type /, "").split(" as ")[0]).filter(Boolean) : ["*"];
    return names.map((item) => ({ module, item }));
  });
  const called = [...rest.matchAll(/(?:\{([^{}]*)\} = await )?\b(?:import|require)\(\s*["'`](@civicsmith\/[^"'`]+)["'`]\s*\)(?:\.(\w+))?/g)].flatMap(([, list, module, one]) =>
    (list?.split(",").map((n) => n.split(":")[0].trim()).filter(Boolean) ?? [one ?? "*"]).map((item) => ({ module, item })));
  return [...named, ...called];
}

// What the package in `dir` uses of others' contracts, and what that refers to, at any depth and in other contracts
// too: for each file it is stated in (a contract, or a file of its package that it takes a type from) the names, and as
// `says` their comments, their declarations without what binds them to code, and the rules and the prose they rest on.
// A name that can't be found there makes it the whole file. The build cache counts `says` in a test's hash, so a change
// to how it is made runs every test again. `reader` holds the files read, for whoever asks for many packages.
export function usesOf(source, dir, reader = new Map()) {
  const files = reader.files ??= source.list("packages"), folders = reader.folders ??= packageNames(source, files), here = new Set(files);
  const read = (file) => { if (!reader.has(file)) reader.set(file, readContract(source.read(file), file)); return reader.get(file); };
  const found = new Map(), next = [];
  const take = (file, name) => {
    if (!here.has(file) || file.startsWith(`${dir}/`)) return;
    if (!found.has(file)) found.set(file, new Set());
    if (!found.get(file).has(name)) { found.get(file).add(name); next.push([file, name]); }
  };
  const from = (file, { module, item }) => take(module.startsWith(".") ? posix.join(posix.dirname(file), module) : `${folders.get(module)}/contract.ts`, item);
  for (const f of files) if (f.startsWith(`${dir}/`) && /\.(ts|tsx|mts)$/.test(f)) for (const t of takenBy(source.read(f))) from(f, t);
  while (next.length) {
    const [file, name] = next.pop(), c = read(file), its = c.items.filter((i) => i.name === name && name !== "*");
    if (!its.length) take(file, "*");
    if (name === "*") for (const i of c.items) take(file, i.name);
    for (const i of name === "*" ? c.items.filter((i) => i.name === "*") : its) {
      if (i.from) from(file, i.from);
      for (const n of i.refers) {
        const [whole, part] = n.split("."), by = c.imports.get(whole);
        if (c.items.some((o) => o.name === n)) take(file, n);
        else if (by && by.item !== "*") from(file, by);
        else if (by && part) from(file, { module: by.module, item: part });
      }
    }
  }
  return new Map([...found].map(([file, names]) => {
    const c = read(file), shown = c.items.filter((i) => names.has(i.name));
    const says = names.has("*") ? [source.read(file)] : [...rulesOf(c, shown).rules, ...shown.map((i) => i.text.replace(/^export declare /m, "export "))];
    return [file, { names, says }];
  }));
}

// ---------- canon outline ----------

// A contract's head, and each item it exports by name, kind and first sentence, under its section.
export function outline(source, dir) {
  const c = contractIn(source, dir);
  return { head: c.head.map((p) => p.text), items: c.items.filter((i) => i.exported).map(({ name, kind, says, section }) => ({ name, kind, says, section })) };
}

// The words of a name or a text, a name's parts each a word: `CaseDraftId`, `case_draft` and "case draft" all hold "draft".
// A one-letter word and an acronym are parts too (`NotASession`, `readSQLRows`), and a plural acronym (`URLs`) is one.
const wordsOf = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z])(?=[A-Z][a-z])(?!.s(?![a-z]))/g, "$1 ").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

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
// refer to, one level deep; the names those refer to in turn (`further`), what comes from other contracts, by package
// (`elsewhere`), and what the package's own files declare and its contract doesn't (`inSource`); the prose of the
// sections they stand in, and of earlier ones that say they cover these; and the rules of the head that any of this
// points to, and those rules in turn. What the head says outside a rule is given always, since nothing can point to it.
// `unnamed` holds rules pointed to that the head doesn't have, `otherRules` those it has that nothing here points to,
// and `otherProse` the earlier sections whose prose isn't given.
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
  const folders = packageNames(source, source.list("packages")), elsewhere = {}, inSource = new Set();
  const outside = ({ module, item }) => { if (module.startsWith(".")) { inSource.add(item); return; } const p = folders.get(module)?.slice("packages/".length) ?? module; (elsewhere[p] ??= new Set()).add(item); };
  for (const n of all) {
    const [whole, part] = n.split("."), from = c.imports.get(whole);
    if (!from || by.get(whole)?.some((i) => i.kind !== "re-export")) continue;
    if (from.item !== "*") { if (!part) outside(from); }
    else if (part) outside({ module: from.module, item: part });
  }
  for (const i of shown) if (i.from) outside(i.from);
  const { prose, points, rules } = rulesOf(c, shown);
  const last = Math.max(...shown.map((i) => i.at)), named = new Set(c.head.flatMap((p) => p.rule ?? []));
  return {
    package: dir.slice("packages/".length),
    rules,
    items: items.map((i) => i.cited),
    types: types.map((i) => i.text),
    further: [...all].filter((n) => by.has(n) && !asked.has(n) && !level.includes(n)),
    elsewhere: Object.fromEntries(Object.entries(elsewhere).map(([p, s]) => [p, [...s]])),
    inSource: [...inSource],
    unnamed: [...points].filter((r) => !named.has(r)),
    otherRules: [...named].filter((r) => !points.has(r)),
    otherProse: c.sections.filter((s, at) => at < last && s.prose.some((p) => !prose.includes(p))).map((s) => s.title ?? "(before the first section)"),
  };
}
