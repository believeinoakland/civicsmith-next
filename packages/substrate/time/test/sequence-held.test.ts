// Runs the cases of the order of two events where a day of one gives none, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/sequence-held.cases.ts", import.meta.url));
