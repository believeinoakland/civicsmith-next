const {beneathOf}=await import(process.argv[2]+'/tools/build-cache/src/beneath.ts');
import {writeFileSync} from 'node:fs';
writeFileSync(process.argv[3],JSON.stringify([...beneathOf(process.argv[2])]));
