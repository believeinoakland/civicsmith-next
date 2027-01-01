// What whoever looks through a document is told beside what they are asked: what the one before said of it, and what a
// covered copy may still show.
import assert from "node:assert/strict";
import test from "node:test";
import type { CoveredCopy } from "@civicsmith/slice-renditions";
import { at, beside, checked, standing } from "./a-draft.ts";
import { yes } from "./drawn.ts";

const want = { want: "home_details_check", document: "INFO-1" };
const looking = {
  ...{ document: "INFO-1", from: want.want, marks: null, over: null, stood: null, page: null, on: [], missing: null },
};
const shown = {
  ...{ document: "INFO-1", shown: "x", found: [], marked: [], lists: null, unread: [], unheaded: [] },
  ...{ readsStreets: true, notLookedThrough: null, holds: null, checked: null, copy: null, cannot: null },
};

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
test("where an earlier member said that anybody can get a document is told, and stands in no field", () => {
  for (const where of [{ address: "https://port.example.gov/minutes" }, { office: "The clerk" }]) {
    const home = yes({ ...shown, publicBy: { by: "member", member: "bo", where } });
    const { view, keys } = at(
      { standing: standing("owner"), check: beside(checked({ wants: [want] })), home },
      { looking },
    );
    const starts: unknown[] = [];
    JSON.stringify(view, (_, one) => {
      if (typeof one?.name === "string" && /-public-(?:at|office)$/.test(one.name)) starts.push(one.starts ?? null);
      return one;
    });
    assert.deepEqual(starts, [null, null]);
    assert.equal(keys.filter((key) => key === "screen.case.home-public-said").length, 1);
    assert.ok(JSON.stringify(view).includes(Object.values(where).join()));
  }
});

// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
test("of every covered copy of a PDF it is said that where a line ends can still tell of the words, whether or not places are listed", () => {
  const extent = { kind: "pdf-page", ref: "page 1", page: 0 } as const;
  const listed: CoveredCopy["followed"] = [{ what: "home_address", place: { at: "extent", extent } }];
  const says = (format: CoveredCopy["format"], followed: CoveredCopy["followed"]) => {
    const copy: Omit<CoveredCopy, "digest"> = {
      ...{ bytes: 9, format, covered: ["home_address"], followed },
      ...{ leftOut: [], unsought: [], unread: [], stillShown: [] },
    };
    const home = yes({ ...shown, publicBy: null, copy: { ...copy, digest: "a".repeat(64) } });
    const { keys } = at({ standing: standing("owner"), check: beside(checked({ wants: [want] })), home }, { looking });
    return keys.filter((key) => /copy-(?:line-ends|followed)/.test(key));
  };
  const always = "screen.document.copy-line-ends";
  assert.deepEqual(says("pdf", []), [always]);
  const both = says("pdf", listed);
  assert.deepEqual([both[0], both.length], [always, 3]);
  assert.deepEqual(says("docx", []), []);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("the names of the files in an archive stand in the look through it, and that not all are known where that is so", () => {
  const of = (holds: object | null) =>
    at(
      {
        standing: standing("owner"),
        check: beside(checked({ wants: [want] })),
        home: yes({ ...shown, publicBy: null, holds }),
      },
      { looking },
    );
  const name = "letters/Kim Lee, 12 Elm Street.pdf";
  const said = ({ view, keys }: ReturnType<typeof of>) => [
    ...["screen.case.home-holds", "screen.case.home-holds-part"].map((key) => keys.includes(key)),
    JSON.stringify(view).includes(name),
  ];
  assert.deepEqual(said(of({ names: [name], whole: true })), [true, false, true]);
  assert.deepEqual(said(of({ names: [name], whole: false })), [true, true, true]);
  assert.deepEqual(said(of(null)), [false, false, false]);
});
