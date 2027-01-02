// Runs in workerd, by themselves, the cases of a case on an act whose papers are gone.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/gone-unseen.cases.ts", import.meta.url));
