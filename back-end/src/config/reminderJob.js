require("dotenv").config();
const cron = require("node-cron");
const db = require("./db");
const { decrypt } = require("./encryption");
const { sendReminderEmail } = require("./resendEmail");
const { createNotification } = require("../controllers/notificationController");

/**
 * Process due reminders — shared logic used by both the cron job and the startup check.
 */
async function processDueReminders() {
  console.log("⏰ [ReminderJob] Checking for due reminders...");

  try {
    const now = new Date();

    // Find all items that need notifying:
    // 1. From 'reminders' table
    const { rows: dueReminders } = await db.query(
      `SELECT r.*, u.email, u.name AS user_name, 'reminder' as source
       FROM reminders r
       JOIN users u ON u.id = r.user_id
       WHERE r.reminder_date <= $1
         AND (r.is_paid = FALSE OR r.is_recurring = TRUE)
         AND (r.last_notified_at IS NULL OR r.last_notified_at < NOW() - INTERVAL '23 hours')`,
      [now.toISOString()]
    );

    // 2. From 'dues' table
    const { rows: dueDues } = await db.query(
      `SELECT d.*, u.email, u.name AS user_name, 'due' as source
       FROM dues d
       JOIN users u ON u.id = d.user_id
       WHERE d.reminder_at <= $1
         AND d.settled = FALSE
         AND (d.last_notified_at IS NULL OR d.last_notified_at < NOW() - INTERVAL '23 hours')`,
      [now.toISOString()]
    );

    const allItems = [...dueReminders, ...dueDues];
    console.log(`⏰ [ReminderJob] Found ${allItems.length} due items (${dueReminders.length} reminders, ${dueDues.length} dues)`);

    for (const item of allItems) {
      try {
        let title, amount, description, date;

        if (item.source === 'reminder') {
          title = decrypt(item.title);
          amount = item.amount; // Not encrypted
          description = decrypt(item.description);
          date = item.reminder_date;
        } else {
          title = `Due from ${decrypt(item.person_name)}`;
          amount = item.amount; // Not encrypted
          description = decrypt(item.description);
          date = item.reminder_at;
        }

        console.log(`⏰ [ReminderJob] Processing: "${title}" (₹${amount}) for ${item.email}`);

        // Send email notification
        await sendReminderEmail(
          item.email,
          item.user_name,
          title,
          amount,
          description,
          date,
          item.is_recurring || false
        );

        // Create in-app notification
        await db.query(
          `INSERT INTO notifications (user_id, title, message, type)
           VALUES ($1, $2, $3, $4)`,
          [
            item.user_id,
            item.source === 'reminder' ? `⏰ Reminder: ${title}` : `📅 Due Alert: ${title}`,
            `Amount: ₹${Number(amount).toLocaleString()} - ${description || 'No description'}`,
            item.source === 'reminder' ? 'info' : 'warning'
          ]
        );

        // Update last_notified_at
        if (item.source === 'reminder') {
          await db.query(`UPDATE reminders SET last_notified_at = NOW() WHERE id = $1`, [item.id]);
        } else {
          await db.query(`UPDATE dues SET last_notified_at = NOW() WHERE id = $1`, [item.id]);
        }
        console.log(`✅ [ReminderJob] ${item.source === 'reminder' ? 'Reminder' : 'Due'} "${title}" notified`);
      } catch (itemErr) {
        console.error(`❌ [ReminderJob] Error processing item ${item.id}:`, itemErr.message);
      }
    }
  } catch (err) {
    console.error("❌ [ReminderJob] Error:", err.message);
  }
}

/**
 * Reminder Cron Job
 */
function startReminderJob() {
  setTimeout(() => {
    console.log("⏰ [ReminderJob] Running startup check for missed reminders...");
    processDueReminders().catch(err => {
      console.error("❌ [ReminderJob] Startup check error:", err.message);
    });
  }, 5000);

  cron.schedule("0 * * * *", () => {
    processDueReminders().catch(err => {
      console.error("❌ [ReminderJob] Cron error:", err.message);
    });
  });

  console.log("✅ [ReminderJob] Cron job scheduled (every hour + startup check)");
}

module.exports = { startReminderJob };
