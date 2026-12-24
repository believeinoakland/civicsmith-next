import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/letting-in.cases.ts", import.meta.url));
