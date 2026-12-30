// Runs the cases on the lines by which an office's calendar is found in workerd, where calendar keeps its own rows.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/governing-lines.cases.ts", import.meta.url));
