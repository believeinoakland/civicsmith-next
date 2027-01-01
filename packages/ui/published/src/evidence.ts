// The documents and accounts a case rests on: what each is, how faithfully it was obtained, who vouches for it, where it
// came from, and how it travels with the case.

import { codeWord } from "@civicsmith/edge-words";
import type { HowTheyKnow, Material, RegisterExtract } from "@civicsmith/slice-case-facts";
import {
  called,
  empty,
  grade,
  identifier,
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
  written,
} from "@civicsmith/ui-shell";
import { fileAt } from "./addresses.ts";
import { fileOf } from "./cites.ts";
import type { Held } from "./findings.ts";
import { credited, joined, layer, line, named, sentences, when } from "./parts.ts";

/** A fact by its name, on a line of its own. */
const fact = (name: Phrase, ...value: readonly ViewPart[]): View => paragraph(named(name, ...value));

const paragraphOf = (...all: readonly ViewPart[]): View => paragraph(line(...all));

type Documented = Exclude<Material, { readonly is: "observation" }>;
const isDocument = (held: Material): held is Documented => held.is !== "observation";

/** Who vouches for it, by what they are. */
const vouchers = ({ attestations }: Material): readonly string[] => attestations.map(({ by }) => by);

/** Whether it was cut from an archive file that came from an address, whose public copy stands for its own. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
const isCutFromServed = (held: Material): boolean => "cutFromServed" in held && held.cutFromServed;

/** What is asked to vouch for a copy and is lacking: a timestamp of every document, and a public archive's copy of one
 *  that came from an address, itself or in an archive file it was cut from. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
function lacking(held: Documented): readonly Phrase[] {
  const by = vouchers(held);
  const isServed = held.origin !== null || isCutFromServed(held);
  return [
    ...(by.includes("timestamp") ? [] : (["screen.published.lacks-timestamp"] as const)),
    ...(!isServed || by.includes("archive") ? [] : (["screen.published.lacks-archive"] as const)),
  ];
}

/** A document's capture grade, and whether anybody but the team vouches for its copy. */
// canon:jnt858 — A co-attested Grade B is sufficient to publish
export const gradeOfCopy = (held: Documented): View =>
  line(
    held.captureGrade === null
      ? undetermined(said("screen.published.grade-untold"))
      : grade({ scale: "capture", letter: held.captureGrade }),
    lacking(held).length === 0
      ? tag("screen.published.co-attested", { as: "good" })
      : tag("screen.published.self-attested", { as: "attention" }),
  );

/** Who relies on a document though its copy is self-attested only, and why. */
const reliedOnAnyway = (held: Documented): ViewPart => {
  const lacks = lacking(held);
  if (lacks.length === 0) return null;
  const { selfAttested: owner } = held;
  return together(
    paragraph(joined(lacks.map(said), " ")),
    owner === null
      ? null
      : together(
          layout("small", said("screen.published.self-attested-by"), called(" "), credited(owner.by)),
          paragraph(named("screen.published.reason", written(owner.reason))),
          layout("small", when("at" in owner ? owner.at : owner.day)),
        ),
  );
};

/** Whether anything that doesn't come from the source supports a finding that rests on their material; `null` for a
 *  draft whose findings aren't drawn. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
const supportedApart = ({ chain }: Held, sha256: string): boolean | null =>
  chain?.some(({ legs }) =>
    legs.some(
      (leg) =>
        "version" in leg &&
        leg.version !== "undetermined" &&
        leg.version.capture === sha256 &&
        leg.facts.independentOf.length > 0,
    ),
  ) ?? null;

/** Where material came from: from whom, as far as they may be named, and why. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
function sourceOf(facts: Held, held: Material): ViewPart {
  const { source } = held;
  if (source === null) return null;
  if ("named" in source)
    return fact(
      "screen.published.source",
      sentences(
        called(source.named),
        said(codeWord("case-facts", source.basis)),
        "citation" in source ? called(source.citation) : null,
      ),
    );
  // An owner may not have said yet of a draft how an unnamed source knows.
  const knows: HowTheyKnow | null = source.knows;
  const vouched = held.attestations.some((one) => "knowsSource" in one && one.knowsSource);
  const apart = supportedApart(facts, held.sha256);
  return together(
    // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
    fact(
      "screen.published.source",
      strong(said("screen.published.unnamed")),
      called(". "),
      named("screen.published.reason", written(source.reason)),
    ),
    paragraph(
      knows === null
        ? undetermined(said("screen.published.knows-unstated"))
        : "words" in knows
          ? fact("screen.published.knows", written(knows.words))
          : said("screen.published.knows-unsafe"),
    ),
    paragraph(said(vouched ? "screen.published.vouched" : "screen.published.vouched-not")),
    paragraph(
      apart === null
        ? undetermined(said("screen.published.supported-apart-untold"))
        : said(apart ? "screen.published.supported-apart" : "screen.published.supported-apart-not"),
    ),
    !("genuine" in source)
      ? null
      : source.genuine === null
        ? paragraph(said("screen.published.genuine-not"))
        : fact(
            "screen.published.genuine",
            called(source.genuine.who),
            called(" "),
            said(codeWord("case-facts", source.genuine.by)),
            called(". "),
            written(source.genuine.how),
          ),
    "receipts" in source && source.receipts.length > 0
      ? together(
          layout("small", said("screen.published.receipts")),
          list(source.receipts.map(({ fingerprint, day: came }) => line(identifier(fingerprint), when(came)))),
        )
      : null,
    // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
    "earlierTimestamp" in held
      ? together(
          vouchers(held).includes("timestamp") ? null : paragraph(said("screen.published.no-timestamp")),
          held.earlierTimestamp === "left_out" ? paragraph(said("screen.published.earlier-left-out")) : null,
        )
      : null,
  );
}

/** Who vouches for it, a line for each. A signed account can be taken away and checked with the document alone; and a
 *  timestamp of the archive file that it was taken from, which is said to be that, with that file where it can be opened. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
const vouchedBy = ({ attestations }: Material, opens: boolean, archive: string | null): View =>
  layout(
    "stack",
    ...attestations.map((one) =>
      together(
        paragraphOf(
          "credit" in one ? credited(one.credit) : said(codeWord("case-facts", one.by)),
          "authority" in one ? called(one.authority) : null,
          "locator" in one ? identifier(one.locator) : null,
          "at" in one ? when(one.at) : "day" in one ? when(one.day) : null,
        ),
        "signed" in one && one.signed !== null
          ? together(
              paragraph(written(one.signed.statement)),
              toKeep({ text: one.signed.signature, file: "account.sig", shown: false }),
            )
          : null,
        "over" in one ? layout("small", said("screen.published.timestamp-of-archive")) : null,
        opens && "token" in one ? link(fileAt(one.token), said("screen.published.token")) : null,
        opens && "over" in one && archive !== null
          ? link(fileAt(archive), said("screen.published.archive-file"))
          : null,
      ),
    ),
  );

const custodyOf = ({ custody }: Material): View =>
  list(
    custody.map((hop) => {
      const { who, did } = hop;
      const at = "at" in hop ? hop.at : hop.day;
      return line(
        who === "unrecorded"
          ? undetermined(said("screen.published.custody-untold"))
          : "named" in who
            ? called(who.named)
            : "member" in who
              ? credited(who.member)
              : said("screen.published.unnamed"),
        called(did),
        at === null ? said("screen.published.no-date") : when(at),
      );
    }),
  );

/** The documents destroyed alone in an edition that stays, each by its place in the edition's list of them: what the
 *  reader is told there. A draft has none, and none of its files can be opened: nothing of it is published. */
export type Gone = ReadonlyMap<number, View> | "draft";

/** What was done to a photo, beside the copy that is shown of it. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export const photoLabel = (covered: boolean): Phrase =>
  covered ? "screen.published.photo-covered" : "screen.published.photo-as-taken";

/** How it travels with the case, and the way to its file, where one can be opened. */
const travelsAs = (material: Material, opens: boolean): View => {
  const { travels: held } = material;
  const is = paragraph(said(codeWord("case-facts", held.as)));
  const at = opens ? fileOf(material) : null;
  const file = at === null ? null : layout("links", link(at, withIcon("document", said("screen.published.open-file"))));
  if ("leftOut" in held)
    return together(
      is,
      held.leftOut.length > 0 ? layout("small", said("screen.published.copy-leaves-out")) : null,
      file,
    );
  // canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
  if ("pixels" in held) return together(layout("small", said(photoLabel(held.covered))), file);
  if ("rows" in held) return together(is, ...held.rows.map(rowOf));
  if ("howToRead" in held) return together(is, layout("small", line(called(held.citedAs), written(held.howToRead))));
  return together(is, file);
};
/** A register's row, each cell under its own heading, which is the register's word and none of Civicsmith's. */
const rowOf = ({ register, cells, useLimit }: RegisterExtract): View =>
  layout(
    "box",
    line(strong(called(register.name)), called(register.source)),
    list(
      cells.map(({ heading, written: text }) =>
        together(
          strong(called(heading)),
          called(": "),
          text === null ? said("screen.published.cell-left-out") : called(text),
        ),
      ),
    ),
    // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
    useLimit === null ? null : layout("small", called(useLimit.law), called(": "), written(useLimit.words)),
  );

/** The archive file that goes with a document, by its digest; `null` for none, and once it was destroyed, as it is with
 *  each document that came in it. */
const archiveWith = ({ materials }: { readonly materials: readonly Material[] }, held: Material, gone: Gone) => {
  const archive = held.travels.as === "whole" ? held.travels.container : null;
  const isDestroyed = (one: Material, at: number): boolean =>
    gone !== "draft" &&
    gone.has(at) &&
    (one.sha256 === archive || (one.travels.as === "whole" && one.travels.container === archive));
  return archive === null || materials.some(isDestroyed) ? null : archive;
};

/** One document or account, with all that is told of it in a layer beneath. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
const materialOne = (
  facts: Held,
  held: Material,
  at: number,
  printing: boolean,
  gone: Gone,
  resting: ViewPart,
  archive: string | null,
): View => {
  const note = gone === "draft" ? null : (gone.get(at) ?? null);
  return layout(
    "box",
    strong(held.title === null ? said("screen.published.untitled") : called(held.title)),
    paragraph(line(said(codeWord("case-facts", held.is)), isDocument(held) ? gradeOfCopy(held) : null)),
    note,
    resting === null ? null : fact("screen.published.rule-rests", resting),
    layer(
      printing,
      `material-${at}`,
      "screen.published.about-document",
      sourceOf(facts, held),
      isDocument(held) ? countsLower(held) : null,
      isDocument(held) ? reliedOnAnyway(held) : null,
      isDocument(held) ? authorOf(held) : null,
      held.origin === null ? null : fact("screen.published.origin", identifier(held.origin)),
      isCutFromServed(held) ? paragraph(said("screen.published.cut-from-served")) : null,
      held.archivedCopy === null ? null : fact("screen.published.archived", identifier(held.archivedCopy)),
      strong(said("screen.published.vouchers")),
      vouchedBy(held, gone !== "draft", archive),
      strong(said("screen.published.custody")),
      custodyOf(held),
      isDocument(held) && held.releases.length > 0
        ? together(
            strong(said("screen.published.released")),
            list(held.releases.map(({ day, how }) => line(when(day), said(codeWord("case-facts", how))))),
          )
        : null,
      travelsAs(held, gone !== "draft" && note === null),
      // Whoever reads the case before it is signed sees that more goes out than the document.
      archive === null ? null : layout("small", said("screen.published.archive-goes")),
      layout(
        "small",
        fact(
          isDocument(held) && held.sealed ? "screen.published.fingerprint-sealed" : "screen.published.fingerprint",
          identifier(held.sha256),
        ),
      ),
    ),
  );
};
const authorOf = ({ author }: Documented): View =>
  fact(
    "screen.published.author",
    "named" in author
      ? called(author.named)
      : "withheld" in author
        ? said("screen.published.unnamed")
        : undetermined(written(author.basis)),
  );
/** That a document counts a letter lower, where its source isn't named and nothing else shows it to be genuine. */
const countsLower = ({ source }: Documented): ViewPart =>
  "genuine" in source && source.genuine === null ? layout("small", said("screen.published.counts-lower")) : null;

/** Everything the case rests on. `restingOn` names the rules of which what Civicsmith states rests on a document. */
export const evidenceOf = (
  facts: Held & { readonly materials: readonly Material[] },
  printing: boolean,
  gone: Gone,
  restingOn: (sha256: string) => ViewPart,
): View =>
  facts.materials.length === 0
    ? empty("screen.published.evidence-none")
    : together(
        layout("note", said("screen.published.evidence-claims")),
        ...facts.materials.map((held, at) =>
          materialOne(facts, held, at, printing, gone, restingOn(held.sha256), archiveWith(facts, held, gone)),
        ),
      );
