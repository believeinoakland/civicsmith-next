import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/way-of-text.cases.ts", import.meta.url));
