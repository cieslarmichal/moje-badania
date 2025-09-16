import { boolean, numeric, pgTable, text, timestamp, uuid, varchar, integer, index, unique } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(),
  birthDate: timestamp('birth_date').notNull(),
  sex: varchar('sex', { length: 10 }).notNull(),
  isVerified: boolean('is_verified').notNull().default(false),
  isDeleted: boolean('is_deleted').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const blacklistedRefreshTokens = pgTable('blacklisted_refresh_tokens', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
});

export const emails = pgTable('emails', {
  id: uuid('id').primaryKey(),
  recipient: varchar('recipient', { length: 255 }).notNull(),
  payload: text('payload').notNull(),
  templateName: varchar('template_name', { length: 32 }).notNull(),
  status: varchar('status', { length: 16 }).notNull().default('pending'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const medicalRecordCategories = pgTable('medical_record_categories', {
  id: uuid('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull().unique(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  priority: integer('priority').notNull(),
});

export const medicalFiles = pgTable('medical_files', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  size: integer('size').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const medicalRecords = pgTable(
  'medical_records',
  {
    id: uuid('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => medicalRecordCategories.id, { onDelete: 'restrict' }),
    name: varchar('name', { length: 255 }).notNull(),
    fileId: uuid('file_id')
      .notNull()
      .unique()
      .references(() => medicalFiles.id, { onDelete: 'cascade' }),
    notes: text('notes'),
    examinedBy: varchar('examined_by', { length: 64 }).notNull(),
    examinedAt: timestamp('examined_at').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    unique().on(table.userId, table.examinedAt, table.name),
    index().on(table.examinedAt.desc()),
    // TODO: add trigram index for name in migration
  ],
);

export const labParameters = pgTable('lab_parameters', {
  id: uuid('id').primaryKey(),
  // TODO: add trigram index for name in migration
  name: varchar('name', { length: 255 }).notNull(),
  unit: varchar('unit', { length: 16 }).notNull(),
});

export const labResults = pgTable('lab_results', {
  id: uuid('id').primaryKey(),
  medicalRecordId: uuid('medical_record_id')
    .notNull()
    .references(() => medicalRecords.id, { onDelete: 'cascade' }),
  parameterId: uuid('parameter_id')
    .notNull()
    .references(() => labParameters.id, { onDelete: 'cascade' }),
  value: numeric('value', { mode: 'number', precision: 10, scale: 2 }).notNull(),
  normalMin: numeric('normal_min', { mode: 'number', precision: 10, scale: 2 }),
  normalMax: numeric('normal_max', { mode: 'number', precision: 10, scale: 2 }),
  examinedAt: timestamp('examined_at').notNull(),
});
