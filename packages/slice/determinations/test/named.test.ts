import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/named.cases.ts", import.meta.url));
