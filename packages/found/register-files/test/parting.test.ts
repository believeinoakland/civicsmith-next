import assert from "node:assert/strict";
import { test } from "node:test";
import { type PartedAs, partText, RECORD_CHARS_MAX, type RecordParted } from "../contract.ts";

/** A text's records, given in pieces of so many characters; and with `anew`, each piece to a parting that goes on from
 *  the place of the one before. */
function parted(as: PartedAs, text: string, piece = text.length, anew = false) {
  const records: RecordParted[] = [];
  let parting = partText(as, null);
  for (let at = 0; at < text.length; at += piece) {
    for (const one of parting.take(text.slice(at, at + piece))) records.push(one);
    if (anew) parting = partText(as, parting.place());
  }
  const end = parting.end();
  return { records: [...records, ...end.records], whole: end.whole };
}

const CSV: PartedAs = { as: "delimited", delimiter: "comma", quoted: true };
const JSON_ROWS: PartedAs = { as: "json", having: null };

/** Records as their lines and values. */
const plain = (records: readonly RecordParted[]) =>
  records.map((one) => ("fields" in one ? [one.line, ...one.fields.map(({ value }) => value)] : one));

test("where the pieces of a text are cut, and where it is gone on from, changes nothing", () => {
  const texts: readonly (readonly [PartedAs, string])[] = [
    [CSV, 'a,b\r\n"1\r\n2","x""y"\r\n\r\n3,"stray\n4,"q "in" q"\n""\n5,"open'],
    [{ ...JSON_ROWS, having: "id" }, '{"n":[{"x":1}],\n"rows":[{"no":"\\u0041\\n"},{"id":1.0,"of":{"a":[1,-2e3]}},7]}'],
    [JSON_ROWS, '{"a":1,"l":[{"x":1}]}\n{"b":null}'],
  ];
  for (const [as, text] of texts) {
    const whole = parted(as, text);
    assert.ok(whole.records.length > 1);
    for (const piece of [1, 2, 5]) {
      assert.deepEqual(parted(as, text, piece), whole);
      assert.deepEqual(parted(as, text, piece, true), whole);
    }
  }
});

test("a blank line is no record, an empty pair of marks is one, and each has the line it begins on", () => {
  const { records, whole } = parted(CSV, 'a\n \n""\n"x\ny"\nz');
  assert.deepEqual(
    [plain(records), whole],
    [
      [
        [1, "a"],
        [3, ""],
        [4, "x\ny"],
        [6, "z"],
      ],
      true,
    ],
  );
  assert.deepEqual(plain(parted({ ...CSV, quoted: false }, '"a,b"\n').records), [[1, '"a', 'b"']]);
  assert.equal(parted(CSV, 'a,"b').whole, false);
});

test("the records of JSON are those of the first list that has any, or that has the field", () => {
  const values = (having: string | null, text: string) => plain(parted({ as: "json", having }, text).records);
  const two = '{"tags":[1,2],"of":[{"n":"a"}],"rows":[{"m":0},{"id":7,"in":[{"id":8}]}]}';
  assert.deepEqual(values(null, two), [[1, "a"]]);
  assert.deepEqual(values("id", two), [
    [1, 0],
    [1, 7, [{ id: 8 }]],
  ]);
  assert.deepEqual(values("x", two), []);
  assert.deepEqual(values(null, '{"rows":[]}'), []);
  assert.deepEqual(values(null, '{"a":1}'), [[1, 1]]);
  assert.deepEqual(values("a", '{"b":2}\n{"a":1}\n[3]'), [
    [1, 2],
    [2, 1],
    [3, 3],
  ]);
  assert.equal(parted(JSON_ROWS, '[{"a":1},{"a"').whole, false);
});

// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
test("a record over the bound is told with its size, a quotation that long too, and what follows is read", () => {
  const long = "x".repeat(RECORD_CHARS_MAX);
  const over = (as: PartedAs, text: string, piece: number) => plain(parted(as, text, piece).records);
  for (const piece of [1_000_000, 9_000_000]) {
    assert.deepEqual(over(CSV, `1,${long}\n2,y`, piece), [{ line: 1, over: RECORD_CHARS_MAX + 2 }, [2, "2", "y"]]);
    const text = "words\n".repeat(RECORD_CHARS_MAX / 6 + 1);
    const lines = text.length / 6;
    const enclosed = `a,b\n1,"${text}"\n2,y\n`;
    assert.deepEqual(over(CSV, enclosed, piece), [
      [1, "a", "b"],
      { line: 2, over: text.length + 4 },
      [lines + 3, "2", "y"],
    ]);
    assert.deepEqual(over(JSON_ROWS, `[{"a":1},{"a":"${long}"},{"a":3}]`, piece), [
      [1, 1],
      { line: 1, over: RECORD_CHARS_MAX + 8 },
      [1, 3],
    ]);
    // One that is a stray mark, with records after it, takes none of them along.
    const count = RECORD_CHARS_MAX / 1000 + 1;
    const rows = `2,${"y".repeat(997)}\n`.repeat(count);
    const came = over(CSV, `a,b\n1,"x\nnone\n${rows}3,"z"`, piece);
    assert.equal(came.length, count + 4);
    assert.deepEqual(
      [came[1], came.at(-1)],
      [
        [2, "1", '"x'],
        [count + 4, "3", "z"],
      ],
    );
    const alone = over(CSV, `a\n"x\n${rows.replaceAll(",", " ")}`, piece);
    assert.deepEqual([alone.length, alone[1]], [count + 2, [2, '"x']]);
    // One that is told too long stays so, though a mark further on shows it to be none.
    assert.deepEqual(over(CSV, `"\n${long}"x\nz`, piece), [{ line: 1, over: RECORD_CHARS_MAX + 4 }, [3, "z"]]);
  }
});

test("a record over the bound that stands first in its list is told, and the list is that one all the same", () => {
  const long = "x".repeat(RECORD_CHARS_MAX);
  const cases: readonly (readonly [string | null, string, number])[] = [
    [null, `{"a":"${long}"}\n{"a":2}`, 8],
    ["id", `[{"a":"${long}","id":1},{"id":2}]`, 15],
    [null, `{}\n"${long}"\n2`, 2],
  ];
  for (const [having, text, more] of cases)
    for (const piece of [1_000_000, 9_000_000]) {
      const { records, whole } = parted({ as: "json", having }, text, piece, true);
      const [over, last] = records.slice(-2);
      assert.partialDeepStrictEqual(over, { over: RECORD_CHARS_MAX + more });
      assert.ok(last !== undefined && "fields" in last && whole);
      assert.equal(last.fields[0]?.value, 2);
    }
});
