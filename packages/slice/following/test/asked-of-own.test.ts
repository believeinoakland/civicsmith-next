import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/asked-of-own.cases.ts", import.meta.url));
