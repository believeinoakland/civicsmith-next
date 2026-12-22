// The public addresses: the one maker and the one reader of each. An address once served never changes, since cases,
// feeds and other teams' copies hold it.
import { declareIdKind, type Id, parseId, parseSha256 } from "@civicsmith/kernel-grammar";
import type { CaseFormat } from "@civicsmith/slice-case-document";
import { CASE_KIND } from "@civicsmith/slice-publication";
import { SEAL_FORMAT, type SealFormat } from "@civicsmith/slice-seal-format";
import { CHECKER_VERSIONS } from "@civicsmith/tool-case-checker";
import type * as Contract from "../contract.ts";
import type { PageTarget, PublicTarget } from "../contract.ts";
import { Kernel } from "./kernel.ts";
import { accept, must, refuse } from "./outcome.ts";

// The kind of a question's id is declared by a package this one may not import, so it is read here in the widest form
// the grammar has.
export const isQuestion = (value: unknown): value is Id<"INQ"> => {
  if (typeof value !== "string") return false;
  const kind = must(declareIdKind("INQ", "opaque", "sequential", value.split("-").length > 3), "a question's kind");
  return parseId(kind, value).ok;
};
// canon:a7ncz0 — The id grammar
const PROJECT = must(declareIdKind("PROJ", "opaque", null, false), "a project's kind");
export const isProject = (value: unknown): boolean => parseId(PROJECT, value).ok;
export const isCase = (value: unknown): value is Id<"CASE"> => parseId(CASE_KIND, value).ok;

/** The specifications there are to serve, by the format each is of. */
const SPECIFIED: readonly (CaseFormat | SealFormat)[] = Object.freeze([...CHECKER_VERSIONS.formats, SEAL_FORMAT]);

const after = (position: string | null): string => (position === null ? "" : `?after=${encodeURIComponent(position)}`);

// canon:15k68j — Work products are reachable at a stable address; critical ones should be hosted on two independent platforms
export function publicPath(target: PublicTarget): string {
  const inCase = (of: string): string => `/public/cases/${of}`;
  switch (target.at) {
    case "team":
      return "/";
    case "keys":
    case "logo":
    case "checker":
      return `/public/${target.at}`;
    case "cases":
      return `/public/cases${after(target.after)}`;
    case "case":
      return `${inCase(target.case)}${target.edition === null ? "" : `/editions/${target.edition}`}`;
    case "complete_edition":
      return `${inCase(target.case)}/editions/${target.edition}/complete`;
    case "seals":
      return `${inCase(target.case)}/editions/${target.edition}/seals${after(target.after)}`;
    case "finding":
      return `/public/findings/${target.question}${after(target.after)}`;
    case "docket":
      return `${inCase(target.case)}/docket${after(target.after)}`;
    case "entry":
      return `${inCase(target.case)}/docket/${target.entry}`;
    case "feed":
      return `${inCase(target.case)}/feed`;
    case "file":
      return `/public/files/${target.sha256}`;
    case "fingerprint":
      return `/public/fingerprints/${target.sha256}`;
    case "program":
      return "/public/checker/program";
    case "specification":
      return `/public/specifications/${target.format}`;
  }
}

export function publicDataPath(target: PageTarget): string {
  const path = publicPath(target);
  return `${path}${path.includes("?") ? "&" : "?"}as=data`;
}

const PAGES: { readonly [A in PublicTarget["at"]]: A extends PageTarget["at"] ? true : false } = {
  team: true,
  keys: false,
  logo: false,
  cases: true,
  case: true,
  complete_edition: false,
  seals: true,
  finding: true,
  docket: true,
  entry: true,
  feed: true,
  file: false,
  fingerprint: true,
  checker: true,
  program: false,
  specification: false,
};
export const isPage = (target: PublicTarget): target is PageTarget => PAGES[target.at];

const counted = (text: string | undefined): number | null =>
  text !== undefined && /^[1-9][0-9]{0,14}$/.test(text) ? Number(text) : null;

/** The target a path names, but for a list's position, or `null`. */
function targetAt(path: string): PublicTarget | null {
  if (path === "/") return { at: "team" };
  const [root, first, second, ...rest] = path.split("/").slice(1);
  if (root !== "public" || first === undefined) return null;
  if (first === "specifications") {
    const format = SPECIFIED.find((one) => one === [second, ...rest].join("/"));
    return format === undefined ? null : { at: "specification", format };
  }
  if (second === undefined) {
    if (first === "cases") return { at: "cases", after: null };
    return first === "keys" || first === "logo" || first === "checker" ? { at: first } : null;
  }
  if (first === "cases") return isCase(second) ? inCase(second, rest) : null;
  if (rest.length > 0) return null;
  if (first === "checker") return second === "program" ? { at: "program" } : null;
  if (first === "findings") return isQuestion(second) ? { at: "finding", question: second, after: null } : null;
  // A digest is written in capitals by some tools, and is the same digest.
  const digest = parseSha256(second.toLowerCase());
  if (!digest.ok) return null;
  if (first === "files") return { at: "file", sha256: digest.value };
  return first === "fingerprints" ? { at: "fingerprint", sha256: digest.value } : null;
}

/** The target beneath a case's own address. */
function inCase(of: Id<"CASE">, [what, number, last, ...more]: readonly string[]): PublicTarget | null {
  if (more.length > 0) return null;
  if (what === undefined) return { at: "case", case: of, edition: null };
  const counts = counted(number);
  if (what === "editions") {
    if (counts === null) return null;
    if (last === undefined) return { at: "case", case: of, edition: counts };
    if (last === "complete") return { at: "complete_edition", case: of, edition: counts };
    return last === "seals" ? { at: "seals", case: of, edition: counts, after: null } : null;
  }
  if (last !== undefined) return null;
  if (what === "feed") return number === undefined ? { at: "feed", case: of } : null;
  if (what !== "docket") return null;
  if (number === undefined) return { at: "docket", case: of, after: null };
  return counts === null ? null : { at: "entry", case: of, entry: counts };
}

/** The two parameters an address may carry, or `null` where one is given twice or cannot be read. What else a link has
 *  picked up on its way, such as a site's own mark, says nothing of what is asked for and is passed over. */
function queryOf(query: string): { readonly after: string | null; readonly as: string | null } | null {
  const found: { after: string | null; as: string | null } = { after: null, as: null };
  for (const pair of query.split("&")) {
    const cut = pair.indexOf("=");
    const name = cut < 0 ? pair : pair.slice(0, cut);
    if (name !== "after" && name !== "as") continue;
    if (found[name] !== null) return null;
    try {
      found[name] = decodeURIComponent(cut < 0 ? "" : pair.slice(cut + 1));
    } catch {
      return null;
    }
  }
  return found;
}

// canon:qsmmrd — A constrained endpoint takes only a selector, and is idempotent
export const readPublicPath: typeof Contract.readPublicPath = (path) => {
  if (typeof path !== "string") return refuse("address_unknown");
  const cut = path.indexOf("?");
  const target = targetAt(cut < 0 ? path : path.slice(0, cut));
  const query = queryOf(cut < 0 ? "" : path.slice(cut + 1));
  if (target === null || query === null) return refuse("address_unknown");
  if (query.after !== null && !("after" in target)) return refuse("address_unknown");
  if (query.as !== null && (query.as !== "data" || !isPage(target))) return refuse("address_unknown");
  return accept({
    target: "after" in target ? { ...target, after: query.after } : target,
    form: query.as === null ? ("drawn" as const) : ("data" as const),
  });
};

export function addressOf(kernel: Kernel, target: PublicTarget): string | null {
  const origin = kernel.start.origin();
  return origin === null ? null : `${origin}${publicPath(target)}`;
}

// canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
export const publicAddressOf: typeof Contract.publicAddressOf = (publicRead, target) =>
  addressOf(Kernel.of(publicRead), target);
