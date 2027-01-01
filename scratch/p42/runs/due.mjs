const {beneathOf}=await import('/home/user/br-walk-joint/tools/build-cache/src/beneath.ts');
import {writeFileSync} from 'node:fs';
writeFileSync(process.argv[3],JSON.stringify([...beneathOf(process.argv[2])]));
