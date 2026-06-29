const db = require("./src/config/db");
async function checkConstraints() {
  const { rows } = await db.query(`
    SELECT constraint_name, check_clause 
    FROM information_schema.check_constraints
  `);
  console.log("CONSTRAINTS:", rows);
  process.exit();
}
checkConstraints();
