const db = require("./src/config/db");
async function checkPolicies() {
  const { rows } = await db.query(`
    SELECT * FROM pg_policies WHERE tablename = 'transactions'
  `);
  console.log("POLICIES:", rows);
  process.exit();
}
checkPolicies();
