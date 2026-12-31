// Runs, in workerd and by itself, the case of a calculation whose limit rests on a paper which had gone before it was made.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-paper.cases.ts", import.meta.url));
