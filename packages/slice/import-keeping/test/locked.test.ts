// Runs in workerd the cases of an imported case's files that a locked copy names.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/locked.cases.ts", import.meta.url));
