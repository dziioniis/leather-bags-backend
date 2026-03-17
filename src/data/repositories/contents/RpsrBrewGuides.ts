import { and, eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblBrewGuides } from '../../tables/contents/tblBrewGuides';

export class RpsrBrewGuides {
  private db: PostgresJsDatabase = connecting();

  async getBrewGuides() {
    try {
      const results = await this.db
        .select()
        .from(tblBrewGuides)
        .where(eq(tblBrewGuides.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getBrewGuides: ${error}`);
    }
  }

  async getBrewGuideById(id: number) {
    try {
      const results = await this.db
        .select()
        .from(tblBrewGuides)
        .where(
          and(eq(tblBrewGuides.id, id), eq(tblBrewGuides.status, 'published')),
        );

      return results;
    } catch (error) {
      throw new Error(`getBrewGuideById: ${error}`);
    }
  }
}
