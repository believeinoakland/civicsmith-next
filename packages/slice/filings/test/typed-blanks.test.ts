// Runs, in workerd and by itself, the case of `workers/typed-blanks.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/typed-blanks.cases.ts", import.meta.url));
