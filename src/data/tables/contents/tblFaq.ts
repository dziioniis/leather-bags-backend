import { pgTable, serial, varchar, text, integer } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';
import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblFaq = pgTable('faq', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  sort: integer('sort'),
  type: varchar('type', { length: 50 }),
  title: varchar('title', { length: 255 }),
  titleEn: varchar('title_en', { length: 255 }),
  text: text('text'),
  textEn: text('text_en'),
});

export type TblFaq = InferModel<typeof tblFaq>;
