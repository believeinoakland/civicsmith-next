// Runs, in workerd and by itself, the cases of what one daily look found of a day, whatever became of its date.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-kept.cases.ts", import.meta.url));
