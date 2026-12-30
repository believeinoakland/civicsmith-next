// Runs, in workerd and by themselves, the cases of a due date counted by a line between offices that some don't see.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/lines.cases.ts", import.meta.url));
