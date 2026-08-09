
const { neon } = require('@neondatabase/serverless');

async function main() {
  const sql = neon(process.env.DATABASE_URL);
  
  try {
    // 1. Create table if not exists
    await sql`
      CREATE TABLE IF NOT EXISTS product_stats (
        product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
        views INTEGER DEFAULT 0,
        carts INTEGER DEFAULT 0,
        orders INTEGER DEFAULT 0,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    console.log("Table product_stats ready.");

    // 2. Create the function
    await sql`
      CREATE OR REPLACE FUNCTION increment_product_stat(p_product_id UUID, p_event TEXT)
      RETURNS VOID AS $$
      BEGIN
        INSERT INTO product_stats (product_id, views, carts, orders, updated_at)
        VALUES (
          p_product_id,
          CASE WHEN p_event = 'view' THEN 1 ELSE 0 END,
          CASE WHEN p_event = 'cart' THEN 1 ELSE 0 END,
          CASE WHEN p_event = 'order' THEN 1 ELSE 0 END,
          NOW()
        )
        ON CONFLICT (product_id) DO UPDATE
        SET 
          views = product_stats.views + (CASE WHEN p_event = 'view' THEN 1 ELSE 0 END),
          carts = product_stats.carts + (CASE WHEN p_event = 'cart' THEN 1 ELSE 0 END),
          orders = product_stats.orders + (CASE WHEN p_event = 'order' THEN 1 ELSE 0 END),
          updated_at = NOW();
      END;
      $$ LANGUAGE plpgsql;
    `;
    console.log("Function increment_product_stat created successfully.");
  } catch (err) {
    console.error("Error:", err);
  }
}

main();
