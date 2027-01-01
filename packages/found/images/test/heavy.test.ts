// A PDF whose objects come to more than a Worker's memory, cleaned with no more of it than a Worker has. The reader is
// a stand-in that makes each object as it is asked for and keeps none.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { cleanDocument, type PdfOpener, type PdfValue } from "../contract.ts";

const ref = (n: number): PdfValue => ({ t: "ref", n, g: 0 });

/** Opens the file as a catalog that names `count` lists, each of the values that `item` makes; and its copy, which is read
 *  again, as one of as many that have nothing to lose. */
const listsOf =
  (count: number, length: number, item: () => PdfValue): PdfOpener =>
  async (bytes) => ({
    isEncrypted: () => false,
    revision: () => ({
      trailer: { Root: ref(1) },
      reached: () => ({ numbers: Array.from({ length: count + 1 }, (_, i) => i + 1), lost: null }),
      object: (n) =>
        n === 1
          ? { t: "dict", map: { Lists: { t: "arr", items: Array.from({ length: count }, (_, i) => ref(i + 2)) } } }
          : { t: "arr", items: Array.from({ length }, bytes === FILE ? item : kept) },
      streamRawBytes: () => null,
      streamDecoded: async () => null,
      isOver: () => false,
      isSpent: () => false,
      release: () => {},
    }),
  });
const FILE = new TextEncoder().encode("%PDF-1.7\n");
const kept = (): PdfValue => ({ t: "dict", map: { Kept: 1 } });
const secret = (): PdfValue => ({ t: "dict", map: { Metadata: { t: "name", v: "Secret" }, Kept: 1 } });

if (process.argv[2] === "within") {
  const r = await cleanDocument(FILE, { openPdf: listsOf(20, 60_000, secret), flavours: [] });
  const text = r.ok && !r.clean ? Buffer.from(r.bytes).toString("latin1") : JSON.stringify(r);
  process.stdout.write(JSON.stringify([text.split("<</Kept 1>>").length - 1, /Metadata|Secret/.test(text)]));
} else {
  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  test("a PDF of many heavy objects, each changed, is copied whole and without what goes, none of them held", () => {
    const args = [
      "--no-warnings",
      "--max-old-space-size=110",
      "--max-semi-space-size=4",
      import.meta.filename,
      "within",
    ];
    const { status, stdout, stderr } = spawnSync(process.execPath, args, { encoding: "utf8", maxBuffer: 1 << 20 });
    assert.equal(status, 0, stderr.slice(0, 2000));
    assert.deepEqual(JSON.parse(stdout), [20 * 60_000, false]);
  });

  test("a PDF whose copy would come to more than a Worker can hold is refused", async () => {
    const long = { t: "str", raw: new Uint8Array(1_000_000) } as const;
    const r = await cleanDocument(FILE, { openPdf: listsOf(20, 1, () => long), flavours: [] });
    assert.deepEqual([r.ok, !r.ok && r.code, !r.ok && r.detail], [false, "document-too-large", "pdf-copy"]);
  });
}
