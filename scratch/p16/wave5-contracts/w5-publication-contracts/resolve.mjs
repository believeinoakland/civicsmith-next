// Resolves the eight conflicts of source.ts, and the one place git merged without a conflict but wrongly.
import { readFileSync, writeFileSync } from "node:fs";
let s = readFileSync("source.ts", "utf8");
const blocks = [...s.matchAll(/<<<<<<< held\.ts\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> main\.ts\n/g)];
if (blocks.length !== 8) throw new Error(`conflicts: ${blocks.length}`);
const by = [
  /* 1 imports, made anew */ () => "",
  /* 2 DocketFormat: main */ (_h, m) => m,
  /* 3 EntryCapture: main's, with the branch's promise of the archived copy of an order that goes without its copy */
  (_h, m) => m.replace("or `null` where none is held.\n", "or `null` where none is held, and\n *  always for a court order that goes without its copy, which that one would show: a text that states one is malformed.\n"),
  /* 4 CapturedAsSent: main */ (_h, m) => m,
  /* 5 OrderedPart, material: the branch's judging by document, with main's words on the file an entry carries */
  () => ` *  - \`material\`: one document or observation, by the fingerprint a text states of it, or, of what a docket entry brings,
 *    by the digest of the file it carries too, which stands for the fingerprint stated there: every file of it; each entry
 *    that brings it, whole; and in every signed text of an edition all that is said of it but its id and digest, the
 *    passages quoted from it, the timeline's items and a contradiction's
`,
  /* 6 the public statement: both */
  () => `  /** A public statement the subject, or a holder of the subject's rights, made elsewhere, whole; or, since nobody sent it
   *  to the docket, the copy made of it (\`EntryCopy\`) where a member supplied its file, or, of one fetched signed in, a
   *  redacted copy, a document of its own, that leaves out only what may be a key to that session. */
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
`,
  /* 7 casesResting: the branch */
  (h) => h, /* 8 FilePlace: the same words, wrapped otherwise */ (_h, m) => m,
];
let i = 0;
s = s.replace(/<<<<<<< held\.ts\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> main\.ts\n/g, (_, h, m) => by[i++](h, m));
// The type of the statement's copy: git took the branch's, though main's later words let a copy go.
const at = s.indexOf('readonly kind: "statement";');
const from = s.indexOf("readonly captured: CapturedAsSent;", at);
if (from - at > 260) throw new Error("the statement's copy");
s = s.slice(0, from) + "readonly captured: EntryCapture & { readonly carried: true };" + s.slice(from + "readonly captured: CapturedAsSent;".length);
if (/<<<<|>>>>|^====/m.test(s)) throw new Error("left");
if (!s.includes("always for a court order that goes")) throw new Error("3");
writeFileSync("resolved.ts", s);
