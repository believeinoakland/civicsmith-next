// The lane of documents: each found by what the record holds of it.
import { wordsMatch } from "@civicsmith/found-query";
import { type Fragment, fragment, joinedBy } from "./gate.ts";
import { indexLook } from "./index-look.ts";
import type { Verdict } from "./judging.ts";
import type { LookIn } from "./looking.ts";
import type { Asked } from "./plan.ts";
import { type DocumentHeld, documentFrom, documentTexts, indexedTogether, orderOf } from "./reading.ts";
import { DOCUMENT, DOCUMENT_WORDS } from "./tables.ts";
import { written } from "./values.ts";

/** The columns documents are ordered by, and what one holds in each. */
const COLUMNS: Readonly<Record<string, { readonly by: Fragment; readonly of: (one: DocumentHeld) => string | null }>> =
  {
    name: { by: fragment`d.name_order`, of: ({ name }) => orderOf(name) },
    site: { by: fragment`d.site`, of: ({ site }) => site },
    authority: { by: fragment`d.authority_order`, of: ({ authority }) => orderOf(authority) },
    state: { by: fragment`d.state`, of: ({ state }) => state },
    entered: { by: fragment`d.entered`, of: ({ entered }) => entered },
    changed: { by: fragment`d.changed`, of: ({ changed }) => changed },
    // Every document is of one type, so that its id alone orders them.
    type: { by: fragment`CASE WHEN d.told = 1 THEN '' END`, of: () => "" },
  };
export const documentColumn = (name: string) => COLUMNS[name] ?? null;

const texts = (one: DocumentHeld): readonly string[] => documentTexts(one).filter((text) => text !== null);

export const lookInDocuments: LookIn<DocumentHeld> = (call, look) => {
  const { scope } = look.ask;
  const { documents } = look.batch;
  return indexLook(call, look, {
    column: documentColumn,
    idColumn: fragment`d.document`,
    id: ({ document }) => document,
    others: () =>
      [...call.fresh.documents.values()].filter((one) => documents === null || documents.includes(one.document)),
    rows: ({ sought, past, order, limit }) =>
      call
        .documentRows(
          (gate) =>
            fragment`SELECT d.* FROM ${DOCUMENT} AS d WHERE d.told = 1 AND ${joinedBy(
              [
                gate.documents("d"),
                past,
                ...(sought === null
                  ? []
                  : [
                      fragment`d.document_no IN (SELECT rowid FROM ${DOCUMENT_WORDS} WHERE ${DOCUMENT_WORDS} MATCH ${sought})`,
                    ]),
                ...(documents === null
                  ? []
                  : [fragment`d.document IN (SELECT value FROM json_each(${written(documents)}))`]),
                ...(scope.since === null ? [] : [fragment`julianday(d.changed) > julianday(${scope.since})`]),
                ...(scope.awaiting ? [fragment`d.state = 'collected' AND d.set_aside = 0`] : []),
              ],
              " AND ",
            )} ORDER BY ${order} LIMIT ${limit}`,
        )
        .map(documentFrom),
    admits: (one) => scope.admitsDocument(one),
    own: (_, one, part) => ownVerdict(part, one),
    rests: ({ document }) => [document],
    lookedFor: ({ document }) => [document],
    documents: ({ document }) => [document],
    kept: (one) => indexedTogether(texts(one)),
    size: () => 0,
  });
};

const ownVerdict = (part: Asked, one: DocumentHeld): Verdict =>
  part.by === "words" && wordsMatch(part.words, texts(one)) ? [] : false;
