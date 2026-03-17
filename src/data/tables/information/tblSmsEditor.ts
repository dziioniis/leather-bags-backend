import { boolean, pgEnum, pgTable, serial, varchar } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';
export const statusSmsEnum = pgEnum('typeSms', [
  'in_processing',
  'completed',
  'completed_pickup',
  'completed_another_country',
]);

export const tblSmsEditor = pgTable('sms_editor', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  text: varchar('text', { length: 255 }),
  type: statusSmsEnum('type'),
});

export type TblSmsEditor = InferModel<typeof tblSmsEditor>;
