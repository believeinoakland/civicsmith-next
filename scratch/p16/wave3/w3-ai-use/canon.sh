#!/bin/bash
cd /home/user/w3-ai-use; NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy exec node tools/canon/cli/canon.mjs "$@"
