// The registers there are: where each comes from and how big it is, and naming one that is not listed, with how its rows
// are read.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  type Choice,
  called,
  field,
  fold,
  form,
  type Given,
  identifier,
  layout,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  section,
  state,
  strong,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { choosing } from "./choosing.ts";
import { OPS } from "./ops.ts";
import { asText, line, orNull, space, turning } from "./parts.ts";
import {
  type FoundFile,
  figureSaid,
  inPart,
  missing,
  type Register,
  type RegistersView,
  type Role,
  registerIn,
} from "./registers-seen.ts";

const KINDS = ["campaign_finance", "economic_interests", "lobbyists", "licenses", "company_officers", "other"] as const;
const ACCESS = ["open", "account", "fee"] as const;

/** One register: where it comes from, how big it is, and what is told of it. */
function listedRow({ remember }: RegistersView, one: Register): View {
  const id = asText(one.register);
  const byMember = one.listed.from === "member";
  const unsaid = one.columns.every(({ keeps }) => !keeps);
  return row({
    key: id,
    mark: withIcon(one.waits === null ? "capture" : "hold"),
    words: [
      strong(called(one.name)),
      space,
      tag(codeWord("registers.register-kind", one.kind)),
      one.waits === null ? null : together(space, tag("screen.registers.not-yet", { as: "plain" })),
    ],
    beneath: line(
      together(said("screen.registers.from"), space, called(one.source)),
      identifier(one.address),
      figureSaid(one.bytes, "screen.registers.bytes"),
      figureSaid(one.rows, "screen.registers.rows-of-it"),
      said(codeWord("following", one.access)),
    ),
    says: layout(
      "stack",
      one.listed.from === "profiles"
        ? null
        : paragraph(
            said(codeWord("registers", one.listed.from)),
            byMember && "by" in one.listed ? together(called(": "), called(asText(one.listed.by))) : null,
          ),
      one.waits === null ? null : paragraph(said("screen.registers.officers-wait")),
      one.waits !== null || !unsaid ? null : paragraph(said("screen.registers.columns-unsaid")),
      limitOf(one.useLimit),
      layout(
        "acts",
        one.access !== "open" || one.listed.from === "no_longer_listed"
          ? null
          : act(OPS.measureRegister, {
              key: id,
              label: "screen.registers.measure",
              tone: "quiet",
              args: () => ({ register: id }),
            }),
        byMember && one.held === null
          ? press({
              key: id,
              label: "screen.registers.correct",
              means: "screen.registers.correct-means",
              tone: "quiet",
              does: () => remember({ naming: id, fileIn: null, file: null, fileAt: null, named: null }),
            })
          : null,
      ),
    ),
  });
}
/** The limit on the use of a register's rows, in its own words, wherever one is shown. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const limitOf = (limit: Register["useLimit"]): View | null =>
  limit === null
    ? null
    : paragraph(
        strong(said("screen.registers.use-limit")),
        space,
        called(limit.law),
        called(": "),
        written(limit.words),
      );

/** What a column can be said to hold: each a choice, with the role it stands for. */
const HOLDS: readonly (readonly [value: string, words: Phrase, role: (currency: string) => Role])[] = [
  ["name", codeWord("registers", "name"), () => ({ holds: "name", part: null })],
  ...(["given", "middle", "family", "suffix", "title"] as const).map(
    (is) =>
      [
        `name-${is}`,
        codeWord("registers.name-part", is),
        (): Role => ({ holds: "name", part: { of: "name", is } }),
      ] as const,
  ),
  ["organization", codeWord("registers", "organization"), () => ({ holds: "organization" })],
  ...(["filer", "license", "docket", "registration", "other"] as const).map(
    (is) =>
      [
        `number-${is}`,
        `screen.registers.column-${is}` as const,
        (): Role => ({ holds: "identifier", is, space: null }),
      ] as const,
  ),
  ["amount", codeWord("registers", "amount"), (currency) => ({ holds: "amount", currency })],
  ["day", "screen.registers.column-day", () => ({ holds: "day", order: null })],
  ...(["year_month_day", "month_day_year", "day_month_year"] as const).map(
    (order) =>
      [`day-${order}`, `screen.registers.column-${order}` as const, (): Role => ({ holds: "day", order })] as const,
  ),
  ...(["town", "region", "postal_code"] as const).map(
    (is) => [`place-${is}`, codeWord("registers", is), (): Role => ({ holds: "place", is })] as const,
  ),
  ["address", codeWord("registers", "address"), () => ({ holds: "address" })],
  ["entry_kind", codeWord("registers", "entry_kind"), () => ({ holds: "entry_kind" })],
  ["words", codeWord("registers", "words"), () => ({ holds: "words" })],
];

/** What of a role tells one choice from another, whatever its currency or space. */
const kindOfRole = (role: Role): string =>
  [
    role.holds,
    "is" in role ? role.is : null,
    "part" in role ? (role.part?.is ?? null) : null,
    "order" in role ? role.order : null,
  ].join(" ");
/** What was said of a column before, beside where it is said again. */
function saidBefore(old: Register | null, heading: string): View | null {
  const column = old?.columns.find((one) => one.heading === heading);
  if (column === undefined || !column.keeps) return null;
  const before = HOLDS.find(([, , role]) => kindOfRole(role("")) === kindOfRole(column.role));
  return together(
    called(" · "),
    said("screen.registers.said-before"),
    space,
    said(before === undefined ? codeWord("registers", column.role.holds) : before[1]),
  );
}
/** Whether anything was said of what a register's columns hold. */
const described = (one: Register | null): boolean => one?.columns.some(({ keeps }) => keeps) ?? false;

/** What each column of the file holds, as the member says it. A column nobody says anything of is never kept. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
const columnsOf = (name: string, file: FoundFile, old: Register | null): View =>
  layout(
    "stack",
    strong(said("screen.registers.columns")),
    layout("small", said("screen.registers.columns-says")),
    file.readsStreets ? null : layout("note", said("screen.registers.streets-unread")),
    limitOf(file.useLimit),
    ...file.columns
      .filter(({ reads }) => reads !== "phone")
      .map(({ heading, reads }, at) =>
        layout(
          "stack",
          paragraph(
            strong(called(heading)),
            reads === "address" ? together(called(" · "), said("screen.registers.reads-address")) : null,
            saidBefore(old, heading),
          ),
          field({
            name: `${name}-column-${at}`,
            label: "screen.registers.column-holds",
            takes: { one: HOLDS.map(([value, words]) => ({ value, words: said(words) })) },
            choices: "menu",
          }),
        ),
      ),
    file.columns.some(({ reads }) => reads === "phone") ? layout("small", said("screen.registers.phones-out")) : null,
    field({
      name: `${name}-currency`,
      label: "screen.registers.currency",
      help: "screen.registers.currency-help",
      takes: "line",
      most: 3,
    }),
    field({
      name: `${name}-key`,
      label: "screen.registers.key",
      help: "screen.registers.key-help",
      takes: {
        any: file.columns
          .filter(({ reads }) => reads !== "phone")
          .map(({ heading }): Choice => ({ value: heading, words: called(heading) })),
      },
      choices: "plain",
    }),
  );

/** What the member says of a register, as the acts take it, or what is missing. */
function statedBy(name: string, given: Given, memory: RegistersView["memory"]) {
  const read = (part: string): string | null => orNull(given.typed(`${name}-${part}`));
  const [called1, source, address] = [read("name"), read("source"), read("address")];
  const kind = KINDS.find((one) => one === given.chosen(`${name}-kind`));
  const access = ACCESS.find((one) => one === given.chosen(`${name}-access`));
  if (called1 === null || source === null || address === null) return missing("screen.registers.name-needed");
  if (kind === undefined) return missing("screen.registers.kind-needed");
  if (access === undefined) return missing("screen.registers.access-needed");
  const [law, words] = [read("law"), read("limit")];
  if ((law === null) !== (words === null)) return missing("screen.registers.limit-needed");
  const { file } = memory;
  // A file that was looked at in a document has its address, where the register is open, from the member.
  const fileAt = memory.fileAt ?? read("file");
  if (file !== null && access === "open" && fileAt === null) return missing("screen.registers.file-needed");
  const shown = file?.columns.filter(({ reads }) => reads !== "phone") ?? [];
  const chosen = shown.flatMap(({ heading }, at) => {
    const holds = HOLDS.find(([value]) => value === given.chosen(`${name}-column-${at}`));
    return holds === undefined ? [] : [{ heading, role: holds[2](read("currency")?.toUpperCase() ?? "") }];
  });
  if (file !== null && chosen.length === 0) return missing("screen.registers.columns-needed");
  if (chosen.some(({ role }) => role.holds === "amount" && role.currency === ""))
    return missing("screen.registers.currency-needed");
  return {
    kind,
    name: called1,
    source,
    address,
    access,
    useLimit: law === null || words === null ? null : { law, words },
    read:
      file === null
        ? null
        : {
            files: [{ name: called1, address: access === "open" ? fileAt : null, inside: file.inside }] as const,
            form: file.form,
            columns: chosen,
            key: file === null ? [] : given.ticked(`${name}-key`),
          },
  };
}

/** Naming a register that is not listed, or saying again what one named by a member is. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
function naming(view: RegistersView): View {
  const { memory, readings, remember } = view;
  const { file, fileIn } = memory;
  const old = registerIn(readings, memory.naming);
  const name = `naming-${memory.naming ?? "new"}`;
  const line1 = (part: string, label: Phrase, starts?: string, help?: Phrase | readonly Phrase[]): View =>
    field({
      name: `${name}-${part}`,
      label,
      takes: "line",
      ...(starts !== undefined && { starts }),
      ...(help !== undefined && { help }),
    });
  return together(
    form(
      layout("small", said("screen.registers.name-says")),
      layout("small", said("screen.registers.no-people-search")),
      line1("name", "screen.registers.name", old?.name),
      line1("source", "screen.registers.publisher", old?.source),
      line1("address", "screen.registers.address", old?.address, "screen.registers.address-help"),
      field({
        name: `${name}-kind`,
        label: "screen.registers.kind",
        takes: { one: KINDS.map((kind) => ({ value: kind, words: said(codeWord("registers.register-kind", kind)) })) },
        choices: "menu",
      }),
      field({
        name: `${name}-access`,
        label: "screen.registers.access",
        takes: { one: ACCESS.map((access) => ({ value: access, words: said(codeWord("following", access)) })) },
        choices: "plain",
      }),
      line1("law", "screen.registers.law", old?.useLimit?.law, "screen.registers.law-help"),
      line1("limit", "screen.registers.limit", old?.useLimit?.words),
      line1("file", "screen.registers.file", undefined, ["screen.registers.file-help", "screen.registers.file-pages"]),
      line1("inside", "screen.registers.inside", undefined, "screen.registers.inside-help"),
      layout(
        "acts",
        act(OPS.lookAtRegister, {
          label: "screen.registers.look-at-file",
          args: ({ typed }) => {
            const at = orNull(typed(`${name}-file`));
            return at === null
              ? missing("screen.registers.file-needed")
              : { file: { address: at }, inside: orNull(typed(`${name}-inside`)), form: null };
          },
          next: async (_answer, { typed }) => remember({ fileAt: orNull(typed(`${name}-file`)) }),
          then: ({ written: found }) => remember({ file: found }),
        }),
      ),
    ),
    // One behind an account or a fee is looked at in the document that a member brought in.
    choosing({
      name: "file-in",
      label: "screen.registers.file-in",
      help: "screen.registers.file-in-help",
      chosen: fileIn,
      looking: memory.looking,
      found: readings.looked,
      look: (looking) => remember({ looking }),
      choose: (chosen) => remember({ fileIn: chosen }),
    }),
    fileIn === null
      ? null
      : layout(
          "acts",
          act(OPS.lookAtRegister, {
            key: "document",
            label: "screen.registers.look-at-document",
            args: ({ typed }) => ({
              file: { document: fileIn.id },
              inside: orNull(typed(`${name}-inside`)),
              form: null,
            }),
            then: ({ written: found }) => remember({ file: found, fileAt: null }),
          }),
        ),
    form(
      file !== null
        ? columnsOf(name, file, old)
        : described(old)
          ? layout("note", said("screen.registers.look-first-says"))
          : layout("small", said("screen.registers.no-file")),
      layout(
        "acts",
        old === null
          ? act(OPS.nameRegister, {
              label: "screen.registers.list-it",
              tone: "primary",
              args: (given) => statedBy(name, given, memory),
              then: ({ written: made }) => remember({ named: made.name, fileIn: null, file: null, fileAt: null }),
            })
          : act(OPS.correctRegister, {
              label: "screen.registers.correct-it",
              tone: "primary",
              args: (given) => {
                // What is saved takes the place of all that was said, what the columns hold among it.
                if (file === null && described(old)) return missing("screen.registers.look-first");
                const stated = statedBy(name, given, memory);
                return "missing" in stated ? stated : { register: asText(old.register), stated };
              },
              then: ({ written: made }) =>
                remember({ named: made.name, naming: null, fileIn: null, file: null, fileAt: null }),
            }),
        old === null
          ? null
          : press({
              label: "screen.registers.correct-not",
              means: "screen.registers.correct-not-means",
              tone: "quiet",
              does: () => remember({ naming: null, fileIn: null, file: null, fileAt: null }),
            }),
      ),
    ),
  );
}

/** Every register there is to bring in, whether or not the team holds any of it. */
export function listed(view: RegistersView): View {
  const { memory, readings, remember } = view;
  return section(
    "screen.registers.listed",
    together(
      layout("small", said("screen.registers.listed-says")),
      state(readings.all, ({ items, next }) =>
        together(
          items.length === 0
            ? layout("note", said("screen.registers.listed-none"))
            : layout("sheet", ...items.map((one) => listedRow(view, one))),
          inPart(view) ? layout("small", said("screen.registers.listed-more")) : null,
          // The lists to choose from hold the registers of this page, so what was chosen of another goes.
          turning("listed", memory.listedOn, next, (listedOn) =>
            remember({ listedOn, register: null, plan: null, begun: null, within: null, sought: null, watching: null }),
          ),
        ),
      ),
      memory.named === null
        ? null
        : layout("note", said({ key: "screen.registers.named", values: { name: memory.named } })),
      memory.naming === null
        ? fold("naming", "screen.registers.not-listed", naming(view))
        : section("screen.registers.correct", naming(view)),
    ),
  );
}
