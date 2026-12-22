// The one item this package puts before members: that the team's domain, once shown to the public, no longer is.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemKind, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import { sql } from "@civicsmith/kernel-store";
import type { DomainCheck, DomainItemCode } from "../contract.ts";
import { checksOf, claimOf, lapseOf, standingCheck } from "./domain.ts";
import { type Kernel, text, whole } from "./kernel.ts";
import { checkDomain, claimDomain } from "./ops.ts";
import { accept, must } from "./outcome.ts";
import { CHECKS, PACKAGE_NAME } from "./tables.ts";

const CODES: Readonly<Record<DomainItemCode, true>> = {
  domain_no_longer_shown: true,
  no_file: true,
  redirected: true,
  other_address: true,
  other_team: true,
  not_the_file: true,
  no_answer: true,
  other_answer: true,
  no_team: true,
  no_origin: true,
  not_checked: true,
};

// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
const DOMAIN_LOST: ItemKind<DomainItemCode> = must(
  declareItemKind<DomainItemCode>({
    owner: PACKAGE_NAME,
    name: "domain_no_longer_shown",
    id: "public-read-1",
    class: "status",
    aboutBody: false,
    machineWork: false,
    says: Object.keys(CODES) as DomainItemCode[],
  }),
  "the kind of an item about the domain",
);

export const PUBLIC_READ_ITEMS: readonly [ItemKind<DomainItemCode>] = Object.freeze([DOMAIN_LOST] as const);

/** Why the domain is not shown and since when, `null` where that is not known. */
type Lost = {
  readonly key: string;
  readonly host: string;
  readonly why: DomainItemCode;
  readonly since: Instant | null;
};

/** What became of the domain claimed since it was last verified under this claim, or `null` where nothing was lost. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
function lost(kernel: Kernel): Lost | null {
  const claim = claimOf(kernel);
  if (claim === null) return null;
  const verified = kernel.one(
    sql`SELECT begun, at FROM ${CHECKS} WHERE claim = ${claim.place} AND verdict = 'verified' ORDER BY begun DESC LIMIT 1`,
  );
  if (verified === null) return null;
  const now = standingCheck(kernel, claim, kernel.start.origin(), kernel.team());
  if (now?.verdict === "verified") return null;
  const begun = whole(verified, "begun");
  const first = kernel.one(
    sql`SELECT at FROM ${CHECKS} WHERE claim = ${claim.place} AND begun > ${begun} ORDER BY begun LIMIT 1`,
  );
  const lapse = lapseOf(text(verified, "at") as Instant);
  const next = first === null ? null : (text(first, "at") as Instant);
  // A verdict that is of another address or slug than the copy has now, with none made since: the file it found is of
  // that other one.
  const why = now === null ? movedWhy(kernel, claim.place) : reasonOf(now);
  return {
    // Each time it is lost is an occurrence of its own, told by the check that had last verified it.
    key: `${claim.place}-${begun}`,
    host: claim.host,
    why,
    // The verdict had lapsed already where the check after it came too late.
    since: next === null ? (now === null ? null : lapse) : compareInstants(lapse, next) < 0 ? lapse : next,
  };
}

const reasonOf = (check: DomainCheck): DomainItemCode => ("why" in check ? check.why : "not_checked");
function movedWhy(kernel: Kernel, claim: number): DomainItemCode {
  const origin = kernel.start.origin();
  if (origin === null) return "no_origin";
  if (kernel.team() === null) return "no_team";
  return checksOf(kernel, claim, 1)[0]?.address === origin ? "other_team" : "other_address";
}

function itemOf({ key, host, why, since }: Lost): Item<DomainItemCode> {
  const subject = { kind: "team_domain", id: host };
  return {
    kind: DOMAIN_LOST,
    key,
    subject: { ...subject, title: host },
    instances: [],
    // canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
    case: "installation",
    summary: { code: "domain_no_longer_shown", values: { host } },
    detail: { code: why, values: { host } },
    basis: { rests: [subject], derivation: null },
    door: null,
    options: [
      { op: checkDomain, on: null },
      { op: claimDomain, on: null },
    ],
    raised: since === null ? { at: null, why } : { at: since },
    deadline: null,
    addressed: [{ to: "administrators" }],
  };
}

export const domainItems = (kernel: Kernel): ItemProducerSpec => ({
  name: "public_domain",
  raises: PUBLIC_READ_ITEMS,
  read: async (ctx, after) => {
    const found = ctx.sight.administers && after === null ? lost(kernel) : null;
    return accept({ items: found === null ? [] : [itemOf(found)], next: null });
  },
});
