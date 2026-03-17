import { pgTable, serial, text, integer } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

export const tblBlackFoxDetails = pgTable('black_fox_details', {
  id: serial('id').primaryKey(),
  productId: integer('product_id'),
  description: text('description'),
  descriptionEn: text('description_en'),
});

export type TblBlackFoxDetails = InferModel<typeof tblBlackFoxDetails>;
