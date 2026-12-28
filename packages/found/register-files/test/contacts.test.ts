import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, type ProfileId, type View } from "@civicsmith/found-jurisdictions";
import { ADDRESS_LEFT_OUT, addressSaid, type ColumnCut, headingReads, PHONE_LEFT_OUT, rowCutter } from "../contract.ts";

function viewOf(): View {
  const profile = get("test-port-ellery" as ProfileId);
  assert.ok(profile !== null);
  const combined = combine([profile]);
  assert.ok(combined.ok);
  return combined.view;
}
const VIEW = viewOf();

const written = (columns: readonly ColumnCut[], ...cells: readonly (string | null)[]) =>
  rowCutter(
    VIEW,
    columns,
    columns.map(() => ""),
  )
    .cut(cells)
    .map((cell) => cell.written);

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
test("no street and no telephone number stands in a row, in whatever column each stood", () => {
  const cells = [
    "7",
    "call 555-0100 or 20 Quay Street, back door",
    "(207) 555-0100 ",
    "20 Quay St",
    "2075550100",
    "12",
  ];
  assert.deepEqual(written(["exact", "words", "words", "address", "exact", "left_out"], ...cells), [
    "7",
    `call ${PHONE_LEFT_OUT} or ${ADDRESS_LEFT_OUT}, back door`,
    PHONE_LEFT_OUT,
    `${ADDRESS_LEFT_OUT} undetermined; undetermined; undetermined (town_unknown); undetermined (town_unknown)`,
    "2075550100",
  ]);
  assert.deepEqual(written(["town", "words"], null, "Oak Street LLC"), ["", "Oak Street LLC"]);
  // What only the heading names, and what is found whatever it says.
  const under = rowCutter(VIEW, ["words", "words", "words", "exact"], ["Home", "Number", "Case no.", "Mob."]);
  assert.deepEqual(
    under.cut(["612 345 678", "612 345 678", "(207) 555-0100", "612 345 678"]).map((cell) => cell.written),
    [PHONE_LEFT_OUT, "612 345 678", PHONE_LEFT_OUT, "612 345 678"],
  );
  // What a cell of the row that names the number's kind says, kept or not; the way a request came in says nothing.
  const kinds = rowCutter(VIEW, ["left_out", "words", "words", "words"], ["Kind", "Value", "Source", "Request"]);
  assert.deepEqual(
    kinds.cut(["Home phone", "5550142", "Phone", "5550142"]).map((cell) => cell.written),
    [PHONE_LEFT_OUT, "Phone", "5550142"],
  );
  // However long a cell is.
  const blanks = " ".repeat(500_000);
  assert.deepEqual(written(["words"], `20 Quay Street${blanks}x`), [`${ADDRESS_LEFT_OUT}${blanks}x`]);
});

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
test("of an address its town, postal code, neighborhood and district are kept, and read back from the cell's own words", () => {
  const kept = {
    town: "Port Ellery",
    postalCode: "00042",
    neighborhood: { name: "Lantern Hill" },
    district: { name: "District 1" },
  };
  const cell = `${ADDRESS_LEFT_OUT} Port Ellery; 00042; Lantern Hill; District 1`;
  const columns = ["words", "address", "town", "postal_code", "address", "town"] as const;
  const cutter = rowCutter(
    VIEW,
    columns,
    columns.map(() => ""),
  );
  assert.equal(cutter.readsStreets, true);
  const row = cutter.cut([
    "14a Quay Street, Pt Ellery, QX 00042-1234",
    "14A Quay St",
    "Port Ellery",
    "00042-1234",
    "14A Quay St",
    "Reno",
  ]);
  assert.deepEqual(
    row.map((one) => one.written),
    [
      cell,
      cell,
      "Port Ellery",
      "00042",
      `${ADDRESS_LEFT_OUT} Reno; 00042; undetermined (not_held); undetermined (not_held)`,
      "Reno",
    ],
  );
  assert.deepEqual(
    row.map((one) => one.emptied),
    [true, true, false, true, true, false],
  );
  assert.partialDeepStrictEqual(row[0], { stated: ADDRESS_LEFT_OUT, address: kept });
  assert.deepEqual(addressSaid(cell), kept);
  assert.deepEqual(addressSaid(row[4]?.written ?? ""), {
    town: "Reno",
    postalCode: "00042",
    neighborhood: { undetermined: "not_held" },
    district: { undetermined: "not_held" },
  });
  assert.equal(addressSaid(`${ADDRESS_LEFT_OUT}, back door`), null);
});

test("a heading says whether its column is of streets or of telephone numbers, however it is written", () => {
  const reads = (...headings: readonly string[]) => headings.map((one) => headingReads(VIEW, one));
  assert.deepEqual(
    reads("Address", "TRAN_ADR1", "contributorStreet1", "Mailing Address Line 2"),
    Array(4).fill("address"),
  );
  // One that names the town too holds whole addresses.
  assert.deepEqual(
    reads("address, city, state, zip", "Full Address with City", "Home Address/City", "Address City State Zip"),
    Array(4).fill("address"),
  );
  assert.deepEqual(reads("Phone", "FILER_PHONE_NO", "TelephoneNumber", "Fax"), Array(4).fill("phone"));
  assert.deepEqual(reads("Name", "E-mail Address", "Mailing Address City", "contributor_st"), Array(4).fill(null));
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
test("a heading that counts or measures addresses or telephone numbers names no column of them", () => {
  const reads = (...headings: readonly string[]) => headings.map((one) => [one, headingReads(VIEW, one)]);
  const all = (reading: "address" | "phone" | null, ...headings: readonly string[]) =>
    assert.deepEqual(
      reads(...headings),
      headings.map((one) => [one, reading]),
    );
  all(null, "Number of addresses", "No. of Addresses", "# of addresses", "num_addresses", "Total addresses");
  all(null, "Address count", "addressCount", "Addresses inspected", "Addresses per block", "% of street addresses");
  all(null, "Number of phones", "Phones per household", "Phone calls", "Number of addresses and phones");
  // The number of a house, a street or a telephone is no count.
  all("address", "House number", "Street number", "Address number", "Address No.", "House number of address");
  all("address", "Address, number of units", "Address / phone count", "Address #");
  all("phone", "Phone number", "Phone number of address", "Phone, total addresses", "Cell number");
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("a heading is read by the words its view holds: none of English's in another language, and a profile's own beside them", () => {
  const reads = (extra: object, ...headings: readonly string[]) => {
    const combined = combine([
      { id: "words-test" as ProfileId, name: "Words (test)", covers: ["W"], test: true, ...extra },
    ]);
    assert.ok(combined.ok);
    return headings.map((one) => headingReads(combined.view, one));
  };
  // A language no words are held for: what the profile names is read, and nothing is by English's words.
  const spanish = {
    language: { value: "es", basis: "TEST" },
    vocabulary: { roster_headers: [{ role: "address", pattern: { re: "^Domicilio$", flags: "i" }, basis: "TEST" }] },
  };
  assert.deepEqual(reads(spanish, "Domicilio", "Address", "Phone"), ["address", null, null]);
  // Words of another language, added to English's by a profile whose documents print them: of one word or several.
  const added = (re: string, value?: string) => [{ pattern: { re }, ...(value && { value }), basis: "TEST" }];
  const printed = {
    language: { value: "en", basis: "TEST" },
    language_words: {
      address_heading_words: [
        ...added("dirección|lugar de residencia", "address"),
        ...added("vía pública", "street"),
        ...added("así como", "joining"),
      ],
      phone_heading_words: added("tel[eé]fono|número móvil", "word"),
      address_part_heading_words: [...added("ciudad", "town"), ...added("código postal", "postal_code")],
      other_address_heading_words: added("correo|correos|correo electrónico"),
    },
  };
  assert.deepEqual(
    reads(printed, "Dirección", "DIRECCIÓN, CIUDAD", "Dirección Ciudad", "Dirección (correo electrónico)", "Teléfono"),
    ["address", "address", null, null, "phone"],
  );
  assert.deepEqual(
    reads(printed, "Lugar de residencia", "LUGAR_DE_RESIDENCIA", "Vía pública", "Vía pública así como ciudad"),
    Array(4).fill("address"),
  );
  assert.deepEqual(
    reads(printed, "Número móvil", "Dirección código postal", "Vía pública código postal", "Address correos"),
    ["phone", null, null, null],
  );
  // However the heading writes a letter with its mark.
  assert.deepEqual(reads(printed, "Dirección".normalize("NFD"), "Teléfono".normalize("NFD")), ["address", "phone"]);
});
