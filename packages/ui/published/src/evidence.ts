// The documents and accounts a case rests on: what each is, how faithfully it was obtained, who vouches for it, where it
// came from, and how it travels with the case.

import { codeWord } from "@civicsmith/edge-words";
import type { Material } from "@civicsmith/slice-case-facts";
import type { Withholding } from "@civicsmith/slice-public-docket";
import {
  called,
  empty,
  grade,
  layout,
  link,
  list,
  type Phrase,
  paragraph,
  said,
  strong,
  tag,
  together,
  toKeep,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { fileAt } from "./addresses.ts";
import { any, each, isWithheld, type Partly, seen, told } from "./facts.ts";
import type { Held } from "./findings.ts";
import { coded, credited, joined, layer, line, named, plain, quoted, sentences, when } from "./parts.ts";

/** A fact by its name, on a line of its own. */
const fact = (name: Phrase, ...value: readonly ViewPart[]): View => paragraph(named(name, ...value));

const paragraphOf = (...all: readonly ViewPart[]): View => paragraph(line(...all));

/** A draft's evidence may lack how an unnamed source knows, which no owner has said yet. */
type Shown = Exclude<Partly<Material>, Withholding>;
type Documented = Exclude<Shown, { readonly is: "observation" }>;
const isDocument = (held: Shown): held is Documented => held.is !== "observation";

/** Who vouches for it, and whether an order withholds any of that, so that what isn't seen here can't be said to lack. */
function vouchers({ attestations }: Shown): { readonly by: readonly string[]; readonly untold: boolean } {
  const given = told(attestations as readonly Partly<{ by: string }>[] | Withholding);
  return {
    by: (given ?? []).flatMap((one) => (isWithheld(one) ? [] : [one.by as string])),
    untold: given === null || given.some(isWithheld),
  };
}
const vouchersUntold = (): View => undetermined(said("screen.published.vouchers-untold"));

/** What is asked to vouch for a copy and is lacking: a timestamp of every document, and a public archive's copy of one
 *  that came from an address. `null` where nothing is seen to lack and an order withholds what could tell. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
function lacking(held: Documented): readonly Phrase[] | null {
  const { by, untold } = vouchers(held);
  const [stamped, archived] = [by.includes("timestamp"), by.includes("archive")];
  if (untold && !(stamped && (archived || held.origin === null))) return null;
  if (stamped && !archived && isWithheld(held.origin)) return null;
  return [
    ...(stamped ? [] : (["screen.published.lacks-timestamp"] as const)),
    ...(held.origin === null || isWithheld(held.origin) || archived
      ? []
      : (["screen.published.lacks-archive"] as const)),
  ];
}

/** A document's capture grade, and whether anybody but the team vouches for its copy. */
// canon:jnt858 — A co-attested Grade B is sufficient to publish
export const gradeOfCopy = (held: Documented): View => {
  const lacks = lacking(held);
  return line(
    seen(held.captureGrade, (letter) =>
      letter === null
        ? undetermined(said("screen.published.grade-untold"))
        : grade({ scale: "capture", letter: letter as "A" }),
    ),
    lacks === null
      ? vouchersUntold()
      : lacks.length === 0
        ? tag("screen.published.co-attested", { as: "good" })
        : tag("screen.published.self-attested", { as: "attention" }),
  );
};

/** Who relies on a document though its copy is self-attested only, and why. */
const reliedOnAnyway = (held: Documented): ViewPart => {
  const lacks = lacking(held);
  if (lacks !== null && lacks.length === 0) return null;
  return together(
    paragraph(lacks === null ? vouchersUntold() : joined(lacks.map(said), " ")),
    seen(held.selfAttested as Partly<{ by: never; reason: string; at?: string; day?: string }> | null, (owner) =>
      owner === null
        ? null
        : together(
            layout("small", said("screen.published.self-attested-by"), called(" "), credited(owner.by)),
            paragraph(quoted(owner.reason)),
            layout("small", when((owner.at ?? owner.day ?? "") as Partly<never>)),
          ),
    ),
  );
};

/** Whether anything that doesn't come from the source supports a finding that rests on their material; `null` where
 *  nothing is seen to, and part of what the findings rest on isn't shown. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
function supportedApart({ chain }: Held, sha256: string | null): boolean | null {
  let untold = chain === null || isWithheld(chain) || sha256 === null;
  /** What may be told of a part, noting where it may not. */
  const seenOf = (part: unknown): Readonly<Record<string, unknown>> => {
    untold ||= isWithheld(part);
    return isWithheld(part) ? {} : ((part ?? {}) as Readonly<Record<string, unknown>>);
  };
  const partsOf = (part: unknown): readonly unknown[] => {
    const held = seenOf(part);
    return Array.isArray(held) ? held : [];
  };
  const supported = partsOf(chain).some((finding) =>
    partsOf(seenOf(finding).legs).some((one) => {
      const leg = seenOf(one);
      const { capture } = seenOf(leg.version);
      if (isWithheld(capture)) untold = true;
      return capture === sha256 && sha256 !== null && partsOf(seenOf(leg.facts).independentOf).length > 0;
    }),
  );
  return supported || (untold ? null : false);
}

/** Where material came from: from whom, as far as they may be named, and why. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
function sourceOf(facts: Held, held: Shown): ViewPart {
  return seen(held.source, (source) => {
    if (source === null) return null;
    if ("named" in source)
      return fact(
        "screen.published.source",
        sentences(
          plain(source.named),
          seen(source.basis, (basis) => said(codeWord("case-facts", basis as "consent"))),
          "citation" in source ? plain(source.citation) : null,
        ),
      );
    const given = told(held.attestations as readonly Partly<{ knowsSource?: boolean }>[] | Withholding);
    const vouched = given?.some((one) => !isWithheld(one) && one.knowsSource === true) ?? false;
    const vouchedUntold = given === null || given.some((one) => isWithheld(one) || isWithheld(one.knowsSource));
    const apart = supportedApart(facts, told(held.sha256) as string | null);
    const { by, untold } = vouchers(held);
    return together(
      // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
      fact("screen.published.source", strong(said("screen.published.unnamed")), called(". "), quoted(source.reason)),
      paragraph(
        seen(source.knows as Partly<{ words: string } | { notSafeToSay: true }> | null, (knows) =>
          knows === null
            ? undetermined(said("screen.published.knows-unstated"))
            : "words" in knows
              ? fact("screen.published.knows", quoted(knows.words))
              : said("screen.published.knows-unsafe"),
        ),
      ),
      paragraph(
        vouched
          ? said("screen.published.vouched")
          : vouchedUntold
            ? undetermined(said("screen.published.vouched-untold"))
            : said("screen.published.vouched-not"),
      ),
      paragraph(
        apart === null
          ? undetermined(said("screen.published.supported-apart-untold"))
          : said(apart ? "screen.published.supported-apart" : "screen.published.supported-apart-not"),
      ),
      "genuine" in source
        ? seen(source.genuine, (shown) =>
            shown === null
              ? paragraph(said("screen.published.genuine-not"))
              : fact(
                  "screen.published.genuine",
                  plain(shown.who),
                  called(" "),
                  said(codeWord("case-facts", (told(shown.by as string) ?? "other") as "issuer")),
                  called(". "),
                  quoted(shown.how),
                ),
          )
        : null,
      "receipts" in source && any(source.receipts)
        ? together(
            layout("small", said("screen.published.receipts")),
            list(each(source.receipts, ({ fingerprint, day: came }) => line(coded(fingerprint), when(came)))),
          )
        : null,
      // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
      "earlierTimestamp" in held
        ? together(
            by.includes("timestamp")
              ? null
              : paragraph(untold ? vouchersUntold() : said("screen.published.no-timestamp")),
            held.earlierTimestamp === "left_out" ? paragraph(said("screen.published.earlier-left-out")) : null,
          )
        : null,
    );
  });
}

/** Who vouches for it, a line for each. A signed account can be taken away and checked with the document alone. */
const vouchedBy = ({ attestations }: Shown): View =>
  layout(
    "stack",
    ...each(attestations as readonly Partly<Record<string, unknown>>[] | Withholding, (given) => {
      const one = given as Readonly<Record<string, never>> & { readonly by: "member" };
      const signed = one.signed as Partly<{ statement: string; signature: string }> | null | undefined;
      return together(
        paragraphOf(
          "credit" in one ? credited(one.credit) : said(codeWord("case-facts", one.by)),
          "authority" in one ? plain(one.authority) : null,
          "locator" in one ? coded(one.locator) : null,
          "at" in one ? when(one.at) : "day" in one ? when(one.day) : null,
        ),
        signed == null
          ? null
          : seen(signed, ({ statement, signature }) =>
              together(
                paragraph(quoted(statement)),
                seen(signature, (text) => toKeep({ text: text as string, file: "account.sig", shown: false })),
              ),
            ),
        "token" in one
          ? seen(one.token as Partly<string>, (token) => link(fileAt(token as string), said("screen.published.token")))
          : null,
      );
    }),
  );

const custodyOf = ({ custody }: Shown): View =>
  list(
    each(custody as readonly Partly<{ who: never; did: string; at?: string | null; day?: string | null }>[], (hop) => {
      if (isWithheld(hop)) return called("");
      const at = hop.at ?? hop.day ?? null;
      return line(
        seen(hop.who as Partly<{ named: string } | { member: never } | "unrecorded">, (who) =>
          typeof who === "string"
            ? undetermined(said("screen.published.custody-untold"))
            : "named" in who
              ? plain(who.named)
              : "member" in who
                ? credited(who.member)
                : said("screen.published.unnamed"),
        ),
        plain(hop.did),
        at === null ? said("screen.published.no-date") : when(at as never),
      );
    }),
  );

/** The documents destroyed alone in an edition that stays, each by the fingerprint its text states: what the reader is
 *  told in its place. */
export type Destroyed = ReadonlyMap<string, View>;
const NONE_DESTROYED: Destroyed = new Map();

/** How it travels with the case, and the way to the file where one does and wasn't destroyed. */
const travelsAs = ({ travels, sha256 }: Shown, isDestroyed: boolean): ViewPart =>
  seen(travels, (held) => {
    const is = said(codeWord("case-facts", held.as));
    const file = (at: Partly<string>): ViewPart =>
      isDestroyed
        ? null
        : seen(at, (digest) =>
            link(fileAt(digest as string), withIcon("document", said("screen.published.open-file"))),
          );
    if (held.as === "whole") return together(paragraph(is), layout("links", file(sha256)));
    if ("copy" in held)
      return together(
        paragraph(is),
        "leftOut" in held && any(held.leftOut) ? layout("small", said("screen.published.copy-leaves-out")) : null,
        layout("links", file(held.copy)),
      );
    if ("rows" in held)
      return together(
        paragraph(is),
        ...each(held.rows, (extract) =>
          layout(
            "box",
            seen(extract.register, ({ name, source }) => line(strong(plain(name)), plain(source))),
            namesWithoutKeys(extract.cells as never),
            // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
            seen(extract.useLimit, (limit) =>
              limit === null ? null : layout("small", plain(limit.law), called(": "), quoted(limit.words)),
            ),
          ),
        ),
      );
    if ("howToRead" in held)
      return together(paragraph(is), layout("small", line(plain(held.citedAs), quoted(held.howToRead))));
    return paragraph(is);
  });
/** A register's row, each cell under its own heading, which is the register's word and none of Civicsmith's. */
const namesWithoutKeys = (cells: readonly { heading: string; written: string | null }[] | Withholding): View =>
  list(
    each(cells as readonly { heading: Partly<string>; written: Partly<string | null> }[], (cell) =>
      together(
        strong(plain(cell.heading)),
        called(": "),
        seen(cell.written, (text) => (text === null ? said("screen.published.cell-left-out") : called(text as string))),
      ),
    ),
  );

/** One document or account, with all that is told of it in a layer beneath. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
const materialOne = (facts: Held, held: Shown, at: number, printing: boolean, destroyed: Destroyed): View => {
  const note = destroyed.get((told(held.sha256) as string | null) ?? "") ?? null;
  return layout(
    "box",
    strong(seen(held.title, (title) => (title === null ? said("screen.published.untitled") : called(title as string)))),
    paragraph(line(said(codeWord("case-facts", held.is)), isDocument(held) ? gradeOfCopy(held) : null)),
    note,
    layer(
      printing,
      `material-${at}`,
      "screen.published.about-document",
      sourceOf(facts, held),
      isDocument(held) && "genuine" in ((told(held.source as never) ?? {}) as object) ? countsLower(held) : null,
      isDocument(held) ? reliedOnAnyway(held) : null,
      isDocument(held)
        ? seen(held.author, (author) =>
            fact(
              "screen.published.author",
              "named" in author
                ? plain(author.named)
                : "withheld" in author
                  ? said("screen.published.unnamed")
                  : undetermined(quoted(author.basis)),
            ),
          )
        : null,
      held.origin === null ? null : fact("screen.published.origin", coded(held.origin as Partly<string>)),
      held.archivedCopy === null ? null : fact("screen.published.archived", coded(held.archivedCopy as Partly<string>)),
      strong(said("screen.published.vouchers")),
      vouchedBy(held),
      strong(said("screen.published.custody")),
      custodyOf(held),
      isDocument(held) && any(held.releases)
        ? together(
            strong(said("screen.published.released")),
            list(
              each(held.releases, (release) =>
                line(
                  when(release.day),
                  seen(release.how, (how) => said(codeWord("case-facts", how as "members"))),
                ),
              ),
            ),
          )
        : null,
      isDocument(held) && any(held.leftVisible)
        ? together(...each(held.leftVisible, ({ reason }) => fact("screen.published.left-visible", quoted(reason))))
        : null,
      travelsAs(held, note !== null),
      layout(
        "small",
        fact(
          isDocument(held) && held.sealed === true
            ? "screen.published.fingerprint-sealed"
            : "screen.published.fingerprint",
          coded(held.sha256),
        ),
      ),
    ),
  );
};
/** That a document counts a letter lower, where its source isn't named and nothing else shows it to be genuine. */
const countsLower = (held: Documented): ViewPart => {
  const source = told(held.source as Partly<{ genuine: unknown }>);
  return source !== null && source.genuine === null ? layout("small", said("screen.published.counts-lower")) : null;
};

/** Everything the case rests on. */
export const evidenceOf = (
  facts: Held & { readonly materials: NonNullable<Held["materials"]> },
  printing: boolean,
  destroyed: Destroyed = NONE_DESTROYED,
): View =>
  any(facts.materials)
    ? together(
        layout("note", said("screen.published.evidence-claims")),
        ...each(facts.materials, (held, at) => materialOne(facts, held as Shown, at, printing, destroyed)),
      )
    : empty("screen.published.evidence-none");
