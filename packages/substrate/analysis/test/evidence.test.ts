// Runs, in workerd and by themselves, the cases of whether a calculation meets a duty.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/evidence.cases.ts", import.meta.url));
