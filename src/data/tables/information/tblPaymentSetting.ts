import { boolean, pgTable, serial } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblPaymentSetting = pgTable('payment_setting', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  cashOnDelivery: boolean('cash_on_delivery'),
});

export type TblPaymentSetting = InferModel<typeof tblPaymentSetting>;
