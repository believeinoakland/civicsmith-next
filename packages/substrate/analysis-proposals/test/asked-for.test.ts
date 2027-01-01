// Runs the cases in workerd: what the assistant proposes for work that a member asked for while their suggestions are off.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/asked-for.cases.ts", import.meta.url));
