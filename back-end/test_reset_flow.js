const otpStore = require("./src/config/otpStore");

async function testResetFlow() {
    const email = "campusspend@gmail.com";
    
    try {
        console.log("1. Triggering forgot-password...");
        const forgotRes = await fetch('http://localhost:5000/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        const forgotData = await forgotRes.json();
        console.log("Forgot Password Response:", forgotData);

        // Retrieve the generated OTP from otpStore for 'reset:email'
        const pending = otpStore.getPending(`reset:${email}`);
        if (!pending) {
            console.error("No pending OTP found in store!");
            return;
        }
        const otp = pending.otp;
        console.log("Retrieved OTP from store:", otp);

        console.log("2. Triggering reset-password...");
        const resetRes = await fetch('http://localhost:5000/api/auth/reset-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email,
                otp,
                newPassword: "newpassword123"
            })
        });
        const resetData = await resetRes.json();
        console.log("Reset Password Status:", resetRes.status);
        console.log("Reset Password Response:", resetData);
        
    } catch (e) {
        console.error("Flow Error:", e);
    }
}

testResetFlow();
