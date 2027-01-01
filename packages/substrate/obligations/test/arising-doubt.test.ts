// Runs, in workerd and by itself, the cases of what is shown beside the state of a duty that arises in a matter.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/arising-doubt.cases.ts", import.meta.url));
