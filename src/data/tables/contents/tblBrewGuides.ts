import { pgTable, serial, varchar, text } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblBrewGuides = pgTable('brew_guides', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  type: varchar('type', { length: 50 }),
  link: varchar('link', { length: 255 }),
});

export type TblBrewGuides = InferModel<typeof tblBrewGuides>;
