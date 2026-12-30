import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/letting-out.cases.ts", import.meta.url));
