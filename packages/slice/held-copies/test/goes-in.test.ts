import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/goes-in.cases.ts", import.meta.url));
