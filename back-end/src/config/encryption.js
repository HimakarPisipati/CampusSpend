/**
 * AES-256-GCM Encryption Helper
 * Encrypts/decrypts sensitive data before storing in PostgreSQL.
 * All values are converted to strings before encryption.
 */
const crypto = require("crypto");

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const TAG_LENGTH = 16;

function getKey() {
    const key = process.env.ENCRYPTION_KEY;
    if (!key) {
        throw new Error("ENCRYPTION_KEY is not set in environment variables");
    }
    // Derive a 32-byte key from the env variable using SHA-256
    return crypto.createHash("sha256").update(key).digest();
}

/**
 * Encrypt a value. Returns a hex string: iv:encrypted:tag
 * Handles null/undefined by returning null.
 */
function encrypt(value) {
    if (value === null || value === undefined) return null;

    const text = String(value);
    const key = getKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");
    const tag = cipher.getAuthTag().toString("hex");

    // Format: iv:ciphertext:authTag
    return `${iv.toString("hex")}:${encrypted}:${tag}`;
}

/**
 * Decrypt a value. Expects hex string: iv:encrypted:tag
 * Handles null/undefined by returning null.
 * If the value doesn't look encrypted (no colons), returns it as-is (backwards compat).
 */
function decrypt(value) {
    if (value === null || value === undefined) return null;

    const text = String(value);

    // If it doesn't match the encrypted format, return as-is (unencrypted legacy data)
    if (!text.includes(":") || text.split(":").length !== 3) {
        return text;
    }

    try {
        const [ivHex, encrypted, tagHex] = text.split(":");
        const key = getKey();
        const iv = Buffer.from(ivHex, "hex");
        const tag = Buffer.from(tagHex, "hex");

        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(tag);

        let decrypted = decipher.update(encrypted, "hex", "utf8");
        decrypted += decipher.final("utf8");
        return decrypted;
    } catch (err) {
        // If decryption fails, return the original value (legacy unencrypted data)
        console.warn("Decryption failed, returning raw value:", err.message);
        return text;
    }
}

/**
 * Encrypt multiple fields of an object. Returns a new object with encrypted values.
 */
function encryptFields(obj, fields) {
    const result = { ...obj };
    for (const field of fields) {
        if (result[field] !== undefined) {
            result[field] = encrypt(result[field]);
        }
    }
    return result;
}

/**
 * Decrypt multiple fields of a DB row. Returns a new object with decrypted values.
 */
function decryptFields(row, fields) {
    const result = { ...row };
    for (const field of fields) {
        if (result[field] !== undefined) {
            result[field] = decrypt(result[field]);
        }
    }
    return result;
}

module.exports = { encrypt, decrypt, encryptFields, decryptFields };
