// Runs the case of a statement of an act whose event was withdrawn for somebody before it was joined to another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/apart-statement.cases.ts", import.meta.url));
