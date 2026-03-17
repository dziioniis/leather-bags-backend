import { pgTable, serial, varchar, text, integer } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblImgInterestingInfo = pgTable('interesting_information_img', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  imgLink: varchar('img', { length: 200 }),
});

export type TblImgInterestingInfo = InferModel<typeof tblImgInterestingInfo>;
