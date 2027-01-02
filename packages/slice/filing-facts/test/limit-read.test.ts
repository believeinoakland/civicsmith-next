// Runs, in workerd and by itself, the case of a letter and a calculation worked out by a limit that nobody can tell of.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/limit-read.cases.ts", import.meta.url));
