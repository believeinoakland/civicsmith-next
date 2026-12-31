// Runs the cases of what a hidden paper alone says of a law that imposes a norm, or of an act that adopted it, in workerd,
// where this package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/uncounted-ends.cases.ts", import.meta.url));
