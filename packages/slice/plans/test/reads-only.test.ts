// Runs, inside workerd, the case of an administrator who reads an open project that they haven't joined.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reads-only.cases.ts", import.meta.url));
