// A ZIP made by hand for the tests, whose files are stored as they are.
import { crc32 } from "@civicsmith/found-formats-container";
import { bytesOf } from "./world.ts";

const joined = (...all: readonly Uint8Array[]): Uint8Array => new Uint8Array(all.flatMap((one) => [...one]));

const words = (...values: readonly (readonly [bytes: number, value: number])[]): Uint8Array =>
  Uint8Array.from(
    values.flatMap(([bytes, value]) => Array.from({ length: bytes }, (_, at) => (value >>> (8 * at)) & 255)),
  );
export function zip(members: Readonly<Record<string, string | Uint8Array>>): Uint8Array {
  const files: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let at = 0;
  for (const [name, given] of Object.entries(members)) {
    const data = typeof given === "string" ? bytesOf(given) : given;
    const said = bytesOf(name);
    const size = [4, data.length] as const;
    const stated = [
      [2, 0x800],
      [2, 0],
      [4, 0x21_0000],
      [4, crc32(data)],
      size,
      size,
      [2, said.length],
      [2, 0],
    ] as const;
    const file = joined(words([4, 0x04034b50], [2, 20], ...stated), said, data);
    const rest = [
      [2, 0],
      [2, 0],
      [2, 0],
      [2, 0],
      [2, 0o100644],
      [4, at],
    ] as const;
    directory.push(words([4, 0x02014b50], [2, (3 << 8) | 20], [2, 20], ...stated, ...rest), said);
    files.push(file);
    at += file.length;
  }
  const listed = joined(...directory);
  const n = Object.keys(members).length;
  const end = words([4, 0x06054b50], [2, 0], [2, 0], [2, n], [2, n], [4, listed.length], [4, at], [2, 0]);
  return joined(...files, listed, end);
}
