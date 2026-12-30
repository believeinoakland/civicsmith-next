import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/offers.cases.ts", import.meta.url));
