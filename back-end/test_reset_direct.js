const { forgotPassword, resetPassword } = require("./src/controllers/authController");
const otpStore = require("./src/config/otpStore");

// Mock Express response helper
function createMockResponse(resolve) {
    return {
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            resolve({ status: this.statusCode || 200, data });
        }
    };
}

async function runDirectTest() {
    const email = "campusspend@gmail.com";

    // 1. Test forgotPassword
    console.log("--- Testing forgotPassword ---");
    const forgotReq = { body: { email } };
    const forgotRes = await new Promise((resolve) => {
        forgotPassword(forgotReq, createMockResponse(resolve));
    });
    console.log("forgotPassword output:", forgotRes);

    // 2. Retrieve OTP
    const pending = otpStore.getPending(`reset:${email}`);
    if (!pending) {
        console.error("OTP not found in shared memory!");
        return;
    }
    const otp = pending.otp;
    console.log("Retrieved OTP:", otp);

    // 3. Test resetPassword
    console.log("--- Testing resetPassword ---");
    const resetReq = {
        body: {
            email,
            otp,
            newPassword: "newpassword123"
        }
    };
    const resetRes = await new Promise((resolve) => {
        resetPassword(resetReq, createMockResponse(resolve));
    });
    console.log("resetPassword output:", resetRes);
    process.exit(0);
}

runDirectTest();
