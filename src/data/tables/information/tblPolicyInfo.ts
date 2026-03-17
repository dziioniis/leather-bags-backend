import { pgTable, serial, text } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblPolicyInfo = pgTable('policy_info', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  paymentAndDelivery: text('payment_and_delivery'),
  paymentAndDeliveryEn: text('payment_and_delivery_en'),
  guaranteesAndRepayment: text('guarantees_and_repayment'),
  guaranteesAndRepaymentEn: text('guarantees_and_repayment_en'),
});

export type TblPolicyInfo = InferModel<typeof tblPolicyInfo>;
