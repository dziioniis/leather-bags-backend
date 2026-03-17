import { eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblOurCoffeeShops } from '../../tables/contents/tblOurCoffeeShops';

export class RpsrOurCoffeeShops {
  private db: PostgresJsDatabase = connecting();

  async getOurCoffeeShops(ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblOurCoffeeShops.id,
          name: tblOurCoffeeShops.name,
          city: ukrLang ? tblOurCoffeeShops.city : tblOurCoffeeShops.cityEn,
          address: ukrLang
            ? tblOurCoffeeShops.address
            : tblOurCoffeeShops.addressEn,
          logo: tblOurCoffeeShops.logo,
          image: tblOurCoffeeShops.image,
        })
        .from(tblOurCoffeeShops)
        .where(eq(tblOurCoffeeShops.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getOurCoffeeShops: ${error}`);
    }
  }
}
