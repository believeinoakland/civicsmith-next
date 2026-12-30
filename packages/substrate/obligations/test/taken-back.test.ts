// Runs, in workerd and by themselves, the cases of a source whose enactment, or whose end, a later vote took back.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/taken-back.cases.ts", import.meta.url));
