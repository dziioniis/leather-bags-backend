import { date, integer, pgTable, serial, varchar } from 'drizzle-orm/pg-core';

import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblPromoCodes = pgTable('promo_codes', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  code: varchar('code'),
  discount: integer('discount'),
  dateCreated: date('date_created'),
});

export type TblPromoCodes = InferModel<typeof tblPromoCodes>;
