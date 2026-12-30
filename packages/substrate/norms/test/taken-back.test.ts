// Runs in workerd, by themselves, the cases of a norm whose enacting vote a later one took back.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/taken-back.cases.ts", import.meta.url));
