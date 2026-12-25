// Where a page's references lead from: its address, where that is known. Of a page whose address was cut back, or that
// came with none, a reference that leans on what isn't known leads nowhere that can be told, and is never guessed.
import { classifyReference, type Fence, normalizeAddress } from "@civicsmith/found-html-capture";

/** Stands for the folders nobody knows, so deep that no reference climbs out of them. */
const UNKNOWN = "address-not-known";
const DEPTH = 40;
const UNKNOWN_PATH = `/${`${UNKNOWN}/`.repeat(DEPTH)}`;

export type Placing = {
  /** What the page is read against. */
  readonly base: string;
  /** Whether an address that a reference led to may be carried. */
  readonly fence: Fence;
  /** The address a reference to a part leads to, in the form two are compared in. */
  readonly partAt: (address: string) => string;
  /** Whether a reference that was refused leans on what isn't known. */
  readonly isUnplaced: (reference: string) => boolean;
  /** Takes the copy made of the page, and answers it with no address in it that only stands for what isn't known. */
  readonly told: (copy: string) => string;
};

/** Takes the page's address, or `null`; whether it was cut back, so that the site alone is sure; the fence; and the
 *  addresses of the page's parts, each in the form two are compared in. A part's address was told by the whole address
 *  of the page. So where a reference read against the cut one leads to a part, that is where it led. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function placing(address: string | null, isCut: boolean, fence: Fence, parts: ReadonlySet<string>): Placing {
  if (address !== null && !isCut && URL.canParse(address))
    return { base: address, fence, partAt: normalizeAddress, isUnplaced: () => false, told: (copy) => copy };
  const site = address !== null && URL.canParse(address) ? new URL(address) : null;
  const base = new URL(UNKNOWN_PATH, site?.origin ?? `https://${UNKNOWN}.invalid`);
  const leans = (url: URL): boolean =>
    url.origin === base.origin && (site === null || url.pathname.startsWith(`/${UNKNOWN}/`));
  const partAt = (given: string): string => {
    const url = new URL(given);
    if (site === null || !leans(url)) return normalizeAddress(given);
    const steps = url.pathname.slice(1).split("/");
    let known = 0;
    while (known < DEPTH && steps[known] === UNKNOWN) known += 1;
    const written = `${"../".repeat(DEPTH - known)}${steps.slice(known).join("/")}${url.search}`;
    return normalizeAddress(new URL(written, site).href);
  };
  let hasLeant = false;
  return {
    base: base.href,
    fence: (given) => {
      if (!leans(new URL(given))) return fence(given);
      hasLeant = true;
      return parts.has(partAt(given));
    },
    partAt,
    // A page that names a base of its own never leans on ours, whatever its references look like by themselves.
    isUnplaced: (reference) => {
      const led = classifyReference(reference, base.href, () => true);
      return hasLeant && led.ok && leans(new URL(led.url));
    },
    told: (copy) =>
      copy.replaceAll(new RegExp(`https?://[^/"'\\s]+/${UNKNOWN}/[^"'<>\\s]*`, "g"), (written) =>
        site === null ? "" : partAt(written.replaceAll("&amp;", "&")).replaceAll("&", "&amp;"),
      ),
  };
}
