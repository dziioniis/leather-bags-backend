import { pgTable, serial, varchar } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblPopups = pgTable('popups', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  text: varchar('text', { length: 255 }),
});

export type TblPopups = InferModel<typeof tblPopups>;
