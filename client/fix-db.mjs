import { neon } from '@neondatabase/serverless';

const sql = neon("postgresql://neondb_owner:npg_7J6dQbrVhAZz@ep-snowy-waterfall-ayia7zrn-pooler.c-5.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require");

async function main() {
  try {
    // Update existing rows
    await sql`UPDATE orders SET city = 'Beja' WHERE city = 'Béja'`;
    await sql`UPDATE orders SET city = 'Gabes' WHERE city = 'Gabès'`;
    await sql`UPDATE orders SET city = 'LE Kef' WHERE city = 'Le Kef'`;
    await sql`UPDATE orders SET city = 'Mannouba' WHERE city = 'Manouba'`;
    console.log("Existing rows updated successfully.");
    
    // Add the new constraint with Medayn cities
    await sql`
      ALTER TABLE orders 
      ADD CONSTRAINT valid_cities CHECK (
        city IN (
          'Ariana', 'Beja', 'Ben Arous', 'Bizerte', 'Gabes', 'Jendouba', 'Kairouan',
          'Kasserine', 'Kebili', 'LE Kef', 'Mahdia', 'Mannouba', 'Medenine', 'Monastir', 'Nabeul',
          'Sfax', 'Sidi Bouzid', 'Siliana', 'Sousse', 'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'
        )
      );
    `;
    console.log("Constraint 'valid_cities' added successfully with Medayn cities.");
  } catch(e) {
    console.error("Error:", e);
  }
}
main();
