require("dotenv").config();
const app = require("./app");
const { startReminderJob } = require("./config/reminderJob");
const { startAutoSweepJob } = require("./config/autoSweepJob");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  startReminderJob();
  startAutoSweepJob();
});
