import { boolean, pgTable, serial, varchar } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblLocalization = pgTable('localization', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  englishLanguage: boolean('english_language'),
});

export type TblLocalization = InferModel<typeof tblLocalization>;
