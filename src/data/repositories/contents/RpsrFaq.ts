import { eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblFaq } from '../../tables/contents/tblFaq';

export class RpsrFaq {
  private db: PostgresJsDatabase = connecting();

  async getFaq(ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblFaq.id,
          status: tblFaq.status,
          text: ukrLang ? tblFaq.text : tblFaq.textEn,
          type: tblFaq.type,
          sort: tblFaq.sort,
          title: ukrLang ? tblFaq.title : tblFaq.titleEn,
        })
        .from(tblFaq)
        .where(eq(tblFaq.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getFaq: ${error}`);
    }
  }
}
