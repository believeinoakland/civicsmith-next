import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/replaced-kept.cases.ts", import.meta.url));
