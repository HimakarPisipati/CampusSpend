const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const otpStore = require("../config/otpStore");
const { createNotification } = require("./notificationController");
const { sendOtpEmail } = require("../config/resendEmail");

const SALT_ROUNDS = 10;

/**
 * Generate a JWT token for a user.
 */
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role || 'user' },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
}

// @desc    Register new user
exports.signup = async (req, res) => {
  try {
    const { name, email, password, phone, user_mode, country, currency } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please add all fields" });
    }

    const { rows: existing } = await db.query(
      "SELECT id FROM users WHERE email = $1",
      [email.toLowerCase()]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: "Email already registered. Please login." });
    }

    const otp = otpStore.setPending(email, { 
      name, 
      email: email.toLowerCase(), 
      password, 
      phone: phone || "", 
      user_mode: user_mode || "student",
      country: country || "India",
      currency: currency || "INR"
    });

    const result = await sendOtpEmail(email, otp, name);
    if (!result.success) {
      otpStore.deletePending(email);
      return res.status(500).json({ message: "Failed to send OTP email. Please try again." });
    }

    res.status(200).json({
      message: "OTP sent to your email. Please verify to complete signup.",
      email: email,
      requiresVerification: true,
    });
  } catch (error) {
    console.error("Signup Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Authenticate a user
exports.login = async (req, res) => {
  try {
    const { email, password, user_mode } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const { rows } = await db.query(
      "SELECT * FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (user_mode && user.user_mode && user_mode !== user.user_mode) {
      const registeredMode = user.user_mode === 'employee' ? 'Employee' : 'Student';
      return res.status(400).json({
        message: `This account is registered as ${registeredMode} mode. Please select ${registeredMode} to sign in.`
      });
    }

    if (user.role === 'admin') {
      const otp = otpStore.setPending(`admin_login:${user.email}`, user);
      await sendOtpEmail(user.email, otp, user.name);
      return res.status(200).json({
        message: "Admin security verification required. OTP sent to your email.",
        email: user.email,
        requiresAdminOTP: true
      });
    }

    const token = generateToken(user);

    res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      country: user.country || 'India',
      currency: user.currency || 'INR',
      userMode: user.user_mode || 'student',
      role: user.role || 'user',
      budgetModel: user.budget_model || 'old',
      tutorialCompleted: user.tutorial_completed || false,
      token,
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Update User Profile
exports.updateProfile = async (req, res) => {
  try {
    const updates = [];
    const values = [];
    let paramIndex = 1;

    const fields = ['name', 'phone', 'budgetModel', 'dataStoragePreference', 'country', 'currency', 'tutorialCompleted'];
    fields.forEach(field => {
        const dbField = field.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        if (req.body[field] !== undefined) {
            updates.push(`${dbField} = $${paramIndex++}`);
            values.push(req.body[field]);
        }
    });

    if (req.body.email && req.body.email !== req.user.email) {
      const { rows: emailCheck } = await db.query("SELECT id FROM users WHERE email = $1 AND id != $2", [req.body.email.toLowerCase(), req.user.id]);
      if (emailCheck.length > 0) return res.status(400).json({ message: "Email is already in use" });
      updates.push(`email = $${paramIndex++}`);
      values.push(req.body.email.toLowerCase());
    }

    updates.push(`updated_at = NOW()`);
    values.push(req.user.id);
    const { rows } = await db.query(
      `UPDATE users SET ${updates.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    if (rows.length === 0) return res.status(404).json({ message: "User not found" });

    const user = rows[0];
    res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      country: user.country,
      currency: user.currency,
      userMode: user.user_mode || 'student',
      role: user.role || 'user',
      budgetModel: user.budget_model || 'old',
      tutorialCompleted: user.tutorial_completed || false,
      token: generateToken(user),
    });
  } catch (err) {
    console.error("Update Profile Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Get Current User Profile
exports.getMe = async (req, res) => {
  try {
    const { rows } = await db.query(
      "SELECT id, name, email, phone, user_mode, role, budget_model, data_storage_preference, country, currency, tutorial_completed, created_at, updated_at FROM users WHERE id = $1",
      [req.user.id]
    );

    if (rows.length === 0) return res.status(404).json({ message: "User not found" });

    const user = rows[0];
    res.status(200).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      userMode: user.user_mode || 'student',
      role: user.role || 'user',
      budgetModel: user.budget_model || 'old',
      country: user.country || 'India',
      currency: user.currency || 'INR',
      dataStoragePreference: user.data_storage_preference,
      tutorialCompleted: user.tutorial_completed || false,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
    });
  } catch (err) {
    console.error("Get Me Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Verify OTP and create user
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const pendingData = otpStore.verifyOtp(email, otp);
    if (!pendingData) return res.status(400).json({ message: "Invalid or expired OTP" });

    const passwordHash = await bcrypt.hash(pendingData.password, SALT_ROUNDS);
    const { rows } = await db.query(
      `INSERT INTO users (name, email, password_hash, phone, user_mode, role, country, currency)
       VALUES ($1, $2, $3, $4, $5, 'user', $6, $7)
       RETURNING *`,
      [pendingData.name, pendingData.email, passwordHash, pendingData.phone, pendingData.user_mode || 'student', pendingData.country || 'India', pendingData.currency || 'INR']
    );

    const user = rows[0];
    res.status(200).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      userMode: user.user_mode || 'student',
      role: user.role || 'user',
      budgetModel: user.budget_model || 'old',
      country: user.country || 'India',
      currency: user.currency || 'INR',
      tutorialCompleted: user.tutorial_completed || false,
      token: generateToken(user),
    });
  } catch (error) {
    if (error.code === "23505") return res.status(400).json({ message: "Email already registered" });
    res.status(500).json({ message: "Server Error" });
  }
};

// Other existing methods like forgotPassword, resetPassword, switchMode...
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const { rows } = await db.query("SELECT password_hash FROM users WHERE id = $1", [req.user.id]);
    if (!await bcrypt.compare(currentPassword, rows[0].password_hash)) return res.status(401).json({ message: "Incorrect password" });
    const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await db.query("UPDATE users SET password_hash = $1 WHERE id = $2", [newHash, req.user.id]);
    res.status(200).json({ message: "Password updated successfully" });
  } catch (err) { res.status(500).json({ message: "Server Error" }); }
};

exports.deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;
    const { rows } = await db.query("SELECT password_hash FROM users WHERE id = $1", [req.user.id]);
    if (!await bcrypt.compare(password, rows[0].password_hash)) return res.status(401).json({ message: "Incorrect password" });
    await db.query("DELETE FROM users WHERE id = $1", [req.user.id]);
    res.status(200).json({ message: "Account deleted successfully" });
  } catch (err) { res.status(500).json({ message: "Server Error" }); }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const otp = otpStore.setPending(`reset:${email}`, { email });
    await sendOtpEmail(email, otp, "there");
    res.status(200).json({ message: "OTP sent to email", email });
  } catch (err) { 
    console.error("Forgot Password Error:", err);
    res.status(500).json({ message: "Server Error" }); 
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!otpStore.verifyOtp(`reset:${email}`, otp)) return res.status(400).json({ message: "Invalid OTP" });
    const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await db.query("UPDATE users SET password_hash = $1 WHERE email = $2", [newHash, email.toLowerCase()]);
    res.status(200).json({ message: "Password reset successful" });
  } catch (err) { 
    console.error("Reset Password Error:", err);
    res.status(500).json({ message: "Server Error" }); 
  }
};

exports.switchMode = async (req, res) => {
  try {
    const { newMode } = req.body;
    await db.query("DELETE FROM transactions WHERE user_id = $1", [req.user.id]);
    await db.query("UPDATE users SET user_mode = $1 WHERE id = $2", [newMode, req.user.id]);
    res.status(200).json({ message: `Switched to ${newMode} mode`, userMode: newMode });
  } catch (err) { res.status(500).json({ message: "Server Error" }); }
};

exports.requestEmailChange = async (req, res) => {
  try {
    const { newEmail } = req.body;
    const otp = otpStore.setPending(`email_change:${req.user.id}`, { newEmail: newEmail.toLowerCase() });
    await sendOtpEmail(newEmail, otp, req.user.name);
    res.status(200).json({ message: "OTP sent to new email", email: newEmail });
  } catch (err) { res.status(500).json({ message: "Server Error" }); }
};

exports.verifyEmailChange = async (req, res) => {
  try {
    const { otp } = req.body;
    const pending = otpStore.verifyOtp(`email_change:${req.user.id}`, otp);
    if (!pending) return res.status(400).json({ message: "Invalid OTP" });
    const { rows } = await db.query("UPDATE users SET email = $1 WHERE id = $2 RETURNING *", [pending.newEmail, req.user.id]);
    const user = rows[0];
    res.status(200).json({ message: "Email updated", user: { ...user, _id: user.id, token: generateToken(user) } });
  } catch (err) { res.status(500).json({ message: "Server Error" }); }
};

exports.verifyAdminLoginOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const pending = otpStore.verifyOtp(`admin_login:${email}`, otp);
    if (!pending) return res.status(400).json({ message: "Invalid OTP" });
    res.status(200).json({ ...pending, _id: pending.id, token: generateToken(pending) });
  } catch (err) { res.status(500).json({ message: "Server Error" }); }
};

// @desc    Request passwordless Email OTP for a registered user
// @route   POST /api/auth/request-login-otp
exports.requestLoginOtp = async (req, res) => {
  try {
    const { email, user_mode } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Please provide your registered email address" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const { rows } = await db.query("SELECT * FROM users WHERE email = $1", [normalizedEmail]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "No account found with this email. Please sign up first." });
    }

    const user = rows[0];

    if (user_mode && user.user_mode && user_mode !== user.user_mode) {
      const registeredMode = user.user_mode === "employee" ? "Employee" : "Student";
      return res.status(400).json({
        message: `This account is registered as ${registeredMode} mode. Please select ${registeredMode} to sign in.`,
      });
    }

    const otpKey = `login_otp:${normalizedEmail}`;
    const otp = otpStore.setPending(otpKey, { userId: user.id, email: normalizedEmail });

    const emailResult = await sendOtpEmail(user.email, otp, user.name);
    if (!emailResult.success) {
      otpStore.deletePending(otpKey);
      return res.status(500).json({ message: "Failed to send OTP email. Please try again." });
    }

    res.status(200).json({
      message: "Verification code sent to your email.",
      email: user.email,
      requiresOTP: true,
    });
  } catch (err) {
    console.error("Request Login OTP Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Verify Email OTP and log in registered user
// @route   POST /api/auth/verify-login-otp
exports.verifyLoginOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and verification code are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const otpKey = `login_otp:${normalizedEmail}`;
    const pending = otpStore.verifyOtp(otpKey, String(otp).trim());

    if (!pending) {
      return res.status(400).json({ message: "Invalid or expired verification code. Please try again." });
    }

    const { rows } = await db.query("SELECT * FROM users WHERE id = $1", [pending.userId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "User account not found" });
    }

    const user = rows[0];
    const token = generateToken(user);

    res.status(200).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      country: user.country || "India",
      currency: user.currency || "INR",
      userMode: user.user_mode || "student",
      role: user.role || "user",
      budgetModel: user.budget_model || "old",
      tutorialCompleted: user.tutorial_completed || false,
      token,
    });
  } catch (err) {
    console.error("Verify Login OTP Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const pending = otpStore.getPending(email);
    const otp = otpStore.setPending(email, pending);
    await sendOtpEmail(email, otp, pending.name);
    res.status(200).json({ message: "OTP resent" });
  } catch (err) { res.status(500).json({ message: "Server Error" }); }
};