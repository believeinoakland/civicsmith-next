// Runs the cases of a due date counted by a line that an event bounds which was joined to another, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/line-joined.cases.ts", import.meta.url));
