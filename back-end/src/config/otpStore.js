/**
 * In-memory OTP store for pending signups.
 * Stores signup data + OTP until verification.
 * OTPs auto-expire after 10 minutes.
 */

const store = new Map();

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Generate a random 6-digit OTP
 */
function generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Store a pending signup with OTP
 */
function setPending(email, data) {
    // Clear any existing entry for this email
    if (store.has(email)) {
        clearTimeout(store.get(email)._timer);
    }

    const otp = generateOtp();
    const entry = {
        ...data,
        otp,
        createdAt: Date.now(),
        expiresAt: Date.now() + OTP_EXPIRY_MS,
    };

    // Auto-delete after expiry
    entry._timer = setTimeout(() => {
        store.delete(email);
    }, OTP_EXPIRY_MS);

    store.set(email, entry);
    return otp;
}

/**
 * Get pending signup data (returns null if expired/not found)
 */
function getPending(email) {
    const entry = store.get(email);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
        store.delete(email);
        return null;
    }
    return entry;
}

/**
 * Verify OTP for an email. Returns the stored data if valid, null if invalid.
 */
function verifyOtp(email, otp) {
    const entry = getPending(email);
    if (!entry) return null;
    if (entry.otp !== otp) return null;

    // OTP is valid — remove from store
    clearTimeout(entry._timer);
    store.delete(email);
    return entry;
}

/**
 * Delete a pending signup
 */
function deletePending(email) {
    const entry = store.get(email);
    if (entry && entry._timer) clearTimeout(entry._timer);
    store.delete(email);
}

module.exports = { generateOtp, setPending, getPending, verifyOtp, deletePending };
