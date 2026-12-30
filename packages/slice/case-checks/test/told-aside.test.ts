import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/told-aside.cases.ts", import.meta.url));
