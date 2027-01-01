import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/came-back.cases.ts", import.meta.url));
