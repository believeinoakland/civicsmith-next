// A text parted into records, as other packages ask for it.

import type { PartedAs, RecordParted, TextParting } from "../contract.ts";
import { Delimited, type DelimitedRecord } from "./delimited.ts";
import { JsonRecords } from "./json.ts";
import { sealed, unsealed } from "./sealed.ts";

export const MARKS = { comma: ",", semicolon: ";", tab: "\t", pipe: "|" } as const;

const PLACE = "records ";

const parted = (record: DelimitedRecord): RecordParted => {
  if ("over" in record) return record;
  if ("unfit" in record) throw new Error("no record is said not to fit where nothing was asked of it");
  return { line: record.line, fields: record.fields.map((value) => ({ field: null, value })) };
};

export function partText(as: PartedAs, from: string | null): TextParting {
  let out: RecordParted[] = [];
  const reader =
    as.as === "delimited"
      ? new Delimited(MARKS[as.delimiter], as.quoted, from === null ? null : unsealed(PLACE, from), (record) => {
          out.push(parted(record));
        })
      : new JsonRecords(as.having, from === null ? null : unsealed(PLACE, from), (record) => {
          out.push(record);
        });
  const given = (): readonly RecordParted[] => {
    const records = out;
    out = [];
    return records;
  };
  return {
    take: (text) => {
      reader.push(text);
      return given();
    },
    end: () => {
      const whole = reader.end();
      return { records: given(), whole };
    },
    place: () => sealed(PLACE, reader.state),
  };
}
