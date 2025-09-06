import { drizzle } from 'drizzle-orm/node-postgres';
import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { Pool } from 'pg';
import { v7 as uuidv7 } from 'uuid';

const databaseUrl = process.env['DATABASE_URL'];

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not defined');
}

const labParameters = pgTable('lab_parameters', {
  id: uuid('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  unit: varchar('unit', { length: 16 }).notNull(),
});

const allLabParameters = [
  // --- Podstawowe ---
  { name: 'TSH', unit: 'mIU/L' },
  { name: 'Hemoglobina', unit: 'g/dL' },
  { name: 'Hematokryt', unit: '%' },
  { name: 'Krwinki białe', unit: 'K/μL' },
  { name: 'Krwinki czerwone', unit: 'M/μL' },
  { name: 'Płytki krwi', unit: 'K/μL' },
  { name: 'Glukoza', unit: 'mg/dL' },
  { name: 'Cholesterol całkowity', unit: 'mg/dL' },
  { name: 'Cholesterol HDL', unit: 'mg/dL' },
  { name: 'Cholesterol LDL', unit: 'mg/dL' },
  { name: 'Triglicerydy', unit: 'mg/dL' },
  { name: 'Kreatynina', unit: 'mg/dL' },
  { name: 'Mocznik', unit: 'mg/dL' },
  { name: 'ALT', unit: 'U/L' },
  { name: 'AST', unit: 'U/L' },
  { name: 'Bilirubina całkowita', unit: 'mg/dL' },
  { name: 'Fosfataza alkaliczna', unit: 'U/L' },
  { name: 'Sód', unit: 'mEq/L' },
  { name: 'Potas', unit: 'mEq/L' },
  { name: 'Chlorki', unit: 'mEq/L' },
  { name: 'Białko całkowite', unit: 'g/dL' },
  { name: 'Albuminy', unit: 'g/dL' },
  { name: 'Żelazo', unit: 'μg/dL' },
  { name: 'Ferrytyna', unit: 'ng/mL' },
  { name: 'Witamina B12', unit: 'pg/mL' },
  { name: 'Kwas foliowy', unit: 'ng/mL' },
  { name: 'Witamina D', unit: 'ng/mL' },
  { name: 'FT4', unit: 'ng/dL' },
  { name: 'FT3', unit: 'pg/mL' },
  { name: 'PSA', unit: 'ng/mL' },

  // --- Hematologia rozszerzona ---
  { name: 'MCV (Średnia objętość krwinki czerwonej)', unit: 'fL' },
  { name: 'MCH (Średnia masa hemoglobiny w krwince)', unit: 'pg' },
  { name: 'MCHC (Średnie stężenie hemoglobiny w krwince)', unit: 'g/dL' },
  { name: 'RDW (Rozpiętość rozkładu objętości erytrocytów)', unit: '%' },
  { name: 'Neutrofile', unit: '%' },
  { name: 'Limfocyty', unit: '%' },
  { name: 'Monocyty', unit: '%' },
  { name: 'Eozynofile', unit: '%' },
  { name: 'Bazofile', unit: '%' },
  { name: 'OB (Odczyn Biernackiego)', unit: 'mm/h' },
  { name: 'CRP (Białko C-reaktywne)', unit: 'mg/L' },
  { name: 'Prokalcytonina', unit: 'ng/mL' },

  // --- Elektrolity i gospodarka wodno-elektrolitowa ---
  { name: 'Wapń całkowity', unit: 'mg/dL' },
  { name: 'Wapń zjonizowany', unit: 'mmol/L' },
  { name: 'Magnez', unit: 'mg/dL' },
  { name: 'Fosforany', unit: 'mg/dL' },
  { name: 'Kw. moczowy', unit: 'mg/dL' },

  // --- Wątroba i enzymy dodatkowe ---
  { name: 'GGTP (Gamma-glutamylotranspeptydaza)', unit: 'U/L' },
  { name: 'LDH (Dehydrogenaza mleczanowa)', unit: 'U/L' },
  { name: 'Cholinesteraza', unit: 'U/L' },

  // --- Nerki ---
  { name: 'eGFR (Wskaźnik filtracji kłębuszkowej)', unit: 'mL/min/1.73m²' },
  { name: 'Cystatyna C', unit: 'mg/L' },

  // --- Lipidy dodatkowe ---
  { name: 'Lipoproteina (a)', unit: 'mg/dL' },
  { name: 'Apolipoproteina A1', unit: 'mg/dL' },
  { name: 'Apolipoproteina B', unit: 'mg/dL' },

  // --- Hormony dodatkowe ---
  { name: 'Kortyzol', unit: 'µg/dL' },
  { name: 'Insulina', unit: 'µIU/mL' },
  { name: 'HOMA-IR (Insulinooporność)', unit: '-' },
  { name: 'Testosteron całkowity', unit: 'ng/dL' },
  { name: 'Testosteron wolny', unit: 'pg/mL' },
  { name: 'Estradiol (E2)', unit: 'pg/mL' },
  { name: 'Progesteron', unit: 'ng/mL' },
  { name: 'LH (Hormon luteinizujący)', unit: 'mIU/mL' },
  { name: 'FSH (Hormon folikulotropowy)', unit: 'mIU/mL' },
  { name: 'Prolaktyna', unit: 'ng/mL' },
  { name: 'DHEA-S', unit: 'µg/dL' },

  // --- Markery sercowe ---
  { name: 'Troponina I', unit: 'ng/L' },
  { name: 'Troponina T', unit: 'ng/L' },
  { name: 'CK-MB (Kinaza kreatynowa MB)', unit: 'U/L' },
  { name: 'BNP (Peptyd natriuretyczny typu B)', unit: 'pg/mL' },
  { name: 'NT-proBNP', unit: 'pg/mL' },

  // --- Immunologia i stany zapalne ---
  { name: 'ANA (przeciwciała przeciwjądrowe)', unit: '-' },
  { name: 'RF (Czynnik reumatoidalny)', unit: 'IU/mL' },
  { name: 'Anty-CCP', unit: 'U/mL' },
  { name: 'IgA', unit: 'mg/dL' },
  { name: 'IgG', unit: 'mg/dL' },
  { name: 'IgM', unit: 'mg/dL' },
  { name: 'IgE całkowite', unit: 'IU/mL' },

  // --- Inne ---
  { name: 'HbA1c (Hemoglobina glikowana)', unit: '%' },
  { name: 'Gazometria - pH', unit: '-' },
  { name: 'Gazometria - pCO2', unit: 'mmHg' },
  { name: 'Gazometria - pO2', unit: 'mmHg' },
  { name: 'Gazometria - HCO3-', unit: 'mmol/L' },
  { name: 'Gazometria - Saturacja O2', unit: '%' },
  { name: 'D-dimery', unit: 'µg/mL FEU' },
  { name: 'Fibrynogen', unit: 'mg/dL' },
  { name: 'INR (Międzynarodowy współczynnik znormalizowany)', unit: '-' },
  { name: 'APTT (Czas kaolinowo-kefalinowy)', unit: 's' },
  { name: 'PT (Czas protrombinowy)', unit: 's' },
];

async function seedLabParameters(): Promise<void> {
  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool);

  console.log('Seeding lab parameters...');

  try {
    // Insert all parameters
    const parametersToInsert = allLabParameters.map((param) => ({
      id: uuidv7(),
      name: param.name,
      unit: param.unit,
    }));

    await db.insert(labParameters).values(parametersToInsert);

    console.log(`Successfully seeded ${String(parametersToInsert.length)} lab parameters.`);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

await seedLabParameters();
