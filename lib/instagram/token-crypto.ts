import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

function encryptionKey() {
  const encoded = process.env.INSTAGRAM_TOKEN_ENCRYPTION_KEY;
  if (!encoded) throw new Error("Missing INSTAGRAM_TOKEN_ENCRYPTION_KEY");
  const key = Buffer.from(encoded, "base64");
  if (key.length !== 32) {
    throw new Error("INSTAGRAM_TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key");
  }
  return key;
}

export function hashMarketingToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function encryptMarketingToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return {
    token_ciphertext: ciphertext.toString("base64"),
    token_iv: iv.toString("base64"),
    token_auth_tag: cipher.getAuthTag().toString("base64"),
  };
}

export function decryptMarketingToken(record: {
  token_ciphertext: string;
  token_iv: string;
  token_auth_tag: string;
}) {
  const decipher = createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    Buffer.from(record.token_iv, "base64"),
  );
  decipher.setAuthTag(Buffer.from(record.token_auth_tag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(record.token_ciphertext, "base64")),
    decipher.final(),
  ]).toString("utf8");
}
