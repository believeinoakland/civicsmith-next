// The program that checks a published case, as anyone runs it: `node check-case.mjs <part> …`.
import { open } from "node:fs/promises";
import { CHECKER_WORDS } from "@civicsmith/edge-words";
import type { RangeSource } from "@civicsmith/found-formats-container";
import { runProgram } from "@civicsmith/tool-case-checker";

/** A file read by ranges, since a case may be far larger than memory; `null` where it cannot be read, or is a folder. */
async function openFile(path: string): Promise<RangeSource | null> {
  try {
    const file = await open(path, "r");
    const facts = await file.stat();
    if (!facts.isFile()) return null;
    return {
      size: facts.size,
      read: async (offset, length) => {
        const { bytesRead, buffer } = await file.read(new Uint8Array(length), 0, length, offset);
        return buffer.subarray(0, bytesRead);
      },
    };
  } catch {
    return null;
  }
}

process.exitCode = await runProgram(
  process.argv.slice(2),
  { open: openFile, print: (text) => void process.stdout.write(text) },
  CHECKER_WORDS,
);
