const db = require("./src/config/db");
async function checkTriggers() {
  const { rows } = await db.query(`
    SELECT tgname, relname 
    FROM pg_trigger 
    JOIN pg_class ON pg_trigger.tgrelid = pg_class.oid 
    WHERE relname = 'transactions'
  `);
  console.log("TRIGGERS:", rows);
  process.exit();
}
checkTriggers();
