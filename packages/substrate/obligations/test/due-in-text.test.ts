// Runs, in workerd and by itself, the case of a due day that the passage cited for it doesn't give.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/due-in-text.cases.ts", import.meta.url));
