import { pgTable, serial, varchar, text } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblAboutUs = pgTable('about_us', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  text: text('text'),
  textEn: text('text_en'),
  imageId: varchar('image', { length: 200 }),
});

export type TblAboutUs = InferModel<typeof tblAboutUs>;
