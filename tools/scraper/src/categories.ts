import { drizzle } from 'drizzle-orm/node-postgres';
import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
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
});

const pool = new Pool({ connectionString: databaseUrl });
const db = drizzle(pool);

const categories = [
  {
    name: 'Badania laboratoryjne',
    slug: 'badania-laboratoryjne',
  },
  {
    name: 'Rentgen',
    slug: 'rentgen',
  },
  {
    name: 'Rezonans magnetyczny',
    slug: 'rezonans-magnetyczny',
  },
  {
    name: 'Tomografia komputerowa',
    slug: 'tomografia-komputerowa',
  },
  {
    name: 'USG',
    slug: 'usg',
  },
  {
    name: 'EKG',
    slug: 'ekg',
  },
  {
    name: 'Echokardiografia',
    slug: 'echokardiografia',
  },
  {
    name: 'Badanie histopatologiczne',
    slug: 'badanie-histopatologiczne',
  },
  {
    name: 'Badanie cytologiczne',
    slug: 'badanie-cytologiczne',
  },
  {
    name: 'Endoskopia',
    slug: 'endoskopia',
  },
  {
    name: 'Kolonoskopia',
    slug: 'kolonoskopia',
  },
  {
    name: 'Gastroskopia',
    slug: 'gastroskopia',
  },
  {
    name: 'Mammografia',
    slug: 'mammografia',
  },
  {
    name: 'Densytometria',
    slug: 'densytometria',
  },
  {
    name: 'Spirometria',
    slug: 'spirometria',
  },
  {
    name: 'Holter EKG',
    slug: 'holter-ekg',
  },
  {
    name: 'Audiometria',
    slug: 'audiometria',
  },
  {
    name: 'Badanie okulistyczne',
    slug: 'badanie-okulistyczne',
  },
  {
    name: 'Badanie dermatologiczne',
    slug: 'badanie-dermatologiczne',
  },
  {
    name: 'Wizyta u lekarza',
    slug: 'wizyta-u-lekarza',
  },
  {
    name: 'Inne',
    slug: 'inne',
  },
];

async function insertCategories(): Promise<void> {
  try {
    await db.insert(medicalRecordCategories).values(
      categories.map((category) => ({
        id: uuidv7(),
        name: category.name,
        slug: category.slug,
      })),
    );

    console.log('All medical record categories have been saved successfully.');
  } catch (error) {
    console.error('Error inserting categories:', error);
  } finally {
    await pool.end();
  }
}

await insertCategories();
