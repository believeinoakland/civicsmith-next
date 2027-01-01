// Runs the case of a late disclosure that can't be told since an acceptance ended, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/acceptance-ended.cases.ts", import.meta.url));
