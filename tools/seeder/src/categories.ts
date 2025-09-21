import { drizzle } from 'drizzle-orm/node-postgres';
import { pgTable, uuid, varchar, integer } from 'drizzle-orm/pg-core';
import { Pool } from 'pg';
import { v7 as uuidv7 } from 'uuid';

const databaseUrl = process.env['DATABASE_URL'];

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not defined');
}

const medicalRecordCategories = pgTable('medical_record_categories', {
  id: uuid('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull().unique(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  priority: integer('priority').notNull(),
});

const pool = new Pool({ connectionString: databaseUrl });
const db = drizzle(pool);

const categories = [
  { name: 'Badania laboratoryjne', slug: 'badania-laboratoryjne', priority: 1 },
  { name: 'Wizyta u lekarza', slug: 'wizyta-u-lekarza', priority: 2 },
  { name: 'USG', slug: 'usg', priority: 3 },
  { name: 'Rentgen', slug: 'rentgen', priority: 4 },
  { name: 'Rezonans magnetyczny', slug: 'rezonans-magnetyczny', priority: 5 },
  { name: 'Tomografia komputerowa', slug: 'tomografia-komputerowa', priority: 6 },
  { name: 'Mammografia', slug: 'mammografia', priority: 7 },
  { name: 'Densytometria', slug: 'densytometria', priority: 8 },
  { name: 'EKG', slug: 'ekg', priority: 9 },
  { name: 'Holter EKG', slug: 'holter-ekg', priority: 10 },
  { name: 'Echokardiografia', slug: 'echokardiografia', priority: 11 },
  { name: 'Spirometria', slug: 'spirometria', priority: 12 },
  { name: 'Endoskopia', slug: 'endoskopia', priority: 13 },
  { name: 'Gastroskopia', slug: 'gastroskopia', priority: 14 },
  { name: 'Kolonoskopia', slug: 'kolonoskopia', priority: 15 },
  { name: 'Badanie histopatologiczne', slug: 'badanie-histopatologiczne', priority: 16 },
  { name: 'Badanie cytologiczne', slug: 'badanie-cytologiczne', priority: 17 },
  { name: 'Audiometria', slug: 'audiometria', priority: 18 },
  { name: 'Badanie okulistyczne', slug: 'badanie-okulistyczne', priority: 19 },
  { name: 'Badanie dermatologiczne', slug: 'badanie-dermatologiczne', priority: 20 },
  { name: 'Inne', slug: 'inne', priority: 21 },
];

async function seedCategories(): Promise<void> {
  console.log('Seeding medical record categories...');

  try {
    await db.insert(medicalRecordCategories).values(
      categories.map((category) => ({
        id: uuidv7(),
        name: category.name,
        slug: category.slug,
        priority: category.priority,
      })),
    );

    console.log(`Successfully seeded ${String(categories.length)} medical record categories.`);
  } catch (error) {
    console.error('Error inserting categories:', error);
  } finally {
    await pool.end();
  }
}

await seedCategories();
