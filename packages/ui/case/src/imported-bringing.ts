// Bringing another team's case in: from an address of its publisher's, or from files the member holds; how far each has
// come, and what is done where it stopped, failed or waits.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  form,
  type Given,
  identifier,
  layout,
  link,
  lit,
  type Missing,
  moment,
  type Phrase,
  press,
  row,
  said,
  section,
  state,
  strong,
  turnedAway,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Bringing, closed, editionWay, type ImportedView, type Into, isBringing } from "./imported-seen.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  byAndWhen,
  contributes,
  formDone,
  formOf,
  importedAt,
  joined,
  line,
  member,
  missing,
  note,
  orNull,
  small,
  space,
  told,
  turning,
} from "./parts.ts";

/** How large each piece of a file sent is, but its last (`IMPORT_LIMITS.pieceBytes` of `slice/import`). */
const PIECE = 8_388_608;
const piecesOf = (bytes: number): number => Math.max(1, Math.ceil(bytes / PIECE));

/** Where a case goes unless the member said otherwise: with the editions of it that the team holds, or by itself where it
 *  holds none, which is what every one that fits does. */
const BESIDE = { into: "beside" as Into, again: false };
const intoSaid = (view: ImportedView): View | null => {
  const { anew } = view.memory;
  return anew === null
    ? null
    : layout(
        "note",
        anew.into === "beside"
          ? null
          : said(codeWord("import-keeping.bring-into", anew.into === "apart" ? "apart" : "beside")),
        anew.again ? line(said("screen.imported-case.again-say")) : null,
      );
};

/** The forms by which a case is brought in; one at a time, each behind its button. */
// canon:nzqapm — Import, recreation and acceptance
export function bringingIn(view: ImportedView): View | null {
  if (!contributes(view)) return null;
  const { memory, remember } = view;
  const { open } = memory;
  const of = formOf(view, "bring");
  const to = memory.anew ?? BESIDE;
  const [address, edition, publisher] = [`${of}-address`, `${of}-edition`, `${of}-publisher`];
  const opening = (which: "address" | "files", label: Phrase, means: Phrase, tone?: "primary"): View =>
    press({
      key: which,
      label,
      means,
      ...(tone !== undefined && open !== which && { tone }),
      on: open === which,
      ...(open !== which && { opens: [which === "files" ? OPS.openBringing : OPS.importFromAddress] }),
      does: () => remember({ open: open === which ? null : which, anew: null }),
    });
  return layout(
    "stack",
    layout(
      "acts",
      opening("address", "screen.imported-case.by-address", "screen.imported-case.by-address-means", "primary"),
      opening("files", "screen.imported-case.by-files", "screen.imported-case.by-files-means"),
    ),
    open === "address"
      ? form(
          intoSaid(view),
          field({
            name: address,
            label: "screen.imported-case.address",
            help: "screen.imported-case.address-help",
            takes: "line",
          }),
          field({
            name: edition,
            label: "screen.imported-case.which-edition",
            help: "screen.imported-case.which-edition-help",
            takes: "number",
          }),
          layout(
            "acts",
            act(OPS.importFromAddress, {
              ...told(view, OPS.importFromAddress),
              key: "address",
              tone: "primary",
              args: ({ typed }) => {
                const [at, number] = [typed(address).trim(), typed(edition).trim()];
                if (at === "") return missing("screen.imported-case.address-needed");
                if (number !== "" && !/^[1-9]\d{0,5}$/.test(number))
                  return missing("screen.imported-case.edition-malformed");
                return { address: at, edition: number === "" ? null : Number(number), ...to };
              },
              then: ({ written }) => came(view, written),
            }),
          ),
        )
      : null,
    open === "files"
      ? form(
          intoSaid(view),
          field({
            name: publisher,
            label: "screen.imported-case.publisher",
            help: "screen.imported-case.publisher-help",
            takes: "line",
          }),
          layout(
            "acts",
            act(OPS.openBringing, {
              ...told(view, OPS.openBringing),
              key: "files",
              tone: "primary",
              args: ({ typed }) => ({ what: { for: "edition" as const, ...to }, publisher: orNull(typed(publisher)) }),
              then: ({ written }) => came(view, written),
            }),
          ),
        )
      : null,
  );
}
/** Where the screen goes once a bringing in began: to the edition where all of it is held already, else to its row. */
const came = (view: ImportedView, one: Bringing): void => {
  view.remember(closed(view, "bring"));
  view.go(
    one.state === "done" ? importedAt(one.edition.imported, one.edition.edition) : importedAt(String(one.bringing)),
  );
};

// ---- the files ----

/** The files of a bringing in: what has come of each, sending one, and saying that these are all. */
function filesOf(view: ImportedView, one: Bringing): View {
  const { memory, remember } = view;
  const files = `file-${one.bringing}`;
  const name = formOf(view, files);
  const { sending } = memory;
  /** The file chosen, with the place it has already where it was sent in part, and how many of its pieces are there. */
  const going = (given: Given) => {
    const file = given.file(name);
    if (file === null || file.size === 0) return null;
    const begun = one.files.find(
      (held) => held.name === file.name && held.bytes === file.size && held.piecesHeld < piecesOf(held.bytes),
    );
    return { file, begun, last: piecesOf(file.size) - 1 };
  };
  const cut = (file: Blob, piece: number): Blob => file.slice(piece * PIECE, (piece + 1) * PIECE);
  const pieceArgs = (file: number, index: number) => ({
    // The piece's own bytes go beside the request, and stand here once it has come.
    ...{ bringing: String(one.bringing), file, index, bytes: null as never },
  });
  return form(
    one.files.length === 0
      ? small(said("screen.imported-case.files-none"))
      : layout(
          "sheet",
          ...one.files.map(({ file, name: called_, bytes, piecesHeld }) =>
            row({
              key: `file-${file}`,
              mark: withIcon("document"),
              words: called_ === null ? said("screen.inbox.a-file") : called(called_),
              end:
                piecesHeld >= piecesOf(bytes)
                  ? said("screen.imported-case.file-whole")
                  : said({
                      key: "screen.imported-case.file-part",
                      values: { part: piecesHeld, of: piecesOf(bytes) },
                    }),
              says: piecesHeld >= piecesOf(bytes) ? null : small(said("screen.imported-case.file-again")),
            }),
          ),
        ),
    field({
      name,
      label: "screen.imported-case.file",
      help: "screen.imported-case.file-help",
      takes: { file: "" },
    }),
    sending === null
      ? null
      : small(said({ key: "screen.imported-case.file-sending", values: { part: sending.part, of: sending.of } })),
    layout(
      "acts",
      // The press gives the file its place, sends its pieces, and is itself the last of them.
      act(OPS.putPiece, {
        key: String(one.bringing),
        label: "screen.imported-case.file-send",
        args: (given) => {
          const it = going(given);
          return it === null ? missing("screen.imported-case.file-needed") : pieceArgs(it.begun?.file ?? 0, it.last);
        },
        first: async (_, given, send) => {
          const it = going(given);
          if (it === null) return missing("screen.imported-case.file-needed");
          const of = it.last + 1;
          let held = it.begun;
          if (held === undefined) {
            const { written } = await send(OPS.addFile, {
              bringing: String(one.bringing),
              name: it.file.name || null,
              bytes: it.file.size,
            });
            held = written;
          }
          try {
            for (let piece = held.piecesHeld; piece < it.last; piece += 1) {
              remember({ sending: { part: piece + 1, of } });
              await send(OPS.putPiece, pieceArgs(held.file, piece), { at: ["bytes"], file: cut(it.file, piece) });
            }
          } finally {
            remember({ sending: null });
          }
          return pieceArgs(held.file, it.last);
        },
        ...told(view, OPS.putPiece),
        bytes: (given) => {
          const it = going(given);
          return it === null ? null : { at: ["bytes"], file: cut(it.file, it.last) };
        },
        then: () => remember(formDone(view, files)),
      }),
      one.files.length === 0
        ? null
        : act(OPS.finishFiles, {
            tone: "primary",
            args: () => ({ bringing: String(one.bringing) }),
            ...told(view, OPS.finishFiles),
          }),
    ),
    one.state === "taking_files" ? small(said("screen.imported-case.files-until"), space, moment(one.until)) : null,
  );
}

// ---- one bringing in ----

type Failed = Extract<Bringing, { readonly state: "failed" }>;

/** What the checker answered where it could not open what was given, as far as it names a file. */
function openingSaid(opening: Failed["opening"]): View | null {
  const all = Object.entries(opening ?? {}).flatMap(([name, value]) =>
    name !== "code" && typeof value === "string" ? [identifier(value)] : [],
  );
  return all.length === 0 ? null : small(joined(all));
}

/** Trying one that failed once more, where something else than before can be asked: apart from what is held, in the one
 *  that is chosen, or though it was removed. One given as files has let them go, so its form opens again. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
function anew(view: ImportedView, one: Failed): ViewPart {
  const ways: { readonly key: string; readonly label: Phrase; readonly to: { into: Into; again: boolean } }[] = [];
  const apart = {
    key: "apart",
    label: "screen.imported-case.apart" as Phrase,
    to: { into: "apart" as Into, again: false },
  };
  switch (one.why) {
    case "edition_differs":
    case "case_disagrees":
    case "one_publisher_not_shown":
      ways.push(apart);
      break;
    case "project_unsaid":
      ways.push(
        ...one.fits.map((into) => ({
          key: String(into),
          label: "screen.imported-case.into-this" as Phrase,
          to: { into: { into: String(into) }, again: false },
        })),
        apart,
      );
      break;
    case "edition_expunged":
      ways.push({ key: "again", label: "screen.imported-case.again", to: { into: "beside", again: true } });
      break;
  }
  if (one.what === "missing") return null;
  return ways.map(({ key, label, to }) =>
    layout(
      "acts",
      one.from === null
        ? press({
            key: `${one.bringing}-${key}`,
            label,
            means: "screen.imported-case.files-anew-means",
            does: () => view.remember({ open: "files", anew: to }),
          })
        : act(OPS.importFromAddress, {
            ...told(view, OPS.importFromAddress),
            key: `${one.bringing}-${key}`,
            label,
            args: () => ({ address: one.from ?? "", edition: one.case?.edition ?? null, ...to }),
            then: ({ written }) => came(view, written),
          }),
      typeof to.into === "object" ? link(importedAt(to.into.into), said("screen.imported-case.look-first")) : null,
    ),
  );
}

const megabytes = (bytes: number): number => Math.round(bytes / 100_000) / 10;

function bringingRow(view: ImportedView, one: Bringing): View {
  const bringing = String(one.bringing);
  const may = contributes(view);
  const isMine = one.by === view.me?.member;
  const under = one.state === "taking_files" || one.state === "coming";
  const { case: of, come } = one;
  const shown = row({
    key: bringing,
    mark: withIcon("case"),
    words: strong(
      of === null
        ? one.from === null
          ? said("screen.imported-case.from-files")
          : identifier(one.from)
        : line(
            called(String(of.team)),
            called(String(of.case)),
            said({ key: "screen.published.edition", values: { edition: of.edition } }),
          ),
    ),
    end: said(codeWord("import-arrivals.bringing", one.state)),
    beneath: line(
      one.what === "missing" ? said(codeWord("import-arrivals.bringing", "missing")) : null,
      byAndWhen(one.by, one.at),
      of === null || one.from === null ? null : identifier(one.from),
      one.state !== "coming" || come.bytes === 0
        ? null
        : come.of === null
          ? said({ key: "screen.imported-case.come", values: { mb: megabytes(come.bytes) } })
          : said({
              key: "screen.imported-case.come-of",
              values: { mb: megabytes(come.bytes), of: megabytes(come.of) },
            }),
      one.state === "done" ? said(codeWord("import-arrivals.bringing", one.held)) : null,
    ),
    says: layout(
      "stack",
      one.state === "checking" || one.state === "done"
        ? layout("links", editionWay(String(one.edition.imported), one.edition.edition))
        : null,
      one.state === "coming" && one.waits !== null
        ? small(
            said(codeWord("import-arrivals.bringing-waits.why", one.waits.why)),
            ...(one.waits.until === null
              ? []
              : [space, said("screen.imported-case.tried-again"), space, moment(one.waits.until)]),
          )
        : null,
      one.state === "failed"
        ? turnedAway(said(codeWord("import-arrivals.bringing-failure", one.why)), openingSaid(one.opening))
        : null,
      one.state === "failed" && one.held !== null && one.given !== null
        ? small(
            said("screen.imported-case.text-held"),
            space,
            identifier(String(one.held)),
            space,
            said("screen.imported-case.text-given"),
            space,
            identifier(String(one.given)),
          )
        : null,
      one.state === "taking_files"
        ? isMine && may
          ? filesOf(view, one)
          : small(said("screen.imported-case.files-theirs"), space, member(String(one.by)))
        : null,
      may && one.state === "failed" ? anew(view, one) : null,
      may
        ? layout(
            "acts",
            one.from !== null && (one.state === "failed" || (one.state === "coming" && one.waits !== null))
              ? act(OPS.takeUpBringing, {
                  ...told(view, OPS.takeUpBringing),
                  key: bringing,
                  ...(isMine && { label: "screen.imported-case.try-again" as const }),
                  args: () => ({ bringing }),
                })
              : null,
            under
              ? act(OPS.stopBringing, {
                  key: bringing,
                  tone: "quiet",
                  args: () => ({ bringing }),
                  ...told(view, OPS.stopBringing),
                })
              : null,
          )
        : null,
    ),
  });
  return view.address.subject === bringing ? lit(shown) : shown;
}

/** What is being brought in, or was lately, whoever asked for it. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function underWay(view: ImportedView): View {
  const { address, memory, readings, remember } = view;
  const turned = memory.turned.bringings ?? [];
  return section(
    "screen.imported-case.under-way",
    state(asked(readings.bringings), ({ items, next }) => [
      isBringing(address.subject) && !items.some(({ bringing }) => bringing === address.subject)
        ? note(
            next === null && turned.length === 0
              ? "screen.imported-case.bringing-gone"
              : "screen.imported-case.bringing-elsewhere",
          )
        : null,
      items.length === 0 && turned.length === 0
        ? note("screen.imported-case.under-way-none")
        : layout("sheet", ...items.map((one) => bringingRow(view, one))),
      turning("bringings", turned, next, (to) => remember({ turned: { ...memory.turned, bringings: to } })),
    ]),
    { means: "screen.imported-case.under-way-means" },
  );
}

/** Giving files that an edition lacks: opened here, they are sent where everything that is brought in stands. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const givingFiles = (view: ImportedView, at: { readonly imported: string; readonly edition: number }): View =>
  act(OPS.openBringing, {
    ...told(view, OPS.openBringing),
    key: "missing",
    label: "screen.imported-case.give-files",
    args: (): Missing | { what: { for: "missing"; at: typeof at }; publisher: null } => ({
      what: { for: "missing", at },
      publisher: null,
    }),
    then: ({ written }) => view.go(importedAt(String(written.bringing))),
  });
