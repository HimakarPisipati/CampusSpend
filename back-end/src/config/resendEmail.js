require("dotenv").config();

/**
 * Send OTP email via Brevo
 */
async function sendOtpEmail(toEmail, otp, userName) {
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "CampusSpend",
          email: process.env.BREVO_SENDER_EMAIL,
        },
        to: [{ email: toEmail }],
        subject: "Your CampusSpend Verification Code",
        htmlContent: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="display: inline-block; background: linear-gradient(135deg, #8b5cf6, #3b82f6); padding: 12px; border-radius: 16px;">
              <span style="font-size: 28px; color: white; font-weight: bold;">💰</span>
            </div>
            <h1 style="color: #1f2937; margin-top: 16px; font-size: 24px;">CampusSpend</h1>
          </div>
          
          <p style="color: #4b5563; font-size: 16px;">Hi ${userName || "there"},</p>
          <p style="color: #4b5563; font-size: 16px;">Your verification code is:</p>
          
          <div style="background: #f3f4f6; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
            <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #1f2937;">${otp}</span>
          </div>
          
          <p style="color: #6b7280; font-size: 14px;">This code expires in <strong>10 minutes</strong>.</p>
          <p style="color: #6b7280; font-size: 14px;">If you didn't request this, please ignore this email.</p>
          
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
          <p style="color: #9ca3af; font-size: 12px; text-align: center;">CampusSpend — Student Expense Tracker</p>
        </div>
                `,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("Brevo Error:", data);
      return { success: false, error: data.message || "Failed to send email" };
    }
    return { success: true, data };
  } catch (err) {
    console.error("Send Email Error:", err);
    return { success: false, error: err.message };
  }
}

/**
 * Send a reminder notification email via Brevo
 */
async function sendReminderEmail(toEmail, userName, title, amount, description, reminderDate, isRecurring) {
  try {
    const dateStr = new Date(reminderDate).toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "CampusSpend",
          email: process.env.BREVO_SENDER_EMAIL,
        },
        to: [{ email: toEmail }],
        subject: `⏰ Reminder: ${title} — ₹${Number(amount).toLocaleString()}`,
        htmlContent: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="display: inline-block; background: linear-gradient(135deg, #8b5cf6, #3b82f6); padding: 12px; border-radius: 16px;">
              <span style="font-size: 28px; color: white; font-weight: bold;">📅</span>
            </div>
            <h1 style="color: #1f2937; margin-top: 16px; font-size: 24px;">CampusSpend Reminder</h1>
          </div>

          <p style="color: #4b5563; font-size: 16px;">Hi ${userName || "there"},</p>
          <p style="color: #4b5563; font-size: 16px;">You have a scheduled expense reminder for today:</p>

          <div style="background: linear-gradient(135deg, #8b5cf626, #3b82f626); border: 1px solid #8b5cf640; border-radius: 16px; padding: 24px; margin: 24px 0;">
            <h2 style="color: #1f2937; margin: 0 0 8px; font-size: 22px;">${title}</h2>
            <p style="font-size: 32px; font-weight: bold; color: #7c3aed; margin: 0 0 8px;">₹${Number(amount).toLocaleString()}</p>
            ${description ? `<p style="color: #6b7280; font-size: 14px; margin: 0 0 8px;">${description}</p>` : ""}
            <p style="color: #6b7280; font-size: 14px; margin: 0;">📅 ${dateStr}</p>
            ${isRecurring ? `<span style="display: inline-block; margin-top: 10px; padding: 4px 12px; background: #8b5cf620; color: #7c3aed; border-radius: 999px; font-size: 12px; font-weight: 600;">🔁 Monthly Recurring</span>` : ""}
          </div>

          <p style="color: #4b5563; font-size: 15px;">Please log in to <strong>CampusSpend</strong> and update your budget after making the payment.</p>

          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
          <p style="color: #9ca3af; font-size: 12px; text-align: center;">CampusSpend — Student Expense Tracker</p>
        </div>
        `,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return { success: false, error: data.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Send a budget alert email via Brevo
 */
async function sendBudgetAlertEmail(toEmail, userName, category, threshold, spent, limit, currency) {
  try {
    const isGlobal = category.toLowerCase() === 'general' || category.toLowerCase() === 'global';
    const title = isGlobal ? `Global Budget Alert: ${threshold}% Used` : `Budget Alert: ${category} — ${threshold}% Used`;
    const color = threshold >= 100 ? "#ef4444" : (threshold >= 75 ? "#f97316" : "#8b5cf6");
    const emoji = threshold >= 100 ? "🚨" : (threshold >= 75 ? "⚠️" : "📊");

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "CampusSpend",
          email: process.env.BREVO_SENDER_EMAIL,
        },
        to: [{ email: toEmail }],
        subject: `${emoji} ${title}`,
        htmlContent: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="display: inline-block; background: ${color}; padding: 12px; border-radius: 16px;">
              <span style="font-size: 28px; color: white; font-weight: bold;">${emoji}</span>
            </div>
            <h1 style="color: #1f2937; margin-top: 16px; font-size: 24px;">Budget Notification</h1>
          </div>

          <p style="color: #4b5563; font-size: 16px;">Hi ${userName || "there"},</p>
          <p style="color: #4b5563; font-size: 16px;">Your ${isGlobal ? 'overall monthly' : `<strong>${category}</strong>`} budget has reached <strong>${threshold}%</strong> usage.</p>

          <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 16px; padding: 24px; margin: 24px 0;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
              <span style="color: #6b7280; font-size: 14px;">Spent</span>
              <span style="color: #1f2937; font-weight: bold;">${currency}${Number(spent).toLocaleString()}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 16px;">
              <span style="color: #6b7280; font-size: 14px;">Total Budget</span>
              <span style="color: #1f2937; font-weight: bold;">${currency}${Number(limit).toLocaleString()}</span>
            </div>
            
            <div style="height: 12px; background: #e5e7eb; border-radius: 6px; overflow: hidden;">
              <div style="height: 100%; width: ${Math.min(threshold, 100)}%; background: ${color};"></div>
            </div>
          </div>

          <p style="color: #4b5563; font-size: 15px;">Please log in to your dashboard to review your recent transactions and adjust your spending if needed.</p>

          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
          <p style="color: #9ca3af; font-size: 12px; text-align: center;">CampusSpend — Student Expense Tracker</p>
        </div>
        `,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("Brevo Budget Email Error:", data);
      return { success: false, error: data.message };
    }
    return { success: true, data };
  } catch (err) {
    console.error("Send Budget Alert Email Error:", err);
    return { success: false, error: err.message };
  }
}

module.exports = { sendOtpEmail, sendReminderEmail, sendBudgetAlertEmail };
