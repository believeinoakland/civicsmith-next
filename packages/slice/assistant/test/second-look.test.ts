import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/second-look.cases.ts", import.meta.url));
