const db = require("./src/config/db");

async function checkTransaction() {
  try {
    const { rows } = await db.query("SELECT * FROM transactions ORDER BY created_at DESC LIMIT 1");
    console.log("Last Transaction Raw:", rows[0]);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkTransaction();
