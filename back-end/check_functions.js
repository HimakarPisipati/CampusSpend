const db = require("./src/config/db");
async function checkFunctions() {
  const { rows } = await db.query(`
    SELECT routine_name 
    FROM information_schema.routines 
    WHERE routine_schema = 'public'
  `);
  console.log("FUNCTIONS:", rows);
  process.exit();
}
checkFunctions();
