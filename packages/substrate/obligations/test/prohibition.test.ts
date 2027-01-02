// Runs, in workerd and by itself, the case of a prohibition, which nobody is ever late with.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/prohibition.cases.ts", import.meta.url));
