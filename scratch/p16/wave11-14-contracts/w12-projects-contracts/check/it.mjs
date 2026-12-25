import {items} from './cmp.mjs';import fs from 'node:fs';
const [,,,f,...ns]=process.argv;const {m}=items(f);for(const n of ns)console.log(m.get(n)||`!! ${n} ABSENT in ${f}`,'\n');
