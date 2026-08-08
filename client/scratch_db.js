require('dotenv').config({ path: '.env.local' });
const { neon } = require('@neondatabase/serverless');

async function test() {
  if (!process.env.DATABASE_URL) throw new Error("No DATABASE_URL");
  const sql = neon(process.env.DATABASE_URL);
  
  try {
    const res = await sql`SELECT * FROM product_daily_stats LIMIT 1`;
    console.log("Success:", res);
  } catch (err) {
    console.error("SQL Error:", err.message);
  }
}
test();
