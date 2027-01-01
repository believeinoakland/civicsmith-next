// A published case's docket, read without an account: its entries, one of them alone, and the way to answer the case.

import { codeWord } from "@civicsmith/edge-words";
import type { Answer, Op } from "@civicsmith/kernel-ops";
import type { docketDoor, sendToDocket } from "@civicsmith/slice-docket-inbox";
import type { DocketEntry, EntryBody, PublishedEntry } from "@civicsmith/slice-public-docket";
import type { DocketPage, EntryPage } from "@civicsmith/slice-public-read";
import {
  type Address,
  act,
  called,
  changed,
  day,
  empty,
  field,
  form,
  grade,
  heading,
  identifier,
  layout,
  link,
  list,
  look,
  moment,
  paragraph,
  press,
  row,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  strong,
  subsection,
  together,
  toKeep,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { AT, caseAddress, docketAddress, editionAddress, entryAddress, fileAt } from "./addresses.ts";
import { toCases } from "./cases.ts";
import { DOCKET_OPS } from "./docket-ops.ts";
import { photoLabel } from "./evidence.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  identityOf,
  laterNote,
  line,
  newerShown,
  noEntry,
  PAGE,
  pageAt,
  shortly,
  stakesOf,
  type Turned,
  turning,
} from "./parts.ts";

type AnswerOf<O> =
  O extends Op<never, infer T, never, never> ? T : O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type Door = AnswerOf<typeof docketDoor>;
type Reads = { readonly docket?: DocketPage; readonly entry?: EntryPage; readonly door?: Door };
type Memory = {
  readonly turned: Turned;
  readonly answering: boolean;
  readonly sent: Answer<AnswerOf<typeof sendToDocket>, "authored">["written"] | null;
};
type Shown = ScreenView<Reads, Memory>;
type Captured = NonNullable<Extract<EntryBody, { kind: "disclosure" }>["captured"]>;

/** The number of the one entry an address names, `null` for all of them; one no docket has where it is no number. */
const entryAt = ({ within }: Address): number | null =>
  within === null ? null : /^[1-9][0-9]{0,8}$/.test(within) ? Number(within) : 0;

/** Where something was taken from: a way to it, where that is an address of the web. */
const leading = (from: string): View => (/^https?:\/\/\S+$/i.test(from) ? link(from, identifier(from)) : called(from));

/** Where anybody can get the original of what an entry carries, as the team says; and what the copy here then covers,
 *  while there is one. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
const originalAt = (original: NonNullable<Captured["original"]>, isDeleted: boolean): View =>
  together(
    paragraph(
      said("screen.docket-public.original-at"),
      called(" "),
      "address" in original ? leading(original.address) : called(original.office),
    ),
    isDeleted ? null : layout("small", said("screen.docket-public.original-covered")),
  );

const KIBIBYTE = 1024;
/** How large a file is, in the unit that leaves a number below a thousand and something: one place after the point below
 *  ten of it, and none of bytes. */
export function sizeSaid(bytes: number): View {
  const units = ["bytes", "kb", "mb", "gb"] as const;
  const at = Math.min(Math.floor(Math.log2(Math.max(bytes, 1)) / 10), units.length - 1);
  const size = bytes / KIBIBYTE ** at;
  const shown = size < 10 ? Math.round(size * 10) / 10 : Math.round(size);
  return said({ key: `screen.docket-public.size-${units[at] ?? "bytes"}`, values: { size: shown } });
}
/** What kind of file an entry carries, as it was read in the file's own bytes, or that the entry doesn't say; and how large
 *  it is, where the entry says it, as one signed before entries did doesn't. It is no way to the file, so whoever is to
 *  sign the entry reads it too. */
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
const fileSaid = ({ kind, bytes }: Captured): View =>
  layout(
    "small",
    line(
      said(kind === undefined ? "screen.docket-public.kind-untold" : codeWord("public-docket.file-kind", kind)),
      bytes === undefined ? null : sizeSaid(bytes),
    ),
  );

/** What an entry brought from outside: where it came from, its grade, its archived copy, and its file where that is
 *  published and wasn't deleted since, which of an entry that nobody signed yet it isn't (`isOut`); and where anybody can
 *  get the original, where the entry says so. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const capturedAs = (captured: Captured, isDeleted: boolean, isOut = true): View => {
  const { sha256, sealed, copy, origin, grade: letter, archived, carried, original } = captured;
  return together(
    layout(
      "small",
      line(
        leading(origin),
        letter === null ? null : grade({ scale: "capture", letter }),
        archived === null ? said("screen.docket-public.archived-none") : leading(archived),
      ),
    ),
    copy?.as === "photo_copy" ? layout("small", said(photoLabel(copy.covered))) : null,
    carried && !isDeleted && isOut
      ? layout(
          "links",
          link(fileAt(copy === null ? sha256 : copy.copy), withIcon("document", said("screen.published.open-file"))),
        )
      : null,
    carried && !isDeleted ? fileSaid(captured) : null,
    original === undefined ? null : originalAt(original, isDeleted),
    layout(
      "small",
      said(sealed ? "screen.published.fingerprint-sealed" : "screen.published.fingerprint"),
      called(": "),
      identifier(sha256),
    ),
  );
};

/** What an entry says, by its kind; whether the copy it carried was deleted since; and whether the entry is public. */
function bodyOf(id: string, body: EntryBody, isDeleted: boolean, isOut = true): ViewPart {
  switch (body.kind) {
    case "response":
    case "statement":
      return together(
        paragraph(strong(called(body.from.name)), called(" · "), said(codeWord("public-docket", body.from.who))),
        // The member's word, as the signed entry itself has it, and nothing where they didn't file it so.
        body.filedAs === undefined ? null : paragraph(called(body.filedAs)),
        capturedAs(body.captured, isDeleted, isOut),
      );
    // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
    case "reaction":
      return together(
        paragraph(strong(called(body.from.name))),
        paragraph(said("screen.docket-public.summary"), called(" "), written(body.summary)),
        capturedAs(body.captured, isDeleted, isOut),
      );
    // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
    case "receipt":
      return paragraph(
        strong(called(body.from.name)),
        called(" · "),
        said("screen.docket-public.received-only"),
        called(" "),
        written(body.reason),
      );
    // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
    case "response_withdrawn":
      return paragraph(
        line(called(body.says), together(said("screen.docket-public.withdrawn-on"), called(" "), day(body.withdrawn))),
      );
    case "new_edition":
      return together(
        paragraph(
          link(
            editionAddress({ case: id, edition: body.newer }),
            said({ key: "screen.published.edition", values: { edition: body.newer } }),
          ),
        ),
        ...body.whatChanged.map((one) => paragraph(written(one))),
      );
    case "disclosure":
      return together(
        paragraph(written(body.says)),
        body.captured === null ? null : capturedAs(body.captured, isDeleted, isOut),
      );
    case "outcome":
      return together(
        paragraph(said(codeWord("public-docket", body.outcome)), called(" "), day(body.on)),
        paragraph(written(body.says)),
        body.captured === null ? null : capturedAs(body.captured, isDeleted, isOut),
      );
    // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
    case "document_deletion":
    case "copy_deletion":
      return paragraph(
        "material" in body ? together(identifier(body.material), called(" · ")) : null,
        "entry" in body
          ? together(link(entryAddress({ case: id, entry: body.entry }), entryNamed(body.entry)), called(" · "))
          : null,
        said(codeWord("public-docket", body.ground.is)),
        called(" · "),
        written(body.reason),
      );
    case "standing_granted":
      return paragraph(strong(called(body.holder)), called(" · "), written(body.reason));
    case "standing_withdrawn":
      return paragraph(
        link(entryAddress({ case: id, entry: body.grant }), entryNamed(body.grant)),
        called(" · "),
        written(body.reason),
      );
    case "take_back":
      return paragraph(
        link(entryAddress({ case: id, entry: body.entry }), entryNamed(body.entry)),
        called(" · "),
        written(body.reason),
      );
    case "withdrawal":
      return paragraph(written(body.reason));
  }
}
const entryNamed = (n: number): View => said({ key: "screen.docket-public.entry", values: { n } });

/** The edition an entry concerns, or every edition up to one. */
const concerns = ({ edition }: DocketEntry): View =>
  typeof edition === "number"
    ? said({ key: "screen.published.edition", values: { edition } })
    : said({ key: "screen.docket-public.every-edition", values: { edition: edition.through } });

/** One entry: its day, its kind, the edition it concerns, what it says, and what has become of it. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
const entryOf = (id: string, one: PublishedEntry): View =>
  row({
    key: String(one.entry),
    mark: withIcon("signed"),
    words: line(
      strong(day(one.date)),
      link(entryAddress({ case: id, entry: one.entry }), entryNamed(one.entry)),
      said(codeWord("public-docket.entry-body.kind", one.kind)),
      concerns(one.says.entry),
    ),
    end: said("screen.front.signed"),
    beneath: [
      one.takenBack === null
        ? null
        : together(
            changed("screen.docket-public.taken-back"),
            called(" "),
            link(entryAddress({ case: id, entry: one.takenBack.by }), entryNamed(one.takenBack.by)),
          ),
      one.copyDeleted === null
        ? null
        : together(
            changed("screen.docket-public.copy-deleted"),
            called(" "),
            link(entryAddress({ case: id, entry: one.copyDeleted.by }), entryNamed(one.copyDeleted.by)),
          ),
    ],
    says: bodyOf(id, one.says.entry.body, one.copyDeleted !== null),
  });

/** An entry that an owner is asked to sign, in the words of this page. */
// canon:bxjjh5 — An attested act's surface states what the signature asserts and what it does not
export const entryToCome = (entry: DocketEntry): View =>
  layout(
    "box",
    paragraph(
      line(
        strong(day(entry.date)),
        entryNamed(entry.entry),
        said(codeWord("public-docket.entry-body.kind", entry.body.kind)),
        concerns(entry),
      ),
    ),
    entry.body.shelf === "reactions" ? layout("note", said("screen.docket-public.reactions-say")) : null,
    bodyOf(entry.case, entry.body, false, false),
  );

const isReaction = ({ says }: PublishedEntry): boolean => says.entry.body.shelf === "reactions";

/** The entries on the shelves the public sees. */
// canon:cn9keg — The docket has three shelves
const shelves = (id: string, entries: readonly PublishedEntry[]): View => {
  const reactions = entries.filter(isReaction);
  const listed = entries.filter((one) => !isReaction(one));
  return together(
    listed.length === 0 ? null : layout("sheet", ...listed.map((one) => entryOf(id, one))),
    reactions.length === 0
      ? null
      : section(
          "screen.docket-public.reactions",
          together(
            layout("note", said("screen.docket-public.reactions-say")),
            layout("sheet", ...reactions.map((one) => entryOf(id, one))),
          ),
        ),
  );
};

/** The editions after the first that no entry of this page tells of. An entry on another page of a long docket may, so each is told
 *  of as newer, and never as missing from the docket. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
const newerThanTold = ({ editions, entries }: DocketPage): DocketPage["editions"] => {
  const told = new Set(
    entries.flatMap(({ takenBack, says: { entry } }) =>
      entry.body.kind === "new_edition" && takenBack === null ? [entry.body.newer] : [],
    ),
  );
  return editions.filter(({ edition }) => edition > 1 && !told.has(edition));
};

/** What anyone needs to check one entry by itself. */
const signedAs = (one: PublishedEntry): View =>
  subsection(
    "screen.docket-public.signed-text",
    paragraph(said(codeWord("public-docket", one.delivered)), called(" · "), moment(one.publishedAt)),
    identifier(one.key),
    layout("small", said("screen.docket-public.signed-entry")),
    toKeep({ text: one.says.text, file: `entry-${one.entry}.txt`, shown: false }),
    layout("small", said("screen.docket-public.signed-signature")),
    toKeep({ text: one.says.signature, file: `entry-${one.entry}.txt.sig`, shown: false }),
  );

/** A case's docket, by the case's title. */
const namedAs = ({ title }: DocketPage): View =>
  together(called(title), called(" · "), said("screen.docket-public.title"));

const MEBIBYTE = 1_048_576;
/** Answering the case: how a docket works, and then what the sender gives. */
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
function answering(view: Shown, id: string): ViewPart {
  const { memory, remember, readings, offers } = view;
  if (!offers(DOCKET_OPS.sendToDocket)) return null;
  if (memory.sent !== null)
    return section(
      "screen.docket-public.answer",
      together(
        paragraph(strong(said("screen.docket-public.sent"))),
        list([
          line(said("screen.doorbell.receipt-id"), identifier(memory.sent.receipt)),
          line(said("screen.doorbell.receipt-at"), moment(memory.sent.received)),
        ]),
        toKeep({ text: JSON.stringify(memory.sent, null, 2), file: "receipt.json", shown: false, once: true }),
        // canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
        layout("note", said(codeWord("docket-inbox", "tell_us_to_take_back"))),
      ),
    );
  if (!memory.answering)
    return section(
      "screen.docket-public.answer",
      together(
        layout("note", said("screen.docket-public.answer-says")),
        layout(
          "acts",
          press({
            label: "screen.docket-public.answer-go",
            means: "screen.docket-public.answer-says",
            icon: "add",
            does: () => remember({ answering: true }),
          }),
        ),
      ),
    );
  return section(
    "screen.docket-public.answer",
    state(asked(readings.door), (door) => {
      const most = Math.floor(door.bytesMax / MEBIBYTE);
      return together(
        list(door.told.map((one) => said(codeWord("docket-inbox", one)))),
        form(
          field({
            name: "edition",
            label: "screen.docket-public.which-edition",
            takes: {
              one: door.editions.map((edition) => ({
                value: String(edition),
                words: said({ key: "screen.published.edition", values: { edition } }),
              })),
            },
            choices: "menu",
          }),
          field({
            name: "as",
            label: "screen.docket-public.who-you-are",
            takes: {
              one: (["subject", "holder", "other"] as const).map((value) => ({
                value,
                words: said(codeWord("docket-inbox", value)),
              })),
            },
            choices: "plain",
          }),
          door.subjects.length === 0
            ? null
            : layout("small", said("screen.docket-public.named-here"), called(" "), called(door.subjects.join(", "))),
          field({
            name: "name",
            label: "screen.docket-public.your-name",
            help: "screen.docket-public.your-name-help",
            takes: "line",
          }),
          field({
            name: "words",
            label: "screen.docket-public.your-words",
            help: "screen.docket-public.your-words-help",
            takes: "lines",
            ownWords: true,
          }),
          field({
            name: "file",
            label: "screen.doorbell.file",
            help: { key: "screen.doorbell.file-most", values: { most } },
            takes: { file: "" },
          }),
          field({
            name: "contact",
            label: "screen.doorbell.contact",
            help: codeWord("docket-inbox", "contact_stays"),
            takes: "line",
          }),
          bounds(door),
          act(DOCKET_OPS.sendToDocket, {
            args: ({ chosen, typed, file }) => {
              const [edition, as, words, chosenFile] = [chosen("edition"), chosen("as"), typed("words"), file("file")];
              if (edition === null) return { missing: "screen.docket-public.edition-needed" };
              if (as === null) return { missing: "screen.docket-public.who-needed" };
              if (typed("name").trim() === "") return { missing: "screen.docket-public.name-needed" };
              if (chosenFile === null && words.trim() === "") return { missing: "screen.doorbell.nothing-given" };
              // One thing is listed whole, so a file and words beside it can't both be the response.
              if (chosenFile !== null && words.trim() !== "") return { missing: "screen.docket-public.one-of-two" };
              if (chosenFile !== null && chosenFile.size > door.bytesMax)
                return { missing: { key: "screen.doorbell.file-over", values: { most } } };
              return {
                case: id,
                edition: Number(edition),
                as: as as "other",
                name: typed("name").trim(),
                // The file's own bytes go beside the request (`bytes`), and stand here once it has come.
                handed:
                  chosenFile === null
                    ? { text: words }
                    : { file: null as never, name: chosenFile.name || null, mediaType: chosenFile.type || null },
                contact: typed("contact").trim() || null,
              };
            },
            bytes: ({ file }) => {
              const chosenFile = file("file");
              return chosenFile === null ? null : { at: ["handed", "file"], file: chosenFile };
            },
            tone: "primary",
            then: ({ written: sent }) => remember({ sent }),
          }),
        ),
      );
    }),
  );
}
/** The bounds that hold, and until when, where one is in effect: for whoever says that their responses are listed by
 *  right, and for anybody else, since the one door may be open while the other is not. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
const bounds = ({ bounds: { claimed, unclaimed } }: Door): View =>
  together(
    ...(
      [
        [["subject", "holder"], claimed],
        [["other"], unclaimed],
      ] as const
    ).map(([who, { bounds: most, inEffect }]) =>
      layout(
        "stack",
        paragraph(strong(line(...who.map((one) => said(codeWord("docket-inbox", one)))))),
        inEffect === null
          ? null
          : paragraph(said("screen.docket-public.bound-until"), called(" "), moment(inEffect.until)),
        layout(
          "note",
          said({
            key: "screen.docket-public.bound",
            values: { sender: most.perSender, all: most.inAll, minutes: most.minutes },
          }),
        ),
      ),
    ),
  );

// canon:18e6aq — A case's docket, from outside
export const publicDocket: Screen<Reads, Memory> = {
  id: "docket-public",
  at: AT.docket,
  frame: "published",
  title: "screen.docket-public.title",
  named: ({ address: { within }, readings }) => {
    if (within !== null) return entryNamed(entryAt({ subject: null, within, secret: null }) ?? 0);
    const docket = asked(readings.docket);
    return docket.is === "read" ? namedAs(docket.value) : null;
  },
  path: ({ address }) => [toCases, { words: said("screen.published.title"), to: caseAddress(address.subject ?? "") }],
  memory: { turned: [], answering: false, sent: null },
  asks: (address, { turned, answering: wants }) => {
    const [id, entry] = [address.subject ?? "", entryAt(address)];
    return entry !== null
      ? { entry: look(OPS.readDocketEntry, { case: id, entry }) }
      : {
          docket: look(OPS.readDocket, { case: id, after: pageAt(turned), limit: PAGE }),
          ...(wants && { door: look(DOCKET_OPS.docketDoor, { case: id }) }),
        };
  },
  foot: ({ readings }) => {
    const [docket, entry] = [asked(readings.docket), asked(readings.entry)];
    const page = docket.is === "read" ? docket.value : entry.is === "read" ? entry.value : null;
    if (page === null || typeof page.identity.team === "string") return null;
    return "entry" in page
      ? line(identifier(page.identity.team.slug), said("screen.published.foot-signed"), shortly(page.entry.sha256))
      : identifier(page.identity.team.slug);
  },
  draw: (view) => {
    const { address, readings, memory, remember } = view;
    const [docket, one] = [asked(readings.docket), asked(readings.entry)];
    const id = address.subject ?? "";
    const plain = heading(
      "screen.docket-public.purpose",
      "screen.docket-public.title",
      said("screen.docket-public.lede"),
    );
    if (entryAt(address) !== null)
      return together(
        one.is === "read"
          ? heading("screen.docket-public.purpose", {
              key: "screen.docket-public.entry-title",
              values: { n: one.value.entry.entry },
            })
          : plain,
        state(asked(readings.entry), ({ entry, identity, matterStake, laterMissing }) =>
          together(
            laterNote(laterMissing),
            layout("sheet", entryOf(id, entry)),
            signedAs(entry),
            stakesOf(identity, matterStake),
            layout("links", link(docketAddress(id), said("screen.docket-public.whole"))),
          ),
        ),
      );
    return together(
      docket.is === "read"
        ? heading(
            "screen.docket-public.purpose",
            {
              thing: namedAs(docket.value),
              card: [],
            },
            said("screen.docket-public.lede"),
            { as: "published" },
          )
        : plain,
      state(asked(readings.docket), (page) => {
        const { entries, next, identity, matterStake, laterMissing } = page;
        const newer = newerThanTold(page);
        return together(
          laterNote(laterMissing),
          // canon:3f6drk — A docket entry never makes anything evidence
          layout("note", said("screen.docket-public.not-evidence")),
          newerShown(id, newer),
          entries.length === 0 ? empty(noEntry(laterMissing, newer.length > 0)) : shelves(id, entries),
          turning(memory.turned, next, (turned) => remember({ turned })),
          layout("small", identityOf(identity)),
          stakesOf(identity, matterStake),
        );
      }),
      answering(view, id),
      layout(
        "links",
        link(caseAddress(id), said("screen.docket-public.back")),
        // canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
        link(`${caseAddress(id)}/feed`, said("screen.docket-public.feed")),
      ),
    );
  },
};
