// What a reader checks for themselves: the signature of the case, and whether a file they hold is one of its own. Both
// are worked out in the reader's browser. The checker, which needs nothing of this team, is led to beside them.

import { codeWord } from "@civicsmith/edge-words";
import { caseRatifyStatement, sha256Hex, verifySshsig } from "@civicsmith/found-signatures";
import type { CasePage, CheckerPage, FingerprintPage } from "@civicsmith/slice-public-read";
import {
  called,
  checked,
  field,
  form,
  identifier,
  layout,
  link,
  list,
  moment,
  facts as namesWithValues,
  type Phrase,
  paragraph,
  press,
  type Reading,
  said,
  section,
  state,
  strong,
  together,
  toKeep,
  turnedAway,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import {
  CHECKER_PROGRAM,
  completeAddress,
  docketAddress,
  editionAddress,
  entryAddress,
  fileAt,
  KEYS_FILE,
  specificationAt,
} from "./addresses.ts";
import { documentCalled, findingCalled } from "./cites.ts";
import { type Facts, told, withheldBy } from "./facts.ts";
import { credited, deletedBy, isGiven, joined, line, named, sentences } from "./parts.ts";

const hexOf = (bytes: ArrayBuffer): string =>
  [...new Uint8Array(bytes)].map((one) => one.toString(16).padStart(2, "0")).join("");
/** The digest of a file's bytes, worked out in the browser: the file itself goes nowhere. */
export const digestOf = async (bytes: BufferSource): Promise<string> =>
  hexOf(await crypto.subtle.digest("SHA-256", bytes));

/** What came of checking the signature: it fits; the text here is not the one the edition's digest is of; the signature
 *  doesn't fit; or this browser couldn't tell, which says nothing of the case. */
export type SignatureCheck = "fits" | "text_differs" | "does_not_fit" | "cannot_tell";

/** The signature over the case itself, where the page gives it. */
const signatureOf = ({ signatures }: CasePage) =>
  isGiven(signatures)
    ? (signatures.flatMap((one) => (isGiven(one) && one.over === "case" ? [one] : []))[0] ?? null)
    : null;

/** Checks that the text here has the edition's digest, that the statement signed names this case, this edition and that
 *  digest, and that the signature over it is by the edition's key. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export async function checkSignature(page: CasePage): Promise<SignatureCheck> {
  const { edition } = page;
  const signed = signatureOf(page);
  if (edition.document.shown !== "whole" || signed === null || signed.signature === null) return "cannot_tell";
  try {
    const encoded = new TextEncoder();
    const digest = sha256Hex(await digestOf(encoded.encode(edition.document.text)));
    if (digest === null || digest !== (edition.sha256 as string)) return "text_differs";
    const statement = caseRatifyStatement(edition.case, edition.edition, digest);
    if (new TextDecoder().decode(statement) !== signed.statement) return "does_not_fit";
    const came = await verifySshsig(signed.signature, statement, signed.namespace, [edition.key]);
    return came.ok ? "fits" : came.code === "crypto-unavailable" ? "cannot_tell" : "does_not_fit";
  } catch {
    return "cannot_tell";
  }
}

const CAME: Readonly<Record<SignatureCheck, Phrase>> = {
  fits: "screen.published.signature-fits",
  text_differs: "screen.published.signature-text-differs",
  does_not_fit: "screen.published.signature-not",
  cannot_tell: "screen.published.signature-cannot",
};

/** How to check the case with nothing of this team's: the release's own address first, since a team being checked could
 *  serve another program, then this team's copy. */
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
const withChecker = (reading: Reading<CheckerPage>): View =>
  state(reading, ({ program, formats, sealFormats }) =>
    together(
      paragraph(said("screen.published.checker-says")),
      list([
        named("screen.published.checker-released", link(program.releasedAt, identifier(program.releasedAt))),
        named("screen.published.checker-digest", identifier(program.sha256)),
        named("screen.published.checker-runs", called(`${program.runs.runtime} ${program.runs.from}`)),
        link(CHECKER_PROGRAM, said("screen.published.checker-copy")),
        ...[...formats, ...sealFormats].map((format) =>
          together(
            link(specificationAt(format), said("screen.published.specification")),
            called(" "),
            identifier(format),
          ),
        ),
      ]),
    ),
  );

/** Who signed the case, by whose session it was delivered, and what anyone needs to check that. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export function signatureSection(
  page: CasePage,
  facts: Facts | null,
  checker: Reading<CheckerPage>,
  came: SignatureCheck | null,
): View {
  const { edition } = page;
  const signed = signatureOf(page);
  return section(
    "screen.published.signature",
    together(
      namesWithValues([
        ...(facts === null ? [] : [["screen.published.signed-by", credited(facts.publisher)] as const]),
        ["screen.published.delivered", said(codeWord("public-docket", edition.delivered))],
        ["screen.published.signing-key", identifier(edition.key)],
        ["screen.published.text-digest", identifier(edition.sha256)],
      ]),
      isGiven(page.signatures)
        ? signed === null || signed.signature === null
          ? layout("note", said("screen.published.signature-withheld"))
          : together(
              paragraph(strong(said("screen.published.statement"))),
              toKeep({ text: signed.statement, file: "statement.txt", shown: false }),
              paragraph(strong(said("screen.published.signature-itself"))),
              toKeep({ text: signed.signature, file: "statement.txt.sig", shown: false }),
              layout("links", link(KEYS_FILE, said("screen.published.keys-file"))),
            )
        : "withheld" in page.signatures
          ? withheldBy(page.signatures.withheld)
          : deletedBy(page.signatures.deleted),
      came === null
        ? null
        : came === "fits"
          ? checked(true, said(CAME.fits))
          : came === "cannot_tell"
            ? layout("note", said(CAME.cannot_tell))
            : checked(false, said(CAME[came])),
      withChecker(checker),
    ),
    { means: "screen.published.signature-means" },
  );
}

/** The button that checks it, here and now. */
export const checkButton = (page: CasePage, answer: (came: SignatureCheck) => void): View =>
  press({
    label: "screen.published.check-signature",
    means: "screen.published.check-signature-means",
    icon: "signed",
    does: async () => answer(await checkSignature(page)),
  });

/** The files of the edition, to take away: the complete edition, and the case file's parts; and the files that a check
 *  of these will miss, since they were deleted from it, each with the entry that says why. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const filesOf = ({ edition, caseFile }: CasePage): View =>
  isGiven(caseFile)
    ? together(
        layout(
          "links",
          link(completeAddress(edition.case, edition.edition), withIcon("document", said("screen.published.complete"))),
          ...(caseFile.archives.state === "written"
            ? caseFile.archives.parts.map(({ sha256 }, at, all) =>
                link(
                  fileAt(sha256),
                  withIcon(
                    "document",
                    said({ key: "screen.published.case-file", values: { n: at + 1, all: all.length } }),
                  ),
                ),
              )
            : []),
        ),
        // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
        caseFile.archives.state === "written"
          ? null
          : layout(
              "note",
              said(
                caseFile.archives.state === "being_written"
                  ? "screen.published.case-file-coming"
                  : "screen.published.case-file-stopped",
              ),
            ),
        caseFile.filesDeleted.length === 0
          ? null
          : layout(
              "stack",
              layout("note", said("screen.published.files-deleted")),
              list(
                caseFile.filesDeleted.map(({ path, by }) =>
                  line(
                    typeof path === "string" ? identifier(path) : withheldBy(path.withheld),
                    link(entryAddress(by), said("screen.published.deleted-why")),
                  ),
                ),
              ),
            ),
      )
    : deletedBy(caseFile.deleted);

// ---- a file somebody holds ----

const DIGEST = /^[0-9a-f]{64}$/;
/** What the reader gave to be checked: its digest, or why there is none. */
export type HeldFile = { readonly sha256: string } | { readonly missing: Phrase };

/** Where in the case a document of that digest stands, and the findings that rest on it. */
function restingOn(facts: Facts, sha256: string): ViewPart {
  const materials = told(facts.materials) ?? [];
  const found = materials.flatMap((one) => {
    const held = told(one) as Readonly<Record<string, unknown>> | null;
    const travels = held === null ? null : (told(held.travels) as { readonly copy?: unknown } | null);
    return held !== null && (held.sha256 === sha256 || travels?.copy === sha256) ? [String(held.sha256)] : [];
  })[0];
  if (found === undefined) return null;
  const findings = (told(facts.chain) ?? []).flatMap((one) => {
    const held = told(one) as { readonly key?: unknown; readonly legs?: unknown } | null;
    const legs = (told(held?.legs ?? []) ?? []) as readonly { readonly version?: { readonly capture?: unknown } }[];
    return Array.isArray(legs) && legs.some((leg) => leg.version?.capture === found) && typeof held?.key === "string"
      ? [held.key]
      : [];
  });
  return together(
    called(" "),
    documentCalled(facts, found),
    findings.length === 0
      ? null
      : together(
          called(" ("),
          joined(
            findings.map((key) => findingCalled(facts, key)),
            ", ",
          ),
          called(")"),
        ),
  );
}

type Place = Extract<FingerprintPage, { readonly found: "published" }>["places"][number];
/** Where in an edition a file is, where nothing the case says of its documents tells it. */
function placeOf(one: Extract<Place, { readonly at: unknown }>): ViewPart {
  if ("sealOf" in one) return line(said("screen.published.file-seal"), identifier(one.sealOf));
  if ("archive" in one) return said({ key: "screen.published.file-archive", values: { n: one.archive } });
  if (!("path" in one)) return null;
  return typeof one.path === "string" ? identifier(one.path) : withheldBy(one.path.withheld);
}

/** Whether the team published it, and whether it is this edition's: never that it is true, nor that a file not
 *  published is at fault. */
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
const answerOf = ({ edition }: CasePage, facts: Facts | null, page: FingerprintPage): ViewPart => {
  if (page.found === "withheld") return withheldBy(page.by);
  if (page.found === "not_published")
    return layout(
      "note",
      sentences(
        said("screen.published.file-not-published"),
        page.putBackAt === null
          ? null
          : together(said("screen.published.file-put-back"), called(" "), moment(page.putBackAt), called(".")),
      ),
    );
  const here = page.places.filter(
    (one) => "at" in one && one.at.case === edition.case && one.at.edition === edition.edition,
  );
  const held = here.filter((one) => !("fingerprintOnly" in one || "deletedBy" in one));
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  const gone = here.flatMap((one) => ("deletedBy" in one ? [one.deletedBy] : []))[0];
  const rests = facts === null ? null : restingOn(facts, page.sha256);
  const only = page.places.every((one) => "fingerprintOnly" in one);
  return together(
    held.length > 0
      ? checked(
          true,
          strong(said("screen.published.file-here")),
          rests,
          ...held.flatMap((one) =>
            rests !== null && "path" in one && typeof one.path === "string"
              ? []
              : [called(" "), "at" in one ? placeOf(one) : null],
          ),
        )
      : gone !== undefined
        ? layout("note", sentences(said("screen.published.file-was-here"), deletedBy(gone)))
        : layout(
            "note",
            said(
              here.length > 0
                ? "screen.published.file-named-here"
                : only
                  ? "screen.published.file-named-elsewhere"
                  : "screen.published.file-elsewhere",
            ),
          ),
    page.laterMissing.length === 0 ? null : layout("note", said("screen.published.file-later")),
    held.length > 0
      ? null
      : list(
          page.places.map((one) =>
            "at" in one
              ? line(
                  link(
                    editionAddress(one.at),
                    said({
                      key: "screen.published.edition-of",
                      values: { edition: one.at.edition, case: one.at.case },
                    }),
                  ),
                  "deletedBy" in one ? deletedBy(one.deletedBy) : null,
                  "fingerprintOnly" in one ? said(codeWord("case-facts", "fingerprint")) : null,
                  "path" in one && typeof one.path === "string" ? null : placeOf(one),
                )
              : line(
                  link(
                    `${docketAddress(one.docket.case)}/${one.docket.entry}`,
                    said({
                      key: "screen.published.entry-of",
                      values: { entry: one.docket.entry, case: one.docket.case },
                    }),
                  ),
                  "deletedBy" in one ? deletedBy(one.deletedBy) : null,
                ),
          ),
        ),
    layout("small", said("screen.published.evidence-claims")),
  );
};

/** Where a reader finds out whether a file they hold is one of the case's. The file never leaves their browser. */
export const fileSection = (
  page: CasePage,
  facts: Facts | null,
  held: HeldFile | null,
  answer: Reading<FingerprintPage>,
  give: (held: HeldFile) => void,
): View =>
  section(
    "screen.published.file-check",
    together(
      form(
        field({
          name: "held-file",
          label: "screen.published.file-choose",
          help: "screen.published.file-choose-help",
          takes: { file: "" },
        }),
        field({
          name: "held-digest",
          label: "screen.published.file-paste",
          help: "screen.published.file-paste-help",
          takes: "line",
          autocomplete: "off",
        }),
        layout(
          "acts",
          press({
            label: "screen.published.file-go",
            means: "screen.published.file-check-means",
            does: async ({ file, typed }) => {
              const chosen = file("held-file");
              const pasted = typed("held-digest").trim().toLowerCase();
              if (chosen === null)
                return give(DIGEST.test(pasted) ? { sha256: pasted } : { missing: "screen.published.file-nothing" });
              try {
                give({ sha256: await digestOf(await chosen.arrayBuffer()) });
              } catch {
                give({ missing: "screen.published.file-unread" });
              }
            },
          }),
        ),
      ),
      held === null
        ? null
        : "missing" in held
          ? turnedAway(said(held.missing))
          : together(
              layout("small", named("screen.published.file-digest", identifier(held.sha256))),
              state(answer, (found) => answerOf(page, facts, found)),
            ),
    ),
    { means: "screen.published.file-check-means" },
  );
