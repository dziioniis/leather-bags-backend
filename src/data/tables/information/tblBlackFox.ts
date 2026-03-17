import { pgTable, serial, text, integer, varchar } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblBlackFox = pgTable('black_fox', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  title: text('title'),
  titleEn: text('title_en'),
  description: text('description'),
  descriptionEn: text('description_en'),
  quantityDrinks: integer('quantity_drinks'),
});

export type TblBlackFox = InferModel<typeof tblBlackFox>;
