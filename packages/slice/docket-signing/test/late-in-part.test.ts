import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/late-in-part.cases.ts", import.meta.url));
