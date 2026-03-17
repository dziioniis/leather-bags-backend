import { pgTable, serial, varchar } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblContacts = pgTable('contacts', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  phone: varchar('phone', { length: 50 }),
  email: varchar('email', { length: 100 }),
  telegram: varchar('telegram', { length: 200 }),
  facebook: varchar('facebook', { length: 200 }),
  instagram: varchar('instagram', { length: 200 }),
  address: varchar('address', { length: 250 }),
  addressEn: varchar('address_en', { length: 250 }),
});

export type TblContacts = InferModel<typeof tblContacts>;
