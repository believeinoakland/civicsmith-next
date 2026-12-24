// Runs these cases in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/crediting.cases.ts", import.meta.url));
