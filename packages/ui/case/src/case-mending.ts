// What an owner or a member does about something a case still needs, where it is told: each want with its act, or with
// where it is mended.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseFault, CaseWant } from "@civicsmith/slice-case-checks";
import type { HowTheyKnow } from "@civicsmith/slice-case-facts";
import type { Missing } from "@civicsmith/slice-review-copies";
import { act, field, form, layout, type Phrase, said, strong, type View } from "@civicsmith/ui-shell";
import { leavingOut, readying } from "./case-documents.ts";
import { coverUnmade, lookingAt, lookThrough } from "./case-home.ts";
import {
  type CaseView,
  type Draft,
  documentsHeld,
  draftOf,
  isOpenTo,
  materialHere,
  mayWrite,
  projectOf,
} from "./case-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import { joined, missing, orNull, sentences, small, told, valueIn } from "./parts.ts";

/** Something a check found, of the case as an owner would sign it or of the draft's copy. */
export type Fault = CaseFault | Missing;
/** Where on this page something is mended. */
export const under = (heading: Phrase): View => sentences(said("screen.case.mend-here"), strong(said(heading)));

type WantOf<Want extends CaseWant["want"]> = Extract<CaseWant, { readonly want: Want }>;
const which = (view: CaseView) => ({ project: projectOf(view.address), draft: draftOf(view.address) ?? "" });

/** Looking through a document for where a person lives, opened where it is wanted. */
const looking = (view: CaseView, document: string, row: string): View =>
  layout("stack", layout("acts", lookThrough(view, document, row)), lookingAt(view, document, row));

/** A member's word on a file that Civicsmith can't read all of, given once they opened it. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
function soldText(view: CaseView, document: string): View {
  const held = documentsHeld(view)
    .map(valueIn)
    .find((one) => one?.document === document);
  const name = `sold-${document}-${view.memory.done}`;
  return form(
    small(said("screen.case.sold-open")),
    field({
      name,
      label: "screen.case.sold-what",
      takes: {
        one: (["none", "quoted", "whole"] as const).map((value) => ({
          value,
          words: said(codeWord("renditions.sold-text", value)),
        })),
      },
      choices: "plain",
    }),
    layout(
      "acts",
      act(OPS.saySoldText, {
        key: document,
        reason: "none",
        args: ({ chosen }) => {
          const says = chosen(name);
          if (says === null) return missing("screen.case.sold-needed");
          return held?.capture == null
            ? missing("screen.case.sold-unread")
            : { document, capture: held.capture, says: says as "none" | "quoted" | "whole" };
        },
        ...told(view, OPS.saySoldText),
      }),
    ),
  );
}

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
  const name = `attest-${document}-${view.memory.done}`;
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
        then: () => view.remember({ done: view.memory.done + 1 }),
      }),
    ),
  );
}

/** What the case says of how a source it doesn't name knows, in an owner's words, or that it isn't safe to say. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
function howTheyKnow(view: CaseView, material: string): View {
  const name = `knows-${material}-${view.memory.done}`;
  return form(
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
        then: () => view.remember({ done: view.memory.done + 1 }),
      }),
    ),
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
      return small(said(codeWord("images", want.why as Parameters<typeof codeWord<"images">>[1])));
    case "sold_text_check":
      return may ? soldText(view, want.document) : null;
    case "self_attested_acknowledged":
      return isOpen ? selfAttested(view, want) : null;
    case "how_they_know":
      return isOpen ? howTheyKnow(view, want.material) : null;
    case "genuine_stated":
      return small(said("screen.document.genuine-again"));
    case "own_matter_stated":
      return isOpen ? ownMatter(view, want) : null;
    case "acceptance_words":
      return small(said("screen.case.mend-acceptance"));
    case "falsifier_stated":
    case "office_answered":
    case "cited_again":
      return small(said("screen.case.mend-finding"));
    default:
      return null;
  }
}

const TELLS = { timestamp: "timestamp", archived_copy: "archived_copy", signed_account: "signed_accounts" } as const;
/** What is done about a fault of a document, as far as it is done here. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export function faultMended(view: CaseView, draft: Draft, fault: Fault) {
  const document = materialHere(view, fault.material)?.document ?? null;
  if (document === null) return null;
  if (fault.check === "home_details_unchecked" || fault.check === "home_detail_told")
    return mayWrite(view, draft) ? looking(view, document, fault.check) : null;
  const what = fault.hour !== null && fault.hour in TELLS ? TELLS[fault.hour as keyof typeof TELLS] : null;
  return what === null || !isOpenTo(view, draft) ? null : layout("acts", leavingOut(view, document, what, true));
}
