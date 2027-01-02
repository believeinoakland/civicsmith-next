// What a member does with the copy itself: outside evidence of when it existed, who stands behind it and where it came
// from, who may see it, a copy with parts covered, a photo's marks, and taking it out of use or away.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { WhereToGet } from "@civicsmith/slice-renditions";
import {
  act,
  called,
  checked,
  empty,
  explained,
  field,
  fileAddress,
  fold,
  form,
  type Given,
  identifier,
  layout,
  link,
  list,
  type Missing,
  moment,
  outward,
  type Phrase,
  paragraph,
  picture,
  press,
  type RowParts,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  tag,
  together,
  turnedAway,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { quoteOf } from "./citing.ts";
import { looksFor } from "./looked.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  allDone,
  alsoLeftOut,
  documentAmong,
  documentAt,
  fileWith,
  HOLDS,
  heldWhy,
  isProject,
  joined,
  line,
  type Placed,
  placeOf,
  projectNamed,
  sentences,
  sizeOf,
  space,
  turning,
  WHOLE_DOCUMENT,
} from "./parts.ts";
import { asDocuments, chosenFor, finder } from "./picking.ts";
import { type Cover, type DocumentView, type Memory, type Reads, type Stays, turnedIn, turner } from "./seen.ts";

// ---- outside evidence of when it existed ----

/** What came of asking, as a row says it beneath the act that asked. */
const cameBeneath = ({ attested }: Memory, kind: "timestamp" | "archive_save"): Pick<RowParts, "says"> =>
  attested?.kind === kind ? { says: cameOf(attested) } : {};
/** What came of asking: held, with where or when; not given, and why; or put off, and until when. */
function cameOf(attested: NonNullable<Memory["attested"]>): View {
  switch (attested.outcome) {
    case "held":
      return row({
        mark: withIcon("accepted"),
        words: said(attested.kind === "timestamp" ? "screen.document.timestamp-held" : "screen.document.archive-held"),
        beneath: [
          called(attested.service),
          attested.kind === "archive_save"
            ? identifier(attested.copy)
            : attested.states === null
              ? null
              : moment(attested.states),
        ],
      });
    case "failed":
      return turnedAway(
        said(attested.kind === "timestamp" ? "screen.document.timestamp-failed" : "screen.document.archive-failed"),
        space,
        said(codeWord("fetch", attested.why)),
      );
    case "paced":
      return row({
        mark: withIcon("clock"),
        words: together(said("screen.document.attest-later"), space, moment(attested.until)),
      });
  }
}

/** Asking somebody outside to vouch for when these exact bytes existed, with what that can't do; and that asking an
 *  archive tells everybody of the team's interest in the address. */
// canon:7bffs7 — Co-attestation's words state the question it answers: when these exact bytes existed
// canon:erg9nx — Get a trusted timestamp or co-attest a capture
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
function whenItExisted({ memory, remember }: DocumentView, { capture, address }: HeldDocument): View | null {
  if (capture === null) return null;
  return together(
    layout(
      "sheet",
      row({
        mark: withIcon("signed"),
        words: said("screen.document.timestamp-says"),
        end: act(OPS.requestTimestamp, {
          label: "screen.document.timestamp",
          args: () => ({ capture }),
          then: ({ written: attested }) => remember({ attested }),
        }),
        ...cameBeneath(memory, "timestamp"),
      }),
      ...(address === null
        ? []
        : [
            row({
              mark: withIcon("outward"),
              words: said("screen.document.archive-says"),
              beneath: outward,
              end: act(OPS.requestArchiveSave, {
                args: () => ({ capture }),
                then: ({ written: attested }) => remember({ attested }),
              }),
              ...cameBeneath(memory, "archive_save"),
            }),
          ]),
    ),
  );
}

// ---- who stands behind it, and where it came from ----

const linesOf = (text: string): readonly string[] =>
  text
    .split("\n")
    .map((one) => one.trim())
    .filter((one) => one !== "");

/** Saying who issued the document, or that it can't be told and who else it may come from. */
// canon:20yswe — Declare where a document came from and whether its route can be shown
function whoIssued(view: DocumentView, { document, capture }: HeldDocument): View | null {
  if (capture === null || !view.offers(OPS.determineAuthority)) return null;
  return fold(
    "authority",
    "screen.document.authority",
    form(
      layout("note", said("screen.document.authority-says")),
      field({
        name: "issuer",
        label: "screen.document.issuer",
        help: "screen.document.issuer-help",
        takes: "line",
      }),
      field({
        name: "other-origins",
        label: "screen.document.other-origins",
        help: "screen.document.other-origins-help",
        takes: "lines",
      }),
      act(OPS.determineAuthority, {
        label: "screen.document.authority-act",
        // Refused where it is another member's to say, it names them.
        names: (member) => called(member),
        args: ({ typed }) => {
          const [issuer, otherOrigins] = [typed("issuer").trim(), linesOf(typed("other-origins"))];
          if (issuer !== "" && otherOrigins.length > 0) return { missing: "screen.document.authority-one" };
          if (issuer !== "") return { capture, document, outcome: { status: "determined" as const, issuer } };
          return otherOrigins.length === 0
            ? { missing: "screen.document.authority-needed" }
            : { capture, document, outcome: { status: "undetermined" as const, otherOrigins } };
        },
      }),
    ),
  );
}

type Matched = Reads["matched"]["given"]["items"][number];
/** The other document of a match. */
export const matchedWith = ({ held, posted }: Pick<Matched, "held" | "posted">, document: string): string =>
  held === document ? posted : held;

/** One match: with which document, who recorded it, when and in what words; and taking it back, or who did, when and
 *  why. */
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
function matchRow(view: DocumentView, one: Matched, read: Reads["matched"]["each"], document: string): RowParts {
  const { held, posted, by, at, reason, withdrawn } = one;
  return {
    key: `match-${held}-${posted}-${at}`,
    mark: withIcon(withdrawn === null ? "accepted" : "sever"),
    words: documentAmong(matchedWith(one, document), read),
    beneath: [said({ key: "screen.document.matched-by", values: { member: by } }), moment(at)],
    says: together(
      written(reason),
      withdrawn === null
        ? null
        : paragraph(
            said({ key: "screen.document.match-taken-back", values: { member: withdrawn.by } }),
            space,
            moment(withdrawn.at),
            called(": "),
            written(withdrawn.reason),
          ),
    ),
    ...(withdrawn === null &&
      view.offers(OPS.withdrawMatch) && {
        end: act(OPS.withdrawMatch, {
          key: `${held}-${posted}`,
          tone: "quiet",
          args: ({ reason: why }) => ({ held, posted, reason: why }),
        }),
      }),
  };
}
/** The matches recorded of the document, on whichever side of them it stands: those that count, and beneath them those
 *  taken back. */
function matchesOf(view: DocumentView, document: string): View {
  const turned = turnedIn(view.memory, "matched");
  return state(view.readings.matched, ({ given: { items, next }, each }) => {
    const rows = (all: readonly Matched[]): View | null =>
      all.length === 0 ? null : layout("sheet", ...all.map((one) => row(matchRow(view, one, each, document))));
    const back = rows(items.filter(({ withdrawn }) => withdrawn !== null));
    return together(
      rows(items.filter(({ withdrawn }) => withdrawn === null)),
      back === null ? null : together(layout("note", said("screen.document.matches-taken-back")), back),
      items.length === 0 && turned.length > 0 ? empty("screen.document.none-on-page") : null,
      turning("matched", turned, next, turner(view, "matched")),
    );
  });
}

/** Saying that the copy in hand and one that was posted are the same, and what members said so of either. A document that
 *  can't be matched from here, and was matched with none that the member may see, shows nothing of it. */
function matches(view: DocumentView, { document, grade: { rests } }: HeldDocument): View | null {
  const { matched } = view.readings;
  if (!(rests === "member" || rests === "in_person") || !view.offers(OPS.corroborateCopy)) {
    const isNone =
      matched.is === "waiting" ||
      (matched.is === "read" &&
        matched.value.given.items.length === 0 &&
        turnedIn(view.memory, "matched").length === 0);
    return isNone ? null : fold("corroborate", "screen.document.matched", matchesOf(view, document));
  }
  const posted = chosenFor(view.memory, "posted");
  return fold(
    "corroborate",
    "screen.document.corroborate",
    layout(
      "stack",
      matchesOf(view, document),
      layout("note", said("screen.document.corroborate-says")),
      finder(view, {
        name: "posted",
        label: "screen.document.posted-copy",
        found: view.readings.found,
        offers: asDocuments,
      }),
      form(
        field({
          name: "posted-compared",
          label: "screen.document.compared",
          help: "screen.document.compared-help",
          takes: "lines",
          ownWords: true,
        }),
        act(OPS.corroborateCopy, {
          reason: "own",
          args: ({ typed }) => {
            const reason = typed("posted-compared").trim();
            if (posted === null) return { missing: "screen.document.other-document-needed" };
            return reason === ""
              ? { missing: "screen.document.compared-needed" }
              : { held: document, posted: posted.id, reason };
          },
        }),
      ),
    ),
  );
}

/** Where the document came from, as members say: a later word stands beside an earlier one, and takes nothing away. */
// canon:20yswe — Declare where a document came from and whether its route can be shown
export function cameFrom(view: DocumentView, { document }: HeldDocument): View {
  if (!view.offers(OPS.declareOrigin)) return together();
  return section(
    "screen.document.came-from",
    state(
      view.readings.origins,
      ({ systems }) =>
        form(
          field({
            name: "origin",
            label: "screen.document.origin-system",
            help: "screen.document.origin-help",
            takes: { one: systems.map(({ system, name }) => ({ value: system, words: called(name) })) },
            choices: "menu",
          }),
          act(OPS.declareOrigin, {
            on: document,
            label: "screen.document.origin-act",
            args: ({ chosen, reason }) => {
              const system = chosen("origin");
              return system === null || system === ""
                ? { missing: "screen.document.origin-needed" }
                : { document, system, reason };
            },
          }),
          layout("note", said("screen.document.origin-says")),
        ),
      { none: ({ systems }) => systems.length === 0, empty: empty("screen.document.origin-none") },
    ),
    { means: "screen.document.came-from-means" },
  );
}

// ---- who may see it ----

type Confided = Answer<"limitedDocuments">["items"][number];

/** The projects its holder may share it with, each once, those it is limited to already left out: those on whose questions
 *  it may bear, their own, and then those that anybody may learn of; and the page after them, where there is one. The
 *  directory leaves out a project the reader is invited to, so a discoverable one is taken from their own; a hidden one
 *  isn't theirs to pick until they join. */
// canon:aw74y2 — A discoverable project shows its existence and name, and accepts requests
function sharedWith(
  { limitedTo }: Confided,
  own: Answer<"ownProjects">,
  bearings: Answer<"limitedBearings">,
  { given, each: further }: Reads["listed"],
): { readonly offered: readonly { readonly project: string; readonly name: string }[]; readonly next: string | null } {
  const pages = [given, ...further.flatMap((one) => (one.is === "read" ? [one.value] : []))];
  const all = [
    ...bearings.flatMap(({ projects }) => projects),
    ...own.filter(({ position, sight }) => position !== "invited" || sight === "discoverable"),
    ...pages.flatMap(({ entries }) => entries),
  ];
  const last = pages.length === further.length + 1 ? pages.at(-1) : undefined;
  return {
    offered: all.filter(
      ({ project }, at) => !limitedTo.includes(project) && all.findIndex((one) => one.project === project) === at,
    ),
    next: last?.more ? last.after : null,
  };
}

/** The questions it may bear on, each with the projects that work on it, by the holder's own sight. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
const bearsOn = (bearings: Answer<"limitedBearings">): View | null =>
  bearings.length === 0
    ? null
    : together(
        layout("note", said("screen.document.share-bears")),
        layout(
          "sheet",
          ...bearings.map(({ question, words, projects }) =>
            row({
              key: `bears-${question}`,
              mark: withIcon("machine"),
              words: link(screenAddress(["app", "question", ":subject"], { subject: question }), called(words)),
              beneath: together(
                said("screen.document.share-bears-in"),
                called(": "),
                joined(projects.map(({ name }) => called(name))),
              ),
            }),
          ),
        ),
      );

/** Picking the projects, with what it means said before the act, and which of them it may be of use to. Nothing is ticked
 *  beforehand. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
function sharing(view: DocumentView, one: Confided): View {
  const { memory, readings, remember } = view;
  return state(readings.ownProjects, (own) =>
    state(readings.listed, (listed) => {
      const bearings = readings.bearings.is === "read" ? readings.bearings.value : [];
      const { offered, next } = sharedWith(one, own, bearings, listed);
      return form(
        state(readings.bearings, (read) => bearsOn(read) ?? together()),
        offered.length === 0
          ? empty("screen.document.share-none-left")
          : field({
              name: "share-with",
              label: "screen.document.share-with",
              takes: { any: offered.map(({ project, name }) => ({ value: project, words: called(name) })) },
              choices: "plain",
            }),
        next === null
          ? null
          : press({
              key: "share-more",
              label: "screen.document.share-more",
              means: "screen.document.share-more-means",
              tone: "quiet",
              does: () => remember({ listedOn: [...memory.listedOn, next] }),
            }),
        layout("note", sentences(said("screen.document.share-along"), said("screen.document.share-ai"))),
        layout(
          "acts",
          act(OPS.shareWithProjects, {
            on: one.document,
            reason: "asked",
            args: ({ ticked, reason }) => {
              const projects = ticked("share-with");
              return projects.length === 0
                ? { missing: "screen.document.share-none" }
                : { documents: [one.document], projects, reason };
            },
            then: ({ written: each }) => {
              if (allDone(each)) remember({ confiding: null, listedOn: [] });
            },
          }),
          leaveIt(view),
        ),
      );
    }),
  );
}
const leaveIt = ({ remember }: DocumentView): View =>
  press({
    key: "leave-confided",
    label: "screen.document.share-leave",
    means: "screen.document.share-leave-means",
    tone: "quiet",
    does: () => remember({ confiding: null, listedOn: [], handle: null }),
  });

/** Naming the member who holds it from then on. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
function handingOn(view: DocumentView, { document }: Confided): View {
  const { memory, readings, remember } = view;
  // Asked once something was typed, and then none is waited for.
  const { members } = memory.handle === null ? { members: null } : readings;
  return form(
    field({
      name: "hand-to",
      label: "screen.project.handle",
      help: ["screen.document.share-hand-to", "screen.project.handle-help"],
      takes: "line",
      paused: (handle) => remember({ handle: handle.trim() }),
      ...(members?.is === "read" && {
        suggests: members.value.members
          .filter((member) => member !== view.me?.member)
          .map((member) => ({ value: member, words: called(member) })),
      }),
    }),
    layout(
      "acts",
      act(OPS.handOver, {
        on: document,
        reason: "asked",
        args: ({ typed, reason }) => {
          const to = typed("hand-to").trim();
          return to === "" ? { missing: "screen.project.member-needed" } : { documents: [document], to, reason };
        },
        then: ({ written: each }) => {
          if (allDone(each)) remember({ confiding: null, handle: null });
        },
      }),
      leaveIt(view),
    ),
  );
}

/** Who may see a limited document, and what the member who holds it may do about that: share it, hand it on, open it. To
 *  anybody else who reads it, whose it is to do so. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
function confided(view: DocumentView, one: Confided, standings: Parameters<typeof projectNamed>[1]): View {
  const { document, holder, limitedTo, mayOpen } = one;
  // Once it is kept to some projects, picking the first of them is over.
  const confiding = view.memory.confiding === "limit" ? null : view.memory.confiding;
  if (holder === null) return layout("small", said("screen.document.share-nobody"));
  if (holder !== view.me?.member)
    return layout("small", said({ key: "screen.document.share-holder", values: { holder } }));
  return together(
    layout(
      "small",
      sentences(
        said("screen.document.share-yours"),
        limitedTo.length === 0
          ? null
          : together(
              joined(limitedTo.map((project) => projectNamed(project, standings))),
              called(": "),
              said("screen.document.share-has"),
            ),
      ),
    ),
    mayOpen ? null : layout("note", said("screen.document.share-file")),
    confiding === "share" && mayOpen ? sharing(view, one) : null,
    confiding === "hand" ? handingOn(view, one) : null,
    confiding !== null
      ? null
      : layout(
          "acts",
          mayOpen
            ? press({
                key: "share",
                label: "screen.document.share-with-more",
                means: "screen.document.share-with-more-means",
                does: () => view.remember({ confiding: "share" }),
              })
            : null,
          press({
            key: "hand",
            label: "screen.document.share-hand",
            means: "screen.document.share-hand-means",
            does: () => view.remember({ confiding: "hand" }),
          }),
          mayOpen
            ? act(OPS.openToTeam, {
                on: document,
                reason: "asked",
                args: ({ reason }) => ({ documents: [document], reason }),
              })
            : null,
        ),
    confiding === null && mayOpen ? looksFor(view) : null,
  );
}

/** Whether it came by a public way, as far as it says so itself. Such a one is never kept to some projects. */
const isPublic = ({ address, grade: { rests } }: Pick<HeldDocument, "address" | "grade">): boolean =>
  address !== null || rests === "fetched" || rests === "archived" || rests === "page";

/** Picking the projects it is to be kept to, among those the member has joined, since they would else lose it themselves.
 *  Nothing is ticked beforehand. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
function limiting(view: DocumentView, document: string): View {
  const { memory, readings, remember } = view;
  if (memory.confiding !== "limit")
    return layout(
      "acts",
      press({
        key: "limit",
        label: "screen.document.limit-to",
        means: "screen.document.limit-to-means",
        does: () => remember({ confiding: "limit" }),
      }),
    );
  return state(readings.ownProjects, (own) => {
    const joined = own.filter(({ position, active }) => position !== "invited" && active !== false);
    return form(
      layout("note", said("screen.document.limit-to-says")),
      joined.length === 0
        ? empty("screen.document.limit-none")
        : field({
            name: "limit-to",
            label: "screen.document.limit-which",
            takes: { any: joined.map(({ project, name }) => ({ value: project, words: called(name) })) },
            choices: "plain",
          }),
      layout(
        "acts",
        joined.length === 0
          ? null
          : act(OPS.limitToProjects, {
              on: document,
              label: "screen.document.limit-to",
              reason: "asked",
              args: ({ ticked, reason }) => {
                const projects = ticked("limit-to");
                return projects.length === 0
                  ? { missing: "screen.document.share-none" }
                  : { documents: [document], projects, reason };
              },
              then: () => remember({ confiding: null }),
            }),
        leaveIt(view),
      ),
    );
  });
}

/** Keeping it to the project it was opened from, where the member has joined that, or to those they pick; that this can't
 *  be, of one that is public; or, of one that is kept to some, what its holder may do. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function whoSees(view: DocumentView, held: HeldDocument): View {
  const { document, limitedTo } = held;
  const { within } = view.address;
  if (limitedTo !== null)
    return state(view.readings.confided, ({ each: [listed] }) =>
      listed === undefined
        ? together()
        : state(listed, ({ items: [one], standings }) =>
            one === undefined ? together() : confided(view, one, standings),
          ),
    );
  if (isPublic(held)) return layout("small", said("screen.document.limit-public"));
  if (!view.offers(OPS.limitToProjects)) return together();
  if (within === null || !isProject(within)) return limiting(view, document);
  return state(view.readings.ownProjects, (own) =>
    own.some(({ project, position }) => project === within && position !== "invited")
      ? together(
          layout("note", said("screen.document.limit-says")),
          act(OPS.limitToProjects, {
            on: document,
            label: "screen.document.limit-here",
            args: ({ reason }) => ({ documents: [document], projects: [within], reason }),
          }),
        )
      : limiting(view, document),
  );
}

// ---- a copy with parts covered ----

const CLASSES = [
  "identity",
  "home_address",
  "contact",
  "health",
  "child",
  "financial_account",
  "security",
  "privileged",
  "confidential_source",
  "other",
] as const;
type Removal = Reads["redactions"]["candidates"][number];
type Kind = NonNullable<Removal["class"]>;
const isClass = (value: string): value is Kind => CLASSES.some((one) => one === value);

const coverPlace = ({ place }: Pick<Removal, "place"> | Cover): View => {
  switch (place.at) {
    case "extent":
      return placeOf(place.extent as Placed);
    case "page":
    case "area":
      return said({ key: "screen.document.page", values: { page: place.page + 1 } });
    case "metadata":
      return identifier(place.field);
  }
};
const coverRow = (
  { place, class: kind, reason }: Pick<Removal, "place" | "class" | "reason">,
  key: string,
): RowParts => ({
  key,
  mark: withIcon("withheld"),
  words: coverPlace({ place }),
  // Of one whose kind is kept from the reader it is said that it is to be looked at again, and nothing else.
  beneath: said(kind === null ? "screen.document.flagged-again" : codeWord("capture", kind)),
  says: explained(reason),
});

/** The names of the fields for the next place to cover. Each place added has its own, so that nothing said of one stands
 *  there for the next. */
const coverFields = ({ coversAdded }: Memory) =>
  ({
    class: `cover-class-${coversAdded}`,
    why: `cover-why-${coversAdded}`,
    page: `cover-page-${coversAdded}`,
  }) as const;

/** What was said of a picture was said of those covered then: with one more to cover it is asked again. */
const wordsAlone = (stays: Memory["stays"]): Memory["stays"] => stays.filter(({ says }) => says !== null);

/** Adds a place to what is to be covered, of the class and for the reason the member gave, or says what is missing. */
// canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
function takeCover(
  { memory, remember }: DocumentView,
  place: Cover["place"] | Missing,
  { typed, chosen }: Given,
): void {
  const names = coverFields(memory);
  const [kind, reason] = [chosen(names.class), typed(names.why).trim()];
  if ("missing" in place) return remember({ coverMissing: place.missing });
  if (kind === null || !isClass(kind) || reason === "")
    return remember({ coverMissing: "screen.document.cover-needed" });
  remember({
    covers: [...memory.covers, { place, class: kind, reason }],
    stays: wordsAlone(memory.stays),
    coversAdded: memory.coversAdded + 1,
    coverMissing: null,
  });
}

/** What is to be covered, put together one place at a time: the passage chosen on the page, or a whole page. */
function covering(view: DocumentView): View {
  const { memory, readings } = view;
  const { passage, coverMissing } = memory;
  const names = coverFields(memory);
  const pages = readings.text.is === "read" ? (readings.text.value.reading?.pages ?? null) : null;
  /** The page typed, else the passage chosen. A page that isn't one is never passed over for the passage. */
  const placeGiven = ({ typed }: Given): Cover["place"] | Missing => {
    const [text, page] = [typed(names.page).trim(), Number(typed(names.page))];
    if (pages !== null && text !== "")
      return Number.isInteger(page) && page >= 1 && page <= pages
        ? { at: "page", page: page - 1 }
        : { missing: { key: "screen.document.type-page-needed", values: { pages } } };
    return passage === null
      ? { missing: "screen.document.cover-place-needed" }
      : { at: "extent", extent: passage.place };
  };
  return layout(
    "stack",
    passage === null
      ? layout("small", said("screen.document.cover-choose"))
      : layout(
          "small",
          said("screen.document.cover-chosen"),
          space,
          placeOf(passage.place),
          called(": "),
          called(quoteOf(passage.text)),
        ),
    pages === null
      ? null
      : field({
          name: names.page,
          label: "screen.document.cover-page",
          help: "screen.document.cover-page-help",
          takes: "number",
        }),
    field({
      name: names.class,
      label: "screen.document.cover-class",
      takes: { one: CLASSES.map((value) => ({ value, words: said(codeWord("capture", value)) })) },
      choices: "menu",
    }),
    field({
      name: names.why,
      label: "screen.document.cover-why",
      help: "screen.document.cover-why-help",
      takes: "line",
      ownWords: true,
    }),
    layout(
      "acts",
      press({
        label: "screen.document.cover-add",
        means: "screen.document.cover-add-means",
        does: (given) => takeCover(view, placeGiven(given), given),
      }),
    ),
    coverMissing === null ? null : checked(false, said(coverMissing)),
  );
}

/** Places somebody flagged, which a member takes into the copy or passes over. One of which no reason is shown they take
 *  for the reason they type themselves, since readers of the copy are told it; and one whose kind isn't told them, as the
 *  kind they choose too. */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
function flagged(view: DocumentView, document: string, all: Reads["redactions"]["candidates"]): View | null {
  const { memory, remember } = view;
  if (all.length === 0) return null;
  const takes = ({ place, class: kind, reason }: (typeof all)[number], given: Given): void => {
    if (kind === null) return takeCover(view, place as Cover["place"], given);
    const own = reason === "" ? given.typed(coverFields(memory).why).trim() : null;
    if (own === "") return remember({ coverMissing: "screen.document.flag-needs-why" });
    remember({
      covers: [...memory.covers, { place: place as Cover["place"], class: kind, reason: own ?? reason }],
      stays: wordsAlone(memory.stays),
      coversAdded: memory.coversAdded + (own === null ? 0 : 1),
      coverMissing: null,
    });
  };
  return layout(
    "sheet",
    ...all.map((one) => {
      const { place } = one;
      return row({
        ...coverRow(one, `flagged-${one.candidate}`),
        mark: withIcon(one.byAssistant ? "machine" : "noticed"),
        end: layout(
          "acts",
          place.at !== "extent" && place.at !== "page"
            ? null
            : press({
                key: `take-${one.candidate}`,
                label: "screen.document.cover-take",
                means: "screen.document.cover-add-means",
                does: (given) => takes(one, given),
              }),
          act(OPS.passOverCandidates, {
            on: document,
            key: String(one.candidate),
            tone: "quiet",
            args: () => ({ document, candidates: [one.candidate] }),
          }),
        ),
      });
    }),
  );
}

type Redaction = Reads["redactions"]["redactions"][number];
/** Places of a document, each as it is said. */
const placesOf = (all: readonly unknown[]): View => list(all.map((one) => placeOf(one as Placed)));

/** What the redactor says of a copy, so that whoever judges it is told each thing that was not proved: where covered
 *  words still show, where the copy could not be read, which removals were not looked for in the rest of it, of which the
 *  page may still show how long the words were, and what else it leaves out. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
function toldOfCopy({ told, removals }: Redaction): View | null {
  if (told === null) return null;
  const { stillShown, unread, unsought, followed, leftOut } = told;
  const covered = (indexes: readonly number[]): View =>
    list(
      indexes.flatMap((index) => {
        const removal = removals[index];
        return removal === undefined ? [] : [coverPlace(removal)];
      }),
    );
  return together(
    stillShown.length === 0
      ? null
      : together(
          turnedAway(said({ key: "screen.document.still-shown", values: { count: stillShown.length } })),
          placesOf(stillShown),
        ),
    unread.length === 0
      ? null
      : together(
          layout("note", said({ key: "screen.document.copy-unread", values: { count: unread.length } })),
          placesOf(unread),
        ),
    unsought.length === 0 ? null : together(layout("note", said("screen.document.copy-unsought")), covered(unsought)),
    followed.length === 0 ? null : together(layout("note", said("screen.document.copy-followed")), covered(followed)),
    alsoLeftOut(leftOut),
  );
}

/** A copy that was made: what it covers, what of it may still be read, the way to look at it, and approving it.
 *
 *  Until it is approved it is a file held with the original, looked at on that file's page by whoever sees the original.
 *  It is approved here for the same people alone: the whole team, unless the original is limited. The copy of a limited
 *  one is opened to the team later, on the page it then has, by the member who holds the original and nobody else. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
function copyMade(one: Redaction, limitedTo: HeldDocument["limitedTo"]): View {
  const { redaction, document, copy, approved, heldFrom, removals, by, at } = one;
  return layout(
    "box",
    paragraph(said({ key: "screen.document.copy-made-by", values: { member: by } }), space, moment(at)),
    layout("small", line(said(codeWord("capture", one.made)), sizeOf(one.bytes))),
    layout("sheet", ...removals.map((removal, index) => row(coverRow(removal, `${redaction}-${index}`)))),
    toldOfCopy(one),
    approved !== null
      ? paragraph(
          said({ key: "screen.document.copy-approved", values: { member: approved.by } }),
          space,
          documentAt(approved.document),
        )
      : together(
          // Said of every copy, since it could be listed of nearly every place in running text.
          layout("note", said("screen.document.copy-line-ends")),
          layout("links", fileWith(document, copy, "screen.document.copy-look")),
          heldFrom !== null
            ? layout("note", said("screen.document.copy-waits"), space, heldWhy(heldFrom))
            : together(
                layout(
                  "note",
                  said("screen.document.copy-look-first"),
                  space,
                  said(limitedTo === null ? "screen.document.copy-seen-by-team" : "screen.document.copy-seen-limited"),
                ),
                act(OPS.approveRedaction, {
                  key: redaction,
                  reason: "asked",
                  args: ({ reason }) => ({ redaction, copyTo: "as_original" as const, reason }),
                }),
              ),
        ),
  );
}

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
function covered(view: DocumentView, { document, capture, limitedTo }: HeldDocument): View | null {
  const { memory, remember, readings, offers } = view;
  if (capture === null || !offers(OPS.redactDocument)) return null;
  const { covers, stays } = memory;
  return fold(
    "redact",
    "screen.document.redact",
    layout(
      "stack",
      layout("note", said("screen.document.redact-says")),
      state(readings.redactions, ({ candidates, redactions, refused }) =>
        together(
          flagged(view, document, candidates),
          covering(view),
          covers.length === 0
            ? null
            : layout(
                "sheet",
                ...covers.map((one, index) =>
                  row({
                    ...coverRow(one as Pick<Removal, "place" | "class" | "reason">, `cover-${index}`),
                    end: press({
                      key: `drop-${index}`,
                      label: "screen.document.cover-drop",
                      means: "screen.document.cover-drop-means",
                      tone: "quiet",
                      // With nothing left to cover the member begins anew, and no answer lasts for another copy.
                      does: () =>
                        remember({
                          covers: covers.filter((_, at) => at !== index),
                          stays: covers.length === 1 ? [] : stays,
                        }),
                    }),
                  }),
                ),
              ),
          stays.length === 0 ? null : staying(view),
          layout("small", said("screen.document.shown-elsewhere")),
          act(OPS.redactDocument, {
            on: document,
            // Each thing covered has its own reason, in a field above.
            reason: "own",
            args: () =>
              covers.length === 0
                ? { missing: "screen.document.covers-needed" }
                : {
                    document,
                    removals: covers as readonly (Pick<Removal, "place" | "reason"> & { readonly class: Kind })[],
                    copy: { made: "here" as const, stays: stays.map(({ key }) => key) },
                  },
            then: () => remember({ covers: [], stays: [] }),
          }),
          refused === null ? null : copyRefused(view, refused),
          ...redactions.map((one) => copyMade(one, limitedTo)),
        ),
      ),
    ),
  );
}

type Refused = NonNullable<Reads["redactions"]["refused"]>;
/** Why the last copy asked for could not be made: which of the places asked for it concerns, and each place where words
 *  to be covered still stand, which the member can cover too. */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
const copyRefused = (view: DocumentView, { at, why, place, shownAt, stands }: Refused): View =>
  together(
    turnedAway(
      said("screen.document.copy-refused"),
      space,
      moment(at),
      called(". "),
      refusedWhy(why),
      ...(place === null ? [] : [space, said({ key: "screen.document.refused-place", values: { number: place + 1 } })]),
    ),
    shownAt.length === 0
      ? null
      : together(
          layout("small", said("screen.document.still-stands")),
          layout(
            "sheet",
            ...shownAt.map((one, index) => {
              const extent = one as Placed;
              return row({
                key: `stands-${index}`,
                mark: withIcon("noticed"),
                words: placeOf(extent),
                end: press({
                  key: `stands-${index}`,
                  label: "screen.document.cover-add",
                  means: "screen.document.cover-add-means",
                  does: (given) => takeCover(view, { at: "extent", extent }, given),
                }),
              });
            }),
          ),
        ),
    standing(view, stands, shownAt),
  );

const wordsOf = ({ says }: Pick<Stays, "says">): View =>
  says === null ? said("screen.document.stands-untold") : called(quoteOf(says));

/** What can still be read elsewhere, each thing once with its places, and the press by which the member says that it
 *  stays; and one for all of them together, each of which stands there by its words. */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
function standing(
  { memory, remember }: DocumentView,
  stands: Refused["stands"],
  shownAt: Refused["shownAt"],
): View | null {
  const left = stands.filter(({ key }) => !memory.stays.some((one) => one.key === key));
  if (left.length === 0) return null;
  const mayStay = left.filter((one) => one.mayStay);
  const stay = (those: readonly Stays[]): void =>
    remember({ stays: [...memory.stays, ...those.map(({ key, says }) => ({ key, says }))] });
  return together(
    layout("small", said("screen.document.stands-what")),
    layout(
      "sheet",
      ...left.map((one, index) =>
        row({
          key: `stays-${index}`,
          words: wordsOf(one),
          beneath: said({ key: "screen.document.stands-places", values: { count: one.many } }),
          says: placesOf(one.at.flatMap((at) => shownAt[at] ?? [])),
          end: one.mayStay
            ? press({
                key: `stays-${index}`,
                label: "screen.document.stays",
                means: "screen.document.stays-means",
                does: () => stay([one]),
              })
            : said("screen.document.stays-not"),
        }),
      ),
    ),
    mayStay.length < 2
      ? null
      : layout(
          "acts",
          press({
            key: "stays-all",
            label: "screen.document.stays-all",
            means: "screen.document.stays-all-means",
            tone: "quiet",
            does: () => stay(mayStay),
          }),
        ),
  );
}

/** What the member said stays, each to be taken back. */
const staying = ({ memory, remember }: DocumentView): View =>
  together(
    layout("small", said("screen.document.stays-said")),
    layout(
      "sheet",
      ...memory.stays.map((one, index) =>
        row({
          key: `staying-${index}`,
          words: wordsOf(one),
          end: press({
            key: `staying-${index}`,
            label: "screen.document.stays-drop",
            means: "screen.document.stays-drop-means",
            tone: "quiet",
            does: () => remember({ stays: memory.stays.filter(({ key }) => key !== one.key) }),
          }),
        }),
      ),
    ),
  );
const refusedWhy = (why: string): View => {
  const word = foreignCodeWord("@civicsmith/intake-withholding" as never, why);
  return word === null ? identifier(why) : said(word);
};

// ---- a photo ----

const SHOWS = ["person", "plate", "home_details", "staff"] as const;
const SIDES = ["left", "top", "right", "bottom"] as const;
const SIDE_WORDS = {
  left: "screen.document.area-left",
  top: "screen.document.area-top",
  right: "screen.document.area-right",
  bottom: "screen.document.area-bottom",
} as const;

/** Where anybody can get the photo, by what was typed: an address goes before an office. */
function whereTyped({ typed }: Given): WhereToGet | null {
  const [address, office] = [typed("photo-public-at").trim(), typed("photo-public-office").trim()];
  return address !== "" ? { address } : office !== "" ? { office } : null;
}
/** An area as the member typed it, or what is missing; none, where they say that there is nothing to cover, or need say
 *  nothing (`free`), as where only the question on lists is left of a photo marked before, or nothing of it would be
 *  covered. */
export function areaTyped({ typed, chosen, ticked }: Given, free = false, isCoverable = true) {
  const sides = SIDES.map((side) => typed(`area-${side}`));
  const [shows, reason] = [SHOWS.find((one) => one === chosen("area-shows")), typed("area-why").trim()];
  if (ticked("photo-nothing").includes("nothing"))
    return reason === "" && sides.every((one) => one === "")
      ? []
      : ({ missing: "screen.document.area-or-nothing" } satisfies Missing);
  if (free && shows === undefined && reason === "" && sides.every((one) => one === "")) return [];
  if (!isCoverable) return { missing: "screen.document.photo-nothing-needed" } satisfies Missing;
  const [x0, y0, x1, y1] = sides.map(Number) as [number, number, number, number];
  if (sides.some((one) => one === "") || shows === undefined)
    return { missing: "screen.document.area-needed" } satisfies Missing;
  return [{ box: [x0, y0, x1, y1] as const, shows, reason: reason === "" ? null : reason }];
}

/** What a photo's page says of it as it stands. */
function photoSays({ checked, publicBy, copy, uncoverable }: PhotoRead): View {
  // Before anything is marked too, and of one that a case shows as it is: a docket would cover a home address in it.
  const none = copy.is === "cannot" ? copy.why : uncoverable;
  return layout(
    "stack",
    // There is something to do where no copy can be made of one that was public.
    publicBy?.by === "record" && none !== null
      ? null
      : publicBy !== null
        ? paragraph(
            said(publicBy.by === "record" ? "screen.document.photo-public" : "screen.document.photo-public-said"),
          )
        : paragraph(
            said(codeWord("renditions", checked)),
            space,
            said(codeWord("renditions.photo-copy-stands.is", copy.is)),
          ),
    // canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
    none === null
      ? null
      : paragraph(
          said(codeWord("images", none as Parameters<typeof codeWord<"images">>[1])),
          space,
          said("screen.document.photo-other-file"),
        ),
    uncoverable === null ? null : paragraph(strong(said("screen.document.photo-none-covered"))),
  );
}
type PhotoRead = Answer<"photoMarks">;
/** What a mark says of the photo beside its areas. */
const saysOf = ({ lists, publicAt }: PhotoRead["marks"][number]): View | null =>
  publicAt !== null
    ? sentences(
        said("screen.document.photo-gets"),
        called("address" in publicAt ? String(publicAt.address) : String(publicAt.office)),
      )
    : lists === true
      ? said("screen.document.photo-listed")
      : null;

/** Where an area lies in the photo, with how large that is, by which its edges are read off it: its copy tells that, once
 *  there is one. Until then that the page may draw the photo smaller is said. */
const edgeFields = ({ copy }: Pick<PhotoRead, "copy">): readonly View[] => [
  layout("small", said("screen.document.area-says")),
  layout(
    "small",
    copy.is === "made" && copy.copy.width !== null && copy.copy.height !== null
      ? said({
          key: "screen.document.area-size",
          values: { width: copy.copy.width, height: copy.copy.height },
        })
      : said("screen.document.area-unsized"),
  ),
  layout("columns", ...SIDES.map((side) => field({ name: `area-${side}`, label: SIDE_WORDS[side], takes: "number" }))),
];
/** An area to be covered, and why. */
const areaFields = (read: Pick<PhotoRead, "copy">): readonly View[] => [
  field({
    name: "area-shows",
    label: "screen.document.area-shows",
    takes: { one: SHOWS.map((value) => ({ value, words: said(codeWord("renditions", value)) })) },
    choices: "plain",
  }),
  ...edgeFields(read),
  field({
    name: "area-why",
    label: "screen.document.area-why",
    help: "screen.document.area-why-help",
    takes: "line",
    ownWords: true,
  }),
];

/** A home address or a telephone number as the member marks it on a photo that a member called public, with nothing else
 *  to say; or what is missing. */
export function homeMarked(document: string, { typed }: Pick<Given, "typed">) {
  const sides = SIDES.map((side) => typed(`area-${side}`));
  if (sides.some((one) => one === "")) return { missing: "screen.document.photo-docket-needed" } satisfies Missing;
  const [x0, y0, x1, y1] = sides.map(Number) as [number, number, number, number];
  const area = { box: [x0, y0, x1, y1] as const, shows: "home_details" as const, reason: null };
  return { document, areas: [area], lists: null, publicAt: null };
}
/** Marking one: a case shows the photo as it is all the same, and a docket covers it there; but not in a response, which
 *  goes on a docket as it was sent. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
const forDocket = (document: string, read: Pick<PhotoRead, "copy">): View =>
  fold(
    "photo-docket",
    "screen.document.photo-docket",
    form(
      layout("note", said("screen.document.photo-docket-says")),
      ...edgeFields(read),
      act(OPS.markPhoto, { on: document, args: (given) => homeMarked(document, given) }),
    ),
  );

/** The places of a photo that a published copy covers, and marking more; nothing at all for what is no photo. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function photo(
  { readings }: { readonly readings: Pick<DocumentView["readings"], "photo"> },
  { document, mediaType }: Pick<HeldDocument, "document" | "mediaType">,
): View {
  const { photo: read } = readings;
  if (!(mediaType?.startsWith("image/") ?? false) && read.is !== "read") return together();
  if (read.is === "refused" && read.refusal.code === "not_a_photo") return together();
  return fold(
    "photo",
    "screen.document.photo",
    state(read, (shown) => {
      const { checked, marks, publicBy, uncoverable } = shown;
      const isCoverable = uncoverable === null;
      const hasMark = marks.some(({ withdrawn }) => withdrawn === null);
      return layout(
        "stack",
        layout("note", said("screen.document.photo-says")),
        // What can't be covered for how it is coded can't be drawn either.
        uncoverable === "unsupported-jpeg-process"
          ? paragraph(said("screen.document.photo-not-shown"))
          : picture(fileAddress("picture", { document, place: WHOLE_DOCUMENT }), "screen.document.photo-picture"),
        photoSays(shown),
        checked === "unchecked" && hasMark ? layout("small", said("screen.document.photo-before")) : null,
        marks.length === 0
          ? publicBy === null
            ? empty("screen.document.photo-unmarked")
            : null
          : layout(
              "sheet",
              ...marks.map((one) => {
                const { mark, mine, areas, withdrawn } = one;
                return row({
                  key: `mark-${mark}`,
                  mark: withIcon("withheld"),
                  words:
                    areas.length === 0
                      ? (saysOf(one) ?? said("screen.document.photo-nothing"))
                      : list(
                          areas.map(({ box, shows, reason }) =>
                            line(
                              said(codeWord("renditions", shows)),
                              called(box.join(" × ")),
                              reason === null ? null : written(reason),
                            ),
                          ),
                        ),
                  beneath:
                    withdrawn !== null
                      ? sentences(
                          said({ key: "screen.document.photo-withdrawn", values: { member: withdrawn.by } }),
                          written(withdrawn.reason),
                        )
                      : sentences(
                          areas.length === 0 ? null : saysOf(one),
                          mine ? said("screen.document.photo-yours") : null,
                        ),
                  ...(withdrawn === null && {
                    end: act(OPS.withdrawMark, {
                      on: mark,
                      tone: "quiet",
                      args: ({ reason }) => ({ mark, reason }),
                    }),
                  }),
                });
              }),
            ),
        publicBy?.by === "member" && isCoverable ? forDocket(document, shown) : null,
        publicBy !== null || checked === "private_list"
          ? null
          : form(
              ...(hasMark
                ? isCoverable
                  ? [fold("photo-more", "screen.document.photo-more", layout("stack", ...areaFields(shown)))]
                  : []
                : [
                    ...(isCoverable ? areaFields(shown) : []),
                    field({
                      name: "photo-nothing",
                      label: isCoverable ? "screen.document.photo-or" : "screen.document.photo-look",
                      takes: { any: [{ value: "nothing", words: said("screen.document.photo-nothing-here") }] },
                      choices: "plain",
                    }),
                  ]),
              // canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
              checked !== "unchecked"
                ? null
                : field({
                    name: "photo-lists",
                    label: "screen.document.photo-lists",
                    takes: {
                      one: [
                        { value: "yes", words: said("screen.document.photo-lists-yes") },
                        { value: "no", words: said("screen.case.home-lists-no") },
                      ],
                    },
                    choices: "plain",
                  }),
              fold(
                "photo-anybody",
                "screen.document.photo-anybody",
                layout(
                  "stack",
                  layout("small", said("screen.document.photo-anybody-say")),
                  field({
                    name: "photo-public-at",
                    label: "screen.case.home-public-at",
                    help: "screen.case.home-public-at-help",
                    takes: "line",
                  }),
                  field({ name: "photo-public-office", label: "screen.case.home-public-office", takes: "line" }),
                ),
              ),
              act(OPS.markPhoto, {
                on: document,
                args: (given) => {
                  const publicAt = whereTyped(given);
                  const lists = { yes: true, no: false }[given.chosen("photo-lists") ?? ""] ?? null;
                  const free = publicAt !== null || lists === true || (hasMark && checked === "unchecked");
                  const areas = areaTyped(given, free, isCoverable);
                  if ("missing" in areas) return areas;
                  return publicAt !== null && areas.length > 0
                    ? ({ missing: "screen.document.photo-anybody-area" } satisfies Missing)
                    : { document, areas, lists, publicAt };
                },
              }),
            ),
      );
    }),
  );
}

// ---- out of use, and away ----

/** The ground on which it is removed for good, as `expungeDocument` takes it, or what is missing. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundGiven({ chosen, typed }: Given): Missing | ExpungeGround {
  const [order, kind, demand] = [typed("ground-order"), typed("ground-kind"), typed("ground-demand")].map((one) =>
    one.trim(),
  ) as [string, string, string];
  switch (chosen("ground")) {
    case "unlawful_to_hold":
      return { ground: "unlawful_to_hold" as const };
    case "confidential":
      return { ground: "confidential" as const };
    case "court_order":
      return order === "" ? { missing: "screen.intake.ground-more" } : { ground: "court_order" as const, order };
    case "lawful_demand":
      return kind === "" || demand === ""
        ? { missing: "screen.intake.ground-more" }
        : { ground: "lawful_demand" as const, demandKind: kind, demand };
    default:
      return { missing: "screen.intake.ground-needed" };
  }
}

/** What came of removing a document for good, and what still holds the same file or was taken out of it. */
export const removedForGood = ({ cutFrom, stillHeld, underHold }: NonNullable<Memory["expunged"]>): View => {
  const listed = (words: Phrase, all: readonly string[]): View | null =>
    all.length === 0 ? null : together(paragraph(said(words)), list(all.map((one) => documentAt(one))));
  return together(
    paragraph(strong(said("screen.document.removed"))),
    underHold ? layout("note", said("screen.document.removed-under-hold")) : null,
    listed("screen.document.removed-still-held", stillHeld),
    listed("screen.document.removed-cut-from", cutFrom),
  );
};

/** That a document which nothing holds any more was removed for good, where the member could see it; `null` of any
 *  other, which reads as one that never was. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function wentForGood({ readings: { document, wentForGood: went } }: DocumentView): View | null {
  if (document.is !== "refused" || document.refusal.code !== "document_unknown" || went.is !== "read") return null;
  const { at, act: done } = went.value;
  return paragraph(
    ...(done === null
      ? [said("screen.document.removed"), space, moment(at)]
      : [
          said({ key: "screen.inbox.removed-by", values: { member: done.by } }),
          called(", "),
          moment(at),
          called(". "),
          said(codeWord("store", done.ground)),
          called("."),
        ]),
  );
}

type Letters = Reads["letters"]["given"]["letters"];
/** The actions that letters are of, each once, in the order they come: what is asked beside the letters. */
export const actionsOf = (letters: Letters): readonly string[] => [
  ...new Set(letters.map(({ action }) => String(action))),
];
/** The letters that lose words of it with the document, as far as the member sees them, before they remove it; and
 *  always that there may be one that they can't see, so that nothing tells whether there is. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const lettersLosing = ({ readings }: DocumentView): View =>
  together(
    state(readings.letters, ({ given: { letters }, each }) => {
      const named = new Map(
        each.flatMap((one) =>
          one.is === "read" ? [[String(one.value.action.action), one.value.action.name.words] as const] : [],
        ),
      );
      return letters.length === 0
        ? null
        : together(
            paragraph(said("screen.document.remove-letters")),
            layout(
              "sheet",
              ...letters.map(({ text, action, sent, approved }) => {
                const name = named.get(String(action)) ?? null;
                return row({
                  key: `letter-${text}`,
                  words: link(
                    screenAddress(["app", "start-and-send", ":subject"], { subject: String(action) }),
                    name === null ? said("screen.document.remove-letter-of") : written(name),
                  ),
                  end: sent
                    ? tag("screen.send.is-sent", { as: "good" })
                    : approved
                      ? tag("screen.send.is-approved", { as: "good" })
                      : tag("screen.send.is-draft"),
                });
              }),
            ),
          );
    }),
    layout("small", said("screen.document.remove-letters-unseen")),
  );

/** Once a removal was refused for a hold: the holds that this reader sees on a project that the document is limited to, each
 *  by who placed it and when, which leads to it. Of a hold that can't be read here nothing is said, since it may be one on
 *  a project that the reader doesn't see; the way to all they may see stands above. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function holdsOnIt({ readings: { holdsOn }, memory: { isHeldBack } }: DocumentView): View | null {
  if (!isHeldBack || holdsOn.is !== "read") return null;
  const all = holdsOn.value.each.flatMap((one) => (one.is === "read" ? one.value.items : []));
  return all.length === 0
    ? null
    : together(
        paragraph(said("screen.document.holds-on")),
        layout(
          "sheet",
          ...all.map(({ hold, by, at }) =>
            row({
              key: `hold-${hold}`,
              words: link(
                `${HOLDS}/${encodeURIComponent(hold)}`,
                together(said({ key: "screen.document.hold-by", values: { member: by } }), space, moment(at)),
              ),
            }),
          ),
        ),
      );
}

function away({ document, state: stands }: HeldDocument, view: DocumentView): View {
  return together(
    stands !== "verified" || !view.offers(OPS.retireDocument)
      ? null
      : fold(
          "retire",
          "screen.document.stop-using",
          together(
            layout("note", said("screen.document.stop-using-says")),
            act(OPS.retireDocument, {
              on: document,
              label: "screen.document.stop-using",
              reason: "asked",
              args: ({ reason }) => ({ document, reason }),
            }),
          ),
        ),
    !view.offers(OPS.expungeDocument)
      ? null
      : fold(
          "expunge",
          "screen.document.remove",
          form(
            layout("note", said("screen.document.remove-says")),
            lettersLosing(view),
            field({
              name: "ground",
              label: "screen.intake.ground",
              help: "screen.intake.ground-help",
              takes: {
                one: (["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const).map((value) => ({
                  value,
                  words: said(codeWord("store", value)),
                })),
              },
              choices: "plain",
            }),
            field({ name: "ground-order", label: "screen.intake.which-order", takes: "line" }),
            field({ name: "ground-kind", label: "screen.intake.which-kind", takes: "line" }),
            field({ name: "ground-demand", label: "screen.intake.which-demand", takes: "line" }),
            layout("small", strong(said("screen.intake.reason-stays"))),
            // One of these may stand in its way, and the refusal can't name it.
            // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
            layout("small", link(HOLDS, said("screen.document.holds-see"))),
            act(OPS.expungeDocument, {
              on: document,
              reason: "asked",
              args: (given) => {
                const ground = groundGiven(given);
                return "missing" in ground ? ground : { document, ground, reason: given.reason };
              },
              then: ({ written: expunged }) => view.remember({ expunged }),
              refused: ({ code }) => view.remember({ isHeldBack: code === "hold_in_place" }),
            }),
            holdsOnIt(view),
          ),
        ),
  );
}

// canon:a91wgz — Document
export function thisCopy(view: DocumentView, held: HeldDocument): View {
  return section(
    "screen.document.this-copy",
    together(
      whenItExisted(view, held),
      whoIssued(view, held),
      matches(view, held),
      whoSees(view, held),
      covered(view, held),
      photo(view, held),
      away(held, view),
    ),
    { means: "screen.document.this-copy-means" },
  );
}
