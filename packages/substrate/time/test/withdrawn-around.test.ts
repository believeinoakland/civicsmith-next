// Runs, in workerd, the cases of a withdrawn event beside a joining, a splitting, a limiting, an expunging and a later
// status.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-around.cases.ts", import.meta.url));
