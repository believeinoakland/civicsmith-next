import {sha256,startSha256} from "/home/user/w4-captured-files/packages/kernel/grammar/contract.ts";
const b=new Uint8Array(20e6);let t=Date.now();sha256(b);console.log("MB/s",20000/(Date.now()-t)); console.log(startSha256().update(b).snapshot().length)
