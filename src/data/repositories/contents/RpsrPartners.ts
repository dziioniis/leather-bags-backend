import { eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblPartners } from '../../tables/contents/tblPartners';

export class RpsrPartners {
  private db: PostgresJsDatabase = connecting();

  async getPartners(ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblPartners.id,
          name: ukrLang ? tblPartners.name : tblPartners.nameEn,
          city: ukrLang ? tblPartners.city : tblPartners.cityEn,
          address: ukrLang ? tblPartners.address : tblPartners.addressEn,
          logo: tblPartners.logo,
        })
        .from(tblPartners)
        .where(eq(tblPartners.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getPartners: ${error}`);
    }
  }
}
