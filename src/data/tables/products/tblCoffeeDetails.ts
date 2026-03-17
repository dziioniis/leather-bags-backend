import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

export const brandEnum = pgEnum('type', [
  'Фунт Кави',
  'TBB',
  'ПУСК',
  'Brew Bag',
  'Coffee Caps',
  'Extra Lot',
]);

export const tblCoffeeDetails = pgTable('coffee_details', {
  id: serial('id').primaryKey(),
  productId: integer('product_id'),
  brand: brandEnum('brand'),
  mapImage: varchar('map_image', { length: 200 }),
  descriptionTable: text('description_table'),
  descriptionTableEn: text('description_table_en'),
  description: text('description'),
  descriptionEn: text('description_en'),
  roasting: text('roasting'),
  roastingEn: text('roasting_en'),
  grind: text('grind'),
  grindEn: text('grind_en'),
  weight: integer('weight'),
});

export type TblCoffeeDetails = InferModel<typeof tblCoffeeDetails>;
