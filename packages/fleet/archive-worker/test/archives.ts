// The archives the tests read, each needing a window of 40 MB: more than the main program has.

import { constants, inflateSync, zstdCompressSync } from "node:zlib";

const MIB = 2 ** 20;

/** 40 MB of one unit repeated, which every tool here compresses to a few KB. */
export const ledger: Buffer = Buffer.alloc(
  40 * MIB,
  Uint8Array.from({ length: 256 }, (_, i) => i * 7),
);
export const note: Buffer = Buffer.from("the council shall record each payment");

const written = (text: string): Buffer => inflateSync(Buffer.from(text, "base64"));

/** `ledger.bin` and `note.txt` in a TAR, written by GNU tar 1.35 and compressed by XZ Utils 5.4.5 as `xz -9`. */
export const tarXz: Buffer = written(
  "eNr7a14VEcXAwPLs2hY3JgZFRhkGBgaB8xFn/v9/xzQzlsFM0mPrUpNzaVLXv19zvnb6wpH01/JTlEpWS3tMvXxHqvuP2Y66PZm8pz7fjlpXfqthpuD8WUl3py6ZL83UKyLH23pt4fnVQQv63i08++Sjvu611man8HKzNfMWecXqvu7aYer/4OGvxz8kv+2ems962mXJ+fVqEqwCu+9f2vZjk9Sy9q2ORjNNkh1F044xBzCcO7j3LfsiVVPPvTnWC95skNowY/vphZqHHyQmvN9ffVdxfcUuk/YZU9WWafeF2W/XVZnb+zXRbN+6jMe/dOfZ7d/vO9HUbP0KHx/XBWkZZnESD58rrL4xK9VC1u/ia7srbqfdbA9Js6sE7mdLXdq6LnFil7ra4ycs1gs2TeF/GuO99WZfu6bEJjPmNwIfpE7vUbI5X1vsprQmuUTL6Mbk+wo8j2rX5ckJSL5VmKgeHRbAuGHjs+krfcxVtFJTz6vYVKi8OrzR8l1xfVtBcV8zu7Jp5PY5kx0WTchcdTSwsTi682amaf+Zm4dvTJ97ce3ME1GyMgv4r/Q8lOnaPil2s1rKgxBzbVHD9mdHVIN/fJ1oZsi6dMO7/IMFvu48FycKrlqbILvr3EZ1iZjItpdpQRH7XpatiXzyNJqV4+fxW2v//A7SLjkrF63g9PNusO0PzRRO64bTWjn3t1p/OLJXL34Vv513mtMEYb7/ApN/FFZE/uA++3+qhhv/yj81937PMtALO9Df+rm58UDqoLT6bErT5vn/BRi1Gd4UBy//u29djaHU/O29hnkF85Yrx7/RON16ceqMrjqtiZ/US79LHmCb4Tvj7431Vyfwj9SADOS33zQaYKMBNhpgowE2GmCjATYaYKMBNhpgowE2GmCjATYaYKMBNhpgowE2GmCjATYaYKMBNhpg1AqwBsuzDO4Mz++v3pLqEPR8frrXis1Cqiob6n/pZWikrt6Vz/hN54ar1C0pM08ZhVb+2c9kA9ant0wLZlz2U8P5QT7n1OlFIaduGq976+TC2sAAAmVKqooP33e2MjAuNW640CDyOrJHd+OR9N9MIEmWyCgAc/rtrQ==",
);

/** The same two files in a 7z with the dictionary of 7-Zip's "Ultra" setting, 64 MB: its compressed data is XZ Utils'
 *  own LZMA2, and the 7z's few fields around it were written by hand, uncompressed. */
export const sevenZip: Buffer = written(
  "eNozr9qzXl2GgSXpfcRSY0kGMIiGUAwscotl///7zxQby8DAxB/OlHGs4twN/gnPXm+7K1+QtEFRXeTnxqldEQmKVTprnpfPuO/admtNpkkmr0VK6KPtEmKrXERn7ls0oZvzmvxJ9//v78061rvf+ObWK1nrxd5+ad6TWXJR+dnxFjmh2ctKJ4RN6CySiqiPsmtg8wlLta94vfb6sVBr+fTHK8y7JGd+8nm29DRDYWf0eTHlxkkfv7Pvn/3uzi8xYb7ACwKZHXb3nuw9vOzB1GZt7xVTS2dUSXcxlVQsW/gnK+HD0rVaJ0KPnNdn40+Sntu6U1TmxOwpkmlX2BTa1BavrcloYdKv7tcOLzIK23yjg9+3njnM9vDVGeaHXz34e+zOTB9VAyGPpB0r3T6/tf5lHjV1Ae+z5IW7nf7s29og+NDmve9q1ymLewybl7JxGt0tS1hrvKKSd726vFe8U0t8u8Bc0RX7G981PaxqTTh96so/85mKXyWCIh0vK6/4wdZ982v9NV5p+9ry1c0iinkXr1Z9thMJTipbE/nkaTQrx8/jt9b++R2kXXJWLlrB6efdYNsfmimc1g2ntXLub7X+cGSvXvwqfjvvNKcJwnz/BSb/KKyI/MF99v9UDTf+lX9q7v2eZaAXdqC/9XNz44HUI6rBP75ONDNkXbrhXf7BAl93nosTBVetTZDddW6jukRMZNvLtKCIfS8Hzuoz3CnR8/8LMGozvCkOXv5337oaQ6n523sN8wrmLVeOf6NxuvXi1BlddVoTP6mXfpc8wDbDd8bfG+uvTuAf9D6jkdWB/PabRgNsNMBGA2w0wEYDbDTARgNsNMBGA2w0wEYDbDTARgNsNMBGA2w0wEYDbDTARgNsNMBGA4xaAdYg9JBBleHZiT3MdvYCCtvPuy5jqW25OOfn3/6H21ru/Olsv3f1wJprZgrlAf8ZGFnYGBg5ZxozsHMzMjAqKjLK8DxSZWhg4OBl4nzEwNDAxbg+g9Vn4UrOZAYGViZBTYYchlSGFIZ0IFnEoMeQxJDJkMfAAMT5DCVAMT0gWQHEIAAAJl3Edw==",
);

/** A TAR of one empty entry whose extended header gives it a name of `length` letters. */
export function tarNamed(length: number): Buffer {
  const header = (type: string, size: number): Buffer => {
    const block = Buffer.alloc(512);
    block.write("a", 0);
    block.write(size.toString(8).padStart(11, "0"), 124);
    block.write(`        ${type}`, 148);
    const sum = block.reduce((all: number, byte: number) => all + byte, 0);
    block.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148);
    return block;
  };
  // A record's length counts its own digits, which are four here.
  const record = `${length + 11} path=${"n".repeat(length)}\n`;
  const content = Buffer.alloc(Math.ceil(record.length / 512) * 512);
  content.write(record);
  return Buffer.concat([header("x", record.length), content, header("0", 0), Buffer.alloc(1024)]);
}

/** `ledger.bin` alone, as `zstd --long=26` compresses it. */
export const zst: Buffer = zstdCompressSync(ledger, { params: { [constants.ZSTD_c_windowLog]: 26 } });
