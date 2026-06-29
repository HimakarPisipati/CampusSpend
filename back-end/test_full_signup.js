const db = require('./src/config/db');

async function fullSignupTest() {
    try {
        console.log("Cleaning up previous test user...");
        await db.query("DELETE FROM users WHERE email = 'testprod@example.com'");

        console.log("1. Sending Signup request...");
        const signupRes = await fetch('http://localhost:5000/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: "Prod Test User",
                email: "testprod@example.com",
                password: "password123",
                user_mode: "student"
            })
        });
        const signupData = await signupRes.json();
        console.log("Signup Response:", signupData);

        const otpStore = require('./src/config/otpStore');
        const pending = otpStore.getPending('testprod@example.com');
        if (!pending) {
            console.error("OTP not found in store");
            return;
        }

        console.log("OTP retrieved:", pending.otp);

        console.log("2. Sending Verify request...");
        const verifyRes = await fetch('http://localhost:5000/api/auth/verify-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: "testprod@example.com",
                otp: pending.otp
            })
        });
        const verifyData = await verifyRes.json();
        console.log("Verify Response:", verifyData);

    } catch (e) {
        console.error("Error occurred:", e);
    } finally {
        process.exit();
    }
}

fullSignupTest();
