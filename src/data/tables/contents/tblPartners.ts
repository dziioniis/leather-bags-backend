import { pgTable, serial, varchar, text } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblPartners = pgTable('partners', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  name: text('name'),
  nameEn: text('name_en'),
  city: varchar('city', { length: 50 }),
  cityEn: varchar('city_en', { length: 50 }),
  address: text('address'),
  addressEn: text('address_en'),
  logo: varchar('logo', { length: 200 }),
});

export type TblPartners = InferModel<typeof tblPartners>;
