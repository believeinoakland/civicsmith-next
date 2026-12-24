import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/orders.cases.ts", import.meta.url));
