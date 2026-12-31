// Signing: what the owner's key signs, whole, before anything is asked of them; the one act; and then where it stands,
// publishing, stopped or published. And, for a member who is no owner, asking one.

import { codeWord } from "@civicsmith/edge-words";
import type { NS_RATIFY } from "@civicsmith/found-signatures";
import type { CaseWant } from "@civicsmith/slice-case-check-forms";
import type { EditionRefusal } from "@civicsmith/slice-publication";
import {
  act,
  called,
  day,
  fold,
  form,
  identifier,
  layout,
  list,
  moment,
  outward,
  paragraph,
  row,
  said,
  section,
  strong,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { SIGNING_WORDS, signWith } from "@civicsmith/ui-signing";
import { checkingAgain, onDocket } from "./case-mending.ts";
import { faultRow, wantRow } from "./case-needs.ts";
import { type Draft, type Evidence, findingHere, isOpenTo, questionByKey } from "./case-seen.ts";
import { isDecided } from "./ceremony-against.ts";
import { choosingKey, ending, keyGiven, keyMissing, waysToSign, wayTaken } from "./ceremony-key.ts";
import {
  type CeremonyView,
  checkedIn,
  isMine,
  preparedIn,
  type Signing,
  signingIn,
  type ToSign,
  toSignIn,
  which,
  wholeIn,
} from "./ceremony-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import {
  asked,
  byAndWhen,
  contributes,
  courtOver,
  docketOf,
  factsIn,
  formDone,
  formOf,
  isIn,
  isOwner,
  joined,
  line,
  member,
  note,
  publicCase,
  sentences,
  small,
  told,
  unreadSaid,
  valueIn,
  way,
  whoAndWhen,
  worldTime,
} from "./parts.ts";

const NAMESPACE: typeof NS_RATIFY = "bio-ratify";
type Ready = Extract<ToSign, { readonly ready: true }>;
type Request = NonNullable<ToSign["requests"]>[number];

// ---- what is still open, and what refuses ----

type World = Parameters<typeof worldTime>[0];
/** A time as another package gives it: a day or an instant by itself, or as finely as it is held. */
const timeSaid = (when: World | string): View =>
  typeof when === "string" ? (when.length === 10 ? day(when) : called(when)) : worldTime(when);

/** When the time to answer ends, as far as that is known. */
function closes(when: Request["closes"]): View {
  const due = (when as { readonly due?: unknown } | null)?.due as
    | World
    | string
    | { readonly candidates: readonly World[] }
    | undefined;
  if (when === null) return said("screen.publish.request-no-end");
  if (due === undefined) return said("screen.publish.request-end-untold");
  return sentences(
    said("screen.publish.request-ends"),
    typeof due === "object" && "candidates" in due ? joined(due.candidates.map(timeSaid), " / ") : timeSaid(due),
  );
}

/** Whom the team asked, by the name the case's check gives where it has one. */
function addressee(view: CeremonyView, { to }: Request): View {
  if (to.is === "office") {
    const name = checkedIn(view)?.concerns.find(({ entity }) => entity === to.office)?.name;
    const words = name === undefined ? said("screen.publish.an-office") : called(name);
    return thing({ kind: "entity", id: to.office, name: words, card: [words] });
  }
  const text = to.is === "audience" ? to.described : to.is === "undetermined" ? to.why : to.role;
  return text.words === null ? said("screen.publish.somebody") : written(text.words);
}

/** The requests for comment still open on a finding of the case. They hold nothing back. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
export const requests = (view: CeremonyView, all: ToSign["requests"]): View =>
  section(
    "screen.publish.requests",
    all === null
      ? note("screen.publish.requests-unread")
      : all.length === 0
        ? note("screen.publish.requests-none")
        : layout(
            "sheet",
            ...all.map((one) =>
              row({
                key: one.action,
                mark: withIcon("outward"),
                words: line(
                  addressee(view, one),
                  sentences(said("screen.publish.request-asked"), timeSaid(one.asked as World | string)),
                  closes(one.closes),
                ),
                says:
                  one.replies.length === 0
                    ? small(said("screen.publish.request-no-reply"))
                    : list(
                        one.replies.map((reply) =>
                          line(
                            sentences(said("screen.publish.request-replied"), timeSaid(reply.came as World | string)),
                            reply.answers === null
                              ? said("screen.publish.reply-unread")
                              : said({ key: "screen.publish.reply-answers", values: { count: reply.answers.length } }),
                            reply.quotable ? null : said("screen.publish.reply-not-quoted"),
                          ),
                        ),
                      ),
              }),
            ),
          ),
    { means: "screen.publish.requests-means" },
  );

// ---- the texts, whole ----

/** The texts the key signs, in the one order they are shown, signed and sent back in. */
export const textsOf = ({ statements }: Ready): readonly string[] => [
  statements.case,
  ...statements.findings.map(({ statement }) => statement),
  ...statements.evidence.map(({ statement }) => statement),
];
/** The signatures of those texts, each in its text's place. */
export function signaturesOf({ statements }: Ready, all: readonly string[]) {
  const at = (place: number): string => all[place] ?? "";
  const first = 1 + statements.findings.length;
  return {
    case: at(0),
    findings: statements.findings.map(({ finding }, place) => ({ finding, signature: at(1 + place) })),
    evidence: statements.evidence.map(({ material }, place) => ({ material, signature: at(first + place) })),
  };
}

/** A line as it is drawn, so that an empty one and several spaces together are seen. */
const asSpaced = (one: string): string => (one === "" ? "\u00a0" : one.replace(/^ | (?= )/g, "\u00a0"));
/** A text that is signed, line by line as it stands. */
export const whole = (text: string): View =>
  layout("passage", ...text.split("\n").map((one) => paragraph(written(asSpaced(one)))));

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
function signedTexts(view: CeremonyView, ready: Ready): View {
  const { statements } = ready;
  return fold(
    "signed-texts",
    "screen.publish.texts",
    layout(
      "stack",
      paragraph(strong(said("screen.publish.text-case"))),
      whole(statements.case),
      ...statements.findings.flatMap(({ finding, statement }) => {
        const question = questionByKey(view, finding);
        return [
          paragraph(
            strong(question === null ? said("screen.case.a-finding") : findingHere(view, question)),
            called(" "),
            identifier(finding),
          ),
          whole(statement),
        ];
      }),
      ...statements.evidence.flatMap(({ material, statement }) => [
        paragraph(strong(said("screen.publish.text-evidence")), called(" "), identifier(material)),
        whole(statement),
      ]),
    ),
  );
}

// ---- signing ----

/** What keeps the case from being signed now, found as it was asked what the key would sign. */
function refusedNow(view: CeremonyView, draft: Draft, toSign: Extract<ToSign, { readonly ready: false }>): View {
  // The places of these faults are of the prepared text, and the draft may have changed since.
  const text = wholeIn(view)?.text ?? null;
  const facts = text === null ? null : (factsIn(text) as unknown as Evidence);
  const awaits = toSign.awaits.length === 0 ? null : awaited(view, toSign.awaits);
  // Where nothing fails and nothing is wanted, agreements alone are awaited.
  if (toSign.faults.length + toSign.wants.length === 0 && awaits !== null) return awaits;
  return layout(
    "stack",
    note("screen.publish.sign-not-now"),
    layout(
      "sheet",
      ...toSign.wants.map((one, at) => wantRow(view, draft, one, at, null)),
      ...toSign.faults.map((one, at) => faultRow(view, one, at, onDocket(draft, one), facts)),
    ),
    awaits,
  );
}

/** The one act: every text whole, the key held against those that are accepted, the last warning, and then the member's
 *  own press, by which their key signs exactly those texts. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:mzq4kz — Publishing is the only crossing, through the ceremony
// canon:bxjjh5 — An attested act's surface states what the signature asserts and what it does not
function signing(view: CeremonyView, preparation: string, ready: Ready): View {
  const { me } = view;
  const accepted = ready.keys.map(String);
  const ways = waysToSign(view, accepted);
  const taken = wayTaken(view, ways);
  const name = formOf(view, "sign");
  const texts = textsOf(ready);
  const { edition } = ready.as;
  if (ways.length === 0) return note("screen.publish.sign-no-key");
  return layout(
    "panel",
    paragraph(outward, called(" "), strong(said({ key: "screen.publish.sign-edition", values: { edition } }))),
    form(
      layout(
        "note",
        me === null ? null : together(sentences(said("screen.publish.sign-as"), member(me.member)), called(". ")),
        said("screen.publish.sign-public"),
      ),
      paragraph(strong(said({ key: "screen.publish.sign-all", values: { count: texts.length } }))),
      small(said("screen.publish.sign-each")),
      signedTexts(view, ready),
      small(said("screen.publish.sign-says")),
      small(said("screen.publish.claims-not")),
      ready.hourToldUntil === null
        ? null
        : layout("note", said("screen.publish.sign-hour"), called(" "), moment(ready.hourToldUntil)),
      note("screen.add-ons.warning"),
      choosingKey(view, ways, taken, name),
      small(said("screen.publish.sign-password")),
      layout(
        "acts",
        act(OPS.signCase, {
          tone: "primary",
          key: ready.signing,
          args: (given) =>
            keyMissing(taken, given, name) ??
            ({
              ...{ project: which(view).project, preparation, signing: ready.signing },
              // Each signature is put in once the key has made it.
              signatures: signaturesOf(ready, []),
            } as Taken<"signCase">),
          first: async (args, given) => {
            if (taken === undefined) return { missing: "screen.team.copy-key-needed" };
            const key = await keyGiven(taken, given, name, accepted);
            if ("missing" in key) return key;
            const opening =
              key.kind === "device"
                ? ({ kind: "device" } as const)
                : ({ kind: "personal", passphrase: given.typed(`${name}-passphrase`) } as const);
            const signed = await signWith(window, key, opening, NAMESPACE, texts);
            return signed.ok
              ? ({ ...args, signatures: signaturesOf(ready, signed.value.signatures) } as Taken<"signCase">)
              : { missing: SIGNING_WORDS[signed.code] };
          },
          then: () => view.remember({ ...formDone(view, "sign"), with: null }),
        }),
      ),
      small(said("screen.publish.sign-files")),
    ),
  );
}

/** Whose agreement is still awaited: the reader's own, who has something to decide on first; and others', of whom no more
 *  is said, since nothing tells why, and what might explain it isn't the reader's to know. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
function awaited(view: CeremonyView, all: ToSign["awaits"]): View {
  const others = all.map(String).filter((one) => one !== view.me?.member);
  return layout(
    "stack",
    others.length < all.length ? note("screen.publish.sign-decide-first") : null,
    others.length === 0 ? null : note("screen.publish.sign-awaits"),
    others.length === 0 ? null : list(others.map(member)),
  );
}

/** Signing, once the case is prepared and held by the reader; and what keeps them from it before. */
export function sign(view: CeremonyView, draft: Draft): View | null {
  if (!isOwner(view) || !isOpenTo(view, draft)) return null;
  const prepared = valueIn(preparedIn(view));
  const under = signingIn(view);
  const toSign = toSignIn(view);
  if (valueIn(under)?.stands.is === "publishing") return null;
  const isHeld = prepared?.state.is === "held" && isMine(prepared, view.me);
  return together(
    toSign?.is === "read" ? requests(view, toSign.value.requests) : null,
    section(
      "screen.publish.sign",
      layout(
        "stack",
        !isHeld || prepared == null
          ? note("screen.publish.sign-first")
          : under.is !== "read"
            ? unreadSaid(under)
            : toSign === undefined || toSign.is === "waiting" || toSign.is === "unreached"
              ? unreadSaid(toSign ?? { is: "waiting" })
              : toSign.is === "refused"
                ? together(unreadSaid(toSign), note("screen.publish.sign-again"))
                : toSign.value.ready
                  ? // Something may have come since it was asked what the key would sign.
                    isDecided(view) === false
                    ? note("screen.publish.sign-decide-first")
                    : signing(view, prepared.preparation, toSign.value)
                  : refusedNow(view, draft, toSign.value),
        // Apart from the signing itself, beside which no other act stands.
        isHeld
          ? layout(
              "stack",
              small(said("screen.publish.check-again-say")),
              layout("acts", checkingAgain(view, "sign", view.memory.opens)),
            )
          : null,
      ),
      { means: "screen.publish.sign-means" },
    ),
  );
}

// ---- where it stands ----

/** Why it was stopped, as far as this reader is told, and what had changed or failed. */
// canon:8ghvb1 — Undetermined is a first-class answer
function stopped({ why, changed, failed, at }: Extract<Signing["stands"], { readonly is: "stopped" }>): View {
  const checks = [...new Set(failed ?? [])];
  return layout(
    "stack",
    small(byAndWhen(null, at)),
    paragraph(said(codeWord("case-signing.stopped-by", why))),
    changed.length === 0 ? null : list(changed.map((one) => said(codeWord("case-preparation", one)))),
    checks.length === 0 ? null : list(checks.map(failedSaid)),
    small(said("screen.publish.stopped-again")),
  );
}
/** Which of the three lists a code of `failed` is of: its answer says the code alone. */
const REFUSALS: Readonly<Record<EditionRefusal, true>> = {
  edition_held: true,
  file_being_destroyed: true,
  edition_stale: true,
  case_not_drawn: true,
  numbers_unsure: true,
  case_other_project: true,
  finding_edition_differs: true,
  question_unworded: true,
  material_unlawful: true,
  bytes_unknown: true,
  signer_not_owner: true,
  signing_misdated: true,
};
const WANTS: Readonly<Record<CaseWant["want"], true>> = {
  credit: true,
  credit_asked: true,
  photo_check: true,
  home_details_check: true,
  sold_text_check: true,
  cover: true,
  copy: true,
  other_material: true,
  conflict_acknowledged: true,
  self_attested_acknowledged: true,
  how_they_know: true,
  knows_source: true,
  genuine_stated: true,
  own_matter_stated: true,
  person_facts_said: true,
  marking_confirmed: true,
  act_told_apart: true,
  acceptance_words: true,
  in_your_sight: true,
  falsifier_stated: true,
  cited_again: true,
  calculation_stated: true,
  readable: true,
  factual_only: true,
  team_address: true,
};
const isOf = <K extends string>(all: Readonly<Record<K, true>>, code: string): code is K => Object.hasOwn(all, code);
type Failed = NonNullable<Extract<Signing["stands"], { readonly is: "stopped" }>["failed"]>[number];
const failedSaid = (code: Failed): View =>
  said(
    isOf(WANTS, code)
      ? codeWord("case-checks.want", code)
      : isOf(REFUSALS, code)
        ? codeWord("publication.edition-refusal", code)
        : codeWord("review-copies", code),
  );

/** Who signed, whose session delivered it, by which key, and when. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
const signedBy = ({ by, deliveredBy, key, signedAt }: Signing): View =>
  small(
    line(
      sentences(said("screen.published.signed-by"), whoAndWhen(by, signedAt)),
      sentences(said("screen.publish.delivered-by"), member(deliveredBy)),
      ending(key),
    ),
  );

/** How the last signing went: under way, with going on and until when; stopped; or public, for good. */
// canon:cg6zej — Publication ceremony
export function whereSigned(view: CeremonyView): View | null {
  const read = signingIn(view);
  if (read.is !== "read") return section("screen.publish.stands", unreadSaid(read));
  const one = read.value;
  if (one === null) return null;
  const { stands, as, preparation, stamp } = one;
  const mine = isMine(one, view.me) && isOwner(view);
  return section(
    "screen.publish.stands",
    layout(
      "stack",
      layout(
        "sheet",
        row({
          key: stamp,
          mark: withIcon(stands.is === "published" ? "signed" : stands.is === "publishing" ? "clock" : "sever"),
          words: line(
            strong(said(codeWord("case-signing", stands.is))),
            said({ key: "screen.published.edition", values: { edition: as.edition } }),
          ),
          beneath: signedBy(one),
          says:
            stands.is === "publishing"
              ? layout(
                  "stack",
                  small(said("screen.publish.publishing-say")),
                  small(sentences(said("screen.publish.publishing-until"), moment(stands.until))),
                  mine ? null : small(said("screen.publish.publishing-theirs")),
                )
              : stands.is === "stopped"
                ? stopped(stands)
                : layout(
                    "stack",
                    small(byAndWhen(null, stands.at)),
                    small(said("screen.publish.published-say")),
                    layout(
                      "links",
                      way(publicCase(as.case, as.edition), "screen.publish.open-public"),
                      way(docketOf(as.case), "screen.case.to-docket"),
                    ),
                  ),
        }),
      ),
      stands.is === "publishing" && mine
        ? layout(
            "acts",
            act(OPS.goOnPublishing, {
              key: stamp,
              tone: "primary",
              args: () => ({ project: which(view).project, preparation, stamp }),
            }),
          )
        : null,
    ),
  );
}
// ---- a member who is no owner ----

/** That owners alone sign, who they are, and asking them; or taking the asking back. */
// canon:ben2x2 — A case is committed only under an owner's signature
export function askOwner(view: CeremonyView, draft: Draft): View | null {
  if (isOwner(view) || !isIn(view)) return null;
  const { people } = view.readings;
  const owners = (valueIn(people) ?? []).filter(({ owner, joined: isJoined }) => owner && isJoined);
  const read = asked(view.readings.signAsked);
  const now = valueIn(read)?.asked ?? null;
  const may = isOpenTo(view, draft) && contributes(view);
  const asking = (ask: boolean): View =>
    act(OPS.askToSign, {
      key: String(ask),
      ...(!ask && { label: "screen.publish.ask-back" as const, tone: "quiet" as const }),
      reason: "none",
      args: () => ({ ...which(view), ask }),
      ...told(view, OPS.askToSign),
    });
  return section(
    "screen.publish.owners",
    layout(
      "stack",
      note("screen.publish.owners-say"),
      unreadSaid(people),
      owners.length === 0 ? null : small(joined(owners.map((one) => member(one.member)))),
      unreadSaid(read),
      now === null ? null : small(sentences(said("screen.publish.asked-by"), whoAndWhen(now.by, now.at))),
      may && read.is === "read" ? together(courtOver(view, OPS.askToSign), asking(now === null)) : null,
    ),
    { means: "screen.publish.owners-means" },
  );
}
