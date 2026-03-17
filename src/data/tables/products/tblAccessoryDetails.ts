import { pgTable, serial, text, integer, varchar } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

export const tblAccessoryDetails = pgTable('accessories_details', {
  id: serial('id').primaryKey(),
  productId: integer('product_id'),
  brand: varchar('brand'),
  description: text('description'),
  descriptionEn: text('description_en'),
});
export type TblAccessoryDetails = InferModel<typeof tblAccessoryDetails>;
