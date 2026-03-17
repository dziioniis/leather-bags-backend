import { and, desc, eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblPromoCodes } from '../../tables/promotions/tblPromoCodes';

export class RpsrPromoCodes {
  private db: PostgresJsDatabase = connecting();

  async getCode(code: string) {
    try {
      const results = await this.db
        .select({
          code: tblPromoCodes.code,
          discount: tblPromoCodes.discount,
        })
        .from(tblPromoCodes)
        .where(
          and(
            eq(tblPromoCodes.status, 'published'),
            eq(tblPromoCodes.code, code),
          ),
        );

      return results;
    } catch (error) {
      throw new Error(`getCode: ${error}`);
    }
  }
  async getAllCodes() {
    try {
      const results = await this.db.select({
        code: tblPromoCodes.code,
        discount: tblPromoCodes.discount,
      }).from(tblPromoCodes)

      return results;
    } catch (error) {
      throw new Error(`getCode: ${error}`);
    }
  }
}
