require("dotenv").config();
const app = require("./app");
const { startReminderJob } = require("./config/reminderJob");
const { startAutoSweepJob } = require("./config/autoSweepJob");
const migrateRollover = require("./config/migrateRollover");

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await migrateRollover();
  startReminderJob();
  startAutoSweepJob();
});
