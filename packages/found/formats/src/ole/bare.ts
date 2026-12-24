// A file from before the compound file, which holds nothing but its own bytes, given as a compound file of one stream:
// the readers of Word and of Excel then have one way in for every version. The name is the one Word or Excel later gave
// the stream; that it is a pretence, the contract says where it names the parts.

import { type FileSource, sourceUnreadable } from "../source.ts";
import { type Ole, type OleEntry, Windows } from "./index.ts";

/** The file as a compound file whose root holds its bytes as the stream `name`, and nothing else. */
export function bareFile(file: FileSource, name: string): Ole {
  const children: OleEntry[] = [];
  const root: OleEntry = { name: "Root Entry", kind: "storage", parent: null, children, size: 0, damage: null };
  const stream: OleEntry = { name, kind: "stream", parent: root, children: [], size: file.size, damage: null };
  children.push(stream);
  const windows = new Windows(file);
  return {
    ok: true,
    root,
    partial: false,
    // It has no directory to tell it from another by; what opens it takes its two ends for that.
    mark: 0,
    find: (path) => (path.toUpperCase() === name.toUpperCase() ? stream : null),
    async read(_, offset, length) {
      const want = Math.min(length, file.size - offset);
      return offset >= 0 && want > 0 ? ((await windows.read(offset, want)) ?? sourceUnreadable) : new Uint8Array(0);
    },
  };
}
