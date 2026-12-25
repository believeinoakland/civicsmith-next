import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { items } from "./split.mjs";
const S = new URL(".", import.meta.url).pathname;
const W = "/home/user/w9-case-drafts-contracts";
const assigned = JSON.parse(readFileSync(S + "assigned.json", "utf8"));
const read = (f) => readFileSync(S + f, "utf8").trimEnd();
// moved from the drawing's place, with the reason
const MOVED = { NothingThere: "case-drafts", ChangedFirst: "case-drafts" };
const DIVIDED = ["draftsResting"]; // its other half is `copiesResting`
const where = {};
for (const [p, names] of Object.entries(assigned)) for (const n of names) where[n] = MOVED[n] ?? p;

const T = " (rule: what a refusal tells)";
const RD = "readonly";
/** name -> [[old, new, why]] */
const EDITS = {
  CASE_DRAFTS_PACKAGE: [
    [` *  dependencies. Drafts, the versions kept of them under a litigation hold, grants, comments and readings are exported.
 *  The digests of readers' secrets, proposals no
 *  member has decided on and the evidence drawn into a copy (\`Drawn\`), which is made again from the record, never are.
 */
`, ` *  dependencies. Drafts, the versions kept of them under a litigation hold and proposals decided on are exported.
 *  Proposals no member has decided on never are, nor on which days members worked. None is a source's: no table here
 *  tells who gave the team something. */
`, "its own tables, one id kind, and that none is a source's"],
    ["its two id kinds and its\n", "its id kind and its\n", ""],
    ["// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash\n", "", "no secret is here"],
  ],
  CaseDraftsStart: "START_CD",
  startCaseDrafts: [
    [`binds its kind of inbox item, \`review_reading\`; registers its producer of items and
 *  its one consumer;`, `registers its one consumer;`, "the copy's half goes with it"],
    [/ \*  The kind of inbox item is what[\s\S]*? \*  It also removes, at its next run, the versions kept under a litigation hold that covers them no more, should\n \*  `draftHoldReleased` never have been called\. \*\//,
      ` *  The consumer, \`kept-versions\`, removes the versions kept under a litigation hold that covers them no more, should
 *  \`draftHoldReleased\` never have been called. It wants no wake while nothing is kept that no hold covers. */`, "a consumer of its own"],
    ["// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it\n// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone\n", "", ""],
    ["// canon:18rb1g — The marker that says a piece of work is complete is written last\n", "", ""],
    ["\n// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing", "", ""],
  ],
  DraftMoved: [["is refused whole where one has moved. */", `is refused whole where one has moved, and told which${T}. */`, "facts"]],
  TextMalformed: [["It is\n *  never cut. */", `It is\n *  never cut${T}. */`, "facts"]],
  TooMany: [["both held, whatever they name. */", `both held, whatever they name${T}. */`, "facts"]],
  EditRefused: [["type EditRefused", "export type EditRefused", "`slice/review-copies` refuses by it too"]],
  CiteUnknown: [["While no composer is\n *  registered, so is", "While `slice/review-copies` has no composer\n *  (`registerDraftComposer`), so is", "the slot"],
    ["exclusion or the edition before. */", `exclusion or the edition before${T}. */`, "facts"]],
  KeepUnknown: [["unseen. */", `unseen${T}. */`, "facts"]],
  EntryUnknown: [["of that list. */", `of that list${T}. */`, "facts"]],
  QuestionUnknown: [["may not see it. */", `may not see it${T}. */`, "facts"]],
  CommentUnknown: [["this draft's. */", `this draft's, or its words were expunged${T}. */`, "what the code does, and facts"]],
  NeverDrafted: [["is not `DraftableByMachine`. */", `is not \`DraftableByMachine\`${T}. */`, "facts"]],
  NothingThere: [["at a place named. */", `at a place named${T}. */`, "facts"]],
  ChangedFirst: [["is then named by itself. */", `is then named by itself${T}. */`, "facts"]],
  DraftWords: [
    ["A comment not here does not travel. */", `A comment not here does not travel.
 *  - \`offices\` are telephone numbers and street addresses in the draft's words that are an office's, an organization's
 *    or a place's, and nobody's own or their home's, by the word of whoever writes this part; each as it is written
 *    there. A reader outside is shown these, and no other number or address (\`WordsCovered\` of \`slice/review-copies\`).
 *    No case states this part. */`, "a review copy is as complete as a publication, which may give an office's"],
    ["  readonly comments: readonly CommentId[] | null;\n", "  readonly comments: readonly CommentId[] | null;\n  readonly offices: readonly string[] | null;\n", ""],
    ["export type DraftWords", "// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases\n// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing\nexport type DraftWords", ""],
  ],
  DraftWordsAsked: [["  readonly comments: readonly string[] | null;\n", "  readonly comments: readonly string[] | null;\n  readonly offices: readonly string[] | null;\n", "the part `offices`"]],
  DraftWritten: [["(`Drawn`)", "(`Drawn` of `slice/review-copies`)", "named by its package"]],
  writeDraft: [["(`StatementReadings`)", "(`StatementReadings` of `slice/review-copies`)", "named by its package"]],
  readDraft: [
    ["so that whoever writes knows it.", `so that whoever writes knows it. \`before\` is, of a draft that
 *  would be a next edition, what was taken since from the edition before it, by a court order or as its document was
 *  destroyed, and why, or \`null\` where nothing was: the draft builds on that edition's conclusions, which weren't
 *  changed by it, though what the edition still carries may support them no longer.`, "item 606"],
    ["readonly keepsVersions: boolean }", "readonly keepsVersions: boolean; readonly before: RemovedFrom | null }", ""],
    ["export declare const readDraft", "// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition\nexport declare const readDraft", ""],
  ],
  DraftListed: [["and how many readers have a live\n *  link. */", "and how many readers have a live\n *  link (`CopyKeeper.links`). */", "who holds the fact"]],
  DraftHolds: [["`slice/action`'s `publicationHeld`", "`publicationHeld` of `slice/litigation-holds`", "where the holds go"]],
  registerDraftHolds: [["there is one, `slice/action`'s.", "there is one, `slice/litigation-holds`'.", "where the holds go"]],
  keptVersions: [["(`statementFacts`)", "(`statementFacts` of\n *  `slice/review-copies`)", "named by its package"]],
  draftsResting: [
    ["cite it, or whose copy's evidence states it. A draft's", "cite it. A draft's", "divided"],
    ["decided on or not. */", "decided on or not. What the evidence in a draft's copy\n *  states, `copiesResting` of `slice/review-copies` tells. */", "divided"],
  ],
  DraftFeedPosition: [["of expungings, or of work on its drafts. */", "of expungings (`slice/review-copies`), or of work on its drafts. */", ""]],
  DraftSeen: [],
  // ---- review-copies
  GrantId: [], drawCopy: [],
  CoverReader: [],
  MissingCheck: [
    ["which sentences are framed is the draft's to say. */", "which sentences are framed is the draft's to say. `not_publishable`: the published record would refuse the case as it\n *  stands, as for a court order over what it states, by the reason `Missing.why` gives. It is told to owners alone. */", "case-preparation C2"],
    ['"not_factual"', '"not_factual" | "not_publishable"', "C2"],
    ["// canon:j08amc", "// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing\n// canon:j08amc", "C2"],
  ],
  Missing: [
    ['export type Missing = { readonly check: MissingCheck } & Omit<CheckFault, "check">;',
     `export type Missing = Omit<CheckFault, "check"> &
  (
    | { readonly check: Exclude<MissingCheck, "not_publishable"> }
    | { readonly check: "not_publishable"; readonly why: EditionRefusal }
  );`, "C2"],
  ],
  Drawn: [["or whether it still may cannot be told; nothing drawn", "or whether it still may cannot be told (rule: what a reader outside is shown); nothing drawn", "judged at each opening"]],
  CopySentence: [],
  StatementShown: [["acknowledges other words than they read. */", "acknowledges other words than they read (`StatementCovered`). */", "covered words"], ["with the stamp an acknowledgment names", "with the stamp an acknowledgment names (`PartStamp`)", ""]],
  ReviewCopy: [
    ["`changed` is the date of the copy: when it last\n *  changed in any way, and never in which.", "`covered` says what of the\n *  draft's words a reader outside is not shown: in a member's copy the words stand whole beside it, and in theirs, and in\n *  its file, `COVER_MARK` stands there. `changed` is the date of the copy: when it last changed in any way, and never in\n *  which.", "t5w5rx, vkn739"],
    ['  readonly changed: Instant;', '  readonly covered: readonly WordsCovered[];\n  readonly changed: Instant;', ""],
    ["`readDraft` says how.", "`readDraft` of\n *  `slice/case-drafts` says how.", "named by its package"],
  ],
  ReviewCopyFormat: [["review-copy/1", "review-copy/2", "the file holds one thing more, which its comment says is a new format"]],
  ReviewCopyFile: [["is told it, whoever saves the file;", "is told it, and whose words are covered as in theirs, whoever saves the file (rule: what a reader outside is shown);", "one rule for door and file"]],
  CopyNotDrawn: [["an editor draws it first. */", "an editor draws it first. It tells which, as a fact: `why`, by the code\n *  `Drawn` gives, or `undrawn`, `bar` or `stakes`. */", "facts"]],
  GrantEnded: [
    ["or that edition of the case was published, from this draft or another. None is ever undone. */", "that edition of the case was published, from this draft or another; or the team's copy was put back since, and\n *  the secret is known no more (`reviewCopiesRebuild`). None is ever undone (rule: the states of a link). */", "a dead link was shown as live"],
    ['"last_day_passed" | "edition_published"', '"last_day_passed" | "edition_published" | "copy_put_back"', ""],
  ],
  GrantShown: [["or `null` while it is live.", "or `null` while it is live. One of a project that became a counsel matter hasn't ended, and opens nothing meanwhile.", "true of a counsel matter"]],
  CopyForReader: [["with what is missing as a reader is told it;", "as a reader outside is shown it and told what is missing (rule: what a reader outside is shown);", "one rule"]],
  openReviewCopy: [["whether\n *  that edition was published since and whether what was drawn may still be shown,", "whether that edition was published since, and\n *  whether what was drawn, and each of the draft's words, may be shown now (rule: what a reader outside is shown),", "what the head's rule asks"]],
  sendReading: [["    | StatementMissing\n".replace(/^ {2}/, ""), "  | StatementMissing\n  | StatementCovered\n", "nobody acknowledges words they weren't shown"],
   ["and nothing can tell otherwise.", "and nothing can tell otherwise. Nor can anybody\n *  acknowledge a statement of which they weren't shown the whole.", ""]],
  StatementReadings: [["(`PartStamp`)", "(`PartStamp`)", ""]],
  ExpungedPlace: [
    [` *  grant and when it was made; a reader's name, wherever it stands; a proposal, open or decided; a version kept under a
 *  litigation hold, by its stamp; or, once a case was published from the draft, one of its parts, with every version kept
 *  of that part. */`, ` *  grant and when it was made; a reader's name, wherever it stands; or one of the draft's own (\`WordsPlace\`): a proposal, a
 *  version kept under a litigation hold, or, once a case was published from it, a part. */`, "the draft's own places are named once, beneath"],
    [`
  | { readonly at: "proposal"; readonly proposal: string }
  | { readonly at: "part"; readonly part: DraftPart }
  | { readonly at: "kept_version"; readonly version: string };`, "\n  | WordsPlace;", ""],
  ],
  expungeFromDraft: [
    ["(`PartShown`, `CommentShown`,", "(`PartShown` of\n *  `slice/case-drafts`, `CommentShown`,", "named by its package"],
    ["is simply gone from `openDraftings`.", "is simply gone. What the draft itself holds goes by `takeOutWords` of that package, in this\n *  one commit.", "one act over both"],
    ["which `intake/sources` expunges.", "which `expungeItem` of `intake/inbox` expunges.", "where the inbox is"],
    ["Rung: terminal; it can never be undone. */", "Rung: terminal; it asks for the\n *  password, and can never be undone. */", "items 462, 463"],
  ],
  DemandKindUnlisted: [],
  draftsExpungedUnderHold: [
    ["in order, for\n *  the package that keeps the holds. Internal: it applies no sight. */", "in order, for\n *  the package that keeps the holds, which alone can tell the hold's placer and the administrators: on what ground, by\n *  whom and when, and what the hold was asked of (`over`: the project, whose hold covers all its drafts, as one on any\n *  case of it does), by which its placers are found, and never what went. Internal: it applies no sight. */", "whose hold it was"],
    ["  drafts: CaseDrafts,", "  copies: ReviewCopies,", "handle"],
    ["    readonly draft: CaseDraftId;\n", "    readonly draft: CaseDraftId;\n    readonly over: Id<string>;\n", ""],
  ],
  CASE_DRAFTS_ITEMS: [
    ["The kinds of item case-drafts puts", "The kinds of item review-copies puts", "handle"],
    ["by sources' `discardItems`", "by `discardItems` of `intake/inbox`", "where the inbox is"],
  ],
  DraftWhole: [["the comments it is to carry, whole;", "the comments it is to carry (`DraftWords.comments`), whole;", ""]],
  DraftComposer: [
    ["What `slice/case-preparation` gives.", "What `slice/case-checks` gives.", "where the composer goes"],
    ["and nothing limited to projects this one is not among.", "nothing limited to projects this one is not among, and nothing a court order withholds; and of what it\n *    quotes every telephone number and home address is covered, as in the copies a case carries, but an address that a\n *    member left visible and said why. Where nobody has looked, each is covered that is found by its form.", "t5w5rx, vkn739"],
    ["answers whether all of it may still be shown so: nothing of it\n *    removed, taken out of use, limited since, or of a source who withdrew.", "answers whether all of it may still be shown so, to a reader outside the team too:\n *    nothing of it removed, destroyed or taken out of use since, limited to projects this one is not among, named by a\n *    court order, or of a source who withdrew; and no words it quotes covered since, read otherwise since, or found since to have been read only in part.", "all that may have moved since the drawing"],
    ["Questions, levels, exclusions and the edition before are judged here and never\n *    asked. */", "Questions, levels, exclusions and the edition before are judged by\n *    `slice/case-drafts` and never asked.\n *  - `mayShow` takes a project and cites of any kind but an exclusion, which this package judges, and answers for each\n *    whether what it names, and what that rests on, may be shown now to a reader outside: a finding or a leg by all it\n *    rests on, and the edition before unless it was deleted or is withheld whole. What was removed, destroyed or taken\n *    out of use, limited to projects this one is not among, named by a court order, or is of a source who withdrew, may\n *    not. So a sentence that may repeat it is covered. It asks no caller and waits for nothing. `false` where it cannot\n *    tell, and so is a throw. */", "words that rest on what may no longer be shown"],
    ["  readonly sees: (ctx: CallContext, project: Id<string>, cites: readonly DraftCite[]) => readonly boolean[];\n", "  readonly sees: (ctx: CallContext, project: Id<string>, cites: readonly DraftCite[]) => readonly boolean[];\n  readonly mayShow: (project: Id<string>, cites: readonly DraftCite[]) => readonly boolean[];\n", ""],
    ["// canon:yt47r5", "// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it\n// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases\n// canon:yt47r5", ""],
  ],
  registerDraftComposer: [["(drafts: CaseDrafts, composer", "(copies: ReviewCopies, composer", "handle"], ["(`CiteUnknown`)", "(`CiteUnknown` of `slice/case-drafts`)", "named by its package"],
    ["what is missing is undetermined, and", "what is missing is undetermined, a reader outside is shown\n *  no sentence that cites anything but an exclusion, since nobody can tell whether it may be shown, and", "the safe side"]],
  draftFor: [["  drafts: CaseDrafts,", "  copies: ReviewCopies,", "handle"]],
  statementFacts: [["(drafts: CaseDrafts, asked", "(copies: ReviewCopies, asked", "handle"]],
};
EDITS.CaseDraftsStart = null;
const START_CD = `/** What case-drafts is given at startup: its store handle, which names no project yet; its holds on ops, the scheduler
 *  and work, bound with \`DRAFTING_WORK\`; the handles of inquiry, bias and the published record; authority's readers; the team's
 *  jurisdiction, by which a telephone number or a street address is told in a name; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CaseDraftsStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly inquiries: Inquiries;
  readonly bias: Bias;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly projects: EveryProjectReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`;
/** A comment's lines set again within 120, where an edit moved words. */
function reflow(text) {
  const at = text.indexOf("*/");
  if (!text.startsWith("/**") || at < 0) return text;
  const body = text.slice(0, at + 2).split("\n");
  const paras = []; // {indent, first, words}
  body.forEach((raw, i) => {
    let l = raw.replace(/^\/\*\* ?/, "").replace(/^ \* ?/, "").replace(/ ?\*\/$/, "");
    const lead = /^ */.exec(l)[0].length; l = l.trim();
    if (l === "") return paras.push(null);
    if (/^- /.test(l)) return paras.push({ indent: " *    ", first: " *  - ", words: l.slice(2).split(" ") });
    const last = paras.at(-1);
    if (last && (last.first !== " *  - " || lead >= 3)) last.words.push(...l.split(" "));
    else paras.push({ indent: " *  ", first: paras.length ? " *  " : "/** ", words: l.split(" ") });
  });
  const out = [];
  paras.forEach((p, i) => {
    if (p === null) return out.push(" *");
    let line = p.first + p.words[0];
    p.words.slice(1).forEach((w, j) => {
      const isLast = i === paras.length - 1 && j === p.words.length - 2;
      if ((line + " " + w).length + (isLast ? 3 : 0) > 120) { out.push(line); line = p.indent + w; } else line += " " + w;
    });
    out.push(line);
  });
  return out.join("\n") + " */" + text.slice(at + 2);
}
const changed = [];
const same = [];
const textOf = (name) => {
  const it = items.get(name);
  if (name === "CaseDraftsStart") { changed.push([name, ["what its own acts need"]]); return reflow(START_CD); }
  let t = it.text;
  const edits = EDITS[name] ?? [];
  for (const [a, b] of edits) {
    const n = a instanceof RegExp ? (a.test(t) ? 1 : 0) : t.split(a).length - 1;
    if (n !== 1) throw new Error(`${name}: ${n} of ${String(a).slice(0, 90)}\n${t}`);
    t = t.replace(a, () => b);
  }
  if (t === it.text) { same.push(name); return t; }
  changed.push([name, edits.map((e) => e[2]).filter(Boolean)]);
  return reflow(t);
};
// new items, by name
const news = (file) => {
  const out = new Map(); let c = [], d = [], doc = false;
  const depth = (s) => { const t = s.replace(/"[^"]*"/g, "").replace(/=>/g, ""); let n = 0; for (const x of t) { if ("({[<".includes(x)) n++; if (")}]>".includes(x)) n--; } return n; };
  for (const l of read(file).split("\n")) {
    if (!d.length) { if (l === "") continue; if (doc || l.startsWith("/**") || l.startsWith("// canon")) { c.push(l); doc = (doc || l.startsWith("/**")) && !l.includes("*/"); continue; } }
    d.push(l);
    if (/;$/.test(l) && depth(d.join("\n")) === 0) { out.set(/(?:const|type) (\w+)/.exec(d[0])[1], reflow([...c, ...d].join("\n"))); c = []; d = []; }
  }
  return out;
};
const NEW = { "case-drafts": news("new-cd.txt"), "review-copies": news("new-rc.txt") };
const by = (p, sec) => [...items].filter(([n, i]) => where[n] === p && i.section === sec).map(([n]) => n);
const SECTIONS = {
  "case-drafts": [
    ["binding", ["CASE_DRAFTS_PACKAGE", "CASE_DRAFTS_READINGS", "CASE_DRAFT_ID", "CaseDraftId", "CaseDrafts", "CaseDraftsStart", "RegistrationRefused", "startCaseDrafts"]],
    ["shared by the ops", by("case-drafts", "shared by the ops")],
    ["what a draft's sentence is", by("case-drafts", "what a draft's sentence is")],
    ["the parts of a draft", (() => { const a = by("case-drafts", "the parts of a draft"); a.splice(a.indexOf("DraftWords"), 0, "CommentId", "CommentUnknown"); return a; })()],
    ["writing a draft", by("case-drafts", "writing a draft")],
    ["reading drafts", by("case-drafts", "reading drafts")],
    ["the versions kept under a litigation hold", by("case-drafts", "the versions kept under a litigation hold")],
    ["what the assistant may draft", by("case-drafts", "what the assistant may draft")],
    ["for the packages that prepare and sign", by("case-drafts", "for the packages that prepare and sign")],
    ["what rests on a document, and the weeks of work", ["draftsResting", "DraftFeedPosition", "draftsWorkedAfter"]],
    ["the slot: the copy of a draft", ["+DraftAt", "+LinksEnd", "+CopyKeeper", "+CopyKeeperRegistered", "+registerCopyKeeper"]],
    ["for `slice/review-copies`", ["+DraftHeld", "+DraftChange", "+draftReached", "+draftHeld", "+draftNaming", "+draftsStating", "+JoinedCopy", "+copyJoined", "NothingThere", "ChangedFirst", "+WordsPlace", "+takeOutWords", "+textKept"]],
  ],
  "review-copies": [
    ["binding", ["+REVIEW_COPIES_PACKAGE", "+REVIEW_COPIES_READINGS", "GRANT_ID", "GrantId", "+ReviewCopies", "+reviewCopiesRebuild", "DemandKindReader", "CoverReader", "+ReviewCopiesStart", "+RegistrationRefused", "+startReviewCopies"]],
    ["what is missing, and the evidence drawn into a copy", [...by("review-copies", "what is missing, and the evidence drawn into a copy"), "drawCopy"]],
    ["the review copy", ["+COVER_MARK", "+WordsCovered", ...by("review-copies", "the review copy")]],
    ["grants", by("review-copies", "grants")],
    ["the reader's door", [...by("review-copies", "the reader's door"), "+StatementCovered"]],
    ["comments and acknowledgments", by("review-copies", "comments and acknowledgments")],
    ["removing what may not be held", [...by("review-copies", "removing what may not be held"), "+copiesResting"]],
    ["what members are told", by("review-copies", "what members are told")],
    ["the slot: composing a case from a draft", by("review-copies", "the slot: composing a case from a draft")],
    ["for the packages that prepare and sign", by("review-copies", "for the packages that prepare and sign")],
  ],
};
// modules
const MOD = {};
const head = read("source.ts").split("// ---- binding")[0];
for (const m of head.matchAll(/import (type )?\{([^}]*)\} from "(@[^"]+)";/g)) for (const n of m[2].split(",").map((x) => x.trim()).filter(Boolean)) MOD[n] = m[3];
Object.assign(MOD, { PublicDocket: "@civicsmith/slice-public-docket", EditionRefusal: "@civicsmith/slice-publication", RemovedFrom: "@civicsmith/slice-publication", OwnerRebuild: "@civicsmith/kernel-store", HoldAnswer: "@civicsmith/kernel-store", RefusedWhy: "@civicsmith/kernel-ops" });
const placed = new Map();
for (const paper of ["case-drafts", "review-copies"]) {
  const out = [];
  for (const [title, names] of SECTIONS[paper]) {
    out.push(`// ---- ${title} ----`);
    for (const n of names) {
      const isNew = n.startsWith("+"); const name = n.replace("+", "");
      if (!isNew) { if (where[name] !== paper) throw new Error(`${name} is not ${paper}'s`); if (placed.has(name)) throw new Error("twice " + name); placed.set(name, paper); }
      const t = isNew ? NEW[paper].get(name) : textOf(name);
      if (!t) throw new Error("no " + name);
      if (isNew) NEW[paper].delete(name);
      out.push(t);
    }
  }
  if (NEW[paper].size) throw new Error("left over " + [...NEW[paper].keys()]);
  const body = out.join("\n\n");
  const code = body.replace(/\/\*\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace(/"[^"]*"/g, "");
  const words = new Set(code.match(/\b[A-Za-z_]\w*\b/g));
  const mine = new Set([...body.matchAll(/^(?:export )?(?:declare )?(?:const|type) (\w+)/gm)].map((m) => m[1]));
  const need = {};
  const lower = new Set([...SECTIONS["case-drafts"].flatMap(([, n]) => n.map((x) => x.replace("+", "")))]);
  for (const w of words) {
    if (mine.has(w) || w === "drafts") continue;
    const mod = paper === "review-copies" && lower.has(w) ? "@civicsmith/slice-case-drafts" : MOD[w];
    if (mod) (need[mod] ??= []).push(w);
  }
  const imports = Object.keys(need).sort().map((m) => `import type { ${need[m].sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1).join(", ")} } from "${m}";`).join("\n");
  const raw = `${read(paper === "case-drafts" ? "head-cd.txt" : "head-rc.txt")}\n\n${imports}\n\n${body}\n`;
  const file = `${W}/docs/engineering/slices/splits/contracts/slice-${paper}.ts`;
  const formatted = execFileSync("pnpm", ["exec", "biome", "format", "--stdin-file-path=packages/x/contract.ts"], { cwd: W, input: raw, encoding: "utf8", stdio: ["pipe", "pipe", "ignore"] });
  writeFileSync(file, formatted);
  // what binding adds: an import line for each constant and ` = ...Impl`
  const consts = [...body.matchAll(/^export declare const (\w+)/gm)].map((m) => m[1]);
  const bind = consts.reduce((s, n) => s + `  ${n} as ${n}Impl,\n`.length + ` = ${n}Impl`.length - "declare ".length, 0) + 5 * 40;
  console.log(paper, "formatted", Buffer.byteLength(formatted), "bound about", Buffer.byteLength(formatted) + bind, "constants", consts.length, "items", mine.size, "longest line", Math.max(...formatted.split("\n").filter((l) => !l.startsWith("// |")).map((l) => l.length)));
}
const missing = [...items.keys()].filter((n) => !placed.has(n));
if (missing.length) throw new Error("not placed: " + missing);
for (const n of Object.keys(EDITS)) if (!items.has(n)) throw new Error("edit of no item " + n);
console.log("source items", items.size, "each in one paper:", placed.size, "unchanged:", same.length, "changed:", changed.length);
writeFileSync(S + "changed.txt", changed.map(([n, w]) => `${n} (${placed.get(n)}): ${[...new Set(w)].join("; ")}`).join("\n") + "\n");
