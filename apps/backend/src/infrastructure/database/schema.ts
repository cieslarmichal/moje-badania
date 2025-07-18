import { boolean, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const usersTable = pgTable('users', {
  id: uuid().primaryKey(),
  first_name: varchar({ length: 255 }).notNull(),
  last_name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  password: text().notNull(),
  birth_date: timestamp().notNull(),
  is_verified: boolean().notNull().default(false),
  is_deleted: boolean().notNull().default(false),
  created_at: timestamp().notNull().defaultNow(),
});
