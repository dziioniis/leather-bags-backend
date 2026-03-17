import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { InternalServerError } from 'http-errors';

import connecting from '../../db/connecting';
import { tblStatistics } from '../tables/tblStatistics';

export class RpsrStatistics {
  private db: PostgresJsDatabase = connecting();

  // ****** SELECT ********
  async getAll() {
    try {
      const [result] = await this.db.select().from(tblStatistics);

      return result;
    } catch (error) {
      throw new InternalServerError(`getAll: ${error}`);
    }
  }

  // ****** INSERT ********

  // ****** UPDATE ********
}
