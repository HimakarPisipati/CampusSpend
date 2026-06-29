const db = require("./src/config/db");
async function checkRules() {
  const { rows } = await db.query(`
    SELECT * FROM pg_rules WHERE tablename = 'transactions'
  `);
  console.log("RULES:", rows);
  process.exit();
}
checkRules();
