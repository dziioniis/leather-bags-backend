import { eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblBlackFox } from '../../tables/information/tblBlackFox';

export class RpsrBlackFox {
  private db: PostgresJsDatabase = connecting();

  async getBlackFoxDescription(ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          title: ukrLang ? tblBlackFox.title : tblBlackFox.titleEn,
          description: ukrLang
            ? tblBlackFox.description
            : tblBlackFox.descriptionEn,
          quantityDrinks: tblBlackFox.quantityDrinks,
        })
        .from(tblBlackFox)
        .where(eq(tblBlackFox.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getBlackFoxDescription: ${error}`);
    }
  }
}
