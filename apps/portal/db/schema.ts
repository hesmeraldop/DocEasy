import {sqliteTable,text,integer,primaryKey,uniqueIndex} from 'drizzle-orm/sqlite-core';

// Sensitive fields are authenticated ciphertext. Subjects are site-scoped hashes.
export const accounts=sqliteTable('accounts',{
  uid:text().primaryKey(), email:text().notNull(), reviewer:integer().notNull().default(0),
  state:text().notNull().default('pending'), revision:integer().notNull().default(0),
  profile:text(), license:text(), approvedUntil:integer().notNull().default(0)
},t=>[uniqueIndex('one_license').on(t.license)]);
export const records=sqliteTable('records',{
  uid:text().notNull(), id:text().notNull(), revision:integer().notNull(),
  state:text().notNull(), created:text().notNull(), payload:text().notNull(), pdf:text()
},t=>[primaryKey({columns:[t.uid,t.id,t.revision]})]);
export const audit=sqliteTable('audit',{
  seq:integer().primaryKey({autoIncrement:true}), actor:text().notNull(), subject:text().notNull(),
  item:text().notNull(), event:text().notNull(), at:text().notNull()
});
