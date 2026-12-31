// Runs, in workerd and by themselves, the cases of a due date counted by a line between offices with no end stated.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/doubted-lines.cases.ts", import.meta.url));
