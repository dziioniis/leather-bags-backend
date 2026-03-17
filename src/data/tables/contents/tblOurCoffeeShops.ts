import { pgTable, serial, varchar, text } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblOurCoffeeShops = pgTable('our_coffee_shops', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  name: text('name'),
  city: varchar('city', { length: 50 }),
  cityEn: varchar('city_en', { length: 50 }),
  address: text('address'),
  addressEn: text('address_en'),
  logo: varchar('logo', { length: 200 }),
  image: varchar('image', { length: 200 }),
});

export type TblOurCoffeeShops = InferModel<typeof tblOurCoffeeShops>;
