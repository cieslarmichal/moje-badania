import { boolean, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid().primaryKey(),
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  password: text().notNull(),
  birthDate: timestamp('birth_date').notNull(),
  isVerified: boolean('is_verified').notNull().default(false),
  isDeleted: boolean('is_deleted').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const blacklistedRefreshTokens = pgTable('blacklisted_refresh_tokens', {
  id: uuid().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
});

export const emails = pgTable('emails', {
  id: uuid().primaryKey(),
  recipient: varchar({ length: 255 }).notNull(),
  payload: text().notNull(),
  templateName: varchar({ length: 32 }).notNull(),
  status: varchar({ length: 16 }).notNull().default('pending'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const medicalDocuments = pgTable('medical_documents', {
  id: uuid().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  documentId: uuid('document_id').notNull().unique(),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  type: varchar('type', { length: 32 }).notNull(),
  notes: text('notes').notNull(),
  examinedAt: timestamp('examined_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
