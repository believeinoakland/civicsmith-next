// Runs, in workerd and by itself, the cases of a day of handing over that the paper's own day comes to speak against.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/handed-day.cases.ts", import.meta.url));
