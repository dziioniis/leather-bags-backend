import { pgTable, serial, text, integer, json } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

export const tblMerchDetails = pgTable('merch_details', {
  id: serial('id').primaryKey(),
  productId: integer('product_id'),
  sizeAndQuantity: json('size_and_quantity').$type<{ [key: string]: number }>(),
  descriptionHeader: text('description_header'),
  descriptionHeaderEn: text('description_header_en'),
  descriptionBody: text('description_body'),
  descriptionBodyEn: text('description_body_en'),
});

export type TblMerchDetails = InferModel<typeof tblMerchDetails>;
