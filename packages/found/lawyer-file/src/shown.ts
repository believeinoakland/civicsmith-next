// What the page shows, as pieces: elements of a few kinds, and text. What a file holds is only ever text in them, and no
// piece can be made of it.
import type { LawyersAbout, LawyersDoneBy, LawyersPageWordKey, LawyersPageWords } from "../contract.ts";
import { type CopyLine, FILES_ALONE } from "./form.ts";
import type { Failed, Opened } from "./reading.ts";

export const MAIN_ID = "file";
export const PASSPHRASE_ID = "passphrase";
export const SHOW_ID = "show";
export const TITLE_ID = "at";

type Tag =
  | "article"
  | "bdi"
  | "button"
  | "dd"
  | "dl"
  | "dt"
  | "form"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "input"
  | "label"
  | "li"
  | "p"
  | "section"
  | "ul";

/** An element: its attributes, what is in it, and what a press of it does. */
export type Drawn = {
  readonly tag: Tag;
  readonly set: { readonly [attribute: string]: string };
  readonly within: readonly Piece[];
  readonly act?: () => void;
};
export type Piece = string | Drawn;

/** Saves a file that is in the page. */
export type Save = (name: string, pieces: readonly Uint8Array[]) => void;

const el = (tag: Tag, within: readonly (Piece | null)[], set: Drawn["set"] = {}): Drawn => ({
  tag,
  set,
  within: within.filter((one) => one !== null),
});

/** The page's words, each of their places filled. What fills one may be written from right to left, and is kept apart. */
const sayer =
  (words: LawyersPageWords) =>
  (key: LawyersPageWordKey, values: { readonly [name: string]: string | number } = {}): readonly Piece[] =>
    words[key].split(/\{(\w+)\}/).map((part, at) => (at % 2 === 0 ? part : el("bdi", [String(values[part] ?? "")])));
type Say = ReturnType<typeof sayer>;

const DAYS = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
/** A day as it is read. It is the same day wherever the page is opened. */
const dayOf = (day: string): string => DAYS.format(new Date(`${day}T00:00:00Z`));

// ---- before it is opened ----

/** What the page can't protect against, said before the passphrase is asked for (the contract's rule: what the file
 *  doesn't prove). */
const CANNOT = ["cannot.changed", "cannot.device", "cannot.maker", "cannot.unlocked", "cannot.lost"] as const;

/** How the file is checked without this page, which can't vouch for itself (the contract's rule: the file's
 *  fingerprint). */
const CHECK = [
  "check.handed",
  "check.fingerprint",
  "check.windows",
  "check.mac",
  "check.differs",
  "check.wrong",
] as const;

/** The page that asks for the passphrase, and why it asks again. */
export function asking(words: LawyersPageWords, failed: "passphrase" | null): readonly Piece[] {
  const say = sayer(words);
  return [
    el("h1", say("title"), { id: TITLE_ID, tabindex: "-1" }),
    el("p", say("what")),
    el("p", say("nothing_sent")),
    el("h2", say("cannot")),
    el(
      "ul",
      CANNOT.map((key) => el("li", say(key))),
    ),
    el("h2", say("check")),
    el(
      "ul",
      CHECK.map((key) => el("li", say(key))),
    ),
    el("form", [
      failed === null ? null : el("p", say(`fails.${failed}`), { class: "warned", role: "alert" }),
      el("label", say("passphrase"), { for: PASSPHRASE_ID }),
      // A browser that looks over spelling may send what is typed to its maker.
      el("input", [], {
        id: PASSPHRASE_ID,
        type: "password",
        autocomplete: "off",
        autocapitalize: "off",
        spellcheck: "false",
      }),
      el("label", [el("input", [], { id: SHOW_ID, type: "checkbox" }), " ", ...say("passphrase.show")]),
      el("button", say("open"), { type: "submit" }),
    ]),
  ];
}

export function opening(words: LawyersPageWords): readonly Piece[] {
  const say = sayer(words);
  return [el("h1", say("title"), { id: TITLE_ID, tabindex: "-1" }), el("p", say("opening"), { role: "status" })];
}

export function notWhole(words: LawyersPageWords): readonly Piece[] {
  const say = sayer(words);
  const why: Exclude<Failed, "passphrase"> = "not_whole";
  return [
    el("h1", say("title"), { id: TITLE_ID, tabindex: "-1" }),
    el("p", say(`fails.${why}`), { class: "warned", role: "alert" }),
  ];
}

// ---- once it is open ----

const row = (name: readonly Piece[], ...value: readonly Piece[]): readonly Piece[] => [
  el("dt", name),
  el("dd", value, { dir: "auto" }),
];

function aboutIt(say: Say, about: LawyersAbout): readonly (Piece | null)[] {
  const done = ({ by, on }: LawyersDoneBy) => say("hold.by", { by, day: dayOf(on) });
  const team = row(say("about.team"), about.team);
  const told = (name: LawyersPageWordKey, value: string | null) =>
    row(say(name), ...(value === null ? say("hold.unsaid") : [value]));
  if (about.of === "member") {
    const dispute = about.dispute === null ? [] : told("about.dispute", about.dispute);
    const { by, on } = about.made;
    return [el("dl", [...team, ...dispute]), el("p", say("own.what", { by, day: dayOf(on) }))];
  }
  return [
    el("dl", [
      ...team,
      ...told("about.dispute", about.dispute),
      ...row(say("hold.placed"), dayOf(about.placed)),
      ...told("hold.reason", about.reason),
      ...row(say("hold.asked"), ...done(about.asked)),
      ...row(say("hold.agreed"), ...done(about.agreed)),
    ]),
    el("p", say("hold.copies", { from: dayOf(about.from), until: dayOf(about.agreed.on) })),
    about.from > about.placed ? el("p", say("hold.copies_later", { from: dayOf(about.from) })) : null,
    el("p", say("hold.unchosen")),
  ];
}

/** A file that a copy names: to be saved, and whether it is damaged, or why it isn't here. Its name is shown as it is
 *  saved, without what isn't seen and could hide how it ends. */
function fileOf(say: Say, { files, damaged, end }: Opened, save: Save, digest: string, named: string): Drawn {
  const name = named.replace(/[\p{C}\p{Z}]+/gu, " ");
  const pieces = files.get(digest);
  const other = end.elsewhere.find((one) => one.digest === digest);
  const told = pieces
    ? { ...el("button", say("file.save", { name }), { type: "button" }), act: () => save(name, pieces) }
    : el(
        "p",
        other === undefined
          ? say("file.gone", { name })
          : other.why === "too_large"
            ? say("file.too_large", { name, size: other.size })
            : say("file.part", { name, part: other.part }),
      );
  return el("li", [
    told,
    el("p", say("file.fingerprint", { digest })),
    damaged.has(digest) ? el("p", say("file.damaged"), { class: "warned" }) : null,
  ]);
}

function copyOf(say: Say, file: Opened, save: Save, { table, row: columns, files }: CopyLine): Drawn {
  const isAlone = table === FILES_ALONE && columns.length === 0;
  return el("article", [
    el("h4", isAlone ? say("files_alone") : [el("bdi", [table])]),
    isAlone
      ? el("p", say("files_alone.why"))
      : el(
          "dl",
          columns.flatMap(([column, value]) => row([column], ...(value === null ? say("value.none") : [value]))),
        ),
    files.length === 0
      ? null
      : el(
          "ul",
          files.map(({ digest, name }) => fileOf(say, file, save, digest, name)),
        ),
  ]);
}

/** The file as the lawyer reads it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function shownFile(words: LawyersPageWords, file: Opened, save: Save): readonly Piece[] {
  const say = sayer(words);
  const { about, part, copies, end } = file;
  const { counts } = end;
  const days = new Map<string | null, CopyLine[]>();
  for (const one of copies) {
    const of = days.get(one.day);
    if (of === undefined) days.set(one.day, [one]);
    else of.push(one);
  }
  return [
    el("h1", say("title"), { id: TITLE_ID, tabindex: "-1" }),
    about.parts === 1 ? null : el("p", say("part.of", { part, parts: about.parts })),
    about.parts === 1 ? null : el("p", say("part.making", { making: about.making })),
    el("h2", say("about")),
    ...aboutIt(say, about),
    counts === null ? null : el("p", say("counts.stayed_out", { count: counts.stayedOut }), { class: "warned" }),
    counts === null ? null : el("p", say("counts.giver_unknown", { count: counts.giverUnknown })),
    counts?.unread === true ? el("p", say("counts.unread")) : null,
    el("p", say("remover")),
    el("p", say("unsafe")),
    el("p", say("open_now")),
    el("p", say("days", { zone: about.zone })),
    el("h2", say("copies")),
    el("p", say(copies.length === 0 ? "copies.none" : "copies.names")),
    ...[...days]
      // What is of no day comes last.
      .sort(([one], [other]) => (one !== null && (other === null || one < other) ? -1 : 1))
      .map(([day, of]) =>
        el("section", [
          el("h3", day === null ? say("copies.day_unsaid") : [dayOf(day)]),
          ...of.map((one) => copyOf(say, file, save, one)),
        ]),
      ),
  ].filter((one) => one !== null);
}
