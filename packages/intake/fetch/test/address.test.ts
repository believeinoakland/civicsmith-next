// Which addresses may be fetched, what one on Google Drive is, and which kinds of statement the team may sign: judged
// from their text alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addressVaried,
  type PublicAddress,
  parseStatementKind,
  readDriveAddress,
  readPublicAddress,
} from "../contract.ts";

const read = (given: unknown): string => {
  const answer = readPublicAddress(given);
  return answer.ok ? answer.value : answer.code;
};

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
test("a public address keeps its text but for the case of its scheme and host, a dot that ends the host, a path that goes back and its fragment", () => {
  for (const [given, expected] of [
    ["https://Records.Example.GOV/Minutes?b=2&a=1#page=4", "https://records.example.gov/Minutes?b=2&a=1"],
    ["HTTPS://records.example.gov./x", "https://records.example.gov/x"],
    ["  https://records.example.gov/x \n", "https://records.example.gov/x"],
    ["https://records.example.gov:443/x", "https://records.example.gov/x"],
    ["https://records.example.gov:8443/x", "https://records.example.gov:8443/x"],
    ["https://records.example.gov", "https://records.example.gov"],
    ["https://records.example.gov?q=a@b", "https://records.example.gov?q=a@b"],
    ["https://records.example.gov/a/./b/../c?p=/../d", "https://records.example.gov/a/c?p=/../d"],
    ["https://records.example.gov/a/%2e%2E", "https://records.example.gov/"],
    ["https://records.example.gov/a..b/...?q=a b", "https://records.example.gov/a..b/...?q=a b"],
    ["https://españa.example/actas", "https://xn--espaa-rta.example/actas"],
    ["HTTP://Old.Example.gov.:80/A/../b#c", "http://old.example.gov/b"],
    ["http://old.example.gov:8080", "http://old.example.gov:8080"],
  ])
    assert.equal(read(given), expected, given);
});

// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
test("an address made from a found one differs from it by one date or one number of at most 4 figures, wherever it stands", () => {
  const site = "https://records.example.gov";
  const changed = (found: string, asked: string) =>
    addressVaried(found as PublicAddress, asked as PublicAddress)?.changed.map(({ was, now }) => [was, now]) ?? null;
  for (const [found, asked, ...expected] of [
    ["/budget2025.pdf", "/budget2024.pdf", ["2025", "2024"]],
    ["/fy25/budget-fy25.pdf", "/fy24/budget-fy24.pdf", ["25", "24"]],
    ["/minutes?page=9", "/minutes?page=10", ["9", "10"]],
    ["/adopted%202025", "/adopted%202024", ["2025", "2024"]],
    ["/budget-2024-25.pdf", "/budget-2025-26.pdf", ["2024-25", "2025-26"]],
    ["/minutes_20250314.pdf", "/minutes_20250411.pdf", ["20250314", "20250411"]],
    ["/minutes-March-14-2025", "/minutes-April-11-2025", ["March-14-2025", "April-11-2025"]],
    ["/2025/01/01192025.pdf", "/2024/04/04162024.pdf", ["2025/01", "2024/04"], ["01192025", "04162024"]],
    ["/2025/04/minutes-03-04-25", "/2024/11/minutes-05-11-24", ["2025/04", "2024/11"], ["03-04-25", "05-11-24"]],
    ["/minutes-may-9-2025", "/minutes-june-10-2024", ["may-9-2025", "june-10-2024"]],
  ] as const)
    assert.deepEqual(changed(site + found, site + asked), expected, asked);
  for (const [found, asked] of [
    ["/budget2025.pdf", "/budget2025.pdf"],
    ["/budget2025.pdf", "/draft2025.pdf"],
    ["/budget2025.pdf", "/budget2025.xlsx"],
    ["/meeting?id=12345", "/meeting?id=12346"],
    ["/item-12-of-3", "/item-13-of-4"],
    ["/2025/03/14/item-5", "/2025/04/11/item-6"],
    ["/2025/03/minutes-2025-03-14", "/2024/03/minutes-2023-03-14"],
    ["/minutes-2025-01-07-to-2025-06-30", "/minutes-2024-03-05-to-2024-11-19"],
    ["/2025/03/14/2025-03-14.pdf", "/2025/04/11/2025-05-12.pdf"],
    ["/Q1-2025", "/Q4-2024"],
    ["/parcel-1-12-03-45", "/parcel-1-01-27-88"],
    ["/ordinance-2025-45", "/ordinance-2024-17"],
    ["/march-2025", "/mar-2024"],
    ["/March-2025", "/APRIL-2024"],
    ["/2025-03-14", "/2024-12-1"],
    ["/call/510-555-1234", "/call/415-555-9876"],
    ["/adopted%202025", "/adopted%212025"],
  ] as const)
    assert.equal(changed(site + found, site + asked), null, asked);
  for (const elsewhere of ["https://records2.example.gov", "http://records.example.gov", `${site}:8443`])
    assert.equal(changed(`${site}/budget2025.pdf`, `${elsewhere}/budget2024.pdf`), null, elsewhere);
});

test("an address that is neither https nor http is refused and never changed into one", () => {
  for (const given of ["ftp://records.example.gov/x", "wss://records.example.gov/x", "javascript:alert(1)"])
    assert.equal(read(given), "address_not_https", given);
});

test("what is no address, or could be read as two, is refused as malformed", () => {
  for (const given of [
    null,
    7,
    {},
    "",
    "records.example.gov/x",
    "https://",
    "https://records.example.gov\\@evil.example/x",
    "https://records.example.gov/a\tb",
    "https:///records.example.gov/x",
  ])
    assert.equal(read(given), "address_malformed", String(given));
});

test("a host that is no public name, and an address that carries a login, are refused", () => {
  for (const given of [
    "https://user:pass@records.example.gov/x",
    "https://user@records.example.gov/x",
    "https://@records.example.gov/x",
    "https://10.0.0.1/x",
    "https://2130706433/x",
    "https://0x7f.1/x",
    "https://[::1]/x",
    "https://localhost/x",
    "https://localhost./x",
    "https://records/x",
    "https://metadata.google.internal/x",
    "https://printer.home.arpa/x",
    "https://nas.lan/x",
    "https://a.localhost/x",
    "https://b.local./x",
    "https://c.intranet",
    "https://d.private",
    "https://e.home",
    "https://f.corp",
    "https://g.test",
    "https://h.invalid",
    "https://i.onion",
  ])
    assert.equal(read(given), "address_not_public", given);
  // A name that only begins or ends like a reserved one is public.
  for (const given of ["https://internal.example.gov/", "https://mylan.example/", "https://localhost.example.gov/"])
    assert.equal(read(given), given);
});

const drive = (address: string) => {
  const public_ = readPublicAddress(address);
  assert.ok(public_.ok, address);
  return readDriveAddress(public_.value);
};
const FILE = "1AbC_dEf-GhIjKlMnOp";

// canon:s8x8sk — A Google Drive link keeps the link as the address, and the capture is the OpenDocument export with its hop recorded
test("a document on Drive is fetched as its OpenDocument export, whatever host, account or domain its link names", () => {
  for (const [segment, shape, format] of [
    ["document", "document", "odt"],
    ["spreadsheets", "spreadsheet", "ods"],
    ["presentation", "presentation", "odp"],
  ])
    for (const link of [
      `https://docs.google.com/${segment}/d/${FILE}/edit?usp=sharing`,
      `https://docs.google.com/${segment}/u/0/d/${FILE}/view`,
      `https://docs.google.com/a/example.gov/${segment}/d/${FILE}`,
      `https://www.drive.google.com/${segment}/d/${FILE}/pub`,
    ])
      assert.deepEqual(
        drive(link),
        { shape, format, export: `https://docs.google.com/${segment}/d/${FILE}/export?format=${format}` },
        link,
      );
});

test("a file whose link does not say its kind is asked for as it was uploaded, with the key its link carries", () => {
  const download = `https://drive.google.com/uc?export=download&id=${FILE}`;
  for (const link of [
    `https://drive.google.com/file/d/${FILE}/view`,
    `https://drive.google.com/open?id=${FILE}`,
    `https://drive.google.com/uc?export=view&id=${FILE}`,
  ])
    assert.deepEqual(drive(link), { shape: "file", download }, link);
  assert.deepEqual(drive(`https://drive.google.com/file/d/${FILE}/view?resourcekey=0-aBc_9`), {
    shape: "file",
    download: `${download}&resourcekey=0-aBc_9`,
  });
});

test("a published page, a folder and a form not known are told apart, and other hosts are none of Drive's", () => {
  assert.deepEqual(drive(`https://docs.google.com/document/d/e/2PACX-${FILE}/pub`), { shape: "published" });
  for (const link of [`https://drive.google.com/drive/folders/${FILE}`, "https://drive.google.com/drive/my-drive"])
    assert.deepEqual(drive(link), { shape: "folder" }, link);
  for (const link of ["https://docs.google.com/forms/d/e/x/viewform", "https://drive.google.com/file/d/short/view"])
    assert.deepEqual(drive(link), { shape: "unknown" }, link);
  assert.equal(drive("https://docs.google.com.example.gov/document/d/x"), null);
});

// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
test("a statement's kind is words, a slash and a version, and never the receipt's own in any version", () => {
  for (const kind of ["week-seal/1", "docket/12"])
    assert.deepEqual(parseStatementKind(kind), { ok: true, value: kind });
  for (const kind of ["capture-receipt/1", "capture-receipt/2", "Week/1", "week", "week/0", "a--b/1", "a/1\n", null])
    assert.deepEqual(parseStatementKind(kind), { ok: false, code: "statement_kind_malformed" }, String(kind));
});
