// Runs, in workerd and by itself, the case of a calculation that counts a frozen table of a duty's acts and is accepted as
// evidence of that duty, whose acts are then frozen again.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/counts-itself.cases.ts", import.meta.url));
