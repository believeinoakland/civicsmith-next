// Runs in workerd, by themselves, the cases of what had ended a norm or moved it, by what counts alone.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/end-on.cases.ts", import.meta.url));
