import { eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblAboutUs } from '../../tables/contents/tblAboutUs';

export class RpsrAboutUs {
  private db: PostgresJsDatabase = connecting();

  async getAboutUs(ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblAboutUs.id,
          text: ukrLang ? tblAboutUs.text : tblAboutUs.textEn,
          imageId: tblAboutUs.imageId,
        })
        .from(tblAboutUs)
        .where(eq(tblAboutUs.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getAboutUs: ${error}`);
    }
  }
}
