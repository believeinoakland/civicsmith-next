import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/address-told.cases.ts", import.meta.url));
