import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblPolicyInfo } from '../../tables/information/tblPolicyInfo';

export class RpsrPolicyInfo {
  private db: PostgresJsDatabase = connecting();

  async getPolicyInfo(ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          guaranteesAndRepayment: ukrLang
            ? tblPolicyInfo.guaranteesAndRepayment
            : tblPolicyInfo.guaranteesAndRepaymentEn,
          paymentAndDelivery: ukrLang
            ? tblPolicyInfo.paymentAndDelivery
            : tblPolicyInfo.paymentAndDeliveryEn,
        })
        .from(tblPolicyInfo);

      return results?.[0];
    } catch (error) {
      throw new Error(`getPolicyInfo: ${error}`);
    }
  }
}
