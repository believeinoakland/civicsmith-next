import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/moves.cases.ts", import.meta.url));
