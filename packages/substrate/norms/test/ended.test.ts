// Whether a version, or a portion of it, had ended by a day, as distinct from whether it was in force, over the kernel in
// workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/ended.cases.ts", import.meta.url));
