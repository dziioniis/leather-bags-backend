import { desc, eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblPromotionRules } from '../../tables/promotions/tblPromotionRules';

export class RpsrPromotionRules {
  private db: PostgresJsDatabase = connecting();

  async getDiscountRules() {
    try {
      const results = await this.db
        .select({ discountRules: tblPromotionRules.discountRules })
        .from(tblPromotionRules)
        .where(eq(tblPromotionRules.status, 'published'))
        .orderBy(desc(tblPromotionRules.id))
        .limit(1);

      return results;
    } catch (error) {
      throw new Error(`getDiscountRules: ${error}`);
    }
  }
}
