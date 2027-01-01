// Runs, in workerd and by itself, the cases of what is still uncertain of a determination that a letter cites.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/open-points.cases.ts", import.meta.url));
