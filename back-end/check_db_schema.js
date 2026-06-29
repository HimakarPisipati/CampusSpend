const db = require("./src/config/db");
async function checkSchema() {
  const { rows } = await db.query(`
    SELECT column_name, data_type, column_default, is_nullable 
    FROM information_schema.columns 
    WHERE table_name = 'transactions'
  `);
  console.log("SCHEMA:", rows);
  process.exit();
}
checkSchema();
