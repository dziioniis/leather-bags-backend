import { eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblPaymentSetting } from '../../tables/information/tblPaymentSetting';

export class RpsrPaymentSetting {
  private db: PostgresJsDatabase = connecting();

  async getCashOnDelivery() {
    try {
      const results = await this.db
        .select({
          cashOnDelivery: tblPaymentSetting.cashOnDelivery,
        })
        .from(tblPaymentSetting)
        .where(eq(tblPaymentSetting.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getCashOnDelivery: ${error}`);
    }
  }
}
