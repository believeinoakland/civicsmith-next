import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/brought-back.cases.ts", import.meta.url));
