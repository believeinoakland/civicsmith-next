// What an owner or a member does about something a case still needs, where it is told: each want with its act, or with
// where it is mended.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseFault, CaseWant } from "@civicsmith/slice-case-check-forms";
import type { HowTheyKnow } from "@civicsmith/slice-case-facts";
import type { CopyMaterial, Missing } from "@civicsmith/slice-review-copies";
import { act, field, fold, form, layout, type Phrase, said, strong, type View, written } from "@civicsmith/ui-shell";
import { leavingOut, readying } from "./case-documents.ts";
import { coverUnmade, lookingAt, lookThrough } from "./case-home.ts";
import { factsFound } from "./case-person-facts.ts";
import {
  type CaseView,
  type Draft,
  documentsHeld,
  draftOf,
  isObservation,
  isOpenTo,
  materialHere,
  mayWrite,
  projectOf,
} from "./case-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import {
  at,
  courtOver,
  docketOf,
  formDone,
  formOf,
  isOwner,
  joined,
  missing,
  orNull,
  sentences,
  small,
  told,
  way,
} from "./parts.ts";
import { groundOf, removing } from "./removing.ts";
import { soldText } from "./sold-text.ts";

/** Of a picture of which no copy is made for its kind of file: another file of the same photo is the way on. */
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
const OF_PHOTOS: ReadonlySet<string> = new Set([
  "not-a-coverable-format",
  "unsupported-jpeg-process",
  "png-interlaced",
]);

/** Something a check found, of the case as an owner would sign it or of the draft's copy. */
export type Fault = CaseFault | Missing;
/** Where on this page something is mended. */
export const under = (heading: Phrase): View => sentences(said("screen.case.mend-here"), strong(said(heading)));

type WantOf<Want extends CaseWant["want"]> = Extract<CaseWant, { readonly want: Want }>;
type Opens = Taken<"checkCase">["opens"];
const which = (view: Pick<CaseView, "address">) => ({
  project: projectOf(view.address),
  draft: draftOf(view.address) ?? "",
});

/** Running every check again, by which all that the page shows of the case is read anew: the way on where something was
 *  refused because it changed. `key` tells it from another here; `opens` is how far the ceremony opens the project's
 *  thinking. */
// canon:cg6zej — Publication ceremony
export const checkingAgain = (view: Pick<CaseView, "address">, key: string, opens: Opens | null = null): View =>
  act(OPS.checkCase, {
    key,
    label: "screen.publish.check-again",
    tone: "quiet",
    reason: "none",
    args: () => ({ ...which(view), opens: opens ?? "closed" }),
  });

/** Looking through a document for where a person lives, opened where it is wanted. */
const looking = (view: CaseView, document: string, row: string): View =>
  layout("stack", layout("acts", lookThrough(view, document, row)), lookingAt(view, document, row));

/** Relying on a document that nothing outside the team confirms all of: it is asked for again first, and only then does
 *  an owner say why the case relies on it all the same, which the case prints. */
// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
function selfAttested(view: CaseView, { document, lacking, askedAgain, shown }: WantOf<"self_attested_acknowledged">) {
  const what = small(
    sentences(said("screen.case.ready-lacking"), joined(lacking.map((one) => said(codeWord("case-evidence", one))))),
  );
  if (askedAgain === null)
    return layout(
      "stack",
      what,
      small(said("screen.case.ready-first")),
      layout("acts", readying(view, `needs-${document}`)),
    );
  const name = formOf(view, `attest-${document}`);
  return form(
    what,
    field({
      name,
      label: "screen.case.self-attested-why",
      help: "screen.case.self-attested-help",
      takes: "lines",
      ownWords: true,
      most: 2_000,
    }),
    layout(
      "acts",
      act(OPS.acknowledgeForCase, {
        key: document,
        label: "screen.case.self-attested-say",
        reason: "own",
        args: ({ typed }) => {
          const reason = orNull(typed(name));
          return reason === null
            ? missing("screen.case.self-attested-needed")
            : { ...which(view), shown, of: { selfAttested: document, reason } };
        },
        ...told(view, OPS.acknowledgeForCase),
        then: () => view.remember(formDone(view, `attest-${document}`)),
      }),
    ),
  );
}

/** What the case says of how a source it doesn't name knows, in an owner's words, or that it isn't safe to say. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
function howTheyKnow(view: CaseView, material: string): View {
  const name = formOf(view, `knows-${material}`);
  return form(
    courtOver(view, OPS.sayHowTheyKnow),
    field({
      name: `${name}-which`,
      label: "screen.case.knows-which",
      takes: {
        one: [
          { value: "words", words: said("screen.case.knows-say") },
          { value: "unsafe", words: said("screen.case.knows-unsafe") },
        ],
      },
      choices: "plain",
    }),
    field({
      name,
      label: "screen.case.knows-words",
      help: "screen.case.knows-help",
      takes: "lines",
      ownWords: true,
      most: 2_000,
    }),
    layout(
      "acts",
      act(OPS.sayHowTheyKnow, {
        key: material,
        reason: "none",
        args: ({ typed, chosen }) => {
          const [is, words] = [chosen(`${name}-which`), orNull(typed(name))];
          const knows: HowTheyKnow | null =
            is === "unsafe" ? { notSafeToSay: true } : is === "words" && words !== null ? { words } : null;
          return knows === null
            ? missing("screen.case.knows-needed")
            : ({ ...which(view), material, knows } as Taken<"sayHowTheyKnow">);
        },
        ...told(view, OPS.sayHowTheyKnow),
        then: () => view.remember(formDone(view, `knows-${material}`)),
      }),
    ),
  );
}

/** What the case says now of how a source it doesn't name knows, as the draft's copy states it, and for an owner saying it
 *  otherwise, or removing it for good; nothing where no source is withheld or nobody has said it. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function knowsNow(view: CaseView, draft: Draft, { document, source }: CopyMaterial): View | null {
  const knows = source !== null && "knows" in source ? source.knows : null;
  if (knows === null) return null;
  const of = `knows-${document}`;
  return layout(
    "stack",
    small(
      sentences(
        strong(said("screen.case.knows-now")),
        "words" in knows ? written(knows.words) : said("screen.case.knows-unsafe"),
      ),
    ),
    !isOwner(view) || !isOpenTo(view, draft)
      ? null
      : fold(`${of}-anew`, "screen.case.knows-anew", howTheyKnow(view, document)),
    !isOwner(view)
      ? null
      : removing(view, of, {
          says: "screen.case.knows-remove-says",
          act: act(OPS.expungeFromEvidence, {
            key: of,
            reason: "asked",
            args: (given) => {
              const why = groundOf(view, given);
              const { project, draft: id } = which(view);
              return "missing" in why
                ? why
                : ({
                    ...{ project, places: [{ at: "how_they_know", draft: id, material: document }] },
                    ...{ ...why, reason: given.reason },
                  } as Taken<"expungeFromEvidence">);
            },
            then: () => view.remember({ removing: null, ground: null }),
          }),
        }),
  );
}

/** An owner's word that nothing in the case is about the private person their own matter is with. */
// canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
const ownMatter = (view: CaseView, { shown }: WantOf<"own_matter_stated">): View =>
  layout(
    "stack",
    small(said("screen.case.own-matter-say")),
    layout(
      "acts",
      act(OPS.acknowledgeForCase, {
        key: "own-matter",
        label: "screen.case.own-matter",
        reason: "none",
        args: () => ({ ...which(view), shown, of: { ownMatter: true as const } }),
        ...told(view, OPS.acknowledgeForCase),
      }),
    ),
  );

/** What is done about something wanted, for whoever may do it; or where it is mended. */
export function mending(view: CaseView, draft: Draft, want: CaseWant): View | null {
  const [isOpen, may] = [isOpenTo(view, draft), mayWrite(view, draft)];
  switch (want.want) {
    case "credit":
    case "credit_asked":
      return small(under("screen.case.credits"));
    case "knows_source":
      return small(sentences(said("screen.case.credit-asks-that"), under("screen.case.credits")));
    case "conflict_acknowledged":
      return small(under("screen.case.tensions"));
    case "factual_only":
      return small(under("screen.case.each-sentence"));
    case "photo_check":
      return small(said("screen.case.mark-on-its-page"));
    case "home_details_check":
      return may ? looking(view, want.document, want.want) : null;
    case "cover":
      return layout("stack", coverUnmade(want.why), may ? looking(view, want.document, want.want) : null);
    case "other_material":
      return small(
        sentences(
          said(codeWord("images", want.why as Parameters<typeof codeWord<"images">>[1])),
          OF_PHOTOS.has(want.why) ? said("screen.document.photo-other-file") : null,
        ),
      );
    case "sold_text_check":
      return may ? soldText(view, documentsHeld(view), [want.document]) : null;
    case "self_attested_acknowledged":
      return isOpen ? selfAttested(view, want) : null;
    case "how_they_know":
      return isOpen ? howTheyKnow(view, want.material) : null;
    case "genuine_stated":
      return small(said("screen.document.genuine-again"));
    case "own_matter_stated":
      return isOpen ? ownMatter(view, want) : null;
    case "person_facts_said":
      return factsFound(view, want, isOpen);
    case "marking_confirmed":
      return isOpen ? small(way(at("publish", projectOf(view.address), draft.draft), "screen.case.marking-way")) : null;
    case "acceptance_words":
      return small(said("screen.case.mend-acceptance"));
    case "falsifier_stated":
    case "cited_again":
      return small(said("screen.case.mend-finding"));
    default:
      return null;
  }
}

/** The way to the docket, where alone a fault of the published record is settled: how a case's numbers stand in a copy
 *  that was put back, or the entry by which a document was deleted. */
export function onDocket({ stands }: Pick<Draft, "stands">, fault: Fault): View | null {
  if (fault.check !== "not_publishable") return null;
  const by = "by" in fault ? fault.by : null;
  if (by !== null)
    return small(
      sentences(
        way(docketOf(by.case), "screen.case.settle-on-docket"),
        said({ key: "screen.docket-public.entry", values: { n: by.entry } }),
      ),
    );
  return fault.why === "numbers_unsure" && stands.as !== "new_case"
    ? small(way(docketOf(stands.case), "screen.case.settle-on-docket"))
    : null;
}

const TELLS = { timestamp: "timestamp", archived_copy: "archived_copy", signed_account: "signed_accounts" } as const;
/** What is done about a fault of a document, as far as it is done here. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export function faultMended(view: CaseView, draft: Draft, fault: Fault) {
  const settled = isOwner(view) ? onDocket(draft, fault) : null;
  if (settled !== null) return settled;
  const document = materialHere(view, fault.material)?.document ?? null;
  // The case's own words hold it, those on a document among them, or a member's account that it carries, and no copy.
  if (fault.check === "home_detail_told" && "name" in fault && fault.name !== null) {
    if (document === null) return small(said("screen.case.contact-told"));
    return small(said(isObservation(document) ? "screen.case.contact-observed" : "screen.case.contact-of-document"));
  }
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  if (fault.check === "person_without_basis" && document !== null && "name" in fault && fault.name !== null)
    return small(said(isObservation(document) ? "screen.case.person-observed" : "screen.case.person-of-document"));
  if (document === null) return null;
  if (fault.check === "home_details_unchecked" || fault.check === "home_detail_told")
    return mayWrite(view, draft) ? looking(view, document, fault.check) : null;
  const what = fault.hour !== null && fault.hour in TELLS ? TELLS[fault.hour as keyof typeof TELLS] : null;
  return what === null || !isOpenTo(view, draft) ? null : layout("acts", leavingOut(view, document, what, true));
}
