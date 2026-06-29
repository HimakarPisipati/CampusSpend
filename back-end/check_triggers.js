const db = require("./src/config/db");
async function checkTriggers() {
  const { rows } = await db.query(`
    SELECT trigger_name, event_manipulation, action_statement 
    FROM information_schema.triggers
  `);
  console.log("TRIGGERS:", rows);
  process.exit();
}
checkTriggers();
