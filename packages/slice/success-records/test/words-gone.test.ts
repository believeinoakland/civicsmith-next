import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/words-gone.cases.ts", import.meta.url));
