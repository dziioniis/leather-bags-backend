import { date, json, pgTable, serial } from 'drizzle-orm/pg-core';

import { InferModel } from 'drizzle-orm/table';
import { IDiscountRules } from '../../../interfaces/promotions/IPromotionRules';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const tblPromotionRules = pgTable('promotion_rules', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  discountRules: json('discount_rules').$type<IDiscountRules>(),
  dateCreated: date('date_created'),
});

export type TblPromotionRules = InferModel<typeof tblPromotionRules>;
