import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/address-kept.cases.ts", import.meta.url));
