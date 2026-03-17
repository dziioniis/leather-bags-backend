import { eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblLocalization } from '../../tables/information/tblLocalization';

export class RpsrLocalization {
  private db: PostgresJsDatabase = connecting();

  async getLocalization() {
    try {
      const results = await this.db
        .select({ englishLanguage: tblLocalization.englishLanguage })
        .from(tblLocalization)
        .where(eq(tblLocalization.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getLocalization: ${error}`);
    }
  }
}
