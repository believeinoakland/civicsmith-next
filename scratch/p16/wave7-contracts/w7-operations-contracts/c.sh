#!/bin/bash
cd /home/user/w7-operations-contracts; NODE_NO_WARNINGS=1 NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs "$@"
