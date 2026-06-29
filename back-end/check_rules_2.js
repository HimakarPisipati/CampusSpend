const db = require("./src/config/db");
async function checkRules() {
  const { rows } = await db.query(`
    SELECT schemaname, tablename, rulename, definition 
    FROM pg_rules 
    WHERE schemaname = 'public'
  `);
  console.log("RULES:", rows);
  process.exit();
}
checkRules();
