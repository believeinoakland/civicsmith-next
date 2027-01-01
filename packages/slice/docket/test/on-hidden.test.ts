// Runs the case of what the judge of litigation holds is told of a hidden document, inside workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/on-hidden.cases.ts", import.meta.url));
