// What the team says about somebody or something that no single document states: the other names they go by, the ties
// members declared, and the documents that name them or may.

import { codeWord } from "@civicsmith/edge-words";
import type { Entity, Reference, RelationKind, Resolution, Unresolved } from "@civicsmith/substrate-entities";
import {
  act,
  type Choice,
  called,
  field,
  fold,
  form,
  layout,
  link,
  moment,
  type Phrase,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  atTimes,
  documentName,
  documentNamed,
  dot,
  doubtsOf,
  ELSEWHERE,
  entityNamed,
  entityThing,
  gapless,
  gradeOf,
  iconOf,
  note,
  pager,
  passageNamed,
  placeSaid,
  removedSaid,
  sortOf,
  UNTOLD,
  wentIn,
} from "./parts.ts";
import { type Memory, onceMore, type Part, type PersonView, turning, unasked } from "./person-page.ts";
import { statedOn } from "./person-stated.ts";
import { enteredFrom, sourceIn, whomIn } from "./person-stating.ts";

// ---- other names ----

// canon:phsvyt — Alias
function names({ entity, view }: Part): View {
  const { memory, remember } = view;
  const key = `alias-${memory.made.alias}`;
  const others = entity.aliases.filter((alias) => alias !== entity.label);
  return subsection(
    "screen.person.names",
    removedSaid(entity.removed, view.liking.language),
    layout(
      "sheet",
      row({
        key: "label",
        mark: withIcon(iconOf(entity.kind)),
        words: strong(called(entity.label)),
        beneath: said("screen.person.name-entered"),
      }),
      ...others.map((alias) =>
        row({
          key: alias,
          mark: withIcon(iconOf(entity.kind)),
          words: called(alias),
          end: act(OPS.withdrawAlias, {
            key: alias,
            args: ({ reason }) => ({ entity: entity.id, alias, reason }),
            label: "screen.person.withdraw-name",
            tone: "quiet",
          }),
        }),
      ),
    ),
    form(
      field({
        name: key,
        label: sortOf(entity.kind) === "person" ? "screen.person.another-name" : "screen.person.another-name-it",
        help: "screen.person.another-name-help",
        takes: "line",
      }),
      layout(
        "acts",
        act(OPS.addAlias, {
          args: ({ typed }) =>
            typed(key).trim() === ""
              ? { missing: "screen.person.name-needed" }
              : { entity: entity.id, alias: typed(key).trim() },
          label: "screen.person.add-name",
          then: () => remember({ made: onceMore(memory, "alias") }),
        }),
      ),
    ),
  );
}

// ---- declared ties ----

const RELATIONS = { member_of: true, proxy_for: true, overlaps: true } as const satisfies Readonly<
  Record<RelationKind, true>
>;

// canon:me5rsg — Registry entries carry aliases and authored, justified relations
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
function ties({ entity, more, view }: Part): View {
  const { memory, remember } = view;
  const key = `tie-${memory.made.tie}`;
  return subsection(
    "screen.person.ties",
    state(
      more.relations,
      ({ given, names: known, beside }) =>
        layout(
          "sheet",
          ...given.map((one) =>
            row({
              key: one.id,
              mark: withIcon("connection"),
              words:
                one.from === entity.id
                  ? [strong(said(codeWord("entities", one.kind))), gapless, entityNamed(known, one.to)]
                  : [
                      entityNamed(known, one.from),
                      dot,
                      strong(said(codeWord("entities", one.kind))),
                      gapless,
                      said("screen.person.this"),
                    ],
              beneath: [
                statedOn(one.id, beside),
                together(
                  said({ key: "screen.person.declared-by", values: { member: one.by } }),
                  gapless,
                  moment(one.at),
                ),
                one.cites === null ? null : passageNamed(known, one.cites),
                removedSaid(one.removed, view.liking.language),
                act(OPS.withdrawRelation, {
                  key: one.id,
                  args: ({ reason }) => ({ relation: one.id, reason }),
                  tone: "quiet",
                }),
              ],
              says: written(one.justification),
            }),
          ),
        ),
      { none: ({ given }) => given.length === 0, empty: note("screen.person.ties-none") },
    ),
    fold(
      "tie",
      "screen.person.tie-add",
      form(
        // Said to everybody alike, so that it tells nobody that a tie was declared.
        layout("links", link(ELSEWHERE.ties, withIcon("connection", said("screen.person.tie-yours")))),
        field({
          name: `${key}-kind`,
          label: "screen.person.tie-kind",
          help: "screen.person.tie-kind-help",
          takes: {
            one: Object.keys(RELATIONS).map(
              (value): Choice => ({ value, words: said(codeWord("entities", value as RelationKind)) }),
            ),
          },
          choices: "menu",
        }),
        whomIn(view, "tie", "screen.person.tie-with", "screen.person.other-end-help", entity.id),
        field({ name: `${key}-why`, label: "screen.person.tie-why", takes: "lines", ownWords: true }),
        sourceIn(view, "tie", "screen.person.tie-where"),
        note("screen.person.tie-where-says"),
        layout(
          "acts",
          act(OPS.declareRelation, {
            reason: "own",
            args: ({ chosen, typed }) => {
              const [kind, why] = [chosen(`${key}-kind`), typed(`${key}-why`).trim()];
              if (kind === null || kind === "") return { missing: "screen.person.tie-kind-needed" };
              const other = memory.whom.tie.chosen;
              if (other === null) return { missing: "screen.person.other-end-needed" };
              if (why === "") return { missing: "screen.person.tie-why-needed" };
              return {
                from: entity.id,
                to: other.id,
                kind,
                justification: why,
                cites: memory.source.tie.chosen?.passage ?? null,
              };
            },
            label: "screen.person.tie-act",
            then: () => remember(enteredFrom(memory, "tie", ["tie"], ["tie"])),
          }),
        ),
      ),
    ),
  );
}

// ---- the documents that name them ----

/** The documents with a name in them that was matched to whom the page is about, each with how sure the match is, and
 *  the act that says that it is wrong. */
// canon:n8eedk — The record answers which documents concern an entity and which name it
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
const naming = ({ entity, more, view }: Part): View =>
  subsection(
    sortOf(entity.kind) === "person" ? "screen.person.documents" : "screen.person.documents-it",
    wentIn(more.documents, ({ given }) => given.removed, view.liking.language),
    state(
      more.documents,
      ({ given: { items, next }, names: known }) =>
        together(
          layout(
            "sheet",
            ...items.map(({ document, strongest }) => {
              const { reference, grade, matched, disputed } = strongest;
              return row({
                key: document,
                mark: withIcon("document"),
                words: documentNamed(known, document),
                end: gradeOf(grade),
                beneath: [
                  together(
                    said({ key: "screen.person.by-name", values: { name: matched } }),
                    called(", "),
                    placeSaid(reference.passage.extent),
                  ),
                  ...doubtsOf(strongest),
                  disputed === null
                    ? act(OPS.reportWrongResolution, {
                        key: document,
                        args: ({ reason }) => ({ document, reference, entity: entity.id, reason }),
                        label: "screen.document.wrong-match-act",
                        tone: "quiet",
                      })
                    : together(
                        said({ key: "screen.person.disputed", values: { member: disputed.by } }),
                        called(": "),
                        written(disputed.reason),
                      ),
                ],
              });
            }),
          ),
          pager("documents", view.memory.turned.documents, next, turning(view, "documents")),
        ),
      {
        none: ({ given }) => given.items.length === 0 && view.memory.turned.documents.length === 0,
        empty: note("screen.person.documents-none"),
      },
    ),
  );

const plain = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
/** Whether a text has a name, letter for letter but for capitals, spaces and punctuation, and not as a part of a longer
 *  word or number. */
const hasName = (text: string, name: string): boolean =>
  new RegExp(
    `(?<!\\p{Ll})(?<!\\p{N}(?=\\p{N}))${[...plain(name)].join("[^\\p{L}\\p{N}]*")}(?!\\p{Ll})(?!(?<=\\p{N})\\p{N})`,
    "u",
  ).test(text.toLowerCase());
const isOpen = (one: Resolution | Unresolved): one is Unresolved => "unresolved" in one;
/** What tells a reference from every other: two with the same words at one place differ by the source's own key, or by
 *  the name they carry. */
const keyOf = (document: string, { passage, text, key, name }: Reference): string =>
  JSON.stringify([document, passage.extent, text, key, name]);

/** The documents that hold a name they go by which nobody has matched yet: to be matched by the record itself, or by a
 *  member who knows. */
// canon:27322k — Person
// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
function mayName({ entity, more, view }: Part): View {
  const { memory, remember } = view;
  const known = new Set([entity.label, ...entity.aliases].map(plain));
  const isTheirs = ({ text, name }: Reference): boolean =>
    known.has(plain(text)) || (name !== null && known.has(plain(name)));
  return subsection(
    sortOf(entity.kind) === "person" ? "screen.person.may-name" : "screen.person.may-name-it",
    note("screen.person.may-name-says"),
    wentIn(more.naming, ({ given }) => given.removed, view.liking.language),
    state(more.naming, ({ given: { items, next }, more: asked }) => {
      const rows = items.flatMap((document): readonly View[] => {
        const [held, refs] = [asked[heldKey(document)] ?? unasked, asked[refsKey(document)] ?? unasked];
        if (refs.is !== "read" || !("references" in refs.value)) return [];
        const open = new Map(
          refs.value.references
            .filter(isOpen)
            .filter(({ reference }) => isTheirs(reference))
            .map((one) => [keyOf(document, one.reference), one] as const),
        );
        const name =
          held.is === "read" && "held" in held.value
            ? documentName(held.value.held)
            : said(UNTOLD[held.is === "waiting" ? "waiting" : "unread"]);
        return [...open].map(([key, one]) => {
          const { reference } = one;
          return row({
            key,
            mark: withIcon("document"),
            words: [strong(name), dot, written(`“${reference.text}”`)],
            beneath: [
              placeSaid(reference.passage.extent),
              link(`/app/document/${encodeURIComponent(document)}`, said("screen.person.read-it")),
              ...doubtsOf(one),
              memory.unmatched.includes(key) ? said("screen.person.still-unmatched") : null,
              act(OPS.resolve, {
                key,
                args: () => ({ document, references: [reference] }),
                reason: "none",
                label: "screen.person.match",
                then: ({ written: answers }) => {
                  const other = answers.find((answer) => !isOpen(answer) && answer.entity !== entity.id);
                  remember({
                    unmatched: answers.some(isOpen) ? [...memory.unmatched, key] : memory.unmatched,
                    elsewhere:
                      other === undefined || isOpen(other)
                        ? memory.elsewhere
                        : [...memory.elsewhere, { key, text: reference.text, entity: other.entity }],
                  });
                },
              }),
            ],
            says: fold(
              `testify ${key}`,
              "screen.person.testify",
              form(
                field({
                  name: `basis ${key}`,
                  label: "screen.person.testify-basis",
                  help: "screen.person.testify-help",
                  takes: "lines",
                  ownWords: true,
                }),
                layout(
                  "acts",
                  act(OPS.testify, {
                    key,
                    reason: "own",
                    args: ({ typed }) => {
                      const basis = typed(`basis ${key}`).trim();
                      return basis === ""
                        ? { missing: "screen.person.testify-needed" }
                        : { document, reference, entity: entity.id, basis };
                    },
                    label: "screen.person.testify-act",
                  }),
                ),
              ),
            ),
          });
        });
      });
      const states = items.map((document) => (asked[refsKey(document)] ?? unasked).is);
      const [waiting, unread] = [
        states.includes("waiting"),
        states.some((is) => is === "refused" || is === "unreached"),
      ];
      const whole = next === null && memory.turned.naming.length === 0;
      return together(
        matchedElsewhere(view),
        rows.length > 0 ? layout("sheet", ...rows) : null,
        waiting ? note("screen.shell.loading") : null,
        unread ? note("screen.person.may-name-unread") : null,
        // Documents matched already are listed among them, so a page may have none left to match.
        rows.length === 0 && !waiting && !unread
          ? note(whole ? "screen.person.may-name-none" : "screen.person.none-on-page")
          : null,
        pager("naming", memory.turned.naming, next, turning(view, "naming")),
      );
    }),
    layout(
      "acts",
      act(OPS.deriveThrough, {
        args: () => ({ entity: entity.id, bound: null }),
        reason: "none",
        label: sortOf(entity.kind) === "person" ? "screen.person.connect" : "screen.person.connect-it",
        then: ({ written: { documents, pairs, truncated } }) => remember({ joined: { documents, pairs, truncated } }),
      }),
    ),
    memory.joined === null ? null : note(joinedSaid(memory.joined)),
    memory.joined?.truncated === true ? note("screen.person.connected-cut") : null,
    // In a document that nobody searched for names a name may stand all the same.
    layout("links", link("/app/find", withIcon("search", said("screen.person.names-look")))),
    passageNames(entity, view),
  );
}
/** Saying that a passage names them, where no name was found in it by the record itself: the passage, the name as it
 *  stands there, and how the member knows whom it means. A name that the passage shown doesn't have isn't taken, since it
 *  is read from then on as the document's own. */
// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function passageNames(entity: Entity, view: PersonView): View {
  const { memory, remember } = view;
  const key = `names-${memory.made.names}`;
  return fold(
    "names",
    "screen.person.names-say",
    form(
      sourceIn(view, "names", "screen.person.names-passage"),
      field({ name: `${key}-text`, label: "screen.person.names-text", takes: "line" }),
      field({
        name: `${key}-basis`,
        label: "screen.person.names-basis",
        help: "screen.person.testify-help",
        takes: "lines",
        ownWords: true,
      }),
      layout(
        "acts",
        act(OPS.testify, {
          key: "names",
          reason: "own",
          args: ({ typed }) => {
            const source = memory.source.names.chosen;
            const [text, basis] = [typed(`${key}-text`).trim(), typed(`${key}-basis`).trim()];
            if (source === null) return { missing: "screen.subject.source-needed" };
            const { passage, excerpt } = source;
            if (excerpt === null) return { missing: "screen.person.names-passage-needed" };
            if (plain(text) === "") return { missing: "screen.person.names-needed" };
            if (!hasName(excerpt.text, text)) return { missing: "screen.person.names-not-there" };
            if (basis === "") return { missing: "screen.person.testify-needed" };
            return {
              document: passage.document,
              reference: { passage, text, key: null, name: null },
              entity: entity.id,
              basis,
            };
          },
          label: "screen.person.names-act",
          then: () => remember(enteredFrom(memory, "names", ["names"], [])),
        }),
      ),
    ),
  );
}
/** What joining the documents did: how many pairs were written, which may be none though documents were read. */
const joinedSaid = ({ documents, pairs }: NonNullable<Memory["joined"]>): Phrase => {
  if (pairs > 0) return { key: "screen.person.connected-pairs", values: { count: pairs, documents } };
  return documents < 2
    ? "screen.person.connected-none"
    : { key: "screen.person.connected-no-pair", values: { documents } };
};
/** The names that were matched to somebody else than whom the page is about, and to whom. */
// canon:27322k — Person
function matchedElsewhere({ memory, readings }: PersonView): ViewPart {
  const labels = atTimes(readings.elsewhere);
  return memory.elsewhere.map(({ text, entity }) => {
    const found = labels?.is === "read" ? labels.value.find(({ id }) => id === entity) : undefined;
    const whom =
      found === undefined
        ? said(UNTOLD[labels === undefined || labels.is === "waiting" ? "waiting" : "unread"])
        : found.label === null || found.kind === null
          ? said("screen.subject.no-name")
          : entityThing({ id: entity as Entity["id"], label: found.label, kind: found.kind });
    return layout(
      "note",
      written(`“${text}”`),
      gapless,
      said("screen.person.matched-elsewhere"),
      gapless,
      whom,
      called(". "),
      said("screen.person.matched-elsewhere-says"),
    );
  });
}
export const heldKey = (document: string): string => `held ${document}`;
export const refsKey = (document: string): string => `refs ${document}`;

export const saysOn = (part: Part): ViewPart =>
  section(
    sortOf(part.entity.kind) === "person" ? "screen.person.says" : "screen.person.says-it",
    together(names(part), ties(part), naming(part), mayName(part)),
    { means: "screen.person.says-means" },
  );
