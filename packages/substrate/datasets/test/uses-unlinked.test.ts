// Runs in workerd, by itself, the case of who can tell from a table's number of unlinked acts that a power is hidden.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/uses-unlinked.cases.ts", import.meta.url));
