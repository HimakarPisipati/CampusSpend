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
        <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 40px 24px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
          <div style="text-align: center; margin-bottom: 32px;">
            <div style="display: inline-block; background: linear-gradient(135deg, #4f46e5, #3b82f6); padding: 14px; border-radius: 12px; box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3);">
              <span style="font-size: 24px; color: white; font-weight: bold; line-height: 1;">🔒</span>
            </div>
            <h1 style="color: #111827; margin-top: 20px; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">CampusSpend Security</h1>
          </div>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">Dear ${userName || "User"},</p>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">Please use the following One-Time Password (OTP) to securely verify your CampusSpend account:</p>
          
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; text-align: center; margin: 28px 0;">
            <span style="font-size: 38px; font-weight: 800; letter-spacing: 12px; color: #1e293b;">${otp}</span>
          </div>
          
          <p style="color: #475569; font-size: 14px; line-height: 1.6;">For your security, this code will expire in <strong>10 minutes</strong>.</p>
          <p style="color: #475569; font-size: 14px; line-height: 1.6;">If you did not initiate this request, please ignore this email or contact our support team immediately.</p>
          
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 32px 0;" />
          <div style="text-align: center;">
            <p style="color: #94a3b8; font-size: 12px; margin-bottom: 4px;">CampusSpend &copy; ${new Date().getFullYear()}</p>
            <p style="color: #94a3b8; font-size: 12px;">Empowering Your Financial Journey</p>
          </div>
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
        <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 40px 24px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
          <div style="text-align: center; margin-bottom: 32px;">
            <div style="display: inline-block; background: linear-gradient(135deg, #4f46e5, #3b82f6); padding: 14px; border-radius: 12px; box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3);">
              <span style="font-size: 24px; color: white; font-weight: bold; line-height: 1;">📅</span>
            </div>
            <h1 style="color: #111827; margin-top: 20px; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">Scheduled Reminder</h1>
          </div>

          <p style="color: #374151; font-size: 16px; line-height: 1.6;">Dear ${userName || "User"},</p>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">This is an automated notification regarding a scheduled expense that requires your attention today.</p>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #4f46e5; border-radius: 8px; padding: 24px; margin: 28px 0;">
            <h2 style="color: #1e293b; margin: 0 0 10px; font-size: 20px; font-weight: 600;">${title}</h2>
            <p style="font-size: 28px; font-weight: 700; color: #4f46e5; margin: 0 0 12px;">₹${Number(amount).toLocaleString()}</p>
            ${description ? `<p style="color: #475569; font-size: 15px; margin: 0 0 12px; line-height: 1.5;">${description}</p>` : ""}
            <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 16px;">
              <span style="color: #64748b; font-size: 14px; font-weight: 500;">📅 ${dateStr}</span>
              ${isRecurring ? `<span style="padding: 4px 10px; background-color: #e0e7ff; color: #4338ca; border-radius: 6px; font-size: 12px; font-weight: 600;">🔁 Recurring</span>` : ""}
            </div>
          </div>

          <p style="color: #374151; font-size: 15px; line-height: 1.6;">Please log in to your <strong>CampusSpend</strong> dashboard to review this item and update your records accordingly.</p>

          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 32px 0;" />
          <div style="text-align: center;">
            <p style="color: #94a3b8; font-size: 12px; margin-bottom: 4px;">CampusSpend &copy; ${new Date().getFullYear()}</p>
            <p style="color: #94a3b8; font-size: 12px;">Empowering Your Financial Journey</p>
          </div>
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
        <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 40px 24px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
          <div style="text-align: center; margin-bottom: 32px;">
            <div style="display: inline-block; background: ${color}; padding: 14px; border-radius: 12px; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);">
              <span style="font-size: 24px; color: white; font-weight: bold; line-height: 1;">${emoji}</span>
            </div>
            <h1 style="color: #111827; margin-top: 20px; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">Budget Utilization Alert</h1>
          </div>

          <p style="color: #374151; font-size: 16px; line-height: 1.6;">Dear ${userName || "User"},</p>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">We are writing to inform you that your ${isGlobal ? 'overall monthly' : `<strong>${category}</strong>`} budget utilization has reached <strong>${threshold}%</strong> of your allocated limit.</p>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; margin: 28px 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <span style="color: #64748b; font-size: 15px; font-weight: 500;">Current Expenditure</span>
              <span style="color: #0f172a; font-size: 16px; font-weight: 700;">${currency}${Number(spent).toLocaleString()}</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
              <span style="color: #64748b; font-size: 15px; font-weight: 500;">Allocated Limit</span>
              <span style="color: #0f172a; font-size: 16px; font-weight: 700;">${currency}${Number(limit).toLocaleString()}</span>
            </div>
            
            <div style="height: 10px; background-color: #e2e8f0; border-radius: 5px; overflow: hidden;">
              <div style="height: 100%; width: ${Math.min(threshold, 100)}%; background-color: ${color}; transition: width 0.3s ease;"></div>
            </div>
            <div style="text-align: right; margin-top: 8px;">
              <span style="color: ${color}; font-size: 13px; font-weight: 600;">${threshold}% Used</span>
            </div>
          </div>

          <p style="color: #374151; font-size: 15px; line-height: 1.6;">We recommend reviewing your recent transactions via your CampusSpend dashboard to ensure your spending remains aligned with your financial goals.</p>

          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 32px 0;" />
          <div style="text-align: center;">
            <p style="color: #94a3b8; font-size: 12px; margin-bottom: 4px;">CampusSpend &copy; ${new Date().getFullYear()}</p>
            <p style="color: #94a3b8; font-size: 12px;">Empowering Your Financial Journey</p>
          </div>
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
