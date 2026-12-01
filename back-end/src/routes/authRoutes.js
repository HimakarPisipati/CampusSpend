const router = require("express").Router();
const auth = require("../middleware/authMiddleware");

const {
  signup,
  login,
  verifyOtp,
  resendOtp,
  forgotPassword,
  resetPassword,
  changePassword,
  deleteAccount,
  updateProfile,
  getMe,
  switchMode,
  requestEmailChange,
  verifyEmailChange,
  verifyAdminLoginOtp,
  requestLoginOtp,
  verifyLoginOtp
} = require("../controllers/authController");

// Public Routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/admin-verify-otp", verifyAdminLoginOtp);
router.post("/request-login-otp", requestLoginOtp);
router.post("/verify-login-otp", verifyLoginOtp);

// Protected Routes
router.put("/change-password", auth, changePassword);
router.delete("/delete-account", auth, deleteAccount);
router.put("/update-profile", auth, updateProfile);
router.post("/switch-mode", auth, switchMode);
router.post("/request-email-change", auth, requestEmailChange);
router.post("/verify-email-change", auth, verifyEmailChange);
router.get("/me", auth, getMe);

module.exports = router;