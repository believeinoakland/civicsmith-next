// Runs, in workerd and by themselves, the cases of a source whose other version, or later change, one paper alone dates.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/passed-over.cases.ts", import.meta.url));
