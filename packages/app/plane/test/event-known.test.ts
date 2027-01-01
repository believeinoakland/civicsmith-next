// Runs the case of a joined event told through the program's own door.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-known.cases.ts", import.meta.url));
