cd /home/user/w4-capture-family/packages/edge/words
cat > src/zz.ts <<'X'
import type * as Capture from "@civicsmith/intake-capture";
import type * as Gathering from "@civicsmith/intake-gathering";
import type { Codes } from "./bind.ts";
export const a: Record<Codes<Capture.PartNotHeld>,1>["x"] = 1;
export const b: Record<Codes<Gathering.NotCapturedReason>,1>["x"] = 1;
X
pnpm exec tsc -p . --noEmit --noErrorTruncation 2>&1 | grep -A3 zz.ts; rm -f src/zz.ts
