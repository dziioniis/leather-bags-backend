import { pgTable, serial, integer, date } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';
import { statusStandardEnum } from '../../interfaces/ItrfTables';

export const tblStatistics = pgTable('statistics', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  dateUpdated: date('date_updated'),
});

export type TblStatistics = InferModel<typeof tblStatistics>;
