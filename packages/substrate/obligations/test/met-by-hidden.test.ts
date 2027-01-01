// Runs, in workerd and by itself, the cases of who is told by Explore that a duty was met.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/met-by-hidden.cases.ts", import.meta.url));
