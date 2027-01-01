// Runs, in workerd and by itself, by what an office is named in Civicsmith's statement for a letter.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/office-numbered.cases.ts", import.meta.url));
