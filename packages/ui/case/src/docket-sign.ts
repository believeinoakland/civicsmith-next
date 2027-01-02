// An entry of the public docket that an owner asked for: the button and the form by which it is asked, what they are told
// of it, its whole text, and the one act by which their key signs it.

import { codeWord } from "@civicsmith/edge-words";
import type { NS_DOCKET } from "@civicsmith/found-signatures";
import type { DocketEntry, MaterialUnlawful } from "@civicsmith/slice-public-docket";
import { entryToCome } from "@civicsmith/ui-published";
import {
  act,
  called,
  field,
  form,
  type Given,
  identifier,
  layout,
  link,
  list,
  type Missing,
  outward,
  type Phrase,
  paragraph,
  press,
  type RefusalCame,
  refusal,
  row,
  said,
  strong,
  subsection,
  thing,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { SIGNING_WORDS, signWith } from "@civicsmith/ui-signing";
import { choosingKey, keyGiven, keyMissing, waysToSign, wayTaken } from "./ceremony-key.ts";
import { whole } from "./ceremony-sign.ts";
import {
  type CaseNamed,
  caseIdOf,
  type DocketView,
  type Doing,
  editionSaid,
  entryAt,
  entrySaid,
  factsOf,
  findingNamed,
  finished,
  messagesNamed,
  owns,
} from "./docket-seen.ts";
import { printedSaid } from "./docket-stating.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  courtOver,
  formOf,
  joined,
  line,
  materialCalled,
  member,
  note,
  publicCase,
  sentences,
  small,
  space,
  told,
  unreadSaid,
  valueIn,
  way,
} from "./parts.ts";
import { ruleCalled } from "./rules-stated.ts";
import { holdsSaid } from "./unseen-held.ts";

const NAMESPACE: typeof NS_DOCKET = "bio-docket";
type Prepared = Answer<"prepareEntry">;
type Deletion = Answer<"beforeDeletion">;
type Asked = Doing["asked"];
type Place = Asked["place"];

/** The form of what a disclosure states beside its words, by the place it is asked for at. */
export const disclosureIn = (at: string): string => `${at}-disclosed`;
/** The most of a reason that is published. */
export const REASON_MOST = 2000;

// ---- asking for one ----

/** The way to an entry: closed, a button; open, what it wants of the owner, and preparing it; and once it is prepared, the
 *  entry itself, to be signed where it was asked for. An owner alone has it. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export function preparing(
  view: DocketView,
  at: string,
  given: {
    readonly label: Phrase;
    readonly means: Phrase;
    /** What it wants, `null` where nothing is wanted and the button prepares it at once. */
    readonly fields: ((of: string) => View) | null;
    readonly asked: (given: Given, of: string) => Asked | Missing;
  },
): View | null {
  if (owns(view) !== true) return null;
  const { memory, remember } = view;
  const of = formOf(view, at);
  const doing = memory.doing?.at === at ? memory.doing : null;
  const read = asked(view.readings.prepared);
  // One refused for what it says is changed where it was written; one refused for want of a word on an address, there.
  const isToChange =
    doing !== null &&
    given.fields !== null &&
    read.is === "refused" &&
    contactsAsked(view, doing, read.refusal) === null;
  if (doing !== null && !isToChange) return ready(view, doing);
  const prepare = (label: Phrase, means: Phrase): View =>
    press({
      key: `prepare-${at}`,
      label,
      means,
      does: (fields) => {
        const what = given.asked(fields, of);
        remember("missing" in what ? { wanting: { at, missing: what.missing } } : begun(at, what));
      },
    });
  if (given.fields === null) return prepare(given.label, given.means);
  if (!isToChange && memory.open !== at)
    return press({
      key: `open-${at}`,
      label: given.label,
      means: given.means,
      tone: "quiet",
      does: () => remember({ ...NOTHING_BEGUN, open: at }),
    });
  const filled = form(
    given.fields(of),
    memory.wanting?.at === at ? note(memory.wanting.missing) : null,
    layout(
      "acts",
      prepare("screen.docket.prepare", "screen.docket.prepare-means"),
      // The entry refused, above, has its own way to leave it.
      isToChange
        ? null
        : press({
            key: `leave-${at}`,
            label: "screen.case.leave-it",
            means: "screen.case.leave-it-means",
            tone: "quiet",
            does: () => remember(NOTHING_BEGUN),
          }),
    ),
  );
  return doing === null ? filled : together(ready(view, doing), filled);
}
const NOTHING_BEGUN = { open: null, doing: null, signed: null, wanting: null, deleting: null, with: null } as const;
const begun = (at: string, entry: Asked) => ({
  ...{ open: at, doing: { at, asked: entry }, signed: null, wanting: null, with: null },
});

/** The reason that is published with an entry. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const publicReason = (of: string, help: Phrase = "screen.docket.reason-help"): View =>
  field({
    name: `${of}-reason`,
    label: "screen.docket.reason",
    help,
    takes: "lines",
    ownWords: true,
    most: REASON_MOST,
  });
export const reasonGiven = ({ typed }: Given, of: string): string | Missing =>
  typed(`${of}-reason`).trim() || { missing: "screen.docket.reason-needed" };

/** Taking an entry back, asked for at a place of the screen: with a reason that is published. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const takingBack = (view: DocketView, at: string, entry: number): View | null =>
  preparing(view, at, {
    label: "screen.docket.take-back",
    means: "screen.docket.take-back-means",
    fields: publicReason,
    asked: (given, of) => {
      const reason = reasonGiven(given, of);
      return typeof reason === "string" ? { place: "take_back", case: caseIdOf(view), entry, reason } : reason;
    },
  });

// ---- what is told of it ----

const editions = (all: readonly { readonly edition: number }[]): View =>
  joined([...new Set(all.map(({ edition }) => edition))].map(editionSaid));

/** What an owner is told of the entry before they sign it: what it marks, whether it can be taken back, and what to
 *  look at first. None of it holds anything back. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function toldOf(view: CaseNamed, { told: its }: Pick<Prepared, "told">): readonly View[] {
  const { copy, contacts, before } = its;
  const says: readonly (View | null)[] = [
    said(its.final ? "screen.docket.told-final" : "screen.docket.told-not-final"),
    its.stamps.length === 0 ? null : sentences(said("screen.docket.told-stamps"), editions(its.stamps)),
    its.lacksTarget ? said("screen.docket.told-lacks-target") : null,
    its.otherLimited
      ? sentences(said("screen.docket.told-other-limited"), said("screen.docket.record-not-shown"))
      : null,
    its.senderUntold ? said("screen.docket.sender-untold") : null,
    its.withdrawnOnce ? said("screen.docket.withdrawn-once") : null,
    its.messages.length === 0 ? null : together(said("screen.docket.messages-name"), messagesNamed(its.messages)),
    its.mayBeListedAs.length === 0
      ? null
      : sentences(
          said("screen.docket.may-be-listed"),
          joined(its.mayBeListedAs.map((n) => link(entryAt(caseIdOf(view), n), entrySaid(n)))),
        ),
    its.notAllNamed ? said("screen.docket.not-all-named") : null,
    before === null
      ? null
      : sentences(
          link(entryAt(caseIdOf(view), before.entry), entrySaid(before.entry)),
          said(before.contests ? "screen.docket.told-before-contested" : "screen.docket.told-before-not-contested"),
        ),
    its.persons.length === 0
      ? null
      : sentences(
          said("screen.docket.told-persons"),
          joined(
            its.persons.map(({ person, label }) =>
              thing({ kind: "entity", id: person, name: called(label), card: [called(label)] }),
            ),
          ),
        ),
    its.truncated ? said("screen.docket.told-persons-more") : null,
    contacts.found.length === 0 ? null : said("screen.docket.told-contacts"),
    ...contacts.found.map((one) => line(called(one.words), said(codeWord("docket-signing", one.is)))),
    contacts.readsStreets ? null : said("screen.docket.told-no-streets"),
    copy === null ? null : said("screen.docket.told-copy-look"),
    copy?.signedIn ? said("screen.docket.told-signed-in") : null,
    // What was made from it has none of what the file itself may hold hidden, as the next line says.
    copy?.supplied
      ? said(copy.cleaned === null ? "screen.docket.told-supplied" : "screen.docket.told-supplied-copy")
      : null,
    copy == null || copy.cleaned === null ? null : said(codeWord("public-docket", copy.cleaned)),
    copy?.cleaned === "cleaned_copy" ? said("screen.case.cleaned-without") : null,
    copy?.cleaned === "cleaned_copy" ? said("screen.case.cleaned-may-hold") : null,
    copy?.publicBy == null
      ? null
      : sentences(
          said("screen.docket.told-public"),
          member(copy.publicBy.member),
          called("address" in copy.publicBy.where ? copy.publicBy.where.address : copy.publicBy.where.office),
        ),
    copy == null || copy.printed === null ? null : printedSaid(copy.printed),
    copy?.unread == null ? null : said(`screen.docket.contacts-unread-${copy.unread}`),
    its.pointsToOriginal ? said("screen.docket.told-original") : null,
    its.otherForms.length === 0 ? null : said("screen.docket.told-other-forms"),
    ...its.otherForms.map((one) => line(identifier(one.material), editions(one.editions))),
  ];
  return says.filter((one) => one !== null);
}

/** The beginning of a fingerprint, enough to tell a case's documents apart by where it is only read. */
export const shortOf = (sha256: string): string => sha256.slice(0, 12);
/** A document of an edition by what that calls it, as the edition it is deleted from was read. */
const materialNamed = (view: DocketView, sha256: string): View => {
  const page = valueIn(asked(view.readings.deleteFrom));
  const held = page === null ? undefined : factsOf(page).materials.find((one) => one.sha256 === sha256);
  return held === undefined ? said("screen.document.a-document") : materialCalled(held);
};

/** What a deletion would do, and what it doesn't reach. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
const ofDeletion = (view: DocketView, { document, goes, stays, held }: Deletion): View =>
  layout(
    "stack",
    paragraph(said({ key: "screen.docket.delete-goes", values: { count: goes } })),
    document === null
      ? null
      : layout(
          "stack",
          layout(
            "sheet",
            ...document.from.map((one) =>
              row({
                key: `from-${one.edition}`,
                mark: withIcon("document"),
                words: strong(line(materialNamed(view, one.material), editionSaid(one.edition))),
                beneath: line(
                  identifier(one.material),
                  said(codeWord("docket-signing.deletion-told.own-words", one.ownWords)),
                  one.titled ? said("screen.docket.delete-title") : null,
                ),
                says: together(
                  one.rules.length === 0
                    ? null
                    : sentences(
                        said("screen.docket.delete-rules"),
                        joined(
                          one.rules.map(({ citedAs, portion }) => ruleCalled(citedAs, portion)),
                          "; ",
                        ),
                      ),
                  one.findings.length === 0
                    ? small(said("screen.docket.delete-no-finding"))
                    : sentences(
                        said("screen.docket.delete-findings"),
                        joined(one.findings.map((id) => findingNamed(view, id))),
                      ),
                ),
              }),
            ),
          ),
          paragraph(said("screen.docket.delete-never-whole")),
        ),
    stays.length === 0
      ? null
      : layout(
          "stack",
          paragraph(said("screen.docket.delete-stays")),
          list(
            stays.map(({ file, at, cause }) =>
              line(
                identifier(file),
                joined((at as unknown as readonly PublishedPlace[]).map(placeSaid)),
                cause ? said("screen.docket.delete-cause") : null,
              ),
            ),
          ),
        ),
    held.length === 0
      ? null
      : sentences(
          said("screen.docket.delete-held"),
          joined(
            held.map((id) =>
              thing({
                ...{ kind: "document", id, name: said("screen.document.a-document") },
                card: [said("screen.intake.document-card")],
              }),
            ),
          ),
        ),
    paragraph(said("screen.docket.delete-held-more")),
    // Said whether or not a litigation hold stands, so that nobody learns of one here.
    paragraph(said("screen.docket.delete-locked")),
    paragraph(said("screen.docket.delete-elsewhere")),
    paragraph(said("screen.docket.delete-host")),
  );
/** Where a published file stands: with an edition of a case, or with an entry of its docket. */
type PublishedPlace =
  | { readonly at: { readonly case: string; readonly edition: number } }
  | { readonly docket: { readonly case: string; readonly entry: number } };
const placeSaid = (one: PublishedPlace): View =>
  "docket" in one
    ? link(entryAt(one.docket.case, one.docket.entry), entrySaid(one.docket.entry))
    : link(publicCase(one.at.case, one.at.edition), editionSaid(one.at.edition));

/** What the copy that an entry would carry holds unseen: nothing is signed before this was shown, or couldn't be. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function heldUnseen({ readings }: DocketView) {
  const read = asked(readings.holds);
  return read.is === "read" ? (read.value.each[0] ?? ({ is: "waiting" } as const)) : ({ is: "waiting" } as const);
}

// ---- signing it ----

const OF: Readonly<Partial<Record<Place, "withdrawEditions" | "deleteForCause">>> = {
  withdrawal: "withdrawEditions",
  deletion: "deleteForCause",
};
/** What is said last, above the button, of an entry that nothing takes back. */
const LAST: Readonly<Partial<Record<Place, Phrase>>> = {
  withdrawal: "screen.docket.last-withdrawal",
  deletion: "screen.docket.last-deletion",
};

/** The one act: the owner's key signs the very text that is shown, and the entry is public. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:bxjjh5 — An attested act's surface states what the signature asserts and what it does not
function signing(view: DocketView, { at, asked: what }: Doing, prepared: Prepared, seen: string | null): View {
  const { me, readings } = view;
  const roster = readings.roster;
  const accepted = (valueIn(roster) ?? []).filter((one) => one.accepted).map(({ key }) => String(key));
  const ways = waysToSign(view, accepted);
  const taken = wayTaken(view, ways);
  const name = formOf(view, "entry");
  if (roster.is !== "read") return together(unreadSaid(roster));
  if (ways.length === 0)
    return together(note("screen.docket.no-key"), layout("links", way("/app/account", "screen.publish.key-account")));
  const { place } = what;
  const options = {
    key: prepared.sha256 as string,
    tone: "primary" as const,
    reason: "none" as const,
    first: async <T extends { readonly signature: string }>(args: T, given: Given): Promise<T | Missing> => {
      if (taken === undefined) return { missing: "screen.team.copy-key-needed" };
      const key = await keyGiven(taken, given, name, accepted);
      if ("missing" in key) return key;
      const opening =
        key.kind === "device"
          ? ({ kind: "device" } as const)
          : ({ kind: "personal", passphrase: given.typed(`${name}-passphrase`) } as const);
      const signed = await signWith(window, key, opening, NAMESPACE, [prepared.statement]);
      return signed.ok
        ? { ...args, signature: signed.value.signatures[0] ?? "" }
        : { missing: SIGNING_WORDS[signed.code] };
    },
    then: ({ written }: { readonly written: unknown }) =>
      view.remember({
        ...finished(view, "entry", at, disclosureIn(at)),
        ...{ ...NOTHING_BEGUN, signed: written as Answer<"placeEntry"> },
      }),
  };
  // The signature is put in once the key has made it.
  const signed = { asked: what, text: prepared.text, signature: "" };
  // The entry's text doesn't say by whose word a document goes as it is, so what the owner was told of it goes along.
  const listed = { ...signed, publicBy: prepared.told.copy?.publicBy ?? null };
  const by = OF[place];
  return layout(
    "panel",
    paragraph(outward, space, strong(said(codeWord("docket-signing", place)))),
    form(
      me === null
        ? null
        : layout(
            "note",
            said("screen.publish.sign-as"),
            space,
            member(me.member),
            called(". "),
            said("screen.docket.sign-public"),
          ),
      small(said("screen.docket.sign-says")),
      LAST[place] === undefined ? null : note(LAST[place]),
      note("screen.add-ons.warning"),
      choosingKey(view, ways, taken, name),
      layout(
        "acts",
        by === "withdrawEditions"
          ? act(OPS.withdrawEditions, {
              ...options,
              args: (given) => keyMissing(taken, given, name) ?? (signed as unknown as Taken<"withdrawEditions">),
            })
          : by === "deleteForCause"
            ? act(OPS.deleteForCause, {
                ...options,
                args: (given) =>
                  keyMissing(taken, given, name) ??
                  ({ ...signed, seen: seen ?? "" } as unknown as Taken<"deleteForCause">),
              })
            : act(OPS.placeEntry, {
                ...options,
                args: (given) => keyMissing(taken, given, name) ?? (listed as unknown as Taken<"placeEntry">),
              }),
      ),
    ),
  );
}

const UNLAWFUL: MaterialUnlawful = "material_unlawful";
/** Letting a document be published again that was deleted elsewhere as unlawful to hold, where the entry brings it. */
function lettingIn(view: DocketView, { asked: what }: Doing): View | null {
  const document =
    what.place === "disclosure"
      ? what.document?.document
      : what.place === "filing"
        ? valueIn(asked(view.readings.filing))?.given.document
        : null;
  return document == null
    ? null
    : layout(
        "stack",
        courtOver(view, OPS.letMaterialIn),
        layout(
          "acts",
          act(OPS.letMaterialIn, {
            ...{ key: document, tone: "quiet" },
            args: ({ reason }) => ({ material: { document }, reason }),
            ...told(view, OPS.letMaterialIn),
          }),
        ),
      );
}

/** Saying of each thing in an owner's own document that reads as an address or a phone number why it is no person's,
 *  after which the entry is prepared again. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
function contactsAsked(view: DocketView, { at, asked: what }: Doing, { facts = [] }: RefusalCame): View | null {
  const words = facts.flatMap(({ name, value }) => (name === "contact" && typeof value === "string" ? [value] : []));
  if (words.length === 0 || what.place !== "disclosure" || what.document === null) return null;
  const { document } = what;
  const nameOf = (place: number): string => `${formOf(view, at)}-contact-${place}`;
  return form(
    ...words.map((one, place) =>
      layout(
        "stack",
        strong(called(one)),
        field({
          ...{ name: nameOf(place), label: "screen.docket.contacts-why", takes: "lines" },
          ...{ ownWords: true, most: REASON_MOST },
        }),
      ),
    ),
    layout(
      "acts",
      press({
        key: `contacts-${at}`,
        label: "screen.docket.prepare",
        means: "screen.docket.prepare-means",
        does: ({ typed }) => {
          const more = words.map((one, place) => ({ words: one, why: typed(nameOf(place)).trim() }));
          const looked = [...(document.looked ?? []), ...more.filter(({ why }) => why !== "")];
          view.remember(begun(at, { ...what, document: { ...document, looked } }));
        },
      }),
    ),
  );
}

/** What a prepared entry states: its text is the plain JSON of it (`writeDocketEntry` of `slice/public-docket`). */
const entryIn = ({ text }: Pick<Prepared, "text">): DocketEntry => JSON.parse(text) as DocketEntry;
/** The entry as it would be published, once it is prepared; or why it can't be. */
function ready(view: DocketView, doing: Doing): View {
  const read = asked(view.readings.prepared);
  const deletes = doing.asked.place === "deletion";
  const shown = asked(view.readings.deletion);
  const leave = press({
    key: "leave-entry",
    label: "screen.docket.leave",
    means: "screen.docket.leave-means",
    tone: "quiet",
    does: () => view.remember(NOTHING_BEGUN),
  });
  // The entry isn't prepared again by itself, so where signing it was refused because something changed, this is the
  // way on.
  const again = together(
    small(said("screen.publish.check-again-say")),
    layout(
      "acts",
      act(OPS.prepareEntry, {
        key: "again",
        label: "screen.publish.check-again",
        tone: "quiet",
        reason: "none",
        args: () => doing.asked as unknown as Taken<"prepareEntry">,
      }),
      leave,
    ),
  );
  if (read.is === "refused")
    return layout(
      "box",
      refusal({ refusal: read.refusal, op: read.op }),
      read.refusal.code === UNLAWFUL ? lettingIn(view, doing) : null,
      contactsAsked(view, doing, read.refusal),
      again,
    );
  if (read.is !== "read") return layout("box", unreadSaid(read), layout("acts", leave));
  const deletion = deletes ? valueIn(shown) : null;
  const held = read.value.told.copy?.holds == null ? null : heldUnseen(view);
  return layout(
    "box",
    subsection(
      "screen.docket.entry-read",
      entryToCome(entryIn(read.value)),
      small(said("screen.docket.entry-read-says")),
    ),
    subsection("screen.docket.entry-text", whole(read.value.text), small(said("screen.docket.entry-text-says"))),
    subsection("screen.docket.entry-signs", whole(read.value.statement), small(said("screen.docket.entry-signs-says"))),
    subsection("screen.docket.before-signing", list(toldOf(view, read.value))),
    held === null ? null : holdsSaid(held),
    !deletes
      ? null
      : subsection(
          "screen.docket.delete-told",
          shown.is === "refused"
            ? refusal({ refusal: shown.refusal, op: shown.op })
            : (unreadSaid(shown) ?? (deletion === null ? null : ofDeletion(view, deletion))),
        ),
    (deletes && deletion === null) || held?.is === "waiting"
      ? null
      : signing(view, doing, read.value, deletion?.seen ?? null),
    again,
  );
}

/** What came of the last signature here: public, or going on by itself while its document is copied. */
export function justSigned(view: DocketView): View | null {
  const { signed } = view.memory;
  return signed === null
    ? null
    : layout(
        "sheet",
        row({
          key: `signed-${signed.entry}`,
          mark: withIcon(signed.state === "placed" ? "signed" : "clock"),
          words: line(strong(entrySaid(signed.entry)), said(codeWord("docket-signing", signed.state))),
          end:
            signed.state === "placed"
              ? link(entryAt(signed.case, signed.entry), said("screen.docket.open-entry"))
              : null,
        }),
      );
}
