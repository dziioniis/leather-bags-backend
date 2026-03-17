import { desc, eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblPopups } from '../../tables/information/tblPopups';

export class RpsrPopups {
  private db: PostgresJsDatabase = connecting();

  async getPopupInfo() {
    try {
      const results = await this.db
        .select({
          id: tblPopups.id,
          text: tblPopups.text,
        })
        .from(tblPopups)
        .where(eq(tblPopups.status, 'published'))
        .orderBy(desc(tblPopups.id))
        .limit(1);

      return results[0];
    } catch (error) {
      throw new Error(`getPopupInfo: ${error}`);
    }
  }
}
