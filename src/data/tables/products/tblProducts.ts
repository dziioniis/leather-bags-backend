import {
  pgTable,
  serial,
  varchar,
  text,
  decimal,
  timestamp,
  pgEnum,
  integer,
  boolean,
} from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

const statusEnum = pgEnum('status', [
  'published',
  'draft',
  'archived',
  'dependent',
]);

export const productTypesEnum = pgEnum('productTypes', [
  'coffee',
  'accessory',
  'merch',
  'black_fox',
]);

export const tblProducts = pgTable('products', {
  id: serial('id').primaryKey(),
  coffeeDetailSort: integer('coffee_detail_sort'),
  accessoryDetailSort: integer('accessory_detail_sort'),
  merchDetailSort: integer('merch_detail_sort'),
  status: statusEnum('status'),
  type: productTypesEnum('type'),
  name: text('name'),
  nameEn: text('name_en'),
  price: decimal('price', { precision: 15, scale: 2 }),
  discountPrice: decimal('discount_price', { precision: 15, scale: 2 }),
  image: varchar('image', { length: 200 }),
  stockQuantity: integer('stock_quantity'),
  limitValue: integer('limit_value'),
  doNotTrack: boolean('do_not_track'),
  weight: integer('weight'),
  coffeeDetailId: integer('coffee_detail_id'),
  accessoryDetailId: integer('accessory_detail_id'),
  merchDetailId: integer('merch_detail_id'),
  propose: boolean('propose'),
  participateInPromotion: boolean('participate_in_promotion'),
  freeShipping: boolean('free_shipping'),
  dateCreated: timestamp('date_created'),
});

export type TblProducts = InferModel<typeof tblProducts>;
