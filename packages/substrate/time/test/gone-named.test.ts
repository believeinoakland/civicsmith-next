// Runs in workerd, by itself, the case of what went of a statement about an event that the call doesn't see.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/gone-named.cases.ts", import.meta.url));
