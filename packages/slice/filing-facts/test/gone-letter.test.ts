// Runs in workerd, by themselves, the cases of a letter on an act whose papers are gone.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/gone-letter.cases.ts", import.meta.url));
