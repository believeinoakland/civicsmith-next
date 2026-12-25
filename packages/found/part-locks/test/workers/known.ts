// Known answers, computed once by Node's own `node:crypto` (OpenSSL) and not by this package, from the contract's rule
// on the form alone:
//
//   seed   = pbkdf2Sync(passphrase, '["civicsmith part-lock",1,"export-2026-0007","ann"]', 600000, 32, "sha256")
//   pair   = createPrivateKey of the seed, as PKCS #8 after 302e020100300506032b656e04220420; createPublicKey of it
//   secret = diffieHellman of the pair whose private half is 32 bytes of 7, and the lock's public half
//   drawn  = hkdfSync("sha256", secret, <that pair's public half><the lock's>, "civicsmith part-page 1", 44)
//   sealed = 01, that public half, and createCipheriv("aes-256-gcm", drawn[0..32], drawn[32..44]) over PAGE, with BOUND
//            as its additional data, and its authentication tag

export const COPY = "export-2026-0007";

/** Ann's passphrase, its accented letter composed, and what is made of it for the copy. */
export const ANN = {
  passphrase: "caf\u00e9 au lait, deux fois",
  opener: "part-opener-1.ayGqlYKtdAanUjOkvCJ2b2XeCqvUEvH20B0CWWei5YA",
  lock: "part-lock-1.GP9jBjQN0uOMe4C22wY7pNUTXPVo2oEZExmbdHqiDDo",
};

/** Bo's opener for the same copy, of "another passphrase". */
export const BO = { opener: "part-opener-1.fL9H-UanTZBMe5kzD-oep9x-7F0OMqRVs4q4XUlngBg" };

export const BOUND = "part 0 page 0";
export const PAGE = "what ann may see";

/** The page sealed under Ann's lock, in base64url, the randomness being 32 bytes of 7. */
export const SEALED = "ARO-T-rq8gTH_TNY_JwAchiB0XQngSgifsZ0839_6XttZ1eQDNQqNaHpv0iYu-na7bjnJk_WcfJoUUToJvhjUVI";
