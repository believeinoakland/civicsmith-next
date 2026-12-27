import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/packets.cases.ts", import.meta.url));
