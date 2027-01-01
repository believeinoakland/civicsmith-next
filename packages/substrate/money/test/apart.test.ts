// Runs the case of a figure kept by an event that was withdrawn for somebody before it was joined to another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/apart.cases.ts", import.meta.url));
