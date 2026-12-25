# Takes the stand-in out again: only what fake-on.py changed, so commit world.ts first.
cd /home/user/w6-interpretation && git checkout -- packages/intake/text/contract.ts packages/intake/interpretation/test/workers/world.ts
