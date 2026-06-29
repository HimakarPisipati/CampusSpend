const db = require("./src/config/db");
async function find() {
  const { rows } = await db.query("SELECT * FROM transactions WHERE amount = '998'");
  console.log("MATCHES:", rows);
  process.exit();
}
find();
