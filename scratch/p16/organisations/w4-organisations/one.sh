cd /home/user/w4-organisations/packages/substrate/organisations; node --test test/workers.test.ts 2>&1 | grep -vE 'UNDICI|trace-warn'
