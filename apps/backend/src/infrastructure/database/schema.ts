import { boolean, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(),
  birthDate: timestamp('birth_date').notNull(),
  gender: varchar('gender', { length: 10 }).notNull(),
  isVerified: boolean('is_verified').notNull().default(false),
  isDeleted: boolean('is_deleted').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const blacklistedRefreshTokens = pgTable('blacklisted_refresh_tokens', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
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

export const medicalRecords = pgTable('medical_records', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  fileId: uuid('file_id').notNull().unique(),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  type: varchar('type', { length: 32 }).notNull(),
  notes: text('notes').notNull(),
  examinedBy: varchar('examined_by', { length: 64 }).notNull(),
  examinedAt: timestamp('examined_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const bloodParameters = pgTable('blood_parameters', {
  id: uuid('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  unit: varchar('unit', { length: 16 }).notNull(),
});

export const bloodResults = pgTable('blood_results', {
  id: uuid('id').primaryKey(),
  medicalRecordId: uuid('medical_record_id')
    .notNull()
    .references(() => medicalRecords.id, { onDelete: 'cascade' }),
  parameterId: uuid('parameter_id')
    .notNull()
    .references(() => bloodParameters.id, { onDelete: 'cascade' }),
  value: text('value').notNull(),
  normalMin: text('normal_min').notNull(),
  normalMax: text('normal_max').notNull(),
  flag: varchar('flag', { length: 10 }).notNull(),
});
