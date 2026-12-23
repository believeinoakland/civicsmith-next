// What an engine's name for a finding says by its own naming. ClamAV names platform, kind and label, separated by dots,
// but for `Heuristics` and `PUA`, whose first part is the kind; Microsoft names `Kind:Platform/Label`; others
// `Platform/Label`, `Platform/Kind.Label` or `Kind.Label`.
import type { FindingKind } from "../contract.ts";

const KINDS: Readonly<Record<FindingKind, readonly string[]>> = {
  downloader: ["downloader", "trojandownloader", "dldr"],
  dropper: ["dropper", "trojandropper"],
  trojan: ["trojan", "trj"],
  macro: ["macro", "macros", "w97m", "x97m", "o97m", "vba"],
  exploit: ["exploit", "exp", "cve"],
  phishing: ["phishing", "phish"],
  potentially_unwanted: ["pua", "pup", "adware", "riskware", "potentiallyunwanted"],
  heuristic: ["heuristics", "heuristic", "suspicious", "generic", "heur"],
  worm: ["worm"],
  ransomware: ["ransomware", "ransom", "filecoder"],
  backdoor: ["backdoor", "rat"],
  virus: ["virus", "infector"],
  spyware: ["spyware", "keylogger", "stealer", "infostealer", "pws", "passwordstealer"],
  test_file: ["test", "eicar"],
};

const BY_WORD: ReadonlyMap<string, FindingKind> = new Map(
  (Object.keys(KINDS) as FindingKind[]).flatMap((kind) => KINDS[kind].map((word) => [word, kind] as const)),
);
const KIND_FIRST = new Set(["heuristics", "heuristic", "pua", "pup"]);

const kindOf = (word: string | undefined): FindingKind | null =>
  word === undefined ? null : (BY_WORD.get(word.toLowerCase().replace(/[^a-z0-9]/g, "")) ?? null);

type Explained = {
  readonly kind: FindingKind | null;
  readonly platform: string | null;
  readonly label: string | null;
};

const parts = (kind: FindingKind | null, platform: string | undefined, label: string): Explained => ({
  kind,
  platform: platform || null,
  label: label || null,
});

export function explainFinding(name: string): Explained {
  const given = typeof name === "string" ? name.trim() : "";
  const byKind = /^([A-Za-z][\w-]*):([^/]+)\/(.+)$/.exec(given);
  if (byKind !== null) return parts(kindOf(byKind[1]), byKind[2], byKind[3] ?? "");
  const byPlatform = /^([^/.\s]+)\/(.+)$/.exec(given);
  if (byPlatform !== null) {
    const [platform, rest = ""] = byPlatform.slice(1);
    const [first, ...label] = rest.split(".");
    const kind = kindOf(first);
    return kind !== null && label.length > 0
      ? parts(kind, platform, label.join("."))
      : parts(kindOf(platform), platform, rest);
  }
  const words = given.split(".").filter((word) => word !== "");
  const [first = "", second, ...rest] = words;
  if (second === undefined) return parts(kindOf(first), undefined, first);
  if (KIND_FIRST.has(first.toLowerCase()))
    return rest.length === 0 ? parts(kindOf(first), undefined, second) : parts(kindOf(first), second, rest.join("."));
  if (rest.length > 0) return parts(kindOf(second), first, rest.join("."));
  return kindOf(first) === null && kindOf(second) !== null
    ? parts(kindOf(second), first, "")
    : parts(kindOf(first), kindOf(first) === null ? first : undefined, second);
}
